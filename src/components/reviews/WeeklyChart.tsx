"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

interface WeeklyChartProps {
  data: Array<{
    date: string;
    day: string;
    count: number;
  }>;
}

export function WeeklyChart({ data }: WeeklyChartProps) {
  return (
    <div className="w-full bg-card border border-border/40 p-6 rounded-3xl space-y-4 shadow-sm select-none">
      <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest pb-2 border-b border-border/25">
        Weekly Review Volume
      </h3>

      <div className="h-[200px] w-full pt-4">
        {data.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
            No study activity logged this week
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
              <XAxis
                dataKey="day"
                stroke="oklch(0.50 0.03 260 / 0.5)"
                fontSize={11}
                fontWeight={700}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="oklch(0.50 0.03 260 / 0.5)"
                fontSize={11}
                fontWeight={700}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip
                cursor={{ fill: "oklch(0.55 0.22 264 / 0.04)", radius: 12 }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const count = payload[0].value;
                    const date = payload[0].payload.date;
                    const formattedDate = new Date(date).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    });
                    return (
                      <div className="bg-card border border-border/60 text-xs font-semibold px-3 py-2 rounded-xl shadow-lg">
                        <p className="text-muted-foreground">{formattedDate}</p>
                        <p className="text-foreground mt-0.5">{count} Reviews</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar
                dataKey="count"
                fill="oklch(0.68 0.14 145)" // Matcha green
                radius={[6, 6, 0, 0]}
                maxBarSize={36}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
