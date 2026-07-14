"use client";

import { motion } from "framer-motion";
import {
  BookOpen,
  Brain,
  ChevronRight,
  Clock,
  Flame,
  GraduationCap,
  Languages,
  Play,
  Repeat,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const stagger = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

// Mock data — will be replaced with real DB queries
const mockData = {
  userName: "Learner",
  streak: 7,
  reviewsDue: 24,
  lessonsCompleted: 12,
  totalLessons: 48,
  vocabMastered: 45,
  kanjiMastered: 12,
  grammarMastered: 8,
  currentUnit: "N5 Vocabulary Tier 1",
  currentLesson: "Basic Greetings",
  nextReviewTime: "2 hours",
  weeklyStudyMinutes: 145,
  overallProgress: 25,
  recentActivity: [
    { type: "lesson", title: "Hiragana: Ka-row", time: "2h ago", icon: BookOpen },
    { type: "review", title: "24 vocab reviewed", time: "3h ago", icon: Repeat },
    { type: "quiz", title: "Hiragana Quiz — 95%", time: "Yesterday", icon: Target },
    { type: "lesson", title: "Basic Numbers 1-10", time: "Yesterday", icon: BookOpen },
  ],
};

export default function DashboardPage() {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={stagger}
      className="space-y-8"
    >
      {/* Header */}
      <motion.div variants={fadeInUp} className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, {mockData.userName} 👋
          </h1>
          <p className="mt-1 text-muted-foreground">
            Keep going — you&apos;re making great progress!
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border bg-card px-4 py-2.5 shadow-sm">
            <Flame className="h-5 w-5 text-orange-500" />
            <span className="text-lg font-bold">{mockData.streak}</span>
            <span className="text-sm text-muted-foreground">day streak</span>
          </div>
        </div>
      </motion.div>

      {/* Quick Actions */}
      <motion.div variants={fadeInUp} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Continue Learning */}
        <Card className="group relative overflow-hidden border-primary/20 bg-gradient-to-br from-primary/5 to-transparent transition-all hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <Badge variant="secondary" className="bg-primary/10 text-primary">
                Continue
              </Badge>
              <Play className="h-5 w-5 text-primary" />
            </div>
            <CardTitle className="mt-3 text-lg">{mockData.currentLesson}</CardTitle>
            <CardDescription>{mockData.currentUnit}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full shadow-md shadow-primary/20">
              <Link href="/learn">
                Continue Learning
                <ChevronRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Reviews Due */}
        <Card className="group relative overflow-hidden border-sakura/20 bg-gradient-to-br from-sakura/5 to-transparent transition-all hover:border-sakura/40 hover:shadow-lg hover:shadow-sakura/5">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <Badge variant="secondary" className="bg-sakura/10 text-sakura">
                Reviews Due
              </Badge>
              <Repeat className="h-5 w-5 text-sakura" />
            </div>
            <CardTitle className="mt-3 text-3xl font-bold">
              {mockData.reviewsDue}
            </CardTitle>
            <CardDescription>
              items ready for review
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="w-full border-sakura/30 text-sakura hover:bg-sakura/10">
              <Link href="/reviews">
                Start Reviews
                <ChevronRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Quick Practice */}
        <Card className="group relative overflow-hidden border-matcha/20 bg-gradient-to-br from-matcha/5 to-transparent transition-all hover:border-matcha/40 hover:shadow-lg hover:shadow-matcha/5 sm:col-span-2 lg:col-span-1">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <Badge variant="secondary" className="bg-matcha/10 text-matcha">
                Practice
              </Badge>
              <Target className="h-5 w-5 text-matcha" />
            </div>
            <CardTitle className="mt-3 text-lg">Quick Quiz</CardTitle>
            <CardDescription>
              Test your knowledge with a mixed quiz
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="w-full border-matcha/30 text-matcha hover:bg-matcha/10">
              <Link href="/practice">
                Start Practice
                <ChevronRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </motion.div>

      {/* Stats Grid */}
      <motion.div variants={fadeInUp} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Vocab Mastered",
            value: mockData.vocabMastered,
            icon: BookOpen,
            color: "text-primary",
            bg: "bg-primary/10",
          },
          {
            label: "Kanji Learned",
            value: mockData.kanjiMastered,
            icon: Languages,
            color: "text-matcha",
            bg: "bg-matcha/10",
          },
          {
            label: "Grammar Points",
            value: mockData.grammarMastered,
            icon: Brain,
            color: "text-fuji",
            bg: "bg-fuji/10",
          },
          {
            label: "Study Time",
            value: `${Math.floor(mockData.weeklyStudyMinutes / 60)}h ${mockData.weeklyStudyMinutes % 60}m`,
            icon: Clock,
            color: "text-umi",
            bg: "bg-umi/10",
            subtitle: "this week",
          },
        ].map((stat) => (
          <Card key={stat.label} className="transition-all hover:shadow-md">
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

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Overall Progress */}
        <motion.div variants={fadeInUp} className="lg:col-span-3">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Learning Progress
                  </CardTitle>
                  <CardDescription>Your journey to JLPT N5</CardDescription>
                </div>
                <Badge variant="secondary" className="text-lg font-bold">
                  {mockData.overallProgress}%
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Overall Progress</span>
                  <span className="font-medium">{mockData.lessonsCompleted}/{mockData.totalLessons} lessons</span>
                </div>
                <Progress value={mockData.overallProgress} className="h-3" />
              </div>

              {/* Category breakdowns */}
              {[
                { label: "Hiragana", progress: 100, color: "bg-primary" },
                { label: "Katakana", progress: 75, color: "bg-sakura" },
                { label: "Vocabulary", progress: 30, color: "bg-matcha" },
                { label: "Grammar", progress: 15, color: "bg-fuji" },
                { label: "Kanji", progress: 10, color: "bg-umi" },
              ].map((cat) => (
                <div key={cat.label}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{cat.label}</span>
                    <span className="font-medium">{cat.progress}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${cat.progress}%` }}
                      transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
                      className={`h-full rounded-full ${cat.color}`}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Activity */}
        <motion.div variants={fadeInUp} className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-yellow-500" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockData.recentActivity.map((activity, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-muted">
                      <activity.icon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{activity.title}</p>
                      <p className="text-xs text-muted-foreground">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>

              <Button variant="ghost" asChild className="mt-4 w-full">
                <Link href="/profile">
                  View all activity
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Upcoming Reviews */}
      <motion.div variants={fadeInUp}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-primary" />
              Study Plan
            </CardTitle>
            <CardDescription>
              Your upcoming reviews and next lessons
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border bg-muted/30 p-4">
                <p className="text-sm text-muted-foreground">Next Review</p>
                <p className="mt-1 text-lg font-semibold">In {mockData.nextReviewTime}</p>
                <p className="text-sm text-muted-foreground">{mockData.reviewsDue} items due</p>
              </div>
              <div className="rounded-xl border bg-muted/30 p-4">
                <p className="text-sm text-muted-foreground">Next Lesson</p>
                <p className="mt-1 text-lg font-semibold">{mockData.currentLesson}</p>
                <p className="text-sm text-muted-foreground">{mockData.currentUnit}</p>
              </div>
              <div className="rounded-xl border bg-muted/30 p-4">
                <p className="text-sm text-muted-foreground">Weekly Goal</p>
                <p className="mt-1 text-lg font-semibold">
                  {mockData.weeklyStudyMinutes} / 300 min
                </p>
                <Progress value={(mockData.weeklyStudyMinutes / 300) * 100} className="mt-2 h-2" />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}