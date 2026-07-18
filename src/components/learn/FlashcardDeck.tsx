"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, ChevronLeft, Volume2, Sparkles, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import StrokeOrderAnimator, { prefetchStrokeSvg } from "./StrokeOrderAnimator";

export interface FlashcardItem {
  id: string;
  primaryText: string;
  secondaryText?: string;
  meaning?: string;
  exampleWord?: string;
  exampleReading?: string;
  exampleMeaning?: string;
  mnemonic?: string;
  onyomi?: string;
  kunyomi?: string;
  strokeCount?: number;
}

interface FlashcardDeckProps {
  unitId: string;
  unitTitle: string;
  items: FlashcardItem[];
  onComplete?: () => void;
  isVocab?: boolean;
}

export default function FlashcardDeck({ unitId, unitTitle, items, onComplete, isVocab }: FlashcardDeckProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);

  const currentItem = items[currentIndex];
  const progress = ((currentIndex) / items.length) * 100;

  useEffect(() => {
    setAnimationKey(0);
  }, [currentIndex]);

  useEffect(() => {
    // Prefetch the next 3 cards to load them instantly when user navigates
    const prefetchCount = 3;
    for (let i = 1; i <= prefetchCount; i++) {
      const nextItem = items[currentIndex + i];
      if (nextItem) {
        const nextChar = nextItem.primaryText;
        const isHir = /^[\u3040-\u309f]$/.test(nextChar);
        const isKat = /^[\u30a0-\u30ff]$/.test(nextChar);
        const isKanj = /^[\u4e00-\u9faf]$/.test(nextChar);
        if (isHir || isKat || isKanj) {
          prefetchStrokeSvg(nextChar).catch(() => {});
        }
      }
    }
  }, [currentIndex, items]);

  const isHiragana = /^[\u3040-\u309f]$/.test(currentItem?.primaryText || "");
  const isKatakana = /^[\u30a0-\u30ff]$/.test(currentItem?.primaryText || "");
  const isKanji = /^[\u4e00-\u9faf]$/.test(currentItem?.primaryText || "");
  const shouldAnimate = isHiragana || isKatakana || isKanji;

  const playAudio = (text: string, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation(); // Prevent card flip if button is clicked directly
    }
    if (typeof window !== "undefined") {
      const cleanText = text.trim();
      if (!cleanText) return;
      
      const audioUrl = `/api/tts?text=${encodeURIComponent(cleanText)}`;
      const audio = new Audio(audioUrl);
      audio.play().catch((err) => {
        console.warn("TTS proxy failed, falling back to Web Speech API:", err);
        // Fallback to local SpeechSynthesis
        if (window.speechSynthesis) {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(cleanText);
          utterance.lang = "ja-JP";
          utterance.rate = 0.85;
          window.speechSynthesis.speak(utterance);
        }
      });
    }
  };

  useEffect(() => {
    if (isFlipped && currentItem) {
      playAudio(currentItem.primaryText);
    }
  }, [isFlipped, currentItem]);

  const handleNext = () => {
    if (currentIndex < items.length - 1) {
      setIsFlipped(false);
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setIsFlipped(false);
      setCurrentIndex((prev) => prev - 1);
    }
  };

  if (!currentItem) return null;

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center">
      
      {/* Progress Bar */}
      <div className="w-full max-w-md mb-8">
        <div className="flex justify-between text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">
          <span>{unitTitle}</span>
          <span>{currentIndex + 1} / {items.length}</span>
        </div>
        <Progress value={progress} className="h-2 rounded-full bg-primary/10" />
      </div>

      {/* 3D Scene for the Card */}
      <div className="w-full h-[550px] relative perspective-1000">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 50, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -50, scale: 0.95 }}
            transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
            className="w-full h-full relative"
            style={{ perspective: 1000, transformStyle: "preserve-3d" }}
          >
            {/* The Flipping Card */}
            <motion.div
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              transition={{ duration: 0.6, type: "spring", stiffness: 200, damping: 20 }}
              className="absolute inset-0 w-full h-full cursor-pointer group"
              onClick={() => setIsFlipped(!isFlipped)}
              style={{ transformStyle: "preserve-3d" }}
            >
              
              {/* FRONT OF CARD */}
              <div 
                className="absolute inset-0 w-full h-full rounded-[2.5rem] backface-hidden bg-background/60 backdrop-blur-3xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.12)] flex flex-col items-center justify-center p-8 text-center"
                style={{ backfaceVisibility: "hidden" }}
              >
                {/* Glow behind the text */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-primary/20 blur-[80px] rounded-full pointer-events-none" />
                
                {/* Replay Button for Stroke Animation */}
                {shouldAnimate && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation(); // Prevent card from flipping
                      setAnimationKey((prev) => prev + 1);
                    }}
                    className="absolute top-6 right-6 p-4 rounded-full bg-white/5 hover:bg-primary/20 text-muted-foreground hover:text-primary transition-all duration-300 backdrop-blur-md z-20"
                    aria-label="Replay stroke order animation"
                  >
                    <RotateCcw className="h-6 w-6" />
                  </button>
                )}

                {shouldAnimate ? (
                  <div className="z-10 w-60 h-60 flex items-center justify-center relative select-none">
                    <StrokeOrderAnimator 
                      key={`${currentItem.primaryText}-${animationKey}`}
                      character={currentItem.primaryText} 
                    />
                  </div>
                ) : (
                  /* Dynamic Font Size based on text length to prevent overflow */
                  <h2 className={`font-black jp-text text-foreground z-10 drop-shadow-2xl tracking-wide max-w-full px-4 ${
                    currentItem.primaryText.length <= 2 
                      ? "text-[8rem] leading-none" 
                      : currentItem.primaryText.length <= 4 
                      ? "text-[5.5rem] leading-tight" 
                      : currentItem.primaryText.length <= 8 
                      ? "text-[3.8rem] leading-tight py-2" 
                      : currentItem.primaryText.length <= 12 
                      ? "text-[2.8rem] leading-normal py-4" 
                      : "text-[2.1rem] leading-normal py-6"
                  }`}>
                    {currentItem.primaryText}
                  </h2>
                )}
                
                <p className="absolute bottom-10 text-sm font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                  Tap to flip <Sparkles className="h-4 w-4 text-primary" />
                </p>
              </div>

              {/* BACK OF CARD */}
              <div 
                className="absolute inset-0 w-full h-full rounded-[2.5rem] backface-hidden bg-background/80 backdrop-blur-3xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.12)] flex flex-col items-center justify-center p-8 text-center"
                style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
              >
                {/* Audio Button */}
                <button
                  onClick={(e) => {
                    const isKanji = !!currentItem.onyomi || !!currentItem.kunyomi;
                    if (isKanji) {
                      const bestReading = (() => {
                        if (currentItem.kunyomi) {
                          const firstKun = currentItem.kunyomi.split(/[、,]/)[0].trim().replace(/[\.-]/g, "").replace(/~|-/g, "");
                          if (firstKun) return firstKun;
                        }
                        if (currentItem.onyomi) {
                          const firstOn = currentItem.onyomi.split(/[、,]/)[0].trim().replace(/[\.-]/g, "").replace(/~|-/g, "");
                          if (firstOn) return firstOn;
                        }
                        return currentItem.primaryText;
                      })();
                      playAudio(bestReading, e);
                    } else {
                      playAudio(currentItem.primaryText, e);
                    }
                  }}
                  className="absolute top-6 right-6 p-4 rounded-full bg-white/5 hover:bg-primary/20 text-muted-foreground hover:text-primary transition-all duration-300 backdrop-blur-md"
                  aria-label="Play pronunciation"
                >
                  <Volume2 className="h-6 w-6" />
                </button>

                <div className="flex flex-col items-center justify-center h-full w-full max-w-sm space-y-5 overflow-y-auto pr-1 scrollbar-thin">
                  {/* Meaning (Main answer for Kanji) */}
                  {currentItem.meaning && currentItem.meaning !== "N/A" && (
                    <div className="space-y-1">
                      <p className="text-xs text-primary/60 font-black uppercase tracking-[0.2em]">Meaning</p>
                      <div className="text-3xl font-black text-foreground">
                        {currentItem.meaning}
                      </div>
                    </div>
                  )}

                  {/* Romaji / Reading (For Hiragana/Katakana) */}
                  {currentItem.secondaryText && !currentItem.onyomi && !currentItem.kunyomi && (
                    <div className="space-y-1">
                      <p className="text-xs text-primary/60 font-black uppercase tracking-[0.2em]">Pronunciation</p>
                      <div className="text-4xl font-black text-foreground tracking-widest lowercase">
                        {currentItem.secondaryText}
                      </div>
                    </div>
                  )}

                  {/* Onyomi / Kunyomi / Strokes (For Kanji) */}
                  {(currentItem.onyomi || currentItem.kunyomi) && (
                    <div className="grid grid-cols-2 gap-4 w-full text-left bg-black/10 p-4 rounded-2xl border border-white/5 select-none">
                      {currentItem.onyomi && (
                        <button
                          onClick={(e) => {
                            const firstOn = currentItem.onyomi?.split(/[、,]/)[0].trim().replace(/[\.-]/g, "").replace(/~|-/g, "");
                            if (firstOn) playAudio(firstOn, e);
                          }}
                          className="space-y-0.5 text-left hover:bg-white/5 p-2 rounded-xl transition-colors group/on flex flex-col justify-between w-full border border-transparent hover:border-white/10 cursor-pointer"
                        >
                          <div className="flex justify-between items-center w-full">
                            <span className="text-[10px] text-primary/60 font-bold uppercase tracking-wider">Onyomi</span>
                            <Volume2 className="h-3 w-3 opacity-0 group-hover/on:opacity-100 text-primary transition-opacity" />
                          </div>
                          <p className="text-sm font-semibold text-foreground/90">{currentItem.onyomi}</p>
                        </button>
                      )}
                      {currentItem.kunyomi && (
                        <button
                          onClick={(e) => {
                            const firstKun = currentItem.kunyomi?.split(/[、,]/)[0].trim().replace(/[\.-]/g, "").replace(/~|-/g, "");
                            if (firstKun) playAudio(firstKun, e);
                          }}
                          className="space-y-0.5 text-left hover:bg-white/5 p-2 rounded-xl transition-colors group/kun flex flex-col justify-between w-full border border-transparent hover:border-white/10 cursor-pointer"
                        >
                          <div className="flex justify-between items-center w-full">
                            <span className="text-[10px] text-primary/60 font-bold uppercase tracking-wider">Kunyomi</span>
                            <Volume2 className="h-3 w-3 opacity-0 group-hover/kun:opacity-100 text-primary transition-opacity" />
                          </div>
                          <p className="text-sm font-semibold text-foreground/90">{currentItem.kunyomi}</p>
                        </button>
                      )}
                      {currentItem.strokeCount !== undefined && (
                        <div className="col-span-2 pt-2 border-t border-white/5 flex justify-between items-center">
                          <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Stroke Count</span>
                          <span className="text-xs font-black text-foreground bg-primary/20 px-2 py-0.5 rounded-full">{currentItem.strokeCount}</span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="w-24 h-[1px] bg-gradient-to-r from-transparent via-border to-transparent opacity-30" />

                  {/* Example Word */}
                  {currentItem.exampleWord && (
                    <div className="space-y-3 bg-black/20 p-5 rounded-3xl w-full border border-white/5 relative group/example shadow-inner">
                      <button
                        onClick={(e) => playAudio(currentItem.exampleWord || "", e)}
                        className="absolute top-4 right-4 p-2 rounded-full text-muted-foreground hover:text-primary hover:bg-primary/20 transition-all duration-300 bg-white/5"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                      
                      <p className="text-[10px] text-primary/60 font-black uppercase tracking-[0.2em] text-left px-2">{isVocab ? "Example Sentence" : "Example Word"}</p>
                      <div className="text-4xl font-bold jp-text pr-8 text-left px-2">{currentItem.exampleWord}</div>
                      
                      <div className="flex flex-col items-start px-2 gap-1 mt-2">
                        {currentItem.exampleReading && (
                          <div className="text-sm text-muted-foreground font-bold tracking-wide">
                            {currentItem.exampleReading}
                          </div>
                        )}
                        {currentItem.exampleMeaning && (
                          <div className="text-lg font-semibold text-foreground/90">
                            "{currentItem.exampleMeaning}"
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Mnemonic */}
                  {currentItem.mnemonic && (
                    <div className="pt-2">
                      <p className="text-[10px] text-primary/60 font-black uppercase tracking-[0.2em] mb-2">Memory Hook</p>
                      <p className="text-sm text-muted-foreground italic leading-relaxed px-4">
                        {currentItem.mnemonic}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between w-full max-w-md mt-12 gap-4">
        <Button
          variant="outline"
          size="icon"
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="h-14 w-14 rounded-full border-white/10 bg-background/50 backdrop-blur-md hover:bg-white/10 transition-all shrink-0"
        >
          <ChevronLeft className="h-6 w-6" />
        </Button>
        
        <Button
          onClick={onComplete}
          className="flex-1 h-14 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-black text-lg shadow-lg hover:scale-102 active:scale-98 transition-all"
        >
          Finished Learning
        </Button>

        <Button
          onClick={handleNext}
          disabled={currentIndex === items.length - 1}
          className="h-14 px-8 rounded-full shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)] hover:scale-105 transition-all text-lg font-bold shrink-0"
        >
          Next <ChevronRight className="ml-2 h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}