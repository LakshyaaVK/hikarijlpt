"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { submitReview, skipCard } from "@/actions/reviews";
import { toast } from "sonner";

export interface SessionHistoryItem {
  id: string;
  card: any;
  rating: 1 | 2 | 3 | 4;
}

export function useReviewSession(initialItems: any[], initialStreak: number = 0) {
  const [queue, setQueue] = useState<any[]>(initialItems);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [sessionHistory, setSessionHistory] = useState<SessionHistoryItem[]>([]);
  const [xpEarned, setXpEarned] = useState(0);
  const [hitDailyGoal, setHitDailyGoal] = useState(false);
  const [levelUp, setLevelUp] = useState(false);
  const [newLevel, setNewLevel] = useState(1);
  const [streak, setStreak] = useState(initialStreak);
  const [isFinished, setIsFinished] = useState(false);

  // Time spent on the current card
  const cardTimeRef = useRef(0);

  const currentItem = queue[currentIndex];

  // Timer interval
  useEffect(() => {
    if (isPaused || isFinished || queue.length === 0) return;

    const interval = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
      cardTimeRef.current += 1;
    }, 1000);

    return () => clearInterval(interval);
  }, [isPaused, isFinished, queue]);

  const handleReveal = useCallback(() => {
    if (isFinished || isPaused) return;
    setIsRevealed(true);
  }, [isFinished, isPaused]);

  const handleRate = useCallback(async (rating: 1 | 2 | 3 | 4) => {
    if (isFinished || isPaused || !currentItem) return;

    const timeTakenOnCard = cardTimeRef.current;
    cardTimeRef.current = 0; // reset

    const targetItemId = currentItem.id;
    const targetItem = currentItem;

    // 1. Transition to next card instantly (Optimistic UI)
    if (currentIndex < queue.length - 1) {
      setIsRevealed(false);
      setCurrentIndex((prev) => prev + 1);
    } else {
      setIsFinished(true);
    }

    // Predict and apply XP locally for instant feedback
    const predictedXp = rating === 1 ? 2 : rating === 2 ? 5 : rating === 3 ? 10 : 15;
    setXpEarned((prev) => prev + predictedXp);

    // Track session history
    setSessionHistory((prev) => [
      ...prev,
      { id: targetItemId, card: targetItem, rating },
    ]);

    // 2. Fire server action in the background (Non-blocking)
    const timezoneOffset = new Date().getTimezoneOffset();
    submitReview(targetItemId, rating, timeTakenOnCard, timezoneOffset)
      .then((result) => {
        // Sync any server triggers (e.g. daily goals, levels)
        if (result.hitDailyGoal) setHitDailyGoal(true);
        if (result.levelUp) {
          setLevelUp(true);
          setNewLevel(result.newLevel);
        }
        if (result.streak !== undefined) {
          setStreak(result.streak);
        }
      })
      .catch((error) => {
        console.error("Failed to sync review:", error);
        toast.error("Offline or sync error. Review saved locally.");
      });
  }, [currentIndex, queue, currentItem, isFinished, isPaused]);

  const handleSkip = useCallback(async () => {
    if (isSubmitting || isFinished || isPaused || !currentItem) return;
    setIsSubmitting(true);

    try {
      await skipCard(currentItem.id);
      
      // Rearrange local queue: move current item to the end
      const updatedQueue = [...queue];
      const [skippedItem] = updatedQueue.splice(currentIndex, 1);
      updatedQueue.push(skippedItem);

      setQueue(updatedQueue);
      setIsRevealed(false);
      cardTimeRef.current = 0; // reset
      toast.info("Card moved to the end of the session");
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Failed to skip card.");
    } finally {
      setIsSubmitting(false);
    }
  }, [currentIndex, queue, currentItem, isSubmitting, isFinished, isPaused]);

  // Navigate back/forward in history (read-only view of answered cards)
  const handleNavigate = useCallback((direction: "back" | "forward") => {
    if (isPaused || isFinished) return;

    if (direction === "back") {
      if (currentIndex > 0) {
        setCurrentIndex((prev) => prev - 1);
        setIsRevealed(true); // Always reveal past cards
      }
    } else {
      if (currentIndex < queue.length - 1) {
        setCurrentIndex((prev) => prev + 1);
        // If we go forward and it's a card we haven't reviewed yet in this view, reset reveal
        const hasReviewedNext = sessionHistory.some(h => h.id === queue[currentIndex + 1].id);
        setIsRevealed(hasReviewedNext);
      }
    }
  }, [currentIndex, queue, isPaused, isFinished, sessionHistory]);

  const handleTogglePause = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  // Keyboard Shortcuts handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isFinished || isPaused) return;

      // Ignore if user is typing in an input
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }

      switch (e.code) {
        case "Space":
          e.preventDefault();
          if (!isRevealed) {
            handleReveal();
          }
          break;
        case "Digit1":
        case "Numpad1":
          if (isRevealed) handleRate(1);
          break;
        case "Digit2":
        case "Numpad2":
          if (isRevealed) handleRate(2);
          break;
        case "Digit3":
        case "Numpad3":
          if (isRevealed) handleRate(3);
          break;
        case "Digit4":
        case "Numpad4":
          if (isRevealed) handleRate(4);
          break;
        case "ArrowLeft":
          handleNavigate("back");
          break;
        case "ArrowRight":
          handleNavigate("forward");
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isRevealed, handleReveal, handleRate, handleNavigate, isFinished, isPaused]);

  return {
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
  };
}
