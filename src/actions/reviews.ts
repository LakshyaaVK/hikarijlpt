"use server";

import { prisma } from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { ContentType, JlptLevel } from "@prisma/client";
import { calculateSM2, calculateNextIntervals } from "@/lib/srs";
import { XP_REWARDS, getLevelInfo, getStreakMilestoneBonus } from "@/lib/gamification";

/**
 * Fetch all reviews currently due, limited to configured batch limit, sorted by oldest first.
 */
export async function getDueReviews(types?: string[], mode: "due" | "cram" = "due", limit?: number) {
  const clerkUser = await currentUser();
  if (!clerkUser) return [];

  const dbUser = await prisma.user.findUnique({
    where: { clerkId: clerkUser.id },
  });
  if (!dbUser) return [];

  const typeFilter = types && types.length > 0
    ? { in: types.map(t => t.toUpperCase() as ContentType) }
    : undefined;

  const whereClause: any = {
    userId: dbUser.id,
    contentType: typeFilter,
  };

  if (mode === "due") {
    whereClause.nextReviewAt = {
      lte: new Date(),
    };
  }

  const dueItems = await prisma.reviewItem.findMany({
    where: whereClause,
    orderBy: mode === "due" 
      ? { nextReviewAt: "asc" } 
      : { updatedAt: "desc" },
    take: limit,
  });

  // Batch hydrate items to resolve N+1 performance bottleneck
  const kanjiIds = dueItems.filter((i) => i.contentType === ContentType.KANJI).map((i) => i.contentId);
  const hiraganaIds = dueItems.filter((i) => i.contentType === ContentType.HIRAGANA).map((i) => i.contentId);
  const katakanaIds = dueItems.filter((i) => i.contentType === ContentType.KATAKANA).map((i) => i.contentId);
  const vocabularyIds = dueItems.filter((i) => i.contentType === ContentType.VOCABULARY).map((i) => i.contentId);

  const [kanjis, hiraganas, katakanas, vocabularies] = await Promise.all([
    kanjiIds.length > 0 ? prisma.kanji.findMany({ where: { id: { in: kanjiIds } } }) : Promise.resolve([]),
    hiraganaIds.length > 0 ? prisma.hiragana.findMany({ where: { id: { in: hiraganaIds } } }) : Promise.resolve([]),
    katakanaIds.length > 0 ? prisma.katakana.findMany({ where: { id: { in: katakanaIds } } }) : Promise.resolve([]),
    vocabularyIds.length > 0 ? prisma.vocabulary.findMany({ where: { id: { in: vocabularyIds } } }) : Promise.resolve([]),
  ]);

  const detailsMap = new Map<string, any>();
  kanjis.forEach((k) => detailsMap.set(k.id, k));
  hiraganas.forEach((h) => detailsMap.set(h.id, h));
  katakanas.forEach((k) => detailsMap.set(k.id, k));
  vocabularies.forEach((v) => detailsMap.set(v.id, v));

  const hydratedItems = dueItems.map((item) => {
    const details = detailsMap.get(item.contentId);
    return {
      id: item.id,
      contentType: item.contentType,
      contentId: item.contentId,
      front: details?.character || details?.word || "Unknown",
      back: details?.meaning || details?.romaji || "Unknown",
      onyomi: details?.onyomi || null,
      kunyomi: details?.kunyomi || null,
      romaji: details?.reading || details?.romaji || null,
      strokeCount: details?.strokeCount || null,
      exampleWord: details?.exampleSentence || details?.exampleWord || null,
      exampleReading: details?.exampleReading || null,
      exampleMeaning: details?.exampleMeaning || null,
      mnemonic: details?.mnemonic || null,
      level: details?.jlptLevel || "N5",
      easeFactor: item.easeFactor,
      interval: item.interval,
      repetitions: item.repetitions,
      difficulty: item.difficulty,
      stability: item.stability,
      state: item.state,
      lapses: item.lapses,
      nextIntervals: calculateNextIntervals({
        easeFactor: item.easeFactor,
        interval: item.interval,
        repetitions: item.repetitions,
        difficulty: item.difficulty,
        stability: item.stability,
        state: item.state,
        lapses: item.lapses,
        lastReviewedAt: item.lastReviewedAt,
        lastResult: item.lastResult,
      }),
    };
  });

  return hydratedItems;
}

/**
 * Submit a single card review score (Anki style SM-2 algorithm), update streak, XP, and record history.
 */
export async function submitReview(
  reviewItemId: string,
  rating: 1 | 2 | 3 | 4,
  timeTaken?: number,
  timezoneOffset: number = 0
) {
  const clerkUser = await currentUser();
  if (!clerkUser) throw new Error("Unauthorized");

  const dbUser = await prisma.user.findUnique({
    where: { clerkId: clerkUser.id },
  });
  if (!dbUser) throw new Error("User not found in DB");

  // Run in a single database transaction to ensure consistency
  return await prisma.$transaction(async (tx) => {
    const reviewItem = await tx.reviewItem.findUnique({
      where: { id: reviewItemId },
    });
    if (!reviewItem || reviewItem.userId !== dbUser.id) {
      throw new Error("Review item not found");
    }

    // 1. Calculate new SRS intervals
    const srsCard = {
      easeFactor: reviewItem.easeFactor,
      interval: reviewItem.interval,
      repetitions: reviewItem.repetitions,
      difficulty: reviewItem.difficulty,
      stability: reviewItem.stability,
      state: reviewItem.state,
      lapses: reviewItem.lapses,
      lastReviewedAt: reviewItem.lastReviewedAt,
      lastResult: reviewItem.lastResult,
    };
    const srsResult = calculateSM2(srsCard, rating);

    // 2. Log Review History
    await tx.reviewHistory.create({
      data: {
        userId: dbUser.id,
        contentType: reviewItem.contentType,
        contentId: reviewItem.contentId,
        rating,
        easeFactor: srsResult.easeFactor,
        interval: srsResult.interval,
        timeTaken,
      },
    });

    // 3. Update or create user streak and XP details
    let streak = await tx.streak.findUnique({
      where: { userId: dbUser.id },
    });

    if (!streak) {
      streak = await tx.streak.create({
        data: {
          userId: dbUser.id,
          currentStreak: 0,
          longestStreak: 0,
          totalXp: 0,
          level: 1,
          dailyGoal: 20,
          todayReviews: 0,
          todayDate: null,
        },
      });
    }

    // Time calculations based on user local timezone
    const clientNow = new Date();
    const clientLocalTime = new Date(clientNow.getTime() - timezoneOffset * 60 * 1000);
    clientLocalTime.setHours(0, 0, 0, 0);
    const todayStart = new Date(clientLocalTime.getTime() + timezoneOffset * 60 * 1000);
    const yesterdayStart = new Date(todayStart.getTime() - 24 * 60 * 60 * 1000);

    let todayReviews = streak.todayReviews;
    let todayDate = streak.todayDate;
    let currentStreak = streak.currentStreak;
    let longestStreak = streak.longestStreak;
    let totalXp = streak.totalXp;
    let lastStudyDate = streak.lastStudyDate;

    // Check if new day
    if (!todayDate || todayDate.getTime() !== todayStart.getTime()) {
      todayReviews = 0;
      todayDate = todayStart;
    }

    // Increment today reviews
    todayReviews += 1;

    // Calculate XP reward
    let xpEarned = 0;
    if (rating === 1) xpEarned = XP_REWARDS.AGAIN;
    else if (rating === 2) xpEarned = XP_REWARDS.HARD;
    else if (rating === 3) xpEarned = XP_REWARDS.GOOD;
    else if (rating === 4) xpEarned = XP_REWARDS.EASY;

    totalXp += xpEarned;

    // Daily goal bonus (awarded only once when they hit exactly the goal count)
    let hitDailyGoal = false;
    if (todayReviews === streak.dailyGoal) {
      totalXp += XP_REWARDS.DAILY_GOAL_BONUS;
      hitDailyGoal = true;
    }

    // Streak progression
    let streakChanged = false;
    if (!lastStudyDate) {
      currentStreak = 1;
      lastStudyDate = todayStart;
      streakChanged = true;
    } else if (lastStudyDate.getTime() === yesterdayStart.getTime()) {
      currentStreak += 1;
      lastStudyDate = todayStart;
      streakChanged = true;
    } else if (lastStudyDate.getTime() === todayStart.getTime()) {
      // Already studied today, maintain streak
    } else {
      // Streak broken
      currentStreak = 1;
      lastStudyDate = todayStart;
      streakChanged = true;
    }

    // Check for streak milestones (awarded only when streak actually increments)
    if (streakChanged) {
      const streakBonus = getStreakMilestoneBonus(currentStreak);
      totalXp += streakBonus;
    }

    if (currentStreak > longestStreak) {
      longestStreak = currentStreak;
    }

    // Calculate level progression
    const levelInfo = getLevelInfo(totalXp);

    // Save streak changes
    await tx.streak.update({
      where: { userId: dbUser.id },
      data: {
        totalXp,
        level: levelInfo.level,
        currentStreak,
        longestStreak,
        todayReviews,
        todayDate,
        lastStudyDate,
      },
    });

    // 4. Update the review item
    const isCorrect = rating !== 1;
    await tx.reviewItem.update({
      where: { id: reviewItemId },
      data: {
        easeFactor: srsResult.easeFactor,
        interval: srsResult.interval,
        repetitions: srsResult.repetitions,
        difficulty: srsResult.difficulty,
        stability: srsResult.stability,
        state: srsResult.state,
        lapses: srsResult.lapses,
        nextReviewAt: srsResult.nextReviewAt,
        lastReviewedAt: new Date(),
        lastResult: rating === 1 ? "again" : rating === 2 ? "hard" : rating === 3 ? "good" : "easy",
        totalReviews: reviewItem.totalReviews + 1,
        correctReviews: reviewItem.correctReviews + (isCorrect ? 1 : 0),
      },
    });

    // Revalidate paths
    revalidatePath("/reviews");
    revalidatePath("/dashboard");

    return {
      xpEarned,
      hitDailyGoal,
      levelUp: levelInfo.level > streak.level,
      newLevel: levelInfo.level,
      newTotalXp: totalXp,
      streak: currentStreak,
      todayReviewsCount: todayReviews,
    };
  });
}

/**
 * Skip a card: delay it by 10 minutes to move to end of current session.
 */
export async function skipCard(reviewItemId: string) {
  const clerkUser = await currentUser();
  if (!clerkUser) throw new Error("Unauthorized");

  const dbUser = await prisma.user.findUnique({
    where: { clerkId: clerkUser.id },
  });
  if (!dbUser) throw new Error("User not found");

  const reviewItem = await prisma.reviewItem.findUnique({
    where: { id: reviewItemId },
  });
  if (!reviewItem || reviewItem.userId !== dbUser.id) {
    throw new Error("Review item not found");
  }

  // Push nextReviewAt out by 10 minutes
  await prisma.reviewItem.update({
    where: { id: reviewItemId },
    data: {
      nextReviewAt: new Date(Date.now() + 10 * 60 * 1000),
    },
  });

  revalidatePath("/reviews");
}

/**
 * Fetch daily review statistics.
 */
export async function getDailyStats(timezoneOffset: number = 0) {
  const clerkUser = await currentUser();
  if (!clerkUser) return null;

  const dbUser = await prisma.user.findUnique({
    where: { clerkId: clerkUser.id },
  });
  if (!dbUser) return null;

  const clientNow = new Date();
  const clientLocalTime = new Date(clientNow.getTime() - timezoneOffset * 60 * 1000);
  clientLocalTime.setHours(0, 0, 0, 0);
  const todayStart = new Date(clientLocalTime.getTime() + timezoneOffset * 60 * 1000);

  const todayReviewsCount = await prisma.reviewHistory.count({
    where: {
      userId: dbUser.id,
      createdAt: {
        gte: todayStart,
      },
    },
  });

  const dueCount = await prisma.reviewItem.count({
    where: {
      userId: dbUser.id,
      nextReviewAt: {
        lte: new Date(),
      },
    },
  });

  const learnedCount = await prisma.reviewItem.count({
    where: {
      userId: dbUser.id,
    },
  });

  const streak = await prisma.streak.findUnique({
    where: { userId: dbUser.id },
  });

  const aggregateStats = await prisma.reviewItem.aggregate({
    where: { userId: dbUser.id },
    _sum: {
      totalReviews: true,
      correctReviews: true,
    },
  });

  const totalReviews = aggregateStats._sum.totalReviews || 0;
  const correctReviews = aggregateStats._sum.correctReviews || 0;
  const averageAccuracy = totalReviews > 0 ? (correctReviews / totalReviews) * 100 : 0;

  const masteredKanji = await prisma.reviewItem.count({
    where: {
      userId: dbUser.id,
      contentType: ContentType.KANJI,
      interval: {
        gte: 21,
      },
    },
  });

  return {
    todayReviews: todayReviewsCount,
    cardsDue: dueCount,
    cardsLearned: learnedCount,
    currentStreak: streak?.currentStreak || 0,
    longestStreak: streak?.longestStreak || 0,
    averageAccuracy: Math.round(averageAccuracy * 10) / 10,
    masteredKanji,
    level: streak?.level || 1,
    totalXp: streak?.totalXp || 0,
    dailyGoal: streak?.dailyGoal || 20,
  };
}

/**
 * Fetch stats for graphs and contributions.
 */
export async function getReviewStats(timezoneOffset: number = 0) {
  const clerkUser = await currentUser();
  if (!clerkUser) return null;

  const dbUser = await prisma.user.findUnique({
    where: { clerkId: clerkUser.id },
  });
  if (!dbUser) return null;

  // Heatmap: fetch all histories for the last 365 days
  const oneYearAgo = new Date();
  oneYearAgo.setDate(oneYearAgo.getDate() - 365);
  oneYearAgo.setHours(0, 0, 0, 0);

  const histories = await prisma.reviewHistory.findMany({
    where: {
      userId: dbUser.id,
      createdAt: {
        gte: oneYearAgo,
      },
    },
    select: {
      createdAt: true,
    },
  });

  // Aggregate in JS to respect client local timezone
  const heatmapData: Record<string, number> = {};
  histories.forEach((h) => {
    const localDate = new Date(h.createdAt.getTime() - timezoneOffset * 60 * 1000);
    const dateStr = localDate.toISOString().split("T")[0];
    heatmapData[dateStr] = (heatmapData[dateStr] || 0) + 1;
  });

  // Weekly reviews chart (last 7 days)
  const weeklyChartData = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const localDate = new Date(d.getTime() - timezoneOffset * 60 * 1000);
    const dateStr = localDate.toISOString().split("T")[0];
    
    // Format day label, e.g. "Mon"
    const formatter = new Intl.DateTimeFormat("en-US", { weekday: "short" });
    const label = formatter.format(d);

    return {
      date: dateStr,
      day: label,
      count: heatmapData[dateStr] || 0,
    };
  }).reverse();

  // Streak/Level details
  const streak = await prisma.streak.findUnique({
    where: { userId: dbUser.id },
  });
  const levelInfo = getLevelInfo(streak?.totalXp || 0);

  return {
    heatmapData,
    weeklyChartData,
    levelInfo,
  };
}

/**
 * Fetch and search reviewed items (Kanji, Hiragana, Katakana) with type, search, and mastery filters.
 */
export async function getReviewedItems(
  search: string = "",
  typeFilter: string = "ALL",
  masteryFilter: string = "ALL"
) {
  const clerkUser = await currentUser();
  if (!clerkUser) return [];

  const dbUser = await prisma.user.findUnique({
    where: { clerkId: clerkUser.id },
  });
  if (!dbUser) return [];

  // Parse types
  const contentTypes = typeFilter === "ALL"
    ? [ContentType.KANJI, ContentType.HIRAGANA, ContentType.KATAKANA, ContentType.VOCABULARY]
    : [typeFilter.toUpperCase() as ContentType];

  const reviewItems = await prisma.reviewItem.findMany({
    where: {
      userId: dbUser.id,
      contentType: {
        in: contentTypes,
      },
    },
  });

  const kanjiIds = reviewItems.filter((r) => r.contentType === ContentType.KANJI).map((r) => r.contentId);
  const hiraganaIds = reviewItems.filter((r) => r.contentType === ContentType.HIRAGANA).map((r) => r.contentId);
  const katakanaIds = reviewItems.filter((r) => r.contentType === ContentType.KATAKANA).map((r) => r.contentId);
  const vocabularyIds = reviewItems.filter((r) => r.contentType === ContentType.VOCABULARY).map((r) => r.contentId);

  const [kanjis, hiraganas, katakanas, vocabularies] = await Promise.all([
    kanjiIds.length > 0 ? prisma.kanji.findMany({ where: { id: { in: kanjiIds } } }) : Promise.resolve([]),
    hiraganaIds.length > 0 ? prisma.hiragana.findMany({ where: { id: { in: hiraganaIds } } }) : Promise.resolve([]),
    katakanaIds.length > 0 ? prisma.katakana.findMany({ where: { id: { in: katakanaIds } } }) : Promise.resolve([]),
    vocabularyIds.length > 0 ? prisma.vocabulary.findMany({ where: { id: { in: vocabularyIds } } }) : Promise.resolve([]),
  ]);

  const detailsMap = new Map<string, any>();
  kanjis.forEach((k) => detailsMap.set(k.id, { ...k, type: "KANJI" }));
  hiraganas.forEach((h) => detailsMap.set(h.id, { ...h, type: "HIRAGANA" }));
  katakanas.forEach((k) => detailsMap.set(k.id, { ...k, type: "KATAKANA" }));
  vocabularies.forEach((v) => detailsMap.set(v.id, { ...v, type: "VOCABULARY" }));

  const result = reviewItems
    .map((item) => {
      const details = detailsMap.get(item.contentId);
      if (!details) return null;

      let mastery = "NEW";
      if (item.interval >= 21) mastery = "MASTERED";
      else if (item.interval > 0) mastery = "LEARNING";

      return {
        id: item.id,
        contentType: item.contentType,
        character: details.character || details.word || "Unknown",
        meaning: details.meaning || details.romaji || "Unknown",
        onyomi: details.onyomi || "",
        kunyomi: details.kunyomi || "",
        romaji: details.romaji || "",
        level: details.jlptLevel || "N5",
        mastery,
        interval: item.interval,
        nextReviewAt: item.nextReviewAt,
      };
    })
    .filter((k): k is NonNullable<typeof k> => k !== null);

  return result.filter((k) => {
    const matchesSearch =
      search === "" ||
      k.character.toLowerCase().includes(search.toLowerCase()) ||
      k.meaning.toLowerCase().includes(search.toLowerCase()) ||
      k.onyomi.toLowerCase().includes(search.toLowerCase()) ||
      k.kunyomi.toLowerCase().includes(search.toLowerCase()) ||
      k.romaji.toLowerCase().includes(search.toLowerCase());

    const matchesMastery = masteryFilter === "ALL" || k.mastery === masteryFilter;

    return matchesSearch && matchesMastery;
  });
}

/**
 * Fetch all Reviews Dashboard data (Daily Stats, Review Stats, and Reviewed Items library) in a single parallelized batch.
 * This resolves the performance bottleneck caused by sequential server actions and multiple Clerk/DB user lookups.
 */
export async function getReviewsDashboardData(timezoneOffset: number = 0) {
  const clerkUser = await currentUser();
  if (!clerkUser) return null;

  const dbUser = await prisma.user.findUnique({
    where: { clerkId: clerkUser.id },
  });
  if (!dbUser) return null;

  const userId = dbUser.id;

  const clientNow = new Date();
  const clientLocalTime = new Date(clientNow.getTime() - timezoneOffset * 60 * 1000);
  clientLocalTime.setHours(0, 0, 0, 0);
  const todayStart = new Date(clientLocalTime.getTime() + timezoneOffset * 60 * 1000);

  const oneYearAgo = new Date();
  oneYearAgo.setDate(oneYearAgo.getDate() - 365);
  oneYearAgo.setHours(0, 0, 0, 0);

  // Fetch all dashboard data concurrently
  const [
    todayReviewsCount,
    dueCount,
    learnedCount,
    streak,
    aggregateStats,
    masteredKanji,
    histories,
    reviewItems
  ] = await Promise.all([
    prisma.reviewHistory.count({
      where: { userId, createdAt: { gte: todayStart } },
    }),
    prisma.reviewItem.count({
      where: { userId, nextReviewAt: { lte: new Date() } },
    }),
    prisma.reviewItem.count({
      where: { userId },
    }),
    prisma.streak.findUnique({
      where: { userId },
    }),
    prisma.reviewItem.aggregate({
      where: { userId },
      _sum: { totalReviews: true, correctReviews: true },
    }),
    prisma.reviewItem.count({
      where: { userId, contentType: ContentType.KANJI, interval: { gte: 21 } },
    }),
    prisma.reviewHistory.findMany({
      where: { userId, createdAt: { gte: oneYearAgo } },
      select: { createdAt: true },
    }),
    prisma.reviewItem.findMany({
      where: { userId, contentType: { in: [ContentType.KANJI, ContentType.HIRAGANA, ContentType.KATAKANA, ContentType.VOCABULARY] } },
    })
  ]);

  // 1. Process daily stats
  const totalReviews = aggregateStats._sum.totalReviews || 0;
  const correctReviews = aggregateStats._sum.correctReviews || 0;
  const averageAccuracy = totalReviews > 0 ? (correctReviews / totalReviews) * 100 : 0;

  const dailyStats = {
    todayReviews: todayReviewsCount,
    cardsDue: dueCount,
    cardsLearned: learnedCount,
    currentStreak: streak?.currentStreak || 0,
    longestStreak: streak?.longestStreak || 0,
    averageAccuracy: Math.round(averageAccuracy * 10) / 10,
    masteredKanji,
    level: streak?.level || 1,
    totalXp: streak?.totalXp || 0,
    dailyGoal: streak?.dailyGoal || 20,
  };

  // 2. Process review stats (heatmap & chart)
  const heatmapData: Record<string, number> = {};
  histories.forEach((h) => {
    const localDate = new Date(h.createdAt.getTime() - timezoneOffset * 60 * 1000);
    const dateStr = localDate.toISOString().split("T")[0];
    heatmapData[dateStr] = (heatmapData[dateStr] || 0) + 1;
  });

  const weeklyChartData = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const localDate = new Date(d.getTime() - timezoneOffset * 60 * 1000);
    const dateStr = localDate.toISOString().split("T")[0];
    const formatter = new Intl.DateTimeFormat("en-US", { weekday: "short" });
    const label = formatter.format(d);
    return {
      date: dateStr,
      day: label,
      count: heatmapData[dateStr] || 0,
    };
  }).reverse();

  const levelInfo = getLevelInfo(streak?.totalXp || 0);
  const reviewStats = {
    heatmapData,
    weeklyChartData,
    levelInfo,
  };

  // 3. Hydrate the reviewed items (all types)
  const kanjiIds = reviewItems.filter((r) => r.contentType === ContentType.KANJI).map((r) => r.contentId);
  const hiraganaIds = reviewItems.filter((r) => r.contentType === ContentType.HIRAGANA).map((r) => r.contentId);
  const katakanaIds = reviewItems.filter((r) => r.contentType === ContentType.KATAKANA).map((r) => r.contentId);
  const vocabularyIds = reviewItems.filter((r) => r.contentType === ContentType.VOCABULARY).map((r) => r.contentId);

  const [kanjis, hiraganas, katakanas, vocabularies] = await Promise.all([
    kanjiIds.length > 0 ? prisma.kanji.findMany({ where: { id: { in: kanjiIds } } }) : Promise.resolve([]),
    hiraganaIds.length > 0 ? prisma.hiragana.findMany({ where: { id: { in: hiraganaIds } } }) : Promise.resolve([]),
    katakanaIds.length > 0 ? prisma.katakana.findMany({ where: { id: { in: katakanaIds } } }) : Promise.resolve([]),
    vocabularyIds.length > 0 ? prisma.vocabulary.findMany({ where: { id: { in: vocabularyIds } } }) : Promise.resolve([]),
  ]);

  const detailsMap = new Map<string, any>();
  kanjis.forEach((k) => detailsMap.set(k.id, { ...k, type: "KANJI" }));
  hiraganas.forEach((h) => detailsMap.set(h.id, { ...h, type: "HIRAGANA" }));
  katakanas.forEach((k) => detailsMap.set(k.id, { ...k, type: "KATAKANA" }));
  vocabularies.forEach((v) => detailsMap.set(v.id, { ...v, type: "VOCABULARY" }));

  const reviewedItems = reviewItems
    .map((item) => {
      const details = detailsMap.get(item.contentId);
      if (!details) return null;

      let mastery = "NEW";
      if (item.interval >= 21) mastery = "MASTERED";
      else if (item.interval > 0) mastery = "LEARNING";

      return {
        id: item.id,
        contentType: item.contentType,
        character: details.character || details.word || "Unknown",
        meaning: details.meaning || details.romaji || "Unknown",
        onyomi: details.onyomi || "",
        kunyomi: details.kunyomi || "",
        romaji: details.reading || details.romaji || "",
        level: details.jlptLevel || "N5",
        mastery,
        interval: item.interval,
        nextReviewAt: item.nextReviewAt,
      };
    })
    .filter((k): k is NonNullable<typeof k> => k !== null);

  return {
    dailyStats,
    reviewStats,
    reviewedItems,
  };
}
