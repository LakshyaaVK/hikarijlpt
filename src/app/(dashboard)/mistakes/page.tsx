"use client";

import { motion } from "framer-motion";
import { AlertCircle, CheckCircle, Notebook, Repeat, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const fadeIn = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };
const stagger = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.06 } } };

const mockMistakes = [
  { id: "1", question: 'What does "食べる" mean?', yourAnswer: "to drink", correctAnswer: "to eat", type: "VOCABULARY", reviewed: false, date: "Today" },
  { id: "2", question: 'What is the reading of "学校"?', yourAnswer: "がくこう", correctAnswer: "がっこう", type: "VOCABULARY", reviewed: false, date: "Today" },
  { id: "3", question: "Fill in: 私＿学生です", yourAnswer: "が", correctAnswer: "は", type: "GRAMMAR", reviewed: true, date: "Yesterday" },
  { id: "4", question: 'What does the kanji "山" mean?', yourAnswer: "river", correctAnswer: "mountain", type: "KANJI", reviewed: false, date: "2 days ago" },
];

export default function MistakesPage() {
  const unreviewed = mockMistakes.filter((m) => !m.reviewed).length;

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-8">
      <motion.div variants={fadeIn} className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Notebook className="h-8 w-8 text-sakura" />
            Mistake Notebook
          </h1>
          <p className="mt-1 text-muted-foreground">
            Review your incorrect answers and turn mistakes into mastery
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Repeat className="h-4 w-4" />
            Add to SRS Queue
          </Button>
          <Button className="gap-2 bg-sakura text-sakura-foreground hover:bg-sakura/90">
            <Target className="h-4 w-4" />
            Practice Mistakes ({unreviewed})
          </Button>
        </div>
      </motion.div>

      <motion.div variants={fadeIn} className="space-y-3">
        {mockMistakes.map((mistake) => (
          <Card key={mistake.id} className={`transition-all hover:shadow-md ${mistake.reviewed ? "opacity-60" : ""}`}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">
                      {mistake.type}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{mistake.date}</span>
                    {mistake.reviewed && (
                      <Badge variant="secondary" className="text-xs bg-matcha/10 text-matcha">
                        <CheckCircle className="mr-1 h-3 w-3" />
                        Reviewed
                      </Badge>
                    )}
                  </div>
                  <p className="font-medium">{mistake.question}</p>
                  <div className="flex flex-wrap gap-4 text-sm">
                    <span className="text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3.5 w-3.5" />
                      Your answer: <span className="font-medium jp-text">{mistake.yourAnswer}</span>
                    </span>
                    <span className="text-matcha flex items-center gap-1">
                      <CheckCircle className="h-3.5 w-3.5" />
                      Correct: <span className="font-medium jp-text">{mistake.correctAnswer}</span>
                    </span>
                  </div>
                </div>
                {!mistake.reviewed && (
                  <Button variant="outline" size="sm">
                    Mark Reviewed
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </motion.div>
    </motion.div>
  );
}
