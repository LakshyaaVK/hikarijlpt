/**
 * Gamification System for Hikari
 * Calculates XP, levels, daily goals, streaks, and titles.
 */

export const XP_REWARDS = {
  AGAIN: 2,
  HARD: 5,
  GOOD: 10,
  EASY: 15,
  DAILY_GOAL_BONUS: 50,
} as const;

export interface LevelInfo {
  level: number;
  title: string;
  xpInCurrentLevel: number;
  xpForNextLevel: number;
  progressPercent: number;
  currentLevelXpStart: number;
  nextLevelXpStart: number;
}

/**
 * Calculates level details from total XP.
 * Formula: level = floor(sqrt(totalXP / 100)) + 1
 */
export function getLevelInfo(totalXp: number): LevelInfo {
  const level = Math.floor(Math.sqrt(totalXp / 100)) + 1;
  const currentLevelXpStart = 100 * Math.pow(level - 1, 2);
  const nextLevelXpStart = 100 * Math.pow(level, 2);
  const xpInCurrentLevel = totalXp - currentLevelXpStart;
  const xpForNextLevel = nextLevelXpStart - currentLevelXpStart;
  const progressPercent = xpForNextLevel > 0 
    ? Math.min(100, Math.max(0, Math.floor((xpInCurrentLevel / xpForNextLevel) * 100))) 
    : 100;

  let title = "Beginner";
  if (level >= 35) {
    title = "Sage";
  } else if (level >= 20) {
    title = "Master";
  } else if (level >= 10) {
    title = "Scholar";
  } else if (level >= 5) {
    title = "Apprentice";
  }

  return {
    level,
    title,
    xpInCurrentLevel,
    xpForNextLevel,
    progressPercent,
    currentLevelXpStart,
    nextLevelXpStart,
  };
}

/**
 * Determine if a study streak has milestone rewards.
 * Returns XP reward amount if milestone is hit, otherwise 0.
 */
export function getStreakMilestoneBonus(streakDays: number): number {
  if (streakDays === 100) return 2000;
  if (streakDays === 30) return 500;
  if (streakDays === 7) return 100;
  return 0;
}
