"use client";

import React from "react";
import { Progress } from "@/components/ui/progress";
import { Zap, Award } from "lucide-react";

interface LevelBadgeProps {
  levelInfo: {
    level: number;
    title: string;
    xpInCurrentLevel: number;
    xpForNextLevel: number;
    progressPercent: number;
    currentLevelXpStart: number;
    nextLevelXpStart: number;
  };
  totalXp: number;
}

export function LevelBadge({ levelInfo, totalXp }: LevelBadgeProps) {
  return (
    <div className="bg-card border border-border/40 p-6 rounded-3xl space-y-4 shadow-sm flex flex-col justify-between select-none">
      <div className="flex items-center gap-4">
        {/* Level Emblem */}
        <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-primary to-primary/60 flex flex-col items-center justify-center flex-shrink-0 text-primary-foreground shadow-md shadow-primary/10">
          <span className="text-[10px] font-black uppercase tracking-wider opacity-75">LVL</span>
          <span className="text-xl font-black leading-none">{levelInfo.level}</span>
        </div>

        <div className="text-left space-y-0.5">
          <div className="flex items-center gap-1.5">
            <h3 className="text-lg font-black text-foreground">{levelInfo.title}</h3>
            <span className="text-xs bg-white/5 border border-white/10 px-2 py-0.5 rounded-full font-bold text-muted-foreground">
              Rank
            </span>
          </div>
          <p className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
            <Zap className="h-3.5 w-3.5 text-primary" /> {totalXp} Total XP
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5 pt-2">
        <div className="flex justify-between text-xs font-bold text-muted-foreground">
          <span>Level Progress</span>
          <span>
            {levelInfo.xpInCurrentLevel} / {levelInfo.xpForNextLevel} XP
          </span>
        </div>
        <Progress value={levelInfo.progressPercent} className="h-2.5 rounded-full bg-primary/10" />
      </div>
    </div>
  );
}
