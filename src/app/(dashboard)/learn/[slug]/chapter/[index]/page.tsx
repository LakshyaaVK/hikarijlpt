import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import { currentUser } from "@clerk/nextjs/server";
import { FlashcardItem } from "@/components/learn/FlashcardDeck";
import { LessonEngine } from "@/components/learn/LessonEngine";

export default async function ChapterLessonPage({ params }: { params: Promise<{ slug: string, index: string }> }) {
  const { slug, index } = await params;
  const chapterIndex = parseInt(index, 10);
  
  const clerkUser = await currentUser();
  if (!clerkUser) redirect("/sign-in");

  const dbUser = await prisma.user.findUnique({
    where: { clerkId: clerkUser.id },
  });

  if (!dbUser) redirect("/learn");

  const unit = await prisma.unit.findUnique({
    where: { slug },
  });

  if (!unit || isNaN(chapterIndex)) notFound();

  // Validate the user has unlocked this chapter
  const progress = await prisma.unitProgress.findUnique({
    where: {
      userId_unitId: {
        userId: dbUser.id,
        unitId: unit.id,
      },
    },
  });

  const completedCount = progress?.lessonsCompleted || 0;
  if (chapterIndex > completedCount && progress?.status !== "COMPLETED") {
    redirect(`/learn/${slug}`); // Not unlocked yet
  }

  let rawItems: any[] = [];
  
  if (unit.contentType === "HIRAGANA") {
    let whereClause = {};
    if (slug === "hiragana-1") {
      whereClause = { group: { in: ["a", "k", "s"] } };
    } else if (slug === "hiragana-2") {
      whereClause = { group: { in: ["t", "n", "h"] } };
    } else if (slug === "hiragana-3") {
      whereClause = { group: { in: ["m", "y", "r", "w"] } };
    } else if (slug === "hiragana-4") {
      whereClause = { group: { in: ["n_consonant"] } };
    }
    rawItems = await prisma.hiragana.findMany({
      where: whereClause,
      orderBy: { orderIndex: "asc" },
    });
  } else if (unit.contentType === "KATAKANA") {
    let whereClause = {};
    if (slug === "katakana-1") {
      whereClause = { group: { in: ["a", "k", "s"] } };
    } else if (slug === "katakana-2") {
      whereClause = { group: { in: ["t", "n", "h"] } };
    } else if (slug === "katakana-3") {
      whereClause = { group: { in: ["m", "y", "r", "w"] } };
    } else if (slug === "katakana-4") {
      whereClause = { group: { in: ["n_consonant"] } };
    }
    rawItems = await prisma.katakana.findMany({
      where: whereClause,
      orderBy: { orderIndex: "asc" },
    });
  } else if (unit.contentType === "KANJI") {
    rawItems = await prisma.kanji.findMany({ orderBy: { character: "asc" } });
  } else if (unit.contentType === "VOCABULARY") {
    rawItems = await prisma.vocabulary.findMany({ orderBy: { word: "asc" } });
  }

  // Group items by their 'group' string (e.g., A-row, K-row, etc.)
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

  // Sort groups for Kanji/Vocabulary chronologically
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

  const selectedGroup = groupedSections[chapterIndex];
  if (!selectedGroup || selectedGroup.items.length === 0) {
    notFound();
  }

  const cleanField = (text: string) => {
    let res = text
      .replace(/［.*?］/g, "")
      .replace(/\[.*?\]/g, "")
      .replace(/（.*?）/g, "")
      .replace(/\(.*?\)/g, "")
      .replace(/[〜～~。、\.]/g, "")
      .trim();
    return res || text.replace(/[。]/g, "").trim();
  };

  const flashcardItems: FlashcardItem[] = selectedGroup.items.map((item) => {
    const isVocab = unit.contentType === "VOCABULARY";
    return {
      id: item.id,
      primaryText: item.character || (isVocab ? cleanField(item.word) : item.word) || "Unknown",
      secondaryText: isVocab ? cleanField(item.reading) : (item.romaji || item.reading || undefined),
      meaning: item.meaning || "N/A",
      exampleWord: item.exampleSentence || item.exampleWord || undefined,
      exampleReading: item.exampleReading || undefined,
      exampleMeaning: item.exampleMeaning || undefined,
      mnemonic: item.mnemonic || undefined,
      onyomi: item.onyomi || undefined,
      kunyomi: item.kunyomi || undefined,
      strokeCount: item.strokeCount !== null && item.strokeCount !== undefined ? item.strokeCount : undefined,
    };
  });

  // Make a nice display title
  let displayTitle = `Chapter ${chapterIndex + 1}`;
  if (unit.contentType === "KANJI" || unit.contentType === "VOCABULARY") {
    displayTitle = selectedGroup.group;
  } else if (selectedGroup.group === "y_w_n") {
    displayTitle = "Y / W / N - Row";
  } else if (selectedGroup.group.length === 1 && selectedGroup.group !== "Misc") {
    displayTitle = `${selectedGroup.group.toUpperCase()}-Row`;
  } else if (selectedGroup.group === "n") {
    displayTitle = "Particle N";
  }

  const sections = [
    {
      title: displayTitle,
      items: flashcardItems,
    }
  ];

  const isAlreadyCompleted = completedCount > chapterIndex || progress?.status === "COMPLETED";

  return (
    <div className="w-full h-full max-w-4xl mx-auto pt-6">
      <LessonEngine
        unitId={unit.id}
        unitSlug={unit.slug}
        unitTitle={unit.title}
        chapterIndex={chapterIndex}
        sections={sections}
        isAlreadyCompleted={isAlreadyCompleted}
      />
    </div>
  );
}