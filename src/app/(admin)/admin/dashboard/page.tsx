"use client";

import { motion } from "framer-motion";
import {
  BookOpen,
  Brain,
  GraduationCap,
  Languages,
  Layers,
  Users,
  FileText,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const fadeIn = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };
const stagger = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.06 } } };

const stats = [
  { label: "Total Users", value: "1,234", icon: Users, color: "text-primary", bg: "bg-primary/10", href: "/admin/users" },
  { label: "Vocabulary", value: "2,300", icon: BookOpen, color: "text-matcha", bg: "bg-matcha/10", href: "/admin/vocabulary" },
  { label: "Kanji", value: "400", icon: Languages, color: "text-fuji", bg: "bg-fuji/10", href: "/admin/kanji" },
  { label: "Grammar Points", value: "180", icon: Brain, color: "text-sakura", bg: "bg-sakura/10", href: "/admin/grammar" },
  { label: "Units", value: "24", icon: Layers, color: "text-umi", bg: "bg-umi/10", href: "/admin/units" },
  { label: "Lessons", value: "96", icon: FileText, color: "text-orange-500", bg: "bg-orange-500/10", href: "/admin/lessons" },
  { label: "Quizzes", value: "48", icon: GraduationCap, color: "text-yellow-600", bg: "bg-yellow-500/10", href: "/admin/quizzes" },
  { label: "Active Today", value: "156", icon: TrendingUp, color: "text-primary", bg: "bg-primary/10", href: "/admin/analytics" },
];

export default function AdminDashboardPage() {
  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-8">
      <motion.div variants={fadeIn}>
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="mt-1 text-muted-foreground">
          Manage content, users, and monitor platform health
        </p>
      </motion.div>

      <motion.div variants={fadeIn} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href}>
            <Card className="transition-all hover:shadow-md hover:border-primary/20 cursor-pointer">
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
          </Link>
        ))}
      </motion.div>

      <motion.div variants={fadeIn}>
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common admin tasks</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { label: "Add Vocabulary", href: "/admin/vocabulary", icon: BookOpen },
              { label: "Add Grammar Point", href: "/admin/grammar", icon: Brain },
              { label: "Add Kanji", href: "/admin/kanji", icon: Languages },
              { label: "Create Quiz", href: "/admin/quizzes", icon: GraduationCap },
              { label: "Manage Units", href: "/admin/units", icon: Layers },
              { label: "View Analytics", href: "/admin/analytics", icon: TrendingUp },
            ].map((action) => (
              <Link
                key={action.label}
                href={action.href}
                className="flex items-center gap-3 rounded-xl border p-4 transition-all hover:bg-accent hover:border-primary/20"
              >
                <action.icon className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm font-medium">{action.label}</span>
              </Link>
            ))}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
