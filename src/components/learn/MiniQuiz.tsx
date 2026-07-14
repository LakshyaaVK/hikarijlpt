"use client";

import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FlashcardItem } from "./FlashcardDeck";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle } from "lucide-react";
import { playCorrectSound, playWrongSound, playJapaneseAudio, getBestReading } from "@/lib/audio";

interface MiniQuizProps {
  items: FlashcardItem[];
  allSectionItems: FlashcardItem[]; // For generating distractors
  onPass: () => void;
  isVocab?: boolean;
}

// Helper: determine the quiz answer field for an item
// Vocab items → quiz on English meaning
// Kanji items have onyomi/kunyomi → quiz on meaning
// Kana items have secondaryText (romaji) → quiz on that
function getAnswerText(item: FlashcardItem, isVocab: boolean): string | undefined {
  if (isVocab) {
    // For vocabulary, the answer is always the English meaning
    if (item.meaning && item.meaning !== "N/A") return item.meaning;
    return undefined;
  }
  if (item.secondaryText) return item.secondaryText;
  if (item.meaning && item.meaning !== "N/A") return item.meaning;
  return undefined;
}

export function MiniQuiz({ items, allSectionItems, onPass, isVocab = false }: MiniQuizProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isWrong, setIsWrong] = useState(false);
  
  const currentItem = items[currentIndex];

  // Autoplay audio on question change
  useEffect(() => {
    if (currentItem) {
      const textToPlay = getBestReading(currentItem);
      if (textToPlay) {
        playJapaneseAudio(textToPlay);
      }
    }
  }, [currentIndex, currentItem]);

  // Detect whether this is a kanji quiz (items have meaning but no secondaryText)
  const isKanjiQuiz = useMemo(() => {
    return !isVocab && items.some((i) => !i.secondaryText && (i.onyomi || i.kunyomi));
  }, [items, isVocab]);

  const correctAnswer = currentItem ? getAnswerText(currentItem, isVocab) : undefined;

  const options = useMemo(() => {
    if (!currentItem || !correctAnswer) return [];
    
    // Generate 3 random wrong distractors using the same answer field
    const distractors = allSectionItems
      .filter((i) => i.id !== currentItem.id)
      .map((i) => getAnswerText(i, isVocab))
      .filter((text): text is string => !!text && text !== correctAnswer)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);
      
    // If not enough distractors, pad with contextual fallbacks
    const fallback = isVocab
      ? ["to eat", "to drink", "station", "teacher", "morning", "beautiful", "small", "new", "telephone", "hospital", "library", "friend"]
      : isKanjiQuiz
      ? ["mountain", "river", "fire", "tree", "person", "sky", "earth", "gold"]
      : ["ka", "shi", "tsu", "ma", "yo", "ru", "wa", "n"];
    while (distractors.length < 3) {
      const f = fallback[Math.floor(Math.random() * fallback.length)];
      if (!distractors.includes(f) && f !== correctAnswer) {
        distractors.push(f);
      }
    }

    const allOptions = [correctAnswer, ...distractors];
    return allOptions
      .filter((opt): opt is string => !!opt)
      .sort(() => 0.5 - Math.random());
  }, [currentItem, allSectionItems, correctAnswer, isKanjiQuiz, isVocab]);

  const handleSelect = (answer: string) => {
    if (selectedAnswer) return; // Prevent double clicking

    if (answer === correctAnswer) {
      setSelectedAnswer(answer);
      setIsWrong(false);
      playCorrectSound();
      setTimeout(() => {
        setSelectedAnswer(null);
        if (currentIndex < items.length - 1) {
          setCurrentIndex((prev) => prev + 1);
        } else {
          onPass();
        }
      }, 1000);
    } else {
      setSelectedAnswer(answer);
      setIsWrong(true);
      playWrongSound();
      // If wrong, they have to try again after a delay
      setTimeout(() => {
        setSelectedAnswer(null);
        setIsWrong(false);
      }, 1500);
    }
  };

  if (!currentItem) return null;

  // Dynamic font size for the question text
  const getQuestionFontClass = () => {
    const len = currentItem.primaryText.length;
    if (len <= 1) return "text-8xl";
    if (len <= 2) return "text-7xl";
    if (len <= 4) return "text-6xl";
    if (len <= 8) return "text-5xl";
    if (len <= 12) return "text-4xl";
    return "text-3xl";
  };

  const quizPrompt = isVocab
    ? "Select the correct meaning"
    : isKanjiQuiz
    ? "Select the correct meaning"
    : "Select the correct reading";

  return (
    <div className="max-w-md mx-auto space-y-8 py-8">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold">Mini-Quiz</h2>
        <p className="text-muted-foreground">{quizPrompt}</p>
      </div>

      <div className="bg-card border rounded-3xl p-12 text-center shadow-lg relative overflow-hidden">
        <AnimatePresence mode="popLayout">
          {selectedAnswer === correctAnswer && (
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-matcha/10 flex flex-col items-center justify-center z-10"
            >
              <CheckCircle2 className="h-24 w-24 text-matcha mb-4" />
              <p className="text-2xl font-bold text-matcha">Correct!</p>
            </motion.div>
          )}
          {isWrong && (
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-destructive/10 flex flex-col items-center justify-center z-10"
            >
              <XCircle className="h-24 w-24 text-destructive mb-4" />
              <p className="text-2xl font-bold text-destructive">Try Again</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Question: show word + reading for vocab, just primaryText for others */}
        <div className="mb-8 space-y-2">
          <h3 className={`${getQuestionFontClass()} font-bold jp-text`}>{currentItem.primaryText}</h3>
          {isVocab && currentItem.secondaryText && (
            <p className="text-xl text-muted-foreground jp-text font-semibold">{currentItem.secondaryText}</p>
          )}
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          {options.map((opt) => (
            <Button
              key={opt}
              variant="outline"
              size="lg"
              className={`h-auto min-h-[4rem] text-base px-4 py-3 whitespace-normal break-words leading-snug ${
                isVocab || isKanjiQuiz ? "capitalize tracking-wide" : "uppercase tracking-wider"
              } hover:border-primary/50`}
              onClick={() => handleSelect(opt)}
            >
              {opt}
            </Button>
          ))}
        </div>
      </div>
      <div className="text-center text-sm text-muted-foreground font-medium">
        Question {currentIndex + 1} of {items.length}
      </div>
    </div>
  );
}
