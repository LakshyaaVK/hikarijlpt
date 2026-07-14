import { getReviewsDashboardData } from "@/actions/reviews";
import ReviewsDashboardClient from "@/components/reviews/ReviewsDashboardClient";

export const metadata = {
  title: "SRS Reviews",
  description: "Review due items using the SM-2 algorithm to strengthen memory retention.",
};

export default async function ReviewsPage() {
  // Parallel server-side fetch to load the review section instantly with 1 Clerk & 1 DB query batch
  const dashboardData = await getReviewsDashboardData(0);

  return (
    <ReviewsDashboardClient
      initialDailyStats={dashboardData?.dailyStats || null}
      initialReviewStats={dashboardData?.reviewStats || null}
      initialReviewedItems={dashboardData?.reviewedItems || []}
    />
  );
}
