"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FlashcardItem } from "./FlashcardDeck";
import { Button } from "@/components/ui/button";
import { Trophy, RefreshCcw, ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { completeUnit } from "@/actions/progress";
import { Progress } from "@/components/ui/progress";
import { playCorrectSound, playWrongSound } from "@/lib/audio";

interface FinalQuizClientProps {
  unitId: string;
  unitSlug: string;
  items: FlashcardItem[];
}

// Helper: determine the quiz answer field for an item
function getAnswerText(item: FlashcardItem): string | undefined {
  if (item.secondaryText) return item.secondaryText;
  if (item.meaning && item.meaning !== "N/A") return item.meaning;
  return undefined;
}

export function FinalQuizClient({ unitId, unitSlug, items }: FinalQuizClientProps) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isWrong, setIsWrong] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  const currentItem = items[currentIndex];

  // Detect whether this is a kanji quiz
  const isKanjiQuiz = useMemo(() => {
    return items.some((i) => !i.secondaryText && (i.onyomi || i.kunyomi));
  }, [items]);

  const correctAnswer = currentItem ? getAnswerText(currentItem) : undefined;

  const options = useMemo(() => {
    if (!currentItem || isFinished || !correctAnswer) return [];
    
    // Generate 3 random wrong distractors from ALL items
    const distractors = items
      .filter((i) => i.id !== currentItem.id)
      .map((i) => getAnswerText(i))
      .filter((text): text is string => !!text && text !== correctAnswer)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);
      
    const allOptions = [correctAnswer, ...distractors];
    return allOptions
      .filter((opt): opt is string => !!opt)
      .sort(() => 0.5 - Math.random());
  }, [currentItem, items, isFinished, correctAnswer]);

  const handleSelect = (answer: string) => {
    if (selectedAnswer || isFinished) return; 

    if (answer === correctAnswer) {
      setSelectedAnswer(answer);
      setIsWrong(false);
      setScore(s => s + 1);
      playCorrectSound();
      
      setTimeout(() => {
        advance();
      }, 800);
    } else {
      setSelectedAnswer(answer);
      setIsWrong(true);
      playWrongSound();
      
      setTimeout(() => {
        advance();
      }, 1200);
    }
  };

  const advance = () => {
    setSelectedAnswer(null);
    setIsWrong(false);
    if (currentIndex < items.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setIsFinished(true);
    }
  };

  const passThreshold = Math.ceil(items.length * 0.8);
  const isPassed = score >= passThreshold;

  const handleFinish = async () => {
    if (isPassed) {
      try {
        setIsCompleting(true);
        await completeUnit(unitId);
        router.push("/learn");
      } catch (error) {
        console.error(error);
        setIsCompleting(false);
      }
    } else {
      // Retry
      setCurrentIndex(0);
      setScore(0);
      setIsFinished(false);
    }
  };

  if (isFinished) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center space-y-8">
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", bounce: 0.5 }}
          className={`h-32 w-32 rounded-3xl flex items-center justify-center shadow-2xl ${
            isPassed 
              ? "bg-gradient-to-br from-matcha to-matcha/50 shadow-matcha/30" 
              : "bg-gradient-to-br from-destructive to-destructive/50 shadow-destructive/30"
          }`}
        >
          {isPassed ? (
            <Trophy className="h-16 w-16 text-primary-foreground" />
          ) : (
            <XCircle className="h-16 w-16 text-primary-foreground" />
          )}
        </motion.div>

        <div className="space-y-4">
          <h2 className="text-5xl font-black">{isPassed ? "Unit Mastered!" : "Almost There"}</h2>
          <p className="text-xl text-muted-foreground">
            You scored <span className={`font-bold ${isPassed ? "text-matcha" : "text-destructive"}`}>{score}</span> out of {items.length} ({Math.round((score / items.length) * 100)}%)
          </p>
          <p className="text-muted-foreground max-w-md mx-auto">
            {isPassed 
              ? "Incredible! You have passed the 80% requirement and unlocked the next phase." 
              : "You need 80% to pass. Review your mistakes and try again when you're ready."}
          </p>
        </div>

        <Button 
          size="lg" 
          onClick={handleFinish} 
          disabled={isCompleting}
          className={`h-14 px-10 text-lg shadow-xl rounded-full font-bold transition-all hover:scale-105 active:scale-95 ${
            isPassed ? "shadow-primary/25" : ""
          }`}
          variant={isPassed ? "default" : "secondary"}
        >
          {isCompleting ? "Unlocking Next Phase..." : isPassed ? "Continue to Path" : "Retry Exam"}
          {isPassed ? <ArrowRight className="ml-2 h-6 w-6" /> : <RefreshCcw className="ml-2 h-5 w-5" />}
        </Button>
      </div>
    );
  }

  if (!currentItem) return null;

  const quizPrompt = isKanjiQuiz ? "Select the correct meaning" : "Select the correct reading";

  return (
    <div className="max-w-xl mx-auto py-12 px-4 space-y-12">
      {/* Header */}
      <div className="text-center space-y-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight mb-2">Final Exam</h1>
          <p className="text-muted-foreground font-medium uppercase tracking-widest text-sm">Question {currentIndex + 1} of {items.length}</p>
        </div>
        <Progress value={(currentIndex / items.length) * 100} className="h-2 bg-primary/10" />
      </div>

      {/* Quiz Card */}
      <div className="relative">
        {/* Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/10 blur-[100px] rounded-full pointer-events-none -z-10" />

        <div className="bg-background/60 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-10 text-center shadow-[0_8px_32px_rgba(0,0,0,0.12)] relative overflow-hidden">
          
          <AnimatePresence mode="popLayout">
            {selectedAnswer === correctAnswer && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-matcha/90 backdrop-blur-md flex flex-col items-center justify-center z-10 text-primary-foreground"
              >
                <CheckCircle2 className="h-24 w-24 mb-6 drop-shadow-lg" />
                <p className="text-4xl font-black tracking-wider drop-shadow-md">CORRECT</p>
              </motion.div>
            )}
            {isWrong && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-destructive/90 backdrop-blur-md flex flex-col items-center justify-center z-10 text-primary-foreground"
              >
                <XCircle className="h-24 w-24 mb-6 drop-shadow-lg" />
                <p className="text-4xl font-black tracking-wider drop-shadow-md">INCORRECT</p>
                <p className="text-xl font-bold mt-4 bg-black/20 px-6 py-2 rounded-full">It was: {correctAnswer}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <p className="text-sm text-muted-foreground font-medium mb-4">{quizPrompt}</p>

          <h3 className="text-[8rem] font-black jp-text text-foreground leading-none drop-shadow-2xl mb-12">
            {currentItem.primaryText}
          </h3>
          
          <div className="grid grid-cols-2 gap-4">
            {options.map((opt) => (
              <Button
                key={opt}
                variant="outline"
                size="lg"
                className={`h-20 text-2xl font-bold ${isKanjiQuiz ? "capitalize tracking-wide" : "uppercase tracking-widest"} border-white/10 bg-white/5 hover:bg-primary/20 hover:text-primary transition-all duration-300 rounded-2xl
                  ${selectedAnswer === opt && opt !== correctAnswer ? "border-destructive text-destructive bg-destructive/10" : ""}
                `}
                onClick={() => handleSelect(opt)}
                disabled={!!selectedAnswer}
              >
                {opt}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}