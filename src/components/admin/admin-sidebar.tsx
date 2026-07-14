"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Brain,
  GraduationCap,
  Home,
  Languages,
  Layers,
  LayoutDashboard,
  Settings,
  Users,
  FileText,
  BarChart3,
  PenTool,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

const adminNavItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Units", href: "/admin/units", icon: Layers },
  { label: "Lessons", href: "/admin/lessons", icon: FileText },
  { label: "Vocabulary", href: "/admin/vocabulary", icon: BookOpen },
  { label: "Grammar", href: "/admin/grammar", icon: Brain },
  { label: "Kanji", href: "/admin/kanji", icon: Languages },
  { label: "Quizzes", href: "/admin/quizzes", icon: PenTool },
  { label: "Mock Tests", href: "/admin/mock-tests", icon: GraduationCap },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden h-screen w-64 flex-shrink-0 border-r bg-sidebar lg:block">
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-3 px-4 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-destructive text-destructive-foreground font-bold text-sm">
            管
          </div>
          <div>
            <span className="text-lg font-bold">Hikari Admin</span>
            <p className="text-xs text-muted-foreground">Content Management</p>
          </div>
        </div>

        <Separator className="mx-4 w-auto" />

        <ScrollArea className="flex-1 px-3 py-4">
          <nav className="space-y-1">
            {adminNavItems.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  <item.icon className={cn("h-5 w-5", active ? "text-primary" : "text-muted-foreground")} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </ScrollArea>

        <div className="border-t p-3">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          >
            <Home className="h-5 w-5" />
            Back to Student View
          </Link>
        </div>
      </div>
    </aside>
  );
}
