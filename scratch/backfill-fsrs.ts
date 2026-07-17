import { prisma } from "../src/lib/prisma";
import { State } from "ts-fsrs";

async function backfill() {
  console.log("Fetching all review items...");
  const items = await prisma.reviewItem.findMany();

  console.log(`Found ${items.length} review items to backfill.`);

  let updatedCount = 0;

  for (const item of items) {
    const ease = item.easeFactor || 2.5;
    const interval = item.interval || 0;
    const reps = item.repetitions || 0;
    const total = item.totalReviews || 0;
    const correct = item.correctReviews || 0;

    // Enforce FSRS validity:
    // A card is brand new if repetitions === 0, interval === 0, and lastReviewedAt === null.
    // For new cards, difficulty and stability must both be 0, and state must be State.New.
    const isNew = reps === 0 && interval === 0 && item.lastReviewedAt === null;

    let calculatedDifficulty = 0;
    let calculatedStability = 0;
    let calculatedState = State.New;

    if (!isNew) {
      // Convert easeFactor to difficulty (ranges from 1.0 to 10.0)
      // 2.5 easeFactor maps to 4.0 difficulty.
      // 1.3 easeFactor maps to 10.0 difficulty.
      // 3.0 easeFactor maps to 1.5 difficulty.
      calculatedDifficulty = Math.max(1, Math.min(10, 10 - (ease - 1.3) * 5));
      calculatedStability = interval > 0 ? interval : 1.0;

      if (reps > 0) {
        calculatedState = State.Review; // 2
      } else if (item.lastReviewedAt) {
        calculatedState = State.Learning; // 1
      }
    }

    // Determine lapses
    const calculatedLapses = Math.max(0, total - correct);

    // Update record
    await prisma.reviewItem.update({
      where: { id: item.id },
      data: {
        difficulty: calculatedDifficulty,
        stability: calculatedStability,
        state: calculatedState,
        lapses: calculatedLapses,
      },
    });

    updatedCount++;
    if (updatedCount % 10 === 0) {
      console.log(`Updated ${updatedCount}/${items.length} items...`);
    }
  }

  console.log(`Success! Backfilled FSRS properties for all ${updatedCount} review items.`);
}

backfill()
  .catch((e) => {
    console.error("Backfill failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
