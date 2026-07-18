import { getDueReviews } from "@/actions/reviews";
import ReviewSessionClient from "@/components/reviews/ReviewSessionClient";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";

export const metadata = {
  title: "Review Session",
  description: "Spaced Repetition study session using SM-2 algorithm.",
};

export default async function ReviewSessionPage({
  searchParams,
}: {
  searchParams: Promise<{ types?: string; mode?: string; limit?: string }>;
}) {
  const { types, mode, limit } = await searchParams;
  const typesArray = types ? types.split(",") : undefined;
  const studyMode = mode === "cram" ? "cram" : "due";
  const limitNum = limit === "unlimited" ? undefined : limit ? parseInt(limit) : 50;

  // Fetch due cards on server side filtered by types and batch limit
  const dueItems = await getDueReviews(typesArray, studyMode, limitNum);

  // Fetch initial streak for the user
  const clerkUser = await currentUser();
  let initialStreak = 0;
  if (clerkUser) {
    const dbUser = await prisma.user.findUnique({
      where: { clerkId: clerkUser.id },
      include: { streaks: true }
    });
    initialStreak = dbUser?.streaks?.currentStreak || 0;
  }

  return (
    <div className="py-2">
      <ReviewSessionClient initialItems={dueItems} initialStreak={initialStreak} />
    </div>
  );
}
