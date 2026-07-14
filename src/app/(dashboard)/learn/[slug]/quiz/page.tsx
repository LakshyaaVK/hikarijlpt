import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import { currentUser } from "@clerk/nextjs/server";
import { FinalQuizClient } from "@/components/learn/FinalQuizClient";

export default async function FinalQuizPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  
  const clerkUser = await currentUser();
  if (!clerkUser) redirect("/sign-in");

  const dbUser = await prisma.user.findUnique({
    where: { clerkId: clerkUser.id },
  });

  if (!dbUser) redirect("/learn");

  const unit = await prisma.unit.findUnique({
    where: { slug },
  });

  if (!unit) notFound();

  // Validate the user has completed all chapters to take this quiz
  const progress = await prisma.unitProgress.findUnique({
    where: {
      userId_unitId: {
        userId: dbUser.id,
        unitId: unit.id,
      },
    },
  });

  let itemCount = 0;
  let rawItems: any[] = [];
  
  if (unit.contentType === "HIRAGANA") {
    rawItems = await prisma.hiragana.findMany();
    itemCount = rawItems.length;
  } else if (unit.contentType === "KATAKANA") {
    rawItems = await prisma.katakana.findMany();
    itemCount = rawItems.length;
  } else if (unit.contentType === "KANJI") {
    rawItems = await prisma.kanji.findMany();
    itemCount = rawItems.length;
  }

  // Group items to count chapters accurately
  const groupedSections: string[] = [];
  rawItems.forEach((item) => {
    const groupName = item.group || "Misc";
    if (!groupedSections.includes(groupName)) {
      groupedSections.push(groupName);
    }
  });

  const numChapters = groupedSections.length;
  const completedCount = progress?.lessonsCompleted || 0;
  
  if (completedCount < numChapters && progress?.status !== "COMPLETED") {
    redirect(`/learn/${slug}`); // Not unlocked yet
  }

  // Randomize 20 items for the quiz (or all of them if less than 20)
  const shuffled = rawItems.sort(() => 0.5 - Math.random());
  const selectedRawItems = shuffled.slice(0, 20);

  const quizItems = selectedRawItems.map((item) => ({
    id: item.id,
    primaryText: item.character,
    secondaryText: unit.contentType === "KANJI" ? item.meaning : item.romaji,
  }));

  if (quizItems.length === 0) {
    notFound();
  }

  return (
    <div className="w-full min-h-screen -mt-24 pt-24 bg-background">
      <FinalQuizClient 
        unitId={unit.id}
        unitSlug={unit.slug}
        items={quizItems}
      />
    </div>
  );
}