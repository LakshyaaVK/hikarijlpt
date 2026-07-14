"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronRight,
  Globe2,
  GraduationCap,
  Languages,
  LayoutGrid,
  Lightbulb,
  Repeat,
  Sparkles,
  Star,
  Target,
  Timer,
  Trophy,
  Zap,
} from "lucide-react";
import { useAuth, UserButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

// ─── Animation Variants ───

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } },
};

const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.8 } },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.2 },
  },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: "easeOut" as const } },
};

// ─── Floating Characters Background ───

function FloatingCharacters() {
  const chars = ["光", "日", "本", "語", "学", "文", "字", "読", "書", "話", "聞", "漢"];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {chars.map((char, i) => (
        <motion.span
          key={i}
          className="absolute text-primary/[0.04] text-6xl font-bold select-none jp-text"
          initial={{
            x: `${(i * 8.3) % 100}%`,
            y: `${(i * 13.7 + 10) % 90}%`,
            rotate: (i * 30) % 360,
          }}
          animate={{
            y: [`${(i * 13.7 + 10) % 90}%`, `${((i * 13.7 + 10) % 90) - 5}%`],
            rotate: [(i * 30) % 360, ((i * 30) % 360) + 10],
          }}
          transition={{
            duration: 4 + i * 0.5,
            repeat: Infinity,
            repeatType: "reverse",
            ease: "easeInOut",
          }}
        >
          {char}
        </motion.span>
      ))}
    </div>
  );
}

// ─── Navigation ───

function Navbar() {
  const { userId } = useAuth();
  
  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="fixed top-0 left-0 right-0 z-50 glass"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold text-lg jp-text">
            光
          </div>
          <span className="text-xl font-bold tracking-tight">Hikari</span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <Link
            href="#features"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Features
          </Link>
          <Link
            href="#path"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Learning Path
          </Link>
          <Link
            href="#pricing"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Pricing
          </Link>
          <Link
            href="#faq"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            FAQ
          </Link>
        </div>

        <div className="flex items-center gap-3">
          {!userId ? (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/sign-in">Sign In</Link>
              </Button>
              <Button size="sm" asChild className="shadow-lg shadow-primary/25">
                <Link href="/sign-up">
                  Start Free <ChevronRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild className="mr-2">
                <Link href="/dashboard">Go to Dashboard</Link>
              </Button>
              <UserButton />
            </>
          )}
        </div>
      </div>
    </motion.nav>
  );
}

// ─── Hero Section ───

function HeroSection() {
  const { userId } = useAuth();
  
  return (
    <section className="relative flex min-h-[100vh] items-center justify-center overflow-hidden px-6 pt-20">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/[0.04] via-transparent to-transparent" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[600px] w-[800px] rounded-full bg-primary/[0.06] blur-[120px]" />

      <FloatingCharacters />

      <div className="relative z-10 mx-auto max-w-5xl text-center">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="space-y-8"
        >
          {/* Badge */}
          <motion.div variants={fadeInUp} className="flex justify-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/[0.06] px-4 py-1.5 text-sm text-primary">
              <Sparkles className="h-4 w-4" />
              <span>Built for JLPT N5 & N4 mastery</span>
            </div>
          </motion.div>

          {/* Heading */}
          <motion.h1
            variants={fadeInUp}
            className="text-5xl font-bold leading-[1.1] tracking-tight sm:text-6xl md:text-7xl lg:text-8xl"
          >
            Your path to{" "}
            <span className="bg-gradient-to-r from-primary via-fuji to-sakura bg-clip-text text-transparent animate-gradient">
              Japanese mastery
            </span>
            <br />
            <span className="text-muted-foreground">starts here</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={fadeInUp}
            className="mx-auto max-w-2xl text-lg text-muted-foreground md:text-xl"
          >
            A structured, gamified learning path from zero to JLPT-ready.
            Master Hiragana, Katakana, Vocabulary, Kanji, and Grammar with
            spaced repetition, smart quizzes, and real exam prep.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            variants={fadeInUp}
            className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center"
          >
            <Button
              size="lg"
              asChild
              className="h-14 px-8 text-base shadow-xl shadow-primary/25 transition-all hover:shadow-2xl hover:shadow-primary/30"
            >
              <Link href={userId ? "/dashboard" : "/sign-up"}>
                {userId ? "Go to Dashboard" : "Start Learning Free"}
                <ChevronRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild className="h-14 px-8 text-base">
              <Link href="#features">See How It Works</Link>
            </Button>
          </motion.div>

          {/* Stats */}
          <motion.div
            variants={fadeInUp}
            className="mx-auto flex max-w-lg items-center justify-center gap-8 pt-4 text-sm text-muted-foreground"
          >
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-yellow-500" />
              <span>2,300+ vocab</span>
            </div>
            <div className="h-4 w-px bg-border" />
            <div className="flex items-center gap-2">
              <Languages className="h-4 w-4 text-primary" />
              <span>400+ kanji</span>
            </div>
            <div className="h-4 w-px bg-border" />
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-sakura" />
              <span>180+ grammar</span>
            </div>
          </motion.div>
        </motion.div>

        {/* Hero visual — Japanese character showcase */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="mt-16 md:mt-20"
        >
          <div className="mx-auto max-w-4xl rounded-2xl border bg-card/50 p-1 shadow-2xl backdrop-blur-sm">
            <div className="rounded-xl bg-gradient-to-b from-card to-background p-8 md:p-12">
              <div className="grid grid-cols-5 gap-4 md:gap-6">
                {[
                  { char: "あ", label: "Hiragana", color: "bg-primary/10 text-primary" },
                  { char: "カ", label: "Katakana", color: "bg-sakura/10 text-sakura" },
                  { char: "食", label: "Kanji", color: "bg-matcha/10 text-matcha" },
                  { char: "〜ている", label: "Grammar", color: "bg-fuji/10 text-fuji" },
                  { char: "食べる", label: "Vocab", color: "bg-umi/10 text-umi" },
                ].map((item, i) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.8 + i * 0.1 }}
                    className={`flex flex-col items-center gap-2 rounded-xl ${item.color} p-4 md:p-6 transition-transform hover:scale-105`}
                  >
                    <span className="text-2xl font-bold md:text-4xl jp-text">
                      {item.char}
                    </span>
                    <span className="text-xs font-medium opacity-70 md:text-sm">
                      {item.label}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ─── Features Section ───

const features = [
  {
    icon: Target,
    title: "Structured Learning Path",
    description:
      "A gated curriculum that takes you from Hiragana to N4 Grammar. Each unit unlocks only when you've mastered the prerequisites.",
    color: "text-primary bg-primary/10",
  },
  {
    icon: Repeat,
    title: "Spaced Repetition (SRS)",
    description:
      "SM-2 algorithm ensures you retain what you learn. Daily review queues keep vocabulary and kanji fresh in your memory.",
    color: "text-sakura bg-sakura/10",
  },
  {
    icon: Brain,
    title: "Smart Quizzes",
    description:
      "Multiple choice, fill-in-the-blank, and mixed quizzes that adapt to your level. Incorrect answers feed back into your review queue.",
    color: "text-matcha bg-matcha/10",
  },
  {
    icon: GraduationCap,
    title: "JLPT Mock Tests",
    description:
      "Full-length N5 and N4 mock exams with timed sections matching the real JLPT format. Track your readiness with detailed score breakdowns.",
    color: "text-fuji bg-fuji/10",
  },
  {
    icon: Zap,
    title: "Stroke Order Animation",
    description:
      "Learn to write every Hiragana, Katakana, and Kanji with animated SVG stroke-order diagrams from the KanjiVG dataset.",
    color: "text-umi bg-umi/10",
  },
  {
    icon: Trophy,
    title: "Streaks & Progress",
    description:
      "Daily study streaks, mastery tracking, and detailed analytics keep you motivated. See exactly where you stand on the path to JLPT success.",
    color: "text-yellow-600 bg-yellow-500/10",
  },
];

function FeaturesSection() {
  return (
    <section id="features" className="relative py-32 px-6">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/[0.02] to-transparent" />
      <div className="relative mx-auto max-w-7xl">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="text-center"
        >
          <motion.div variants={fadeInUp}>
            <span className="inline-flex items-center gap-2 text-sm font-medium text-primary">
              <Lightbulb className="h-4 w-4" />
              Why Hikari
            </span>
          </motion.div>
          <motion.h2
            variants={fadeInUp}
            className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl"
          >
            Everything you need to{" "}
            <span className="text-primary">pass the JLPT</span>
          </motion.h2>
          <motion.p
            variants={fadeInUp}
            className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground"
          >
            Not a pile of disconnected lessons — a real curriculum with built-in
            retention, gated progression, and exam-grade practice.
          </motion.p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="mt-20 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {features.map((feature) => (
            <motion.div
              key={feature.title}
              variants={scaleIn}
              className="group relative rounded-2xl border bg-card p-8 transition-all hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5"
            >
              <div
                className={`mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl ${feature.color} transition-transform group-hover:scale-110`}
              >
                <feature.icon className="h-6 w-6" />
              </div>
              <h3 className="mb-2 text-lg font-semibold">{feature.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// ─── Learning Path Preview ───

const pathSteps = [
  { emoji: "🔤", title: "Hiragana", desc: "46 characters + stroke order", level: "Foundation" },
  { emoji: "🔡", title: "Katakana", desc: "46 characters + stroke order", level: "Foundation" },
  { emoji: "📖", title: "N5 Vocabulary", desc: "~800 essential words", level: "N5" },
  { emoji: "📝", title: "N5 Grammar", desc: "~80 sentence patterns", level: "N5" },
  { emoji: "🈴", title: "N5 Kanji", desc: "~100 characters", level: "N5" },
  { emoji: "📖", title: "N4 Vocabulary", desc: "~1,500 intermediate words", level: "N4" },
  { emoji: "📝", title: "N4 Grammar", desc: "~100 advanced patterns", level: "N4" },
  { emoji: "🈴", title: "N4 Kanji", desc: "~300 characters", level: "N4" },
];

function PathSection() {
  return (
    <section id="path" className="py-32 px-6">
      <div className="mx-auto max-w-4xl">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="text-center"
        >
          <motion.div variants={fadeInUp}>
            <span className="inline-flex items-center gap-2 text-sm font-medium text-primary">
              <LayoutGrid className="h-4 w-4" />
              The Hikari Path
            </span>
          </motion.div>
          <motion.h2
            variants={fadeInUp}
            className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl"
          >
            From zero to JLPT-ready
          </motion.h2>
          <motion.p
            variants={fadeInUp}
            className="mx-auto mt-4 max-w-lg text-muted-foreground"
          >
            Each step unlocks only when you&apos;ve mastered the previous one.
            No shortcuts — just real progress.
          </motion.p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="relative mt-16"
        >
          {/* Vertical line */}
          <div className="absolute left-8 top-0 bottom-0 w-px bg-gradient-to-b from-primary/40 via-primary/20 to-transparent md:left-1/2" />

          {pathSteps.map((step, i) => (
            <motion.div
              key={step.title}
              variants={fadeInUp}
              className={`relative mb-8 flex items-start gap-6 ${
                i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
              }`}
            >
              {/* Node */}
              <div className="relative z-10 flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl border-2 border-primary/30 bg-card text-2xl shadow-lg md:absolute md:left-1/2 md:-translate-x-1/2">
                {step.emoji}
              </div>

              {/* Content card */}
              <div
                className={`flex-1 rounded-xl border bg-card p-5 transition-all hover:border-primary/20 hover:shadow-md ${
                  i % 2 === 0 ? "md:mr-[calc(50%+3rem)] md:text-right" : "md:ml-[calc(50%+3rem)]"
                }`}
              >
                <div
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    step.level === "Foundation"
                      ? "bg-matcha/10 text-matcha"
                      : step.level === "N5"
                        ? "bg-primary/10 text-primary"
                        : "bg-fuji/10 text-fuji"
                  }`}
                >
                  {step.level}
                </div>
                <h3 className="mt-2 text-lg font-semibold">{step.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{step.desc}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// ─── Social Proof ───

function TestimonialsSection() {
  const testimonials = [
    {
      name: "Yuki T.",
      role: "Passed JLPT N5",
      content:
        "The structured path made all the difference. I went from knowing zero Japanese to passing N5 in 6 months. The SRS system kept everything fresh.",
      avatar: "🎌",
    },
    {
      name: "Alex K.",
      role: "Studying for N4",
      content:
        "I've tried Duolingo, Anki, and textbooks. Hikari combines the best of all of them. The mock tests especially helped me feel prepared.",
      avatar: "📚",
    },
    {
      name: "Sarah M.",
      role: "Passed JLPT N4",
      content:
        "The grammar explanations are incredible — when to use, when NOT to use, common mistakes. This is what textbooks should be.",
      avatar: "✨",
    },
  ];

  return (
    <section className="py-32 px-6">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
          className="text-center"
        >
          <motion.h2
            variants={fadeInUp}
            className="text-3xl font-bold tracking-tight sm:text-4xl"
          >
            Loved by learners worldwide
          </motion.h2>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
          className="mt-16 grid gap-6 md:grid-cols-3"
        >
          {testimonials.map((t) => (
            <motion.div
              key={t.name}
              variants={scaleIn}
              className="rounded-2xl border bg-card p-8"
            >
              <div className="flex items-center gap-1 text-yellow-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                &ldquo;{t.content}&rdquo;
              </p>
              <div className="mt-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-lg">
                  {t.avatar}
                </div>
                <div>
                  <p className="text-sm font-medium">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// ─── Stats Section ───

function StatsSection() {
  const stats = [
    { value: "2,300+", label: "Vocabulary Words", icon: BookOpen },
    { value: "400+", label: "Kanji Characters", icon: Languages },
    { value: "180+", label: "Grammar Points", icon: Brain },
    { value: "10+", label: "Mock Tests", icon: Timer },
  ];

  return (
    <section className="py-20 px-6">
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
          className="grid grid-cols-2 gap-6 md:grid-cols-4"
        >
          {stats.map((stat) => (
            <motion.div
              key={stat.label}
              variants={scaleIn}
              className="rounded-2xl border bg-card p-6 text-center"
            >
              <stat.icon className="mx-auto mb-3 h-6 w-6 text-primary" />
              <div className="text-3xl font-bold">{stat.value}</div>
              <div className="mt-1 text-sm text-muted-foreground">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// ─── Pricing Section ───

function PricingSection() {
  const plans = [
    {
      name: "Free",
      price: "¥0",
      period: "forever",
      description: "Get started with the basics",
      features: [
        "Hiragana & Katakana courses",
        "First 50 vocabulary words",
        "Basic quizzes",
        "Limited SRS reviews (10/day)",
      ],
      cta: "Start Free",
      highlighted: false,
    },
    {
      name: "Pro",
      price: "¥980",
      period: "/month",
      description: "Full access to everything",
      features: [
        "Complete N5 & N4 curriculum",
        "2,300+ vocabulary words",
        "400+ kanji with stroke order",
        "Unlimited SRS reviews",
        "All mock tests",
        "Mistake notebook",
        "Priority support",
      ],
      cta: "Start Pro Trial",
      highlighted: true,
    },
    {
      name: "Lifetime",
      price: "¥9,800",
      period: "one-time",
      description: "All features, forever",
      features: [
        "Everything in Pro",
        "Future N3/N2/N1 content",
        "Early access to new features",
        "Community Discord access",
      ],
      cta: "Get Lifetime",
      highlighted: false,
    },
  ];

  return (
    <section id="pricing" className="py-32 px-6">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
          className="text-center"
        >
          <motion.h2
            variants={fadeInUp}
            className="text-3xl font-bold tracking-tight sm:text-4xl"
          >
            Simple, transparent pricing
          </motion.h2>
          <motion.p
            variants={fadeInUp}
            className="mx-auto mt-4 max-w-lg text-muted-foreground"
          >
            Start free, upgrade when you&apos;re ready. No hidden fees, no tricks.
          </motion.p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
          className="mt-16 grid gap-6 md:grid-cols-3"
        >
          {plans.map((plan) => (
            <motion.div
              key={plan.name}
              variants={scaleIn}
              className={`relative rounded-2xl border p-8 ${
                plan.highlighted
                  ? "border-primary bg-gradient-to-b from-primary/[0.04] to-transparent shadow-xl shadow-primary/10"
                  : "bg-card"
              }`}
            >
              {plan.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-4 py-1 text-xs font-medium text-primary-foreground">
                  Most Popular
                </div>
              )}
              <h3 className="text-lg font-semibold">{plan.name}</h3>
              <div className="mt-4">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="text-muted-foreground">
                  {" "}{plan.period}
                </span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {plan.description}
              </p>
              <ul className="mt-8 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-matcha" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <Button
                className={`mt-8 w-full ${
                  plan.highlighted
                    ? "shadow-lg shadow-primary/25"
                    : ""
                }`}
                variant={plan.highlighted ? "default" : "outline"}
                asChild
              >
                <Link href="/sign-up">{plan.cta}</Link>
              </Button>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// ─── FAQ Section ───

const faqs = [
  {
    q: "What is the JLPT?",
    a: "The Japanese-Language Proficiency Test (JLPT) is the most widely recognized standardized test for non-native Japanese speakers. It has 5 levels from N5 (beginner) to N1 (advanced). Hikari currently covers N5 and N4.",
  },
  {
    q: "How long does it take to prepare for N5?",
    a: "With consistent daily study (30-60 minutes), most learners can prepare for N5 in 3-6 months. Hikari's structured path and SRS system are designed to make this efficient.",
  },
  {
    q: "What is spaced repetition (SRS)?",
    a: "SRS is a learning technique that schedules reviews at increasing intervals based on how well you remember each item. It's the most efficient way to build long-term memory for vocabulary and kanji.",
  },
  {
    q: "Do I need any prior Japanese knowledge?",
    a: "No! Hikari starts from absolute zero with Hiragana. The structured path ensures you learn everything in the right order with no gaps.",
  },
  {
    q: "Are the mock tests similar to the real JLPT?",
    a: "Yes. Our mock tests follow the same section structure (Vocabulary/Grammar, Reading, Listening) and timing as the real JLPT N5 and N4 exams.",
  },
  {
    q: "Will you add N3/N2/N1 content?",
    a: "Yes! The platform is architected to support all JLPT levels. N3 content is planned for the next major update, with N2 and N1 following.",
  },
];

function FAQSection() {
  return (
    <section id="faq" className="py-32 px-6">
      <div className="mx-auto max-w-3xl">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
          className="text-center"
        >
          <motion.h2
            variants={fadeInUp}
            className="text-3xl font-bold tracking-tight sm:text-4xl"
          >
            Frequently asked questions
          </motion.h2>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeIn}
          className="mt-12"
        >
          <Accordion {...({ type: "single", collapsible: true } as any)} className="space-y-3">
            {faqs.map((faq, i) => (
              <AccordionItem
                key={i}
                value={`faq-${i}`}
                className="rounded-xl border bg-card px-6 data-[state=open]:border-primary/20"
              >
                <AccordionTrigger className="text-left text-base font-medium hover:no-underline">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
}

// ─── CTA Section ───

function CTASection() {
  const { userId } = useAuth();

  return (
    <section className="py-32 px-6">
      <div className="mx-auto max-w-4xl">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-fuji p-12 text-center text-primary-foreground md:p-20"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,oklch(1_0_0/0.1),transparent_60%)]" />
          <div className="relative z-10">
            <Globe2 className="mx-auto mb-6 h-12 w-12 opacity-80" />
            <h2 className="text-3xl font-bold sm:text-4xl md:text-5xl">
              Ready to start your Japanese journey?
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-lg opacity-80">
              Join thousands of learners on the path to JLPT success. Your first
              step is just a click away.
            </p>
            <Button
              size="lg"
              variant="secondary"
              asChild
              className="mt-8 h-14 px-8 text-base shadow-xl"
            >
              <Link href={userId ? "/dashboard" : "/sign-up"}>
                {userId ? "Go to Dashboard" : "Start Learning Free"}
                <ChevronRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ─── Footer ───

function Footer() {
  return (
    <footer className="border-t py-12 px-6">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground text-sm font-bold jp-text">
              光
            </div>
            <span className="font-semibold">Hikari</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Hikari. Built with 光 for Japanese learners worldwide.
          </p>
        </div>
      </div>
    </footer>
  );
}

// ─── Main Page ───

export default function LandingPage() {
  return (
    <main className="relative">
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <StatsSection />
      <PathSection />
      <TestimonialsSection />
      <PricingSection />
      <FAQSection />
      <CTASection />
      <Footer />
    </main>
  );
}