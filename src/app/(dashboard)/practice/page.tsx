"use client";

import { motion } from "framer-motion";
import {
  BookOpen,
  Brain,
  ChevronRight,
  Clock,
  Languages,
  Repeat,
  Shuffle,
  Target,
  Timer,
  XCircle,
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
import { Badge } from "@/components/ui/badge";

const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const practiceTypes = [
  {
    title: "Vocabulary Quiz",
    description: "Test your word knowledge with meaning, reading, and context questions",
    icon: BookOpen,
    color: "text-primary",
    bg: "bg-primary/10",
    borderColor: "border-primary/20 hover:border-primary/40",
    href: "/practice/vocabulary",
    stats: "800+ words",
  },
  {
    title: "Grammar Quiz",
    description: "Practice sentence patterns, particle usage, and conjugation",
    icon: Brain,
    color: "text-fuji",
    bg: "bg-fuji/10",
    borderColor: "border-fuji/20 hover:border-fuji/40",
    href: "/practice/grammar",
    stats: "180+ points",
  },
  {
    title: "Kanji Quiz",
    description: "Match kanji to meanings, readings, and example words",
    icon: Languages,
    color: "text-matcha",
    bg: "bg-matcha/10",
    borderColor: "border-matcha/20 hover:border-matcha/40",
    href: "/practice/kanji",
    stats: "400+ characters",
  },
  {
    title: "Mixed Quiz",
    description: "Random questions across all content types and JLPT levels",
    icon: Shuffle,
    color: "text-umi",
    bg: "bg-umi/10",
    borderColor: "border-umi/20 hover:border-umi/40",
    href: "/practice/mixed",
    stats: "All content",
  },
  {
    title: "Timed Challenge",
    description: "Race against the clock with rapid-fire questions",
    icon: Timer,
    color: "text-orange-500",
    bg: "bg-orange-500/10",
    borderColor: "border-orange-500/20 hover:border-orange-500/40",
    href: "/practice/timed",
    stats: "60 seconds",
  },
  {
    title: "Review Mistakes",
    description: "Practice questions you've previously answered incorrectly",
    icon: XCircle,
    color: "text-sakura",
    bg: "bg-sakura/10",
    borderColor: "border-sakura/20 hover:border-sakura/40",
    href: "/practice/mistakes",
    stats: "12 mistakes",
  },
];

export default function PracticePage() {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={stagger}
      className="space-y-8"
    >
      <motion.div variants={fadeIn}>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <Target className="h-8 w-8 text-primary" />
          Practice
        </h1>
        <p className="mt-1 text-muted-foreground">
          Choose a quiz type to sharpen your skills. Practice makes permanent!
        </p>
      </motion.div>

      <motion.div variants={fadeIn} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {practiceTypes.map((practice) => (
          <Card
            key={practice.title}
            className={`group transition-all hover:shadow-lg cursor-pointer ${practice.borderColor}`}
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${practice.bg}`}>
                  <practice.icon className={`h-5 w-5 ${practice.color}`} />
                </div>
                <Badge variant="secondary" className="text-xs">
                  {practice.stats}
                </Badge>
              </div>
              <CardTitle className="mt-3 text-lg">{practice.title}</CardTitle>
              <CardDescription>{practice.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full group-hover:bg-accent" asChild>
                <Link href={practice.href}>
                  Start Quiz
                  <ChevronRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </motion.div>

      {/* SRS Quick Access */}
      <motion.div variants={fadeIn}>
        <Card className="border-sakura/20 bg-gradient-to-br from-sakura/5 to-transparent">
          <CardContent className="flex items-center justify-between p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sakura/10">
                <Repeat className="h-6 w-6 text-sakura" />
              </div>
              <div>
                <h3 className="font-semibold">SRS Review Session</h3>
                <p className="text-sm text-muted-foreground">24 items due for spaced repetition review</p>
              </div>
            </div>
            <Button asChild className="bg-sakura text-sakura-foreground hover:bg-sakura/90">
              <Link href="/reviews">
                Go to Reviews
                <ChevronRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
