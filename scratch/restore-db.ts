import { prisma } from "../src/lib/prisma";
import fs from "fs";
import path from "path";

async function restore() {
  const backupPath = path.join(__dirname, "backup.json");
  if (!fs.existsSync(backupPath)) {
    console.error("Backup file not found!");
    process.exit(1);
  }

  const backupData = JSON.parse(fs.readFileSync(backupPath, "utf8"));
  const { users, streaks, reviewItems, histories } = backupData;

  console.log("Restoring users...");
  for (const u of users) {
    await prisma.user.upsert({
      where: { id: u.id },
      update: {
        clerkId: u.clerkId,
        email: u.email,
        displayName: u.displayName,
        avatarUrl: u.avatarUrl,
        role: u.role,
        currentLevel: u.currentLevel,
        onboardingDone: u.onboardingDone,
      },
      create: {
        id: u.id,
        clerkId: u.clerkId,
        email: u.email,
        displayName: u.displayName,
        avatarUrl: u.avatarUrl,
        role: u.role,
        currentLevel: u.currentLevel,
        onboardingDone: u.onboardingDone,
        createdAt: new Date(u.createdAt),
        updatedAt: new Date(u.updatedAt),
      },
    });
  }

  console.log("Restoring streaks...");
  for (const s of streaks) {
    await prisma.streak.upsert({
      where: { id: s.id },
      update: {
        currentStreak: s.currentStreak,
        longestStreak: s.longestStreak,
        lastStudyDate: s.lastStudyDate ? new Date(s.lastStudyDate) : null,
        totalXp: s.totalXp,
        level: s.level,
        dailyGoal: s.dailyGoal,
        todayReviews: s.todayReviews,
        todayDate: s.todayDate ? new Date(s.todayDate) : null,
      },
      create: {
        id: s.id,
        userId: s.userId,
        currentStreak: s.currentStreak,
        longestStreak: s.longestStreak,
        lastStudyDate: s.lastStudyDate ? new Date(s.lastStudyDate) : null,
        totalXp: s.totalXp,
        level: s.level,
        dailyGoal: s.dailyGoal,
        todayReviews: s.todayReviews,
        todayDate: s.todayDate ? new Date(s.todayDate) : null,
      },
    });
  }

  console.log("Restoring review items...");
  for (const r of reviewItems) {
    await prisma.reviewItem.upsert({
      where: { id: r.id },
      update: {
        easeFactor: r.easeFactor,
        interval: r.interval,
        repetitions: r.repetitions,
        nextReviewAt: new Date(r.nextReviewAt),
        lastReviewedAt: r.lastReviewedAt ? new Date(r.lastReviewedAt) : null,
        lastResult: r.lastResult,
        totalReviews: r.totalReviews,
        correctReviews: r.correctReviews,
      },
      create: {
        id: r.id,
        userId: r.userId,
        contentType: r.contentType,
        contentId: r.contentId,
        easeFactor: r.easeFactor,
        interval: r.interval,
        repetitions: r.repetitions,
        difficulty: 0,
        stability: 0,
        state: 0,
        lapses: 0,
        nextReviewAt: new Date(r.nextReviewAt),
        lastReviewedAt: r.lastReviewedAt ? new Date(r.lastReviewedAt) : null,
        lastResult: r.lastResult,
        totalReviews: r.totalReviews,
        correctReviews: r.correctReviews,
        createdAt: new Date(r.createdAt),
        updatedAt: new Date(r.updatedAt),
      },
    });
  }

  console.log("Restoring review histories...");
  for (const h of histories) {
    await prisma.reviewHistory.upsert({
      where: { id: h.id },
      update: {
        rating: h.rating,
        easeFactor: h.easeFactor,
        interval: h.interval,
        timeTaken: h.timeTaken,
      },
      create: {
        id: h.id,
        userId: h.userId,
        contentType: h.contentType,
        contentId: h.contentId,
        rating: h.rating,
        easeFactor: h.easeFactor,
        interval: h.interval,
        timeTaken: h.timeTaken,
        createdAt: new Date(h.createdAt),
      },
    });
  }

  console.log("Restore complete!");
}

restore().catch((e) => {
  console.error(e);
  process.exit(1);
});
