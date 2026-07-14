"use client";

import { motion } from "framer-motion";
import { GraduationCap, Sparkles, Clock, Layers, Award, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useState } from "react";

const fadeIn = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };
const stagger = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } };

export default function MockTestsComingSoonPage() {
  const [subscribed, setSubscribed] = useState(false);

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={stagger}
      className="max-w-4xl mx-auto py-12 px-6 space-y-12"
    >
      {/* Header */}
      <motion.div variants={fadeIn} className="space-y-4">
        <div className="flex items-center gap-3">
          <Badge className="bg-primary/10 text-primary border-primary/20 font-bold uppercase tracking-wider text-xs">
            Module under construction
          </Badge>
          <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
        </div>
        <h1 className="text-4xl font-black tracking-tight flex items-center gap-3">
          <GraduationCap className="h-9 w-9 text-primary" />
          JLPT Mock Examinations
        </h1>
        <p className="text-muted-foreground text-lg max-w-xl">
          Full-length, realistic practice exams modeled exactly on the official JLPT N5 and N4 formats to verify your real exam readiness.
        </p>
      </motion.div>

      {/* Feature Showcase Grid */}
      <motion.div variants={fadeIn} className="grid gap-6 md:grid-cols-2">
        {[
          {
            icon: Clock,
            title: "Official Exam Timing",
            desc: "Spaced and timed sections: Language Knowledge (Vocabulary/Grammar) and Reading. Exactly matching the real JLPT test limits.",
          },
          {
            icon: Layers,
            title: "Adaptive Grading Weights",
            desc: "Custom scoring algorithms that weight questions based on official grading guides so you get an accurate target score.",
          },
          {
            icon: Award,
            title: "Diagnostic Reports",
            desc: "Get detailed sub-score breakdowns for vocabulary, particles, reading comprehension, and conjugation errors to patch gaps.",
          },
          {
            icon: Sparkles,
            title: "Interactive Explanations",
            desc: "Every single mock exam question comes with deep grammatical annotations, vocab breakdowns, and reading guides.",
          },
        ].map((feat, index) => (
          <div
            key={index}
            className="flex gap-4 p-6 rounded-3xl bg-background/50 border border-white/5 shadow-sm hover:border-primary/20 transition-all duration-300 group"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary shrink-0 group-hover:scale-105 transition-transform duration-300">
              <feat.icon className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-lg text-foreground">{feat.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{feat.desc}</p>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Progress & Notify Box */}
      <motion.div
        variants={fadeIn}
        className="p-8 rounded-[2.5rem] bg-gradient-to-br from-primary/5 via-background to-transparent border border-white/10 shadow-xl relative overflow-hidden"
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/5 blur-[100px] rounded-full pointer-events-none" />
        
        <div className="max-w-xl mx-auto text-center space-y-6 relative z-10">
          <div className="space-y-2">
            <h2 className="text-2xl font-black">Development Status</h2>
            <p className="text-sm text-muted-foreground">We are constructing N5 and N4 practice mock booklets. Releasing soon!</p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-muted-foreground">
              <span>EXAM DATA LOAD & TIMING ENGINE</span>
              <span>70% COMPLETE</span>
            </div>
            <Progress value={70} className="h-2" />
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-center gap-3 justify-center">
            {subscribed ? (
              <Badge className="bg-matcha text-matcha-foreground h-11 px-6 rounded-full font-bold text-sm shadow-md animate-pulse">
                ✓ Subscribed for Updates
              </Badge>
            ) : (
              <Button
                onClick={() => setSubscribed(true)}
                className="h-11 px-8 rounded-full font-bold shadow-lg shadow-primary/20 flex items-center justify-center"
              >
                <Bell className="mr-2 h-4 w-4" /> Notify Me on Launch
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
