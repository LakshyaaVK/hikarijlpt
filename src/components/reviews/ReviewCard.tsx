"use client";

import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Volume2, HelpCircle } from "lucide-react";
import { motion } from "framer-motion";

interface ReviewCardProps {
  item: {
    id: string;
    contentType: string;
    front: string;
    back: string;
    level?: string;
    onyomi?: string | null;
    kunyomi?: string | null;
    romaji?: string | null;
    strokeCount?: number | null;
    exampleWord?: string | null;
    exampleReading?: string | null;
    exampleMeaning?: string | null;
    mnemonic?: string | null;
  };
  isRevealed: boolean;
  onReveal: () => void;
}

export function ReviewCard({ item, isRevealed, onReveal }: ReviewCardProps) {
  const [showHint, setShowHint] = useState(false);

  const playAudio = (text: string, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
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
          utterance.rate = 0.8;
          window.speechSynthesis.speak(utterance);
        }
      });
    }
  };

  const isKanji = item.contentType === "KANJI" || !!item.onyomi || !!item.kunyomi;
  const isVocab = item.contentType === "VOCABULARY";

  // Reset hint when card changes
  React.useEffect(() => {
    setShowHint(false);
  }, [item.id]);

  // Autoplay audio
  React.useEffect(() => {
    if (isKanji) {
      if (isRevealed) {
        const bestReading = (() => {
          if (item.kunyomi) {
            const firstKun = item.kunyomi.split(/[、,]/)[0].trim().replace(/[\.-]/g, "").replace(/~|-/g, "");
            if (firstKun) return firstKun;
          }
          if (item.onyomi) {
            const firstOn = item.onyomi.split(/[、,]/)[0].trim().replace(/[\.-]/g, "").replace(/~|-/g, "");
            if (firstOn) return firstOn;
          }
          return item.front;
        })();
        playAudio(bestReading);
      }
    } else {
      // Play on front side (when card first loads)
      if (!isRevealed) {
        playAudio(item.front);
      }
    }
  }, [item.id, isRevealed, isKanji]);

  // Dynamic font size for front card based on text length
  const getFrontFontClass = () => {
    const len = item.front.length;
    if (len <= 1) return "text-[9rem]";
    if (len <= 2) return "text-[7rem]";
    if (len <= 4) return "text-[5rem]";
    if (len <= 8) return "text-[3.5rem]";
    if (len <= 12) return "text-[2.5rem]";
    return "text-[2rem]";
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      <div 
        className="min-h-[460px] w-full rounded-[2.5rem] bg-card border border-border/40 shadow-2xl p-8 flex flex-col justify-between relative overflow-hidden transition-colors"
        onClick={() => !isRevealed && onReveal()}
      >
        {/* Decorative background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/5 blur-[100px] rounded-full pointer-events-none -z-10" />

        {/* Card Header */}
        <div className="flex justify-between items-center w-full z-10">
          <div className="flex gap-2">
            <Badge variant="secondary" className="px-2.5 py-1 text-xs font-bold uppercase tracking-wider bg-primary/10 text-primary">
              {item.contentType}
            </Badge>
            {item.level && (
              <Badge variant="outline" className="px-2.5 py-1 text-xs font-bold bg-white/5 border-white/10">
                {item.level}
              </Badge>
            )}
            {item.strokeCount !== null && item.strokeCount !== undefined && (
              <Badge variant="outline" className="px-2.5 py-1 text-xs font-medium">
                {item.strokeCount} Strokes
              </Badge>
            )}
          </div>

          {isRevealed && (
            <Button
              size="icon"
              variant="ghost"
              onClick={(e) => {
                if (isKanji) {
                  const bestReading = (() => {
                    if (item.kunyomi) {
                      const firstKun = item.kunyomi.split(/[、,]/)[0].trim().replace(/[\.-]/g, "").replace(/~|-/g, "");
                      if (firstKun) return firstKun;
                    }
                    if (item.onyomi) {
                      const firstOn = item.onyomi.split(/[、,]/)[0].trim().replace(/[\.-]/g, "").replace(/~|-/g, "");
                      if (firstOn) return firstOn;
                    }
                    return item.front;
                  })();
                  playAudio(bestReading, e);
                } else {
                  playAudio(item.front, e);
                }
              }}
              className="h-10 w-10 rounded-full bg-white/5 hover:bg-primary/20 hover:text-primary transition-all duration-300"
              aria-label="Play pronunciation"
            >
              <Volume2 className="h-5 w-5" />
            </Button>
          )}
        </div>

        {/* Card Body */}
        <div className="flex-1 flex flex-col items-center justify-center py-6 w-full z-10">
          {!isRevealed ? (
            // FRONT STATE
            <div className="flex flex-col items-center justify-center space-y-6 text-center">
              <h1 className={`${getFrontFontClass()} font-black jp-text text-foreground leading-none drop-shadow-2xl select-none`}>
                {item.front}
              </h1>

              {/* Hint section */}
              {item.mnemonic && (
                <div className="pt-4 flex flex-col items-center">
                  {showHint ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="max-w-sm px-4 py-3 rounded-2xl bg-muted/50 border border-border/30 text-sm text-muted-foreground italic leading-relaxed"
                    >
                      {item.mnemonic}
                    </motion.div>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowHint(true);
                      }}
                      className="text-xs font-bold text-muted-foreground hover:text-primary gap-1.5"
                    >
                      <HelpCircle className="h-4 w-4" /> Show Memory Hook Hint
                    </Button>
                  )}
                </div>
              )}
            </div>
          ) : (
            // BACK STATE (REVEALED)
            <div className="w-full max-w-md space-y-6 overflow-y-auto max-h-[340px] pr-1 scrollbar-thin text-center flex flex-col items-center">
              <div>
                <h2 className="text-5xl font-black jp-text text-foreground leading-none drop-shadow-md">
                  {item.front}
                </h2>
              </div>

              {/* Meaning */}
              <div className="space-y-1">
                <span className="text-[10px] text-primary/60 font-black uppercase tracking-[0.2em]">Meaning</span>
                <p className="text-3xl font-black text-foreground capitalize tracking-wide">
                  {item.back}
                </p>
              </div>

              {/* Reading (For Vocabulary / Kana) */}
              {!isKanji && item.romaji && (
                <div className="space-y-1">
                  <span className="text-[10px] text-primary/60 font-black uppercase tracking-[0.2em]">Reading</span>
                  <p className="text-2xl font-bold text-foreground/90 jp-text">
                    {item.romaji}
                  </p>
                </div>
              )}

              {/* Readings (Onyomi / Kunyomi) for Kanji */}
              {isKanji && (item.onyomi || item.kunyomi) && (
                <div className="grid grid-cols-2 gap-3 w-full text-left bg-muted/20 p-4 rounded-2xl border border-border/20 select-none">
                  {item.onyomi && (
                    <button
                      onClick={(e) => {
                        const firstOn = item.onyomi?.split(/[、,]/)[0].trim().replace(/[\.-]/g, "").replace(/~|-/g, "");
                        if (firstOn) playAudio(firstOn, e);
                      }}
                      className="space-y-0.5 text-left hover:bg-white/5 p-2 rounded-xl transition-colors group/on flex flex-col justify-between w-full border border-transparent hover:border-border/30 cursor-pointer"
                    >
                      <div className="flex justify-between items-center w-full">
                        <span className="text-[10px] text-primary/60 font-bold uppercase tracking-wider">Onyomi</span>
                        <Volume2 className="h-3 w-3 opacity-0 group-hover/on:opacity-100 text-primary transition-opacity" />
                      </div>
                      <p className="text-sm font-bold text-foreground/90 jp-text">{item.onyomi}</p>
                    </button>
                  )}
                  {item.kunyomi && (
                    <button
                      onClick={(e) => {
                        const firstKun = item.kunyomi?.split(/[、,]/)[0].trim().replace(/[\.-]/g, "").replace(/~|-/g, "");
                        if (firstKun) playAudio(firstKun, e);
                      }}
                      className="space-y-0.5 text-left hover:bg-white/5 p-2 rounded-xl transition-colors group/kun flex flex-col justify-between w-full border border-transparent hover:border-border/30 cursor-pointer"
                    >
                      <div className="flex justify-between items-center w-full">
                        <span className="text-[10px] text-primary/60 font-bold uppercase tracking-wider">Kunyomi</span>
                        <Volume2 className="h-3 w-3 opacity-0 group-hover/kun:opacity-100 text-primary transition-opacity" />
                      </div>
                      <p className="text-sm font-bold text-foreground/90 jp-text">{item.kunyomi}</p>
                    </button>
                  )}
                </div>
              )}

              {/* Example Compounds */}
              {item.exampleWord && (
                <div className="space-y-2 bg-muted/30 p-4 rounded-2xl w-full border border-border/20 text-left relative group">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={(e) => playAudio(item.exampleWord || "", e)}
                    className="absolute top-3 right-3 h-8 w-8 rounded-full bg-white/5 hover:bg-primary/20 transition-all duration-300"
                  >
                    <Volume2 className="h-4 w-4" />
                  </Button>
                  <span className="text-[10px] text-primary/60 font-black uppercase tracking-[0.2em] block">{isVocab ? "Example Sentence" : "Example Word"}</span>
                  <div className="text-2xl font-bold jp-text pr-8">{item.exampleWord}</div>
                  <div className="text-xs text-muted-foreground font-bold tracking-wide mt-0.5">{item.exampleReading}</div>
                  <div className="text-sm font-semibold text-foreground/90 mt-1">"{item.exampleMeaning}"</div>
                </div>
              )}

              {/* Mnemonic Hook */}
              {item.mnemonic && (
                <div className="pt-2 border-t border-border/25 w-full text-left">
                  <span className="text-[10px] text-primary/60 font-black uppercase tracking-[0.2em] block mb-1">Memory Hook</span>
                  <p className="text-sm text-muted-foreground italic leading-relaxed bg-muted/10 p-3 rounded-xl border border-border/10">
                    {item.mnemonic}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Card Footer */}
        <div className="w-full flex justify-center items-center z-10 pt-4 border-t border-border/20">
          {!isRevealed ? (
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest animate-pulse">
              Tap Card or Press Space to Reveal
            </p>
          ) : (
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
              Choose difficulty (1-4) or click rating below
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
