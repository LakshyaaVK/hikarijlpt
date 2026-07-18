"use client";

import React, { useState, useEffect, useTransition, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  Repeat, 
  Zap, 
  Brain, 
  Clock, 
  Trophy, 
  Flame, 
  TrendingUp, 
  BookOpen, 
  Search, 
  ChevronRight,
  Filter,
  RefreshCw,
  Sparkles
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { getDailyStats, getReviewStats, getReviewedItems, getReviewsDashboardData } from "@/actions/reviews";
import { ReviewHeatmap } from "./ReviewHeatmap";
import { WeeklyChart } from "./WeeklyChart";
import { LevelBadge } from "./LevelBadge";
import { toast } from "sonner";

export default function ReviewsDashboardClient({
  initialDailyStats,
  initialReviewStats,
  initialReviewedItems,
}: {
  initialDailyStats: any;
  initialReviewStats: any;
  initialReviewedItems: any[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Stats state
  const [dailyStats, setDailyStats] = useState<any>(initialDailyStats);
  const [reviewStats, setReviewStats] = useState<any>(initialReviewStats);
  const [loadingStats, setLoadingStats] = useState(false);

  // Search & Filter state
  const [search, setSearch] = useState("");
  const [libraryTypeFilter, setLibraryTypeFilter] = useState("ALL");
  const [masteryFilter, setMasteryFilter] = useState("ALL");
  const [reviewedItems, setReviewedItems] = useState<any[]>(initialReviewedItems);
  const [loadingKanji, setLoadingKanji] = useState(false);

  // Selected types for review session
  const [selectedTypes, setSelectedTypes] = useState<Record<string, boolean>>({
    hiragana: true,
    katakana: true,
    kanji: true,
    vocabulary: true,
  });

  const toggleType = (type: string) => {
    setSelectedTypes((prev) => {
      const next = { ...prev, [type]: !prev[type] };
      const hasSelected = Object.values(next).some((v) => v);
      if (!hasSelected) return prev; // Keep at least one selected
      return next;
    });
  };

  // Review batch limit state (read from localStorage)
  const [reviewLimit, setReviewLimit] = useState("50");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedLimit = localStorage.getItem("hikari-review-limit");
      if (savedLimit) {
        setReviewLimit(savedLimit);
      }
    }
  }, []);

  const activeTypes = Object.entries(selectedTypes)
    .filter(([_, enabled]) => enabled)
    .map(([type]) => type.toUpperCase())
    .join(",");

  const sessionUrl = `/reviews/session?types=${activeTypes}&limit=${reviewLimit}`;

  // Fetch stats with timezone offset in a single call to avoid sequential action delay
  const fetchStats = async () => {
    try {
      const offset = new Date().getTimezoneOffset();
      // Only trigger visual skeleton loading if stats are empty
      if (!dailyStats || !reviewStats) {
        setLoadingStats(true);
      }
      const data = await getReviewsDashboardData(offset);
      if (data) {
        setDailyStats(data.dailyStats);
        setReviewStats(data.reviewStats);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to load review stats");
    } finally {
      setLoadingStats(false);
    }
  };

  // Fetch reviewed items list
  const fetchItems = async () => {
    setLoadingKanji(true);
    try {
      const data = await getReviewedItems(search, libraryTypeFilter, masteryFilter);
      setReviewedItems(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingKanji(false);
    }
  };

  const isMounted = useRef(false);

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    if (!isMounted.current) {
      isMounted.current = true;
      return;
    }
    fetchItems();
  }, [search, libraryTypeFilter, masteryFilter]);

  return (
    <div className="space-y-8 max-w-5xl mx-auto py-6">
      
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between select-none">
        <div>
          <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
            <Repeat className="h-8 w-8 text-primary" />
            Spaced Repetition (SRS)
          </h1>
          <p className="mt-1 text-muted-foreground font-medium">
            Strengthen your neural connections using SM-2 scheduled reviews.
          </p>
        </div>

        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => { fetchStats(); fetchItems(); }}
            className="rounded-xl border-border/40 hover:bg-muted"
            title="Refresh statistics"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>

          {dailyStats?.cardsDue > 0 ? (
            <Button asChild className="rounded-xl shadow-lg shadow-primary/20 font-bold px-6">
              <Link href={`${sessionUrl}&mode=due`}>
                Start Review Session ({dailyStats.cardsDue})
                <ChevronRight className="ml-1.5 h-4.5 w-4.5" />
              </Link>
            </Button>
          ) : (
            <Button 
              asChild 
              variant="outline" 
              className="rounded-xl font-bold px-6 border-border/40 hover:bg-muted"
            >
              {(!dailyStats?.cardsLearned || dailyStats.cardsLearned === 0) ? (
                <span className="opacity-50 flex items-center cursor-not-allowed select-none">
                  No cards learned
                  <ChevronRight className="ml-1.5 h-4.5 w-4.5" />
                </span>
              ) : (
                <Link href={`${sessionUrl}&mode=cram`}>
                  Start Cram Session
                  <ChevronRight className="ml-1.5 h-4.5 w-4.5" />
                </Link>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Review Type Selector (Session Material Filter) */}
      <div className="bg-muted/30 border border-border/20 p-4 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none">
        <div className="text-left">
          <p className="text-sm font-bold text-foreground">Review Materials</p>
          <p className="text-xs text-muted-foreground">Select which cards you want to study in this session</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {["hiragana", "katakana", "kanji", "vocabulary"].map((type) => {
            const enabled = selectedTypes[type];
            return (
              <Button
                key={type}
                variant={enabled ? "default" : "outline"}
                size="sm"
                onClick={() => toggleType(type)}
                className={`rounded-full font-bold h-9 px-4 capitalize transition-all ${
                  enabled 
                    ? "bg-primary text-primary-foreground hover:bg-primary/95" 
                    : "border-border/40 text-muted-foreground hover:bg-muted"
                }`}
              >
                {type}
              </Button>
            );
          })}
        </div>
      </div>

      {/* Gamification Level & Stats Grid */}
      <div className="grid gap-6 md:grid-cols-3">
        {loadingStats ? (
          <>
            <Skeleton className="h-32 rounded-3xl" />
            <Skeleton className="h-32 rounded-3xl" />
            <Skeleton className="h-32 rounded-3xl" />
          </>
        ) : (
          <>
            {/* Level Badge */}
            {reviewStats?.levelInfo && (
              <LevelBadge levelInfo={reviewStats.levelInfo} totalXp={dailyStats?.totalXp || 0} />
            )}

            {/* Reviews Due Card */}
            <Card className="rounded-3xl border-border/40 hover:shadow-md transition-shadow relative overflow-hidden">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-primary/5 blur-[50px] rounded-full pointer-events-none -z-10" />
              <CardContent className="flex items-center gap-4 p-6 h-full justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10">
                    <Zap className="h-6 w-6 text-primary" />
                  </div>
                  <div className="text-left">
                    <p className="text-3xl font-black">{dailyStats?.cardsDue || 0}</p>
                    <p className="text-xs text-muted-foreground font-semibold">Reviews Due</p>
                  </div>
                </div>
                {dailyStats?.cardsDue > 0 ? (
                  <Button asChild size="sm" className="rounded-full font-bold shadow-md shadow-primary/10">
                    <Link href={`${sessionUrl}&mode=due`}>Review</Link>
                  </Button>
                ) : (
                  <div className="flex items-center gap-2 select-none">
                    <Badge variant="secondary" className="bg-matcha/10 text-matcha font-bold">Clear</Badge>
                    {dailyStats?.cardsLearned > 0 && (
                      <Button asChild size="sm" variant="outline" className="rounded-full font-bold h-8 border-border/40 hover:bg-muted">
                        <Link href={`${sessionUrl}&mode=cram`}>Cram</Link>
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Streak Tracker Card */}
            <Card className="rounded-3xl border-border/40 hover:shadow-md transition-shadow">
              <CardContent className="flex items-center gap-4 p-6 h-full">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500/10">
                  <Flame className="h-6 w-6 text-orange-500 animate-pulse" />
                </div>
                <div className="text-left">
                  <p className="text-3xl font-black">{dailyStats?.currentStreak || 0} Days</p>
                  <p className="text-xs text-muted-foreground font-semibold">
                    Streak (Longest: {dailyStats?.longestStreak || 0}d)
                  </p>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Primary Stats Grid */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-4 select-none">
        {loadingStats ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))
        ) : (
          <>
            <div className="bg-card border border-border/40 p-4 rounded-2xl flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-matcha/10 flex items-center justify-center text-matcha flex-shrink-0">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div className="text-left">
                <p className="text-lg font-bold">{dailyStats?.todayReviews || 0} / {dailyStats?.dailyGoal || 20}</p>
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Today's Reviews</p>
              </div>
            </div>

            <div className="bg-card border border-border/40 p-4 rounded-2xl flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                <BookOpen className="h-5 w-5" />
              </div>
              <div className="text-left">
                <p className="text-lg font-bold">{dailyStats?.cardsLearned || 0}</p>
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Cards Learned</p>
              </div>
            </div>

            <div className="bg-card border border-border/40 p-4 rounded-2xl flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-fuji/10 flex items-center justify-center text-fuji flex-shrink-0">
                <Trophy className="h-5 w-5" />
              </div>
              <div className="text-left">
                <p className="text-lg font-bold">{dailyStats?.masteredKanji || 0}</p>
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Mastered Kanji</p>
              </div>
            </div>

            <div className="bg-card border border-border/40 p-4 rounded-2xl flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-500 flex-shrink-0">
                <Brain className="h-5 w-5" />
              </div>
              <div className="text-left">
                <p className="text-lg font-bold">{dailyStats?.averageAccuracy || 0}%</p>
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Avg Accuracy</p>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Heatmap & Weekly Chart */}
      <div className="grid gap-6 md:grid-cols-5">
        <div className="md:col-span-3">
          {loadingStats ? (
            <Skeleton className="h-[180px] rounded-3xl" />
          ) : (
            reviewStats?.heatmapData && (
              <ReviewHeatmap data={reviewStats.heatmapData} />
            )
          )}
        </div>
        <div className="md:col-span-2">
          {loadingStats ? (
            <Skeleton className="h-[180px] rounded-3xl" />
          ) : (
            reviewStats?.weeklyChartData && (
              <WeeklyChart data={reviewStats.weeklyChartData} />
            )
          )}
        </div>
      </div>

      {/* Reviewed Items List with Filter & Search */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center justify-between select-none">
          <h3 className="text-lg font-black text-foreground flex items-center gap-2">
            <Filter className="h-5 w-5 text-muted-foreground" />
            Your Reviewed Library
          </h3>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Input */}
            <div className="relative w-full md:w-48">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 h-10 rounded-xl border-border/40 focus-visible:ring-primary w-full bg-card"
              />
            </div>

            {/* Content Type Filter */}
            <Select value={libraryTypeFilter} onValueChange={(val) => val && setLibraryTypeFilter(val)}>
              <SelectTrigger className="w-32 h-10 rounded-xl border-border/40 bg-card">
                <SelectValue placeholder="All Materials" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border/60">
                <SelectItem value="ALL">All Materials</SelectItem>
                <SelectItem value="KANJI">Kanji</SelectItem>
                <SelectItem value="HIRAGANA">Hiragana</SelectItem>
                <SelectItem value="KATAKANA">Katakana</SelectItem>
                <SelectItem value="VOCABULARY">Vocabulary</SelectItem>
              </SelectContent>
            </Select>

            {/* Mastery Level Filter */}
            <Select value={masteryFilter} onValueChange={(val) => val && setMasteryFilter(val)}>
              <SelectTrigger className="w-32 h-10 rounded-xl border-border/40 bg-card">
                <SelectValue placeholder="Mastery" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border/60">
                <SelectItem value="ALL">All Mastery</SelectItem>
                <SelectItem value="NEW">New (0d)</SelectItem>
                <SelectItem value="LEARNING">Learning (&lt;21d)</SelectItem>
                <SelectItem value="MASTERED">Mastered (21d+)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Reviewed cards list */}
        {loadingKanji ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-36 rounded-2xl" />
            ))}
          </div>
        ) : reviewedItems.length === 0 ? (
          <div className="bg-card border border-border/25 rounded-3xl p-12 text-center text-muted-foreground select-none">
            {search || libraryTypeFilter !== "ALL" || masteryFilter !== "ALL"
              ? "No reviewed items match your filters."
              : "You haven't reviewed any items yet. Complete chapters in the Learning Path to start reviewing!"}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
            {reviewedItems.map((k) => (
              <div 
                key={k.id}
                className="bg-card border border-border/40 p-4 rounded-2xl hover:border-primary/50 transition-colors text-center relative group flex flex-col justify-between h-36"
              >
                <Badge 
                  variant="secondary" 
                  className={`absolute top-1.5 right-1.5 text-[8px] px-1.5 py-0.2 font-black ${
                    k.mastery === "MASTERED" 
                      ? "bg-matcha/20 text-matcha border-matcha/25 border" 
                      : k.mastery === "LEARNING"
                      ? "bg-primary/20 text-primary border-primary/25 border"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {k.mastery}
                </Badge>
                
                <div className="mt-1">
                  <span className="text-3xl font-black jp-text text-foreground block group-hover:scale-110 transition-transform">
                    {k.character}
                  </span>
                  <span className="text-xs text-muted-foreground font-semibold block truncate mt-0.5" title={k.meaning}>
                    {k.meaning}
                  </span>
                  {k.contentType === "KANJI" && (
                    <div className="text-[9px] text-muted-foreground/80 mt-1.5 font-bold space-y-0.5 text-left bg-muted/20 p-1.5 rounded-lg border border-border/10">
                      {k.onyomi && <div className="truncate">音: {k.onyomi}</div>}
                      {k.kunyomi && <div className="truncate">訓: {k.kunyomi}</div>}
                    </div>
                  )}
                  {k.contentType === "VOCABULARY" && k.romaji && (
                    <div className="text-[10px] text-primary/70 mt-1.5 font-bold truncate jp-text">
                      {k.romaji}
                    </div>
                  )}
                </div>
                
                <div className="flex justify-between items-center pt-1 border-t border-border/10 text-[9px] text-muted-foreground/60 font-bold select-none">
                  <span className="capitalize">{k.contentType.toLowerCase()}</span>
                  <span>SRS: {k.interval}d</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
