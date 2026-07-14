"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, Brain, Languages, Search as SearchIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const fadeIn = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };

const mockResults = [
  { id: "1", type: "VOCABULARY", title: "食べる", subtitle: "to eat (たべる)", level: "N5" },
  { id: "2", type: "KANJI", title: "食", subtitle: "eat, food (ショク・た.べる)", level: "N5" },
  { id: "3", type: "GRAMMAR", title: "〜を食べる", subtitle: "Object marker with eating verbs", level: "N5" },
  { id: "4", type: "VOCABULARY", title: "食事", subtitle: "meal (しょくじ)", level: "N4" },
  { id: "5", type: "VOCABULARY", title: "食堂", subtitle: "dining hall (しょくどう)", level: "N4" },
];

const typeIcons: Record<string, typeof BookOpen> = {
  VOCABULARY: BookOpen,
  GRAMMAR: Brain,
  KANJI: Languages,
};

const typeColors: Record<string, string> = {
  VOCABULARY: "bg-primary/10 text-primary",
  GRAMMAR: "bg-fuji/10 text-fuji",
  KANJI: "bg-matcha/10 text-matcha",
};

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const results = query.length > 0 ? mockResults : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <SearchIcon className="h-8 w-8 text-primary" />
          Search
        </h1>
        <p className="mt-1 text-muted-foreground">
          Search across vocabulary, grammar, kanji, and lessons
        </p>
      </div>

      <div className="relative">
        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          placeholder="Search for Japanese words, kanji, or grammar..."
          className="h-14 pl-12 text-lg rounded-xl"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />
      </div>

      {query.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-20 text-center text-muted-foreground">
          <SearchIcon className="h-12 w-12 opacity-30" />
          <p>Start typing to search across all content</p>
          <div className="flex gap-2 text-sm">
            <Badge variant="secondary">Try: 食べる</Badge>
            <Badge variant="secondary">Try: particle は</Badge>
            <Badge variant="secondary">Try: 日</Badge>
          </div>
        </div>
      ) : (
        <motion.div initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.05 } } }} className="space-y-2">
          {results.map((item) => {
            const Icon = typeIcons[item.type] || BookOpen;
            return (
              <motion.div key={item.id} variants={fadeIn}>
                <Card className="cursor-pointer transition-all hover:shadow-md hover:border-primary/20">
                  <CardContent className="flex items-center gap-4 p-4">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${typeColors[item.type]}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold jp-text text-lg">{item.title}</p>
                      <p className="text-sm text-muted-foreground">{item.subtitle}</p>
                    </div>
                    <Badge variant="secondary" className="text-xs">{item.type}</Badge>
                    <Badge variant="outline" className="text-xs">{item.level}</Badge>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
