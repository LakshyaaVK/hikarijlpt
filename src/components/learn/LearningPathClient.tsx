"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  Check,
  ChevronRight,
  Sparkles,
  Award,
  Type,
  FileText,
  Bookmark,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export type UnitStatus = "COMPLETED" | "IN_PROGRESS" | "UNLOCKED" | "LOCKED";

export interface UnitData {
  id: string;
  slug: string;
  title: string;
  description: string;
  level: string;
  emoji: string;
  status: UnitStatus;
  mastery: number;
  lessonsCompleted: number;
  totalLessons: number;
  contentType: string; // "HIRAGANA", "KATAKANA", "KANJI", "VOCABULARY", "GRAMMAR"
}

interface LearningPathClientProps {
  units: UnitData[];
}

const CATEGORIES = [
  { id: "HIRAGANA", label: "Hiragana", icon: Type, color: "text-sakura border-sakura/20 bg-sakura/5" },
  { id: "KATAKANA", label: "Katakana", icon: Type, color: "text-umi border-umi/20 bg-umi/5" },
  { id: "KANJI", label: "Kanji", icon: Award, color: "text-amber-500 border-amber-500/20 bg-amber-500/5" },
  { id: "VOCABULARY", label: "Vocabulary", icon: BookOpen, color: "text-matcha border-matcha/20 bg-matcha/5" },
  { id: "GRAMMAR", label: "Grammar", icon: FileText, color: "text-fuji border-fuji/20 bg-fuji/5" },
];

export default function LearningPathClient({ units }: LearningPathClientProps) {
  const [activeCategory, setActiveCategory] = useState("HIRAGANA");

  const filteredUnits = units.filter(
    (unit) => unit.contentType === activeCategory
  );

  return (
    <div className="space-y-10 py-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-3">
        <h1 className="text-4xl font-black tracking-tight">Curriculum Path</h1>
        <p className="text-muted-foreground text-lg max-w-lg mx-auto">
          Choose a subject to start learning. You can learn in any order you want!
        </p>
      </div>

      {/* Subject Selector Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 p-2 bg-black/10 backdrop-blur-md rounded-3xl border border-white/5">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                "flex items-center justify-center gap-2.5 py-4 px-3 rounded-2xl font-bold text-sm transition-all duration-300 relative border border-transparent",
                isActive
                  ? "bg-background/80 text-foreground border-white/10 shadow-lg shadow-black/10 scale-102"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="activeCategoryGlow"
                  className="absolute inset-0 bg-primary/5 rounded-2xl blur-md -z-10"
                />
              )}
              <Icon className="h-4 w-4" />
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Units Display */}
      <div className="relative min-h-[300px]">
        {/* Dynamic Background Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/5 blur-[120px] rounded-full pointer-events-none -z-10" />

        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
            className="grid gap-6 md:grid-cols-1"
          >
            {filteredUnits.length > 0 ? (
              filteredUnits.map((unit) => {
                const isCompleted = unit.status === "COMPLETED";
                const isCurrent = unit.status === "IN_PROGRESS";
                
                return (
                  <div
                    key={unit.id}
                    className="group relative rounded-[2.5rem] bg-background/60 backdrop-blur-3xl border border-white/10 p-8 shadow-[0_8px_32px_rgba(0,0,0,0.12)] hover:border-primary/20 transition-all duration-300 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
                  >
                    <div className="flex items-start md:items-center gap-6 min-w-0">
                      {/* Emoji Icon Badge */}
                      <div className="flex-shrink-0 h-16 w-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-3xl font-black shadow-inner shadow-black/20">
                        {unit.emoji}
                      </div>

                      {/* Content */}
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="outline" className="text-[10px] font-black uppercase tracking-wider border-white/10 bg-white/5 text-primary">
                            {unit.level}
                          </Badge>
                          {isCompleted && (
                            <Badge className="bg-matcha text-matcha-foreground text-[10px] font-black uppercase tracking-wider">
                              Completed
                            </Badge>
                          )}
                          {isCurrent && (
                            <Badge className="bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-wider animate-pulse">
                              Current
                            </Badge>
                          )}
                        </div>

                        <h3 className="text-2xl font-black tracking-tight">{unit.title}</h3>
                        <p className="text-muted-foreground text-sm max-w-xl">
                          {unit.description || "Master the core material for this module."}
                        </p>

                        {/* Progress */}
                        {isCompleted && (
                          <div className="flex items-center gap-1.5 pt-2">
                            {Array.from({ length: 5 }).map((_, si) => (
                              <Award
                                key={si}
                                className={cn(
                                  "h-4 w-4",
                                  si < Math.ceil(unit.mastery / 20)
                                    ? "text-yellow-500 fill-yellow-500"
                                    : "text-muted/40"
                                )}
                              />
                            ))}
                            <span className="text-xs text-muted-foreground ml-1.5">Mastered</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="w-full md:w-auto flex-shrink-0">
                      <Link
                        href={`/learn/${unit.slug}`}
                        className={cn(
                          buttonVariants({ size: "lg" }),
                          "w-full md:w-auto h-14 px-8 rounded-full font-bold shadow-xl transition-all hover:scale-105 active:scale-95 flex items-center justify-center"
                        )}
                      >
                        {isCompleted ? "Review Material" : "Start Learning"} 
                        <ChevronRight className="ml-2 h-5 w-5" />
                      </Link>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed border-white/5 rounded-3xl bg-white/5">
                <span className="text-4xl mb-4">📭</span>
                <h3 className="text-lg font-bold">No Units Found</h3>
                <p className="text-muted-foreground text-sm">
                  We are still preparing units for this category.
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
