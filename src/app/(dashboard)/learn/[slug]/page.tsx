import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import { currentUser } from "@clerk/nextjs/server";
import Link from "next/link";
import { CheckCircle2, Lock, PlayCircle, Trophy, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export default async function UnitDashboardPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  
  const clerkUser = await currentUser();
  if (!clerkUser) redirect("/sign-in");

  const dbUser = await prisma.user.findUnique({
    where: { clerkId: clerkUser.id },
  });

  if (!dbUser) redirect("/learn");

  // Find the unit
  const unit = await prisma.unit.findUnique({
    where: { slug },
  });

  if (!unit) notFound();

  const progress = await prisma.unitProgress.findUnique({
    where: {
      userId_unitId: {
        userId: dbUser.id,
        unitId: unit.id,
      },
    },
  });

  const completedCount = progress?.lessonsCompleted || 0;
  const isUnitCompleted = progress?.status === "COMPLETED";

  // Fetch all items to group them dynamically by their 'group' field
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
  } else {
    // Fallback for other unit types
    rawItems = Array.from({ length: 50 }).map((_, i) => ({ group: Math.floor(i / 5).toString() }));
  }

  // Group items by their 'group' string to form native chapters (e.g., A-row, K-row, etc.)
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

  // For Kanji, sort groups in the exact curriculum order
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

  const numChapters = groupedSections.length;
  const chapters = groupedSections.map((section, i) => {
    // Make titles look nice (e.g., 'a' -> 'A - Row', 'w' -> 'W - Row')
    let displayTitle = `Chapter ${i + 1}`;
    if (unit.contentType === "KANJI" || unit.contentType === "VOCABULARY") {
      displayTitle = section.group;
    } else if (section.group === "y_w_n") {
      displayTitle = "Y / W / N - Row";
    } else if (section.group.length === 1 && section.group !== "Misc") {
      displayTitle = `${section.group.toUpperCase()}-Row`;
    } else if (section.group === "n") {
      displayTitle = "Particle N";
    }

    return {
      index: i,
      title: displayTitle,
      isCompleted: completedCount > i,
      isUnlocked: completedCount >= i || isUnitCompleted,
    };
  });

  // Parent Chapter Groupings for Kanji List (matches PDF screenshots)
  const kanjiChaptersDefinition = [
    {
      title: "Chapter 1",
      subtitle: "46 words - N5 level",
      groups: [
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
      ]
    },
    {
      title: "Chapter 2",
      subtitle: "45 words - N5 level",
      groups: [
        "Quantity 1",
        "Quantity 2",
        "Position 1",
        "Position 2",
        "Nature 3",
        "Nature 4",
        "Color 1",
        "Color 2",
        "Position 3",
      ]
    },
    {
      title: "Chapter 3",
      subtitle: "33 words - N5 level",
      groups: [
        "Position 4",
        "Animal 1",
        "Animal 2",
      ]
    }
  ];

  const canTakeFinalQuiz = completedCount >= numChapters || isUnitCompleted;

  return (
    <div className="max-w-3xl mx-auto py-12 px-6">
      <div className="mb-12">
        <h1 className="text-4xl font-bold mb-4 flex items-center gap-3">
          <span className="text-5xl">{unit.iconEmoji}</span> {unit.title}
        </h1>
        <p className="text-lg text-muted-foreground">{unit.description}</p>
      </div>

      <div className="space-y-6">
        {unit.contentType === "KANJI" ? (
          kanjiChaptersDefinition.map((chapterDef, cIdx) => {
            const chapterLessons = chapters.filter(c => 
              chapterDef.groups.includes(groupedSections[c.index]?.group)
            );
            
            if (chapterLessons.length === 0) return null;

            return (
              <div key={cIdx} className="space-y-4">
                {/* Chapter Banner Divider */}
                <div className="rounded-3xl bg-cyan-600/80 backdrop-blur-md text-white p-5 flex items-center justify-between border border-cyan-400/20 shadow-lg shadow-cyan-900/10 mt-6 first:mt-0">
                  <div>
                    <h2 className="text-xl font-black tracking-tight">{chapterDef.title}</h2>
                    <p className="text-xs font-bold opacity-90">{chapterDef.subtitle}</p>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center">
                    <Sparkles className="h-5 w-5" />
                  </div>
                </div>

                {/* Lessons inside Chapter */}
                <div className="space-y-3 pl-3 border-l border-white/5 ml-4">
                  {chapterLessons.map((chapter) => (
                    <div
                      key={chapter.index}
                      className={`flex items-center justify-between p-5 rounded-2xl border ${
                        chapter.isUnlocked
                          ? "bg-card border-primary/20 hover:border-primary/50 transition-colors"
                          : "bg-muted/30 border-transparent opacity-60"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`h-10 w-10 rounded-full flex items-center justify-center text-sm ${
                            chapter.isCompleted
                              ? "bg-matcha/20 text-matcha"
                              : chapter.isUnlocked
                              ? "bg-primary/20 text-primary"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {chapter.isCompleted ? (
                            <CheckCircle2 className="h-5 w-5" />
                          ) : (
                            <span className="font-bold">{chapter.index + 1}</span>
                          )}
                        </div>
                        <div>
                          <h3 className={`text-lg font-bold ${!chapter.isUnlocked && "text-muted-foreground"}`}>
                            {chapter.title}
                          </h3>
                          <p className="text-[11px] text-muted-foreground">
                            {chapter.isCompleted ? "Completed" : chapter.isUnlocked ? "Ready to learn" : "Locked"}
                          </p>
                        </div>
                      </div>

                      {chapter.isUnlocked && (
                        <Button asChild variant={chapter.isCompleted ? "secondary" : "default"}>
                          <Link href={`/learn/${slug}/chapter/${chapter.index}`}>
                            {chapter.isCompleted ? "Review" : "Start"} <PlayCircle className="ml-2 h-4 w-4" />
                          </Link>
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        ) : (
          // HIRAGANA / KATAKANA Flat list
          chapters.map((chapter) => (
            <div
              key={chapter.index}
              className={`flex items-center justify-between p-6 rounded-2xl border ${
                chapter.isUnlocked
                  ? "bg-card border-primary/20 hover:border-primary/50 transition-colors"
                  : "bg-muted/30 border-transparent opacity-60"
              }`}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`h-12 w-12 rounded-full flex items-center justify-center ${
                    chapter.isCompleted
                      ? "bg-matcha/20 text-matcha"
                      : chapter.isUnlocked
                      ? "bg-primary/20 text-primary"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {chapter.isCompleted ? (
                    <CheckCircle2 className="h-6 w-6" />
                  ) : chapter.isUnlocked ? (
                    <span className="font-bold">{chapter.index + 1}</span>
                  ) : (
                    <Lock className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <h3 className={`text-xl font-bold ${!chapter.isUnlocked && "text-muted-foreground"}`}>
                    {chapter.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {chapter.isCompleted ? "Completed" : chapter.isUnlocked ? "Ready to learn" : "Locked"}
                  </p>
                </div>
              </div>

              {chapter.isUnlocked && (
                <Button asChild variant={chapter.isCompleted ? "secondary" : "default"}>
                  <Link href={`/learn/${slug}/chapter/${chapter.index}`}>
                    {chapter.isCompleted ? "Review" : "Start"} <PlayCircle className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              )}
            </div>
          ))
        )}

        {/* Final Quiz Node */}
        <div className="pt-8">
          <div
            className={`flex items-center justify-between p-8 rounded-3xl border-2 ${
              canTakeFinalQuiz
                ? "bg-gradient-to-br from-primary/10 to-transparent border-primary/30"
                : "bg-muted/30 border-transparent opacity-60"
            }`}
          >
            <div className="flex items-center gap-6">
              <div
                className={`h-16 w-16 rounded-full flex items-center justify-center ${
                  isUnitCompleted
                    ? "bg-matcha/20 text-matcha"
                    : canTakeFinalQuiz
                    ? "bg-primary/20 text-primary"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {isUnitCompleted ? <CheckCircle2 className="h-8 w-8" /> : <Trophy className="h-8 w-8" />}
              </div>
              <div>
                <h3 className={`text-2xl font-bold ${!canTakeFinalQuiz && "text-muted-foreground"}`}>
                  Final Exam
                </h3>
                <p className="text-muted-foreground">
                  Pass with 80% or higher to unlock the next phase!
                </p>
              </div>
            </div>

            {canTakeFinalQuiz && (
              <Button asChild size="lg" className="h-14 px-8 text-lg shadow-xl shadow-primary/20" variant={isUnitCompleted ? "secondary" : "default"}>
                <Link href={`/learn/${slug}/quiz`}>
                  {isUnitCompleted ? "Retake Exam" : "Take Exam"}
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
