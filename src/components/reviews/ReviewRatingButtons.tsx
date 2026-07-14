"use client";

import React from "react";
import { formatInterval } from "@/lib/srs";

interface ReviewRatingButtonsProps {
  nextIntervals: {
    1: number;
    2: number;
    3: number;
    4: number;
  };
  onRate: (rating: 1 | 2 | 3 | 4) => void;
  disabled: boolean;
}

export function ReviewRatingButtons({
  nextIntervals,
  onRate,
  disabled,
}: ReviewRatingButtonsProps) {
  return (
    <div className="w-full max-w-xl mx-auto grid grid-cols-4 gap-3 px-1">
      {/* AGAIN */}
      <button
        onClick={() => onRate(1)}
        disabled={disabled}
        className="flex flex-col items-center justify-center py-3.5 rounded-2xl border border-destructive/20 bg-destructive/5 hover:bg-destructive/15 text-destructive font-black transition-all hover:scale-102 active:scale-98 disabled:opacity-50 select-none group"
      >
        <span className="text-base font-bold">Again</span>
        <span className="text-[10px] font-bold opacity-75 mt-0.5 group-hover:scale-105 transition-transform">
          {formatInterval(nextIntervals[1])}
        </span>
        <span className="hidden md:inline text-[9px] font-semibold opacity-40 mt-0.5">Key 1</span>
      </button>

      {/* HARD */}
      <button
        onClick={() => onRate(2)}
        disabled={disabled}
        className="flex flex-col items-center justify-center py-3.5 rounded-2xl border border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/15 text-amber-500 font-black transition-all hover:scale-102 active:scale-98 disabled:opacity-50 select-none group"
      >
        <span className="text-base font-bold">Hard</span>
        <span className="text-[10px] font-bold opacity-75 mt-0.5 group-hover:scale-105 transition-transform">
          {formatInterval(nextIntervals[2])}
        </span>
        <span className="hidden md:inline text-[9px] font-semibold opacity-40 mt-0.5">Key 2</span>
      </button>

      {/* GOOD */}
      <button
        onClick={() => onRate(3)}
        disabled={disabled}
        className="flex flex-col items-center justify-center py-3.5 rounded-2xl border border-matcha/20 bg-matcha/5 hover:bg-matcha/15 text-matcha font-black transition-all hover:scale-102 active:scale-98 disabled:opacity-50 select-none group"
      >
        <span className="text-base font-bold">Good</span>
        <span className="text-[10px] font-bold opacity-75 mt-0.5 group-hover:scale-105 transition-transform">
          {formatInterval(nextIntervals[3])}
        </span>
        <span className="hidden md:inline text-[9px] font-semibold opacity-40 mt-0.5">Key 3</span>
      </button>

      {/* EASY */}
      <button
        onClick={() => onRate(4)}
        disabled={disabled}
        className="flex flex-col items-center justify-center py-3.5 rounded-2xl border border-primary/20 bg-primary/5 hover:bg-primary/15 text-primary font-black transition-all hover:scale-102 active:scale-98 disabled:opacity-50 select-none group"
      >
        <span className="text-base font-bold">Easy</span>
        <span className="text-[10px] font-bold opacity-75 mt-0.5 group-hover:scale-105 transition-transform">
          {formatInterval(nextIntervals[4])}
        </span>
        <span className="hidden md:inline text-[9px] font-semibold opacity-40 mt-0.5">Key 4</span>
      </button>
    </div>
  );
}
