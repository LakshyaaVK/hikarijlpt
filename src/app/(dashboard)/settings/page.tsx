"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Moon, Settings, Sun, Bell, Globe, Shield } from "lucide-react";
import { useTheme } from "next-themes";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const fadeIn = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };
const stagger = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.08 } } };

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();

  // Settings states
  const [reviewLimit, setReviewLimit] = useState("50");
  const [showFurigana, setShowFurigana] = useState(true);
  const [autoplayAudio, setAutoplayAudio] = useState(false);
  const [reviewReminders, setReviewReminders] = useState(true);
  const [streakReminders, setStreakReminders] = useState(true);

  // Load preferences from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedLimit = localStorage.getItem("hikari-review-limit");
      if (savedLimit) setReviewLimit(savedLimit);

      const savedFurigana = localStorage.getItem("hikari-show-furigana");
      if (savedFurigana !== null) setShowFurigana(savedFurigana === "true");

      const savedAutoplay = localStorage.getItem("hikari-autoplay-audio");
      if (savedAutoplay !== null) setAutoplayAudio(savedAutoplay === "true");

      const savedReviewReminders = localStorage.getItem("hikari-review-reminders");
      if (savedReviewReminders !== null) setReviewReminders(savedReviewReminders === "true");

      const savedStreakReminders = localStorage.getItem("hikari-streak-reminders");
      if (savedStreakReminders !== null) setStreakReminders(savedStreakReminders === "true");
    }
  }, []);

  const handleLimitChange = (val: string | null) => {
    if (!val) return;
    setReviewLimit(val);
    localStorage.setItem("hikari-review-limit", val);
    toast.success(`Daily review limit set to ${val === "unlimited" ? "∞" : val}`);
  };

  const handleFuriganaChange = (checked: boolean) => {
    setShowFurigana(checked);
    localStorage.setItem("hikari-show-furigana", String(checked));
    toast.success(`Furigana display ${checked ? "enabled" : "disabled"}`);
  };

  const handleAutoplayChange = (checked: boolean) => {
    setAutoplayAudio(checked);
    localStorage.setItem("hikari-autoplay-audio", String(checked));
    toast.success(`Auto-play pronunciation ${checked ? "enabled" : "disabled"}`);
  };

  const handleReviewRemindersChange = (checked: boolean) => {
    setReviewReminders(checked);
    localStorage.setItem("hikari-review-reminders", String(checked));
    toast.success(`Review reminders ${checked ? "enabled" : "disabled"}`);
  };

  const handleStreakRemindersChange = (checked: boolean) => {
    setStreakReminders(checked);
    localStorage.setItem("hikari-streak-reminders", String(checked));
    toast.success(`Streak warnings ${checked ? "enabled" : "disabled"}`);
  };

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-8">
      <motion.div variants={fadeIn}>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <Settings className="h-8 w-8 text-primary" />
          Settings
        </h1>
        <p className="mt-1 text-muted-foreground">Customize your learning experience</p>
      </motion.div>

      <motion.div variants={fadeIn}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {theme === "dark" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
              Appearance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label>Theme</Label>
                <p className="text-sm text-muted-foreground">Choose light, dark, or system theme</p>
              </div>
              <Select value={theme} onValueChange={(val) => val && setTheme(val)}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="dark">Dark</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={fadeIn}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Study Preferences
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <Label>Daily Review Limit</Label>
                <p className="text-sm text-muted-foreground">Maximum reviews per session</p>
              </div>
              <Select value={reviewLimit} onValueChange={handleLimitChange}>
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                  <SelectItem value="unlimited">∞</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <Label>Show Furigana</Label>
                <p className="text-sm text-muted-foreground">Display reading hints above kanji</p>
              </div>
              <Switch checked={showFurigana} onCheckedChange={handleFuriganaChange} />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <Label>Auto-play Audio</Label>
                <p className="text-sm text-muted-foreground">Automatically play pronunciation audio</p>
              </div>
              <Switch checked={autoplayAudio} onCheckedChange={handleAutoplayChange} />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={fadeIn}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notifications
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label>Review Reminders</Label>
                <p className="text-sm text-muted-foreground">Get notified when reviews are due</p>
              </div>
              <Switch checked={reviewReminders} onCheckedChange={handleReviewRemindersChange} />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <Label>Streak Reminders</Label>
                <p className="text-sm text-muted-foreground">Don&apos;t break your study streak</p>
              </div>
              <Switch checked={streakReminders} onCheckedChange={handleStreakRemindersChange} />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={fadeIn}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Account
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Manage your account settings, email, and password through Clerk.
            </p>
            <Button variant="outline">Manage Account</Button>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
