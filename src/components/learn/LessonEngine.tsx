"use client";

import { useState } from "react";
import { FlashcardItem } from "./FlashcardDeck";
import FlashcardDeck from "./FlashcardDeck";
import { MiniQuiz } from "./MiniQuiz";
import { useRouter } from "next/navigation";
import { completeChapter } from "@/actions/progress";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ArrowLeft, ArrowRight } from "lucide-react";

export interface LessonSection {
  title: string;
  items: FlashcardItem[];
}

interface LessonEngineProps {
  unitId: string;
  unitSlug: string;
  unitTitle: string;
  chapterIndex: number;
  sections: LessonSection[];
  isAlreadyCompleted?: boolean;
}

export function LessonEngine({ unitId, unitSlug, unitTitle, chapterIndex, sections, isAlreadyCompleted = false }: LessonEngineProps) {
  const router = useRouter();
  // Since sections only has 1 chapter now, we just use the first one
  const currentSection = sections[0];
  
  const [phase, setPhase] = useState<"LEARN" | "QUIZ" | "CHAPTER_COMPLETE">("LEARN");
  const [isCompleting, setIsCompleting] = useState(false);

  // We need all Kana for distractors in the MiniQuiz, but right now we only passed this chapter's 5 items.
  // The MiniQuiz has a fallback generator if allItems is too small, so it's fine to pass just these.
  const allItems = currentSection.items;

  const handleFlashcardsDone = () => {
    if (isAlreadyCompleted) {
      setPhase("CHAPTER_COMPLETE");
    } else {
      setPhase("QUIZ");
    }
  };

  const handleQuizPassed = () => {
    setPhase("CHAPTER_COMPLETE");
  };

  const handleFinishChapter = async () => {
    try {
      setIsCompleting(true);
      await completeChapter(unitId, chapterIndex);
      router.push(`/learn/${unitSlug}`);
    } catch (error) {
      console.error(error);
      setIsCompleting(false);
    }
  };

  if (!currentSection) return null;

  return (
    <div className="w-full relative">
      {/* Dynamic Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] pointer-events-none -z-10" />

      {/* Header */}
      <div className="mb-12 flex items-center justify-between max-w-2xl mx-auto px-4">
        <Button variant="ghost" size="sm" onClick={() => router.push(`/learn/${unitSlug}`)} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="mr-2 h-4 w-4" /> Exit
        </Button>
        <div className="flex flex-col items-end">
          <span className="text-sm font-bold tracking-widest text-primary uppercase">{unitTitle}</span>
          <span className="text-xs text-muted-foreground font-medium">
            Chapter {chapterIndex + 1}
          </span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {phase === "LEARN" && (
          <motion.div
            key="learn"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <FlashcardDeck
              unitId={unitId}
              unitTitle={currentSection.title}
              items={currentSection.items}
              onComplete={handleFlashcardsDone}
              isVocab={unitSlug.includes("vocabulary")}
            />
          </motion.div>
        )}

        {phase === "QUIZ" && (
          <motion.div
            key="quiz"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.5, ease: "backOut" }}
          >
            <MiniQuiz
              items={currentSection.items}
              allSectionItems={allItems}
              onPass={handleQuizPassed}
              isVocab={unitSlug.includes("vocabulary")}
            />
          </motion.div>
        )}

        {phase === "CHAPTER_COMPLETE" && (
          <motion.div
            key="complete"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center min-h-[50vh] space-y-8 text-center"
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", bounce: 0.6, duration: 0.8 }}
              className="h-32 w-32 rounded-3xl bg-gradient-to-br from-matcha to-matcha/50 shadow-2xl shadow-matcha/30 flex items-center justify-center border-4 border-background"
            >
              <CheckCircle2 className="h-16 w-16 text-primary-foreground" />
            </motion.div>
            
            <div className="space-y-2">
              <h2 className="text-4xl font-black tracking-tight">Chapter Passed!</h2>
              <p className="text-lg text-muted-foreground max-w-md mx-auto">
                Excellent work. You've mastered these characters. Keep your momentum going!
              </p>
            </div>

            <Button 
              size="lg" 
              onClick={handleFinishChapter} 
              disabled={isCompleting} 
              className="mt-8 h-14 px-10 text-lg shadow-xl shadow-primary/25 rounded-full font-bold transition-all hover:scale-105 active:scale-95"
            >
              {isCompleting ? "Saving progress..." : "Continue"} <ArrowRight className="ml-2 h-6 w-6" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}