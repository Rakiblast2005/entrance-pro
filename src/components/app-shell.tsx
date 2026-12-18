"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  Bell,
  BookOpen,
  Bot,
  ClipboardCheck,
  Compass,
  FilePlus2,
  GitCompare,
  GraduationCap,
  HelpCircle,
  Landmark,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  ShieldCheck,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { sendJson } from "@/lib/client-api";
import { cn } from "@/lib/utils";

const STUDENT_NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/explore", label: "Explore Exams", icon: Compass },
  { href: "/exams", label: "My Exams", icon: GraduationCap },
  { href: "/syllabus", label: "Syllabus & Notes", icon: BookOpen },
  { href: "/practice", label: "Question Bank", icon: HelpCircle },
  { href: "/mock-tests", label: "Mock Tests", icon: ClipboardCheck },
  { href: "/mistakes", label: "Mistake Notebook", icon: AlertCircle },
  { href: "/ai-tutor", label: "AI Tutor", icon: Bot },
  { href: "/admissions", label: "Admission Guide", icon: Landmark },
  { href: "/updates", label: "2026 Updates", icon: Bell },
  { href: "/compare", label: "Compare Exams", icon: GitCompare },
  { href: "/profile", label: "Profile", icon: UserRound },
];

const ADMIN_NAV = [
  { href: "/admin", label: "Admin Command Center", icon: ShieldCheck },
  { href: "/admin/questions", label: "Question & PYQ Manager", icon: FilePlus2 },
  { href: "/admin/mocks", label: "CBT Mock Builder", icon: ClipboardCheck },
  { href: "/admin/announcements", label: "Announcements & Alerts", icon: Megaphone },
  { href: "/admin/users", label: "User & Role Management", icon: Users },
  { href: "/admin/students", label: "Students", icon: Users },
  { href: "/practice", label: "Preview Question Bank", icon: HelpCircle },
  { href: "/explore", label: "Exam Catalogue", icon: Compass },
  { href: "/updates", label: "Live 2026 Updates", icon: Bell },
  { href: "/profile", label: "Admin Profile", icon: UserRound },
];

export function AppShell({
  user,
  children,
}: {
  user: { name: string; email: string; role?: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const isAdmin = user.role === "ADMIN";
  const navItems = isAdmin ? ADMIN_NAV : STUDENT_NAV;
  const homeHref = isAdmin ? "/admin" : "/dashboard";

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function logout() {
    await sendJson("/api/auth/logout");
    router.replace("/");
    router.refresh();
  }

  const nav = (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {navItems.map(({ href, label, icon: Icon }) => {
        const active =
          href === "/admin"
            ? pathname === "/admin"
            : pathname === href || pathname.startsWith(href + "/");
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className="size-4 shrink-0" /> {label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="hidden border-r bg-card lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:overflow-y-auto lg:p-4">
        <div className="mb-6 flex items-center justify-between gap-2 px-2">
          <Logo href={homeHref} />
          <div className="flex items-center gap-1.5">
            <Link
              href="/"
              title="Public Landing Page"
              className="rounded-md border px-2 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              Home
            </Link>
            {isAdmin && <Badge variant="default">ADMIN</Badge>}
          </div>
        </div>
        {nav}
        <div className="mt-auto space-y-2 border-t pt-4">
          <div className="px-2 text-sm">
            <div className="flex items-center gap-2">
              <p className="truncate font-medium">{user.name}</p>
            </div>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
          <Button variant="ghost" size="sm" className="w-full justify-start" onClick={logout}>
            <LogOut className="mr-2 size-4" /> Sign out
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background/90 px-4 backdrop-blur">
          <div className="flex items-center gap-2 lg:hidden">
            <Button
              variant="ghost"
              size="icon"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <X /> : <Menu />}
            </Button>
            <Logo href={homeHref} />
          </div>
          <div className="hidden text-sm text-muted-foreground lg:block">
            {isAdmin
              ? "ENTRANCE PRO \u00B7 Administrator Control Center & Content Governance"
              : "ENTRANCE PRO \u00B7 Complete B.Tech Entrance Preparation & Admission Suite"}
          </div>
          <ThemeToggle />
        </header>

        {open && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-[1px]"
            />
            <aside className="relative z-10 flex h-dvh w-72 max-w-[85vw] flex-col overflow-y-auto border-r bg-card p-4 shadow-xl">
              <div className="sticky top-0 z-10 -mx-4 -mt-4 mb-4 flex items-center justify-between gap-2 border-b bg-card px-4 py-3">
                <Logo href={homeHref} />
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Close menu"
                  onClick={() => setOpen(false)}
                >
                  <X className="size-4" />
                </Button>
              </div>
              {nav}
              <div className="mt-auto space-y-2 border-t pt-4">
                <div className="px-2 text-sm">
                  <p className="truncate font-medium">{user.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                </div>
                <Button variant="ghost" size="sm" className="w-full justify-start" onClick={logout}>
                  <LogOut className="mr-2 size-4" /> Sign out
                </Button>
              </div>
            </aside>
          </div>
        )}

        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          Skip to main content
        </a>
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
