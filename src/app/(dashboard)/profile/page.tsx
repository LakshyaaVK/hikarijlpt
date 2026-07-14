"use client";

import { motion } from "framer-motion";
import {
  BookOpen,
  Brain,
  Calendar,
  Clock,
  Flame,
  Languages,
  Target,
  TrendingUp,
  Trophy,
  User,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";

const fadeIn = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };
const stagger = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.08 } } };

export default function ProfilePage() {
  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-8">
      <motion.div variants={fadeIn}>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <User className="h-8 w-8 text-primary" />
          Profile & Progress
        </h1>
        <p className="mt-1 text-muted-foreground">
          Track your learning journey and achievements
        </p>
      </motion.div>

      {/* Overall Stats */}
      <motion.div variants={fadeIn} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Day Streak", value: "7", icon: Flame, color: "text-orange-500", bg: "bg-orange-500/10" },
          { label: "Total Study Time", value: "24h 30m", icon: Clock, color: "text-primary", bg: "bg-primary/10" },
          { label: "Items Mastered", value: "65", icon: Trophy, color: "text-yellow-500", bg: "bg-yellow-500/10" },
          { label: "Quiz Accuracy", value: "82%", icon: Target, color: "text-matcha", bg: "bg-matcha/10" },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex items-center gap-4 p-5">
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.bg}`}>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </motion.div>

      {/* Streak Calendar */}
      <motion.div variants={fadeIn}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Study Calendar
            </CardTitle>
            <CardDescription>Your study activity this month</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: 28 }).map((_, i) => {
                const intensity = Math.random();
                return (
                  <div
                    key={i}
                    className={`h-8 rounded-md transition-colors ${
                      intensity > 0.7
                        ? "bg-matcha"
                        : intensity > 0.4
                          ? "bg-matcha/50"
                          : intensity > 0.2
                            ? "bg-matcha/20"
                            : "bg-muted"
                    }`}
                    title={`Day ${i + 1}`}
                  />
                );
              })}
            </div>
            <div className="mt-3 flex items-center justify-end gap-2 text-xs text-muted-foreground">
              <span>Less</span>
              {[10, 30, 60, 100].map((pct) => (
                <div key={pct} className={`h-3 w-3 rounded-sm bg-matcha`} style={{ opacity: pct / 100 }} />
              ))}
              <span>More</span>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Content Mastery */}
      <motion.div variants={fadeIn}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Content Mastery
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {[
              { label: "Vocabulary", mastered: 45, total: 800, icon: BookOpen, color: "bg-primary" },
              { label: "Kanji", mastered: 12, total: 100, icon: Languages, color: "bg-matcha" },
              { label: "Grammar", mastered: 8, total: 80, icon: Brain, color: "bg-fuji" },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <item.icon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{item.label}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {item.mastered} / {item.total}
                  </span>
                </div>
                <Progress value={(item.mastered / item.total) * 100} className="h-2.5" />
              </div>
            ))}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
