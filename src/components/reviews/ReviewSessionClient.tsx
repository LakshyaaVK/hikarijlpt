"use client";

import React from "react";
import { useReviewSession } from "@/hooks/useReviewSession";
import { ReviewCard } from "./ReviewCard";
import { ReviewRatingButtons } from "./ReviewRatingButtons";
import { SessionSummary } from "./SessionSummary";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Play, 
  Pause, 
  ChevronLeft, 
  ChevronRight, 
  SkipForward, 
  Clock, 
  ArrowLeft,
  Keyboard
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";

interface ReviewSessionClientProps {
  initialItems: any[];
  initialStreak?: number;
}

// Format time utility (e.g. 75 seconds -> "01:15")
function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export default function ReviewSessionClient({ initialItems, initialStreak = 0 }: ReviewSessionClientProps) {
  const router = useRouter();
  
  const {
    queue,
    currentItem,
    currentIndex,
    isRevealed,
    isSubmitting,
    isPaused,
    elapsedTime,
    xpEarned,
    hitDailyGoal,
    levelUp,
    newLevel,
    isFinished,
    streak,
    sessionHistory,
    handleReveal,
    handleRate,
    handleSkip,
    handleNavigate,
    handleTogglePause,
  } = useReviewSession(initialItems, initialStreak);

  // If no items are due
  if (initialItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6 max-w-md mx-auto py-12">
        <div className="text-6xl">🎉</div>
        <h2 className="text-3xl font-bold">All caught up!</h2>
        <p className="text-muted-foreground">
          No cards due for review at the moment. Keep learning and check back later!
        </p>
        <Button onClick={() => router.push("/reviews")} size="lg" className="rounded-full font-bold">
          Back to Reviews
        </Button>
      </div>
    );
  }

  // End of session summary
  if (isFinished) {
    // Generate the continue URL (carrying over the current search parameters)
    const continueUrl = typeof window !== "undefined" && window.location.search 
      ? `/reviews/session${window.location.search}`
      : "/reviews/session";

    return (
      <SessionSummary
        xpEarned={xpEarned}
        hitDailyGoal={hitDailyGoal}
        levelUp={levelUp}
        newLevel={newLevel}
        streak={streak}
        history={sessionHistory}
        continueUrl={continueUrl}
      />
    );
  }

  const progressValue = ((currentIndex) / queue.length) * 100;
  const cardsRemaining = queue.length - currentIndex;

  return (
    <div className="w-full max-w-2xl mx-auto py-4 px-4 space-y-8 min-h-[85vh] flex flex-col justify-between">
      
      {/* Session HUD (Top Bar) */}
      <div className="space-y-4">
        {/* Back and Title */}
        <div className="flex justify-between items-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/reviews")}
            className="text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> Exit
          </Button>

          {/* Timer and Pause Toggle */}
          <div className="flex items-center gap-4 bg-muted/30 border border-border/20 px-4 py-1.5 rounded-full backdrop-blur-sm select-none">
            <div className="flex items-center gap-1.5 text-sm font-bold text-foreground/90">
              <Clock className="h-4 w-4 text-primary" />
              <span>{formatTime(elapsedTime)}</span>
            </div>
            
            <button
              onClick={handleTogglePause}
              className="p-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
              aria-label={isPaused ? "Resume Session" : "Pause Session"}
            >
              {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* HUD Progress details */}
        <div className="space-y-2 select-none">
          <div className="flex justify-between text-xs font-bold text-muted-foreground uppercase tracking-widest">
            <span>Progress: {currentIndex + 1} / {queue.length}</span>
            <span>{cardsRemaining} Remaining</span>
          </div>
          <Progress value={progressValue} className="h-2 rounded-full bg-primary/10" />
        </div>
      </div>

      {/* Main Review Area */}
      <div className="relative flex-1 flex items-center justify-center py-6">
        <AnimatePresence mode="wait">
          {isPaused ? (
            /* PAUSED OVERLAY */
            <motion.div
              key="paused"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute inset-0 bg-background/85 backdrop-blur-md rounded-[2.5rem] border border-border/30 flex flex-col items-center justify-center p-8 text-center space-y-6 z-20 min-h-[460px] w-full max-w-xl mx-auto shadow-2xl"
            >
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                <Pause className="h-8 w-8 text-primary animate-pulse" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black">Session Paused</h3>
                <p className="text-sm text-muted-foreground max-w-xs">
                  Review timer is frozen. Click resume when you are ready to continue.
                </p>
              </div>
              <Button onClick={handleTogglePause} size="lg" className="rounded-full font-bold px-8 shadow-lg shadow-primary/20">
                <Play className="mr-2 h-5 w-5" /> Resume Review
              </Button>
            </motion.div>
          ) : (
            /* ACTIVE CARD CARD */
            currentItem && (
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="w-full"
              >
                <ReviewCard
                  item={currentItem}
                  isRevealed={isRevealed}
                  onReveal={handleReveal}
                />
              </motion.div>
            )
          )}
        </AnimatePresence>
      </div>

      {/* Session Controls / Ratings Bar */}
      <div className="space-y-4">
        <AnimatePresence mode="wait">
          {!isRevealed ? (
            /* FRONT CARD CONTROLS: SHOW ANSWER & SKIP */
            <motion.div
              key="front-controls"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full max-w-xl mx-auto flex gap-3"
            >
              <Button
                onClick={handleReveal}
                disabled={isPaused || isSubmitting}
                className="flex-1 h-14 rounded-2xl text-lg font-bold shadow-lg"
              >
                Show Answer
              </Button>

              <Button
                onClick={handleSkip}
                variant="outline"
                disabled={isPaused || isSubmitting}
                className="h-14 w-14 rounded-2xl flex-shrink-0"
                aria-label="Skip Card"
              >
                <SkipForward className="h-5 w-5 text-muted-foreground hover:text-foreground" />
              </Button>
            </motion.div>
          ) : (
            /* BACK CARD CONTROLS: SRS RATINGS */
            <motion.div
              key="back-controls"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full"
            >
              <ReviewRatingButtons
                nextIntervals={currentItem.nextIntervals}
                onRate={handleRate}
                disabled={isPaused || isSubmitting}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Secondary controls (History navigation & Keyboard shortcuts hint) */}
        <div className="flex justify-between items-center w-full max-w-xl mx-auto px-2 text-xs font-semibold text-muted-foreground select-none">
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleNavigate("back")}
              disabled={currentIndex === 0 || isPaused}
              className="h-8 px-2 hover:bg-muted"
            >
              <ChevronLeft className="h-4 w-4 mr-1" /> Back
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleNavigate("forward")}
              disabled={currentIndex === queue.length - 1 || isPaused}
              className="h-8 px-2 hover:bg-muted"
            >
              Next <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>

          <div className="flex items-center gap-1.5 opacity-60">
            <Keyboard className="h-3.5 w-3.5" />
            <span>Shortcuts enabled</span>
          </div>
        </div>
      </div>
    </div>
  );
}
