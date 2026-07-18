import { createEmptyCard, fsrs, Card, Rating, State, Grade } from "ts-fsrs";

/**
 * FSRS Spaced Repetition Algorithm wrapper
 * Preserves existing signatures to ensure UI stability.
 */

const scheduler = fsrs({ request_retention: 0.9 });

export interface SRSCard {
  easeFactor: number; // >= 1.3 (legacy SM-2)
  interval: number; // days until next review (mapped to FSRS scheduled_days)
  repetitions: number; // count of consecutive successful reviews (mapped to FSRS reps)

  // FSRS fields
  difficulty?: number;
  stability?: number;
  state?: number;
  lapses?: number;
  lastReviewedAt?: Date | null;
  lastResult?: string | null;
}

export interface SRSResult extends SRSCard {
  nextReviewAt: Date;
  difficulty: number;
  stability: number;
  state: number;
  lapses: number;
}

/**
 * Helper to build an FSRS Card from SRSCard properties
 */
function buildFsrsCard(card: SRSCard): Card {
  const fsrsCard = createEmptyCard();

  if (card.difficulty !== undefined && card.difficulty > 0) {
    fsrsCard.difficulty = card.difficulty;
  }
  if (card.stability !== undefined && card.stability > 0) {
    fsrsCard.stability = card.stability;
  }
  if (card.state !== undefined) {
    fsrsCard.state = card.state as State;
  }
  if (card.lapses !== undefined) {
    fsrsCard.lapses = card.lapses;
  }
  if (card.repetitions !== undefined) {
    fsrsCard.reps = card.repetitions;
  }
  if (card.interval !== undefined) {
    fsrsCard.scheduled_days = card.interval;
  }
  if (card.lastReviewedAt) {
    fsrsCard.last_review = new Date(card.lastReviewedAt);
  }

  // Restore FSRS learning_steps to prevent resetting to 0 between sessions
  if (fsrsCard.state === State.Learning || fsrsCard.state === State.Relearning) {
    if (card.lastResult === "good" || card.lastResult === "hard") {
      fsrsCard.learning_steps = 1;
    } else {
      fsrsCard.learning_steps = 0;
    }
  }

  // Legacy fallback conversion for existing SM-2 cards that haven't been backfilled
  if (
    (!card.difficulty || card.difficulty === 0) &&
    (!card.stability || card.stability === 0) &&
    ((card.repetitions || 0) > 0 || (card.interval || 0) > 0)
  ) {
    fsrsCard.stability = card.interval || 0;
    fsrsCard.difficulty = Math.max(1, Math.min(10, 10 - ((card.easeFactor || 2.5) - 1.3) * 5));
    fsrsCard.state = State.Review;
    fsrsCard.reps = card.repetitions || 0;
    fsrsCard.scheduled_days = card.interval || 0;
  }

  // Enforce FSRS validity rules to prevent FSRSValidationError in the application
  if (fsrsCard.stability === 0) {
    fsrsCard.difficulty = 0;
    fsrsCard.state = State.New;
    fsrsCard.reps = 0;
    fsrsCard.scheduled_days = 0;
  } else {
    if (fsrsCard.difficulty === 0) {
      const ease = card.easeFactor || 2.5;
      fsrsCard.difficulty = Math.max(1, Math.min(10, 10 - (ease - 1.3) * 5));
    }
    if (fsrsCard.state === State.New) {
      fsrsCard.state = State.Review;
    }
  }

  return fsrsCard;
}

/**
 * Calculate the next SRS state for a card based on user rating.
 * Preserves the name calculateSM2 to prevent breaking changes.
 *
 * @param card - Current card state
 * @param rating - Rating (1 = Again, 2 = Hard, 3 = Good, 4 = Easy)
 * @returns Updated card state with next review date
 */
export function calculateSM2(card: SRSCard, rating: 1 | 2 | 3 | 4): SRSResult {
  const fsrsCard = buildFsrsCard(card);
  const now = new Date();
  const result = scheduler.next(fsrsCard, now, rating as Grade);
  const updatedCard = result.card;

  return {
    easeFactor: card.easeFactor, // legacy placeholder
    interval: updatedCard.scheduled_days,
    repetitions: updatedCard.reps,
    difficulty: updatedCard.difficulty,
    stability: updatedCard.stability,
    state: updatedCard.state,
    lapses: updatedCard.lapses,
    nextReviewAt: updatedCard.due,
  };
}

/**
 * Preview the intervals for all 4 ratings using FSRS repeat.
 */
export function calculateNextIntervals(card: SRSCard): {
  1: number;
  2: number;
  3: number;
  4: number;
} {
  const fsrsCard = buildFsrsCard(card);
  const now = new Date();
  const preview = scheduler.repeat(fsrsCard, now);

  return {
    1: preview[1].card.scheduled_days,
    2: preview[2].card.scheduled_days,
    3: preview[3].card.scheduled_days,
    4: preview[4].card.scheduled_days,
  };
}

/**
 * Get a human-readable description of the next review interval.
 */
export function formatInterval(days: number): string {
  if (days <= 0) return "Now";
  if (days === 1) return "1d";
  if (days < 7) return `${days}d`;
  if (days < 30) {
    const weeks = Math.round(days / 7);
    return weeks === 1 ? "1w" : `${weeks}w`;
  }
  if (days < 365) {
    const months = Math.round(days / 30);
    return months === 1 ? "1mo" : `${months}mo`;
  }
  const years = Math.round(days / 365);
  return years === 1 ? "1y" : `${years}y`;
}
