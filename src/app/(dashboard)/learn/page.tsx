import { prisma } from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";
import LearningPathClient, { UnitData, UnitStatus } from "@/components/learn/LearningPathClient";

export default async function LearnPage() {
  const clerkUser = await currentUser();
  
  if (!clerkUser) {
    return <div>Please sign in to view the learning path.</div>;
  }

  // Auto-sync user if they don't exist yet (since we skipped webhook)
  const primaryEmail = clerkUser.emailAddresses[0]?.emailAddress || "";
  let dbUser = await prisma.user.findUnique({
    where: { clerkId: clerkUser.id }
  });

  if (!dbUser) {
    dbUser = await prisma.user.create({
      data: {
        clerkId: clerkUser.id,
        email: primaryEmail,
        displayName: clerkUser.firstName || "Student",
      }
    });
  }

  // Fetch all published units ordered by orderIndex
  const units = await prisma.unit.findMany({
    where: { isPublished: true },
    orderBy: { orderIndex: "asc" },
  });

  // Fetch user's progress for these units
  const userProgress = await prisma.unitProgress.findMany({
    where: { userId: dbUser.id },
  });

  const progressMap = new Map(userProgress.map((p) => [p.unitId, p]));

  // Calculate unlock status (all units are unlocked for user to choose, unless completed/in progress)
  const mappedUnits: any[] = units.map((unit) => {
    const progress = progressMap.get(unit.id);
    let status: UnitStatus = "UNLOCKED";

    if (progress) {
      if (progress.status === "COMPLETED") {
        status = "COMPLETED";
      } else if (progress.status === "IN_PROGRESS") {
        status = "IN_PROGRESS";
      }
    }

    return {
      id: unit.id,
      slug: unit.slug,
      title: unit.title,
      description: unit.description || "",
      level: unit.level,
      emoji: unit.iconEmoji || "📚",
      status,
      mastery: progress?.masteryScore || 0,
      lessonsCompleted: progress?.lessonsCompleted || 0,
      totalLessons: 10,
      contentType: unit.contentType,
    };
  });

  return <LearningPathClient units={mappedUnits} />;
}
