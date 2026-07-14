"use client";

import React, { useMemo } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface ReviewHeatmapProps {
  data: Record<string, number>; // "YYYY-MM-DD" -> count
}

// Generate last 365 days of dates, aligned to start on a Sunday
function generateDateGrid() {
  const dates: Date[] = [];
  const today = new Date();
  
  // Find date 364 days ago
  const startDate = new Date();
  startDate.setDate(today.getDate() - 364);
  
  // Back up to the nearest Sunday to start the column grid cleanly
  const startDayOfWeek = startDate.getDay();
  startDate.setDate(startDate.getDate() - startDayOfWeek);

  // Generate grid dates until today or nearest Saturday
  const totalDays = 365 + startDayOfWeek;
  const current = new Date(startDate);
  
  for (let i = 0; i < totalDays; i++) {
    dates.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }
  
  return dates;
}

export function ReviewHeatmap({ data = {} }: ReviewHeatmapProps) {
  const dateGrid = useMemo(() => generateDateGrid(), [data]);

  // Color intensity buckets
  const getColorClass = (count: number) => {
    if (!count || count === 0) return "bg-muted/30 border border-border/10";
    if (count <= 5) return "bg-matcha/20 border border-matcha/10";
    if (count <= 15) return "bg-matcha/40 border border-matcha/20";
    if (count <= 30) return "bg-matcha/70 border border-matcha/30";
    return "bg-matcha border border-matcha-foreground/20 text-matcha-foreground";
  };

  // Group dates into weeks (columns)
  const columns = useMemo(() => {
    const cols: Date[][] = [];
    let currentWeek: Date[] = [];

    dateGrid.forEach((date, i) => {
      currentWeek.push(date);
      if (currentWeek.length === 7 || i === dateGrid.length - 1) {
        cols.push(currentWeek);
        currentWeek = [];
      }
    });

    return cols;
  }, [dateGrid]);

  const monthsLabels = useMemo(() => {
    const labels: { text: string; index: number }[] = [];
    let lastMonth = -1;

    columns.forEach((week, colIndex) => {
      const firstDayOfWeek = week[0];
      const month = firstDayOfWeek.getMonth();
      if (month !== lastMonth) {
        labels.push({
          text: firstDayOfWeek.toLocaleString("en-US", { month: "short" }),
          index: colIndex,
        });
        lastMonth = month;
      }
    });

    return labels;
  }, [columns]);

  return (
    <div className="w-full bg-card border border-border/40 p-6 rounded-3xl space-y-4 shadow-sm overflow-x-auto select-none">
      <div className="flex justify-between items-center pb-2 border-b border-border/25">
        <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
          365-Day Review History
        </h3>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
          <span>Less</span>
          <div className="h-3 w-3 rounded-sm bg-muted/30 border border-border/10" />
          <div className="h-3 w-3 rounded-sm bg-matcha/20 border border-matcha/10" />
          <div className="h-3 w-3 rounded-sm bg-matcha/40 border border-matcha/20" />
          <div className="h-3 w-3 rounded-sm bg-matcha/70 border border-matcha/30" />
          <div className="h-3 w-3 rounded-sm bg-matcha border" />
          <span>More</span>
        </div>
      </div>

      <TooltipProvider delay={100}>
        <div className="flex min-w-[720px] pt-2">
          {/* Days of week column */}
          <div className="grid grid-rows-7 pr-2.5 text-[9px] font-bold text-muted-foreground/60 leading-none h-[112px] pt-1">
            <span>Sun</span>
            <span className="opacity-0">Mon</span>
            <span>Tue</span>
            <span className="opacity-0">Wed</span>
            <span>Thu</span>
            <span className="opacity-0">Fri</span>
            <span>Sat</span>
          </div>

          {/* Grid columns */}
          <div className="flex-1 flex flex-col space-y-1">
            {/* Month labels */}
            <div className="relative h-4 text-[10px] font-bold text-muted-foreground/60 w-full mb-1">
              {monthsLabels.map((lbl, idx) => (
                <span
                  key={idx}
                  className="absolute"
                  style={{ left: `${lbl.index * 13}px` }}
                >
                  {lbl.text}
                </span>
              ))}
            </div>

            {/* Heatmap cells */}
            <div className="flex space-x-[2px] h-[112px]">
              {columns.map((week, colIdx) => (
                <div key={colIdx} className="grid grid-rows-7 gap-[2px] h-full">
                  {week.map((date) => {
                    const dateStr = date.toISOString().split("T")[0];
                    const count = data[dateStr] || 0;
                    
                    const formattedDate = date.toLocaleDateString("en-US", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    });

                    return (
                      <Tooltip key={dateStr}>
                        <TooltipTrigger asChild>
                          <div
                            className={`h-[14px] w-[14px] rounded-[3px] transition-all hover:scale-115 hover:z-10 cursor-pointer ${getColorClass(
                              count
                            )}`}
                          />
                        </TooltipTrigger>
                        <TooltipContent className="bg-card border border-border/60 text-xs text-foreground font-semibold px-3 py-1.5 rounded-lg shadow-md">
                          <p>{count === 0 ? "No" : count} reviews on {formattedDate}</p>
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </TooltipProvider>
    </div>
  );
}
