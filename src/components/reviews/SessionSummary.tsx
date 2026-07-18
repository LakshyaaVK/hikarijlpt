"use client";

import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Trophy, ArrowLeft, Zap, Flame, Award, BarChart2 } from "lucide-react";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";

interface SessionSummaryProps {
  xpEarned: number;
  hitDailyGoal: boolean;
  levelUp: boolean;
  newLevel: number;
  streak: number;
  history: Array<{ id: string; rating: number }>;
  continueUrl?: string;
}

export function SessionSummary({
  xpEarned,
  hitDailyGoal,
  levelUp,
  newLevel,
  streak,
  history,
  continueUrl,
}: SessionSummaryProps) {
  const router = useRouter();

  // Trigger confetti if daily goal is met or leveled up
  useEffect(() => {
    if (hitDailyGoal || levelUp) {
      const duration = 2.5 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };

      const randomInRange = (min: number, max: number) => {
        return Math.random() * (max - min) + min;
      };

      const interval: any = setInterval(() => {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        // Confetti from two sides
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
      }, 250);

      return () => clearInterval(interval);
    }
  }, [hitDailyGoal, levelUp]);

  // Calculate rating distribution
  const total = history.length;
  const ratingCounts = history.reduce(
    (acc, curr) => {
      acc[curr.rating] = (acc[curr.rating] || 0) + 1;
      return acc;
    },
    { 1: 0, 2: 0, 3: 0, 4: 0 } as Record<number, number>
  );

  const getPercent = (count: number) => {
    if (total === 0) return 0;
    return Math.round((count / total) * 100);
  };

  const againPercent = getPercent(ratingCounts[1]);
  const hardPercent = getPercent(ratingCounts[2]);
  const goodPercent = getPercent(ratingCounts[3]);
  const easyPercent = getPercent(ratingCounts[4]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center max-w-xl mx-auto py-8 px-4 space-y-8">
      {/* Trophy / Level Up Banner */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", bounce: 0.5, duration: 0.8 }}
        className={`h-32 w-32 rounded-3xl flex items-center justify-center shadow-2xl relative ${
          levelUp
            ? "bg-gradient-to-br from-yellow-500 to-amber-500 shadow-yellow-500/20"
            : "bg-gradient-to-br from-matcha to-matcha/50 shadow-matcha/30"
        }`}
      >
        {levelUp ? (
          <Award className="h-16 w-16 text-white animate-bounce" />
        ) : (
          <Trophy className="h-16 w-16 text-white" />
        )}
        {levelUp && (
          <span className="absolute -top-3 -right-3 bg-primary text-primary-foreground font-black text-sm px-2.5 py-1 rounded-full border-2 border-background animate-pulse">
            Lvl {newLevel}
          </span>
        )}
      </motion.div>

      {/* Main heading */}
      <div className="space-y-2">
        <h2 className="text-4xl font-black tracking-tight text-foreground">
          {levelUp ? "Level Up!" : "Session Complete!"}
        </h2>
        <p className="text-muted-foreground text-lg">
          You studied <span className="font-bold text-foreground">{total}</span> cards and cleared your queue.
        </p>
      </div>

      {/* Gamification Stats */}
      <div className="grid grid-cols-2 gap-4 w-full">
        {/* XP Gained */}
        <div className="bg-card border border-border/40 p-5 rounded-2xl flex items-center gap-4 shadow-sm">
          <div className="h-11 w-11 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Zap className="h-5 w-5 text-primary" />
          </div>
          <div className="text-left">
            <p className="text-2xl font-bold text-foreground">+{xpEarned} XP</p>
            <p className="text-xs text-muted-foreground font-medium">Points Earned</p>
          </div>
        </div>

        {/* Study Streak */}
        <div className="bg-card border border-border/40 p-5 rounded-2xl flex items-center gap-4 shadow-sm">
          <div className="h-11 w-11 rounded-xl bg-orange-500/10 flex items-center justify-center flex-shrink-0">
            <Flame className="h-5 w-5 text-orange-500 animate-pulse" />
          </div>
          <div className="text-left">
            <p className="text-2xl font-bold text-foreground">{streak} Days</p>
            <p className="text-xs text-muted-foreground font-medium">Active Streak</p>
          </div>
        </div>
      </div>

      {/* Daily Goal Alert */}
      {hitDailyGoal && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 p-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2"
        >
          🎉 Daily Goal Met! (20 reviews complete) +50 XP Bonus Awarded
        </motion.div>
      )}

      {/* Score Breakdown (SRS Ratings) */}
      <div className="bg-card border border-border/40 p-6 rounded-3xl w-full text-left space-y-4">
        <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
          <BarChart2 className="h-4 w-4" /> Rating Breakdown
        </h3>
        
        <div className="space-y-3">
          {/* Again */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold text-muted-foreground">
              <span className="text-destructive">Again ({ratingCounts[1]})</span>
              <span>{againPercent}%</span>
            </div>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-destructive rounded-full" style={{ width: `${againPercent}%` }} />
            </div>
          </div>

          {/* Hard */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold text-muted-foreground">
              <span className="text-amber-500">Hard ({ratingCounts[2]})</span>
              <span>{hardPercent}%</span>
            </div>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-amber-500 rounded-full" style={{ width: `${hardPercent}%` }} />
            </div>
          </div>

          {/* Good */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold text-muted-foreground">
              <span className="text-matcha">Good ({ratingCounts[3]})</span>
              <span>{goodPercent}%</span>
            </div>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-matcha rounded-full" style={{ width: `${goodPercent}%` }} />
            </div>
          </div>

          {/* Easy */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold text-muted-foreground">
              <span className="text-primary">Easy ({ratingCounts[4]})</span>
              <span>{easyPercent}%</span>
            </div>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full" style={{ width: `${easyPercent}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Continue Controls */}
      <div className="w-full pt-4 space-y-3">
        {continueUrl && (
          <Button
            onClick={() => {
              router.push(continueUrl);
              // Force next.js to refresh page data
              router.refresh();
            }}
            size="lg"
            className="w-full h-14 rounded-2xl text-lg font-bold shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            Continue Reviewing
          </Button>
        )}
        <Button
          onClick={() => router.push("/reviews")}
          size="lg"
          variant="outline"
          className="w-full h-14 rounded-2xl text-lg font-bold shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all border-border/40 hover:bg-muted"
        >
          <ArrowLeft className="mr-2 h-5 w-5" /> Back to Dashboard
        </Button>
      </div>
    </div>
  );
}
