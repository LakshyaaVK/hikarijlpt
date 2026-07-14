"use client";

import { motion } from "framer-motion";
import { Bookmark, BookOpen, Brain, Languages, Filter } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const fadeIn = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };
const stagger = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.06 } } };

const mockBookmarks = [
  { id: "1", type: "VOCABULARY", title: "食べる", subtitle: "to eat (たべる)", level: "N5" },
  { id: "2", type: "KANJI", title: "日", subtitle: "day, sun (にち・ひ)", level: "N5" },
  { id: "3", type: "GRAMMAR", title: "〜ている", subtitle: "Ongoing action / state", level: "N5" },
  { id: "4", type: "VOCABULARY", title: "図書館", subtitle: "library (としょかん)", level: "N4" },
  { id: "5", type: "KANJI", title: "学", subtitle: "study, learning (がく)", level: "N5" },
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

export default function BookmarksPage() {
  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-8">
      <motion.div variants={fadeIn} className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Bookmark className="h-8 w-8 text-yellow-500" />
            Bookmarks
          </h1>
          <p className="mt-1 text-muted-foreground">
            Your saved items for quick reference
          </p>
        </div>
        <Badge variant="secondary">{mockBookmarks.length} items</Badge>
      </motion.div>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="vocabulary">Vocabulary</TabsTrigger>
          <TabsTrigger value="grammar">Grammar</TabsTrigger>
          <TabsTrigger value="kanji">Kanji</TabsTrigger>
        </TabsList>
        <TabsContent value="all" className="mt-4">
          <div className="space-y-2">
            {mockBookmarks.map((item) => {
              const Icon = typeIcons[item.type] || BookOpen;
              return (
                <motion.div key={item.id} variants={fadeIn}>
                  <Card className="transition-all hover:shadow-md hover:border-primary/20 cursor-pointer">
                    <CardContent className="flex items-center gap-4 p-4">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${typeColors[item.type]}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold jp-text text-lg">{item.title}</p>
                        <p className="text-sm text-muted-foreground">{item.subtitle}</p>
                      </div>
                      <Badge variant="secondary" className="text-xs">{item.level}</Badge>
                      <Button variant="ghost" size="icon" className="text-yellow-500">
                        <Bookmark className="h-4 w-4 fill-current" />
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </TabsContent>
        <TabsContent value="vocabulary"><p className="py-12 text-center text-muted-foreground">Filter by vocabulary bookmarks</p></TabsContent>
        <TabsContent value="grammar"><p className="py-12 text-center text-muted-foreground">Filter by grammar bookmarks</p></TabsContent>
        <TabsContent value="kanji"><p className="py-12 text-center text-muted-foreground">Filter by kanji bookmarks</p></TabsContent>
      </Tabs>
    </motion.div>
  );
}
