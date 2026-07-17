"use server";

import { prisma } from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

export async function completeUnit(unitId: string) {
  const clerkUser = await currentUser();
  if (!clerkUser) throw new Error("Unauthorized");

  const dbUser = await prisma.user.findUnique({
    where: { clerkId: clerkUser.id },
  });

  if (!dbUser) throw new Error("User not found in DB");

  // Upsert the unit progress to COMPLETED
  await prisma.unitProgress.upsert({
    where: {
      userId_unitId: {
        userId: dbUser.id,
        unitId: unitId,
      },
    },
    update: {
      status: "COMPLETED",
      masteryScore: 100,
      lessonsCompleted: 1, // Mock value
      completedAt: new Date(),
    },
    create: {
      userId: dbUser.id,
      unitId: unitId,
      status: "COMPLETED",
      masteryScore: 100,
      lessonsCompleted: 1,
      completedAt: new Date(),
      unlockedAt: new Date(),
    },
  });

  // Check if this unit unlocks another unit
  const nextUnits = await prisma.unit.findMany({
    where: { prerequisiteUnitId: unitId },
  });

  // For any unit this unlocks, set its progress to UNLOCKED if it doesn't exist
  for (const next of nextUnits) {
    const existing = await prisma.unitProgress.findUnique({
      where: {
        userId_unitId: {
          userId: dbUser.id,
          unitId: next.id,
        },
      },
    });

    if (!existing) {
      await prisma.unitProgress.create({
        data: {
          userId: dbUser.id,
          unitId: next.id,
          status: "UNLOCKED",
          unlockedAt: new Date(),
        },
      });
    }
  }

  revalidatePath("/learn");
  revalidatePath("/dashboard");
}

export async function completeChapter(unitId: string, chapterIndex: number) {
  const clerkUser = await currentUser();
  if (!clerkUser) throw new Error("Unauthorized");

  const dbUser = await prisma.user.findUnique({
    where: { clerkId: clerkUser.id },
  });

  if (!dbUser) throw new Error("User not found in DB");

  const unit = await prisma.unit.findUnique({
    where: { id: unitId },
  });
  if (!unit) throw new Error("Unit not found");

  const existingProgress = await prisma.unitProgress.findUnique({
    where: {
      userId_unitId: {
        userId: dbUser.id,
        unitId: unitId,
      },
    },
  });

  const newLessonsCompleted = Math.max(
    existingProgress?.lessonsCompleted || 0,
    chapterIndex + 1
  );

  // 1. Update/Upsert unit progress
  await prisma.unitProgress.upsert({
    where: {
      userId_unitId: {
        userId: dbUser.id,
        unitId: unitId,
      },
    },
    update: {
      lessonsCompleted: newLessonsCompleted,
    },
    create: {
      userId: dbUser.id,
      unitId: unitId,
      status: "UNLOCKED",
      lessonsCompleted: newLessonsCompleted,
      unlockedAt: new Date(),
    },
  });

  // 2. Fetch characters learned in this chapter to add to user's SRS review queue
  let rawItems: any[] = [];
  if (unit.contentType === "HIRAGANA") {
    rawItems = await prisma.hiragana.findMany({ orderBy: { orderIndex: "asc" } });
  } else if (unit.contentType === "KATAKANA") {
    rawItems = await prisma.katakana.findMany({ orderBy: { orderIndex: "asc" } });
  } else if (unit.contentType === "KANJI") {
    rawItems = await prisma.kanji.findMany({ orderBy: { character: "asc" } }); // group will determine order/grouping
  } else if (unit.contentType === "VOCABULARY") {
    rawItems = await prisma.vocabulary.findMany({ orderBy: { word: "asc" } });
  }

  // Group items semantically in the exact same way they are grouped in the page
  const groupedSections: { group: string; items: any[] }[] = [];
  rawItems.forEach((item) => {
    const groupName = item.group || "Misc";
    const existing = groupedSections.find((s) => s.group === groupName);
    if (existing) {
      existing.items.push(item);
    } else {
      groupedSections.push({ group: groupName, items: [item] });
    }
  });

  // Sort groups chronologically so index matches frontend
  if (unit.contentType === "KANJI") {
    const kanjiGroupsOrder = [
      "Count 1 to 5",
      "Count 6 to 10",
      "Nature 1",
      "Nature 2",
      "People 1",
      "Place 1",
      "People 2",
      "People 3",
      "Body 1",
      "Body 2",
      "Count 100, 1000",
    ];
    groupedSections.sort((a, b) => {
      const indexA = kanjiGroupsOrder.indexOf(a.group);
      const indexB = kanjiGroupsOrder.indexOf(b.group);
      if (indexA === -1) return 1;
      if (indexB === -1) return -1;
      return indexA - indexB;
    });
  } else if (unit.contentType === "VOCABULARY") {
    groupedSections.sort((a, b) => a.group.localeCompare(b.group));
  }

  const currentChapter = groupedSections[chapterIndex];
  if (currentChapter) {
    // Add each newly learned item to SRS Reviews in parallel to drastically improve saving speed
    await Promise.all(
      currentChapter.items.map((item) =>
        prisma.reviewItem.upsert({
          where: {
            userId_contentType_contentId: {
              userId: dbUser.id,
              contentType: unit.contentType,
              contentId: item.id,
            },
          },
          update: {}, // Keep existing SRS progress if they review it
          create: {
            userId: dbUser.id,
            contentType: unit.contentType,
            contentId: item.id,
            nextReviewAt: new Date(), // due immediately!
          },
        })
      )
    );
  }

  revalidatePath("/learn");
  revalidatePath("/reviews");
  revalidatePath(`/learn/${unit.slug}`);
}
