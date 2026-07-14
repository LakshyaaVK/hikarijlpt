import { getDueReviews } from "@/actions/reviews";
import ReviewSessionClient from "@/components/reviews/ReviewSessionClient";

export const metadata = {
  title: "Review Session",
  description: "Spaced Repetition study session using SM-2 algorithm.",
};

export default async function ReviewSessionPage({
  searchParams,
}: {
  searchParams: Promise<{ types?: string; mode?: string }>;
}) {
  const { types, mode } = await searchParams;
  const typesArray = types ? types.split(",") : undefined;
  const studyMode = mode === "cram" ? "cram" : "due";

  // Fetch due cards on server side filtered by types
  const dueItems = await getDueReviews(typesArray, studyMode);

  return (
    <div className="py-2">
      <ReviewSessionClient initialItems={dueItems} />
    </div>
  );
}
