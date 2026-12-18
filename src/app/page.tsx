import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  BookOpenCheck,
  Bot,
  CalendarClock,
  CheckCircle2,
  FileSearch,
  Layers,
  ShieldCheck,
  Timer,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Reveal } from "@/components/landing/reveal";
import { VerificationBadge } from "@/components/verification-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { unstable_cache } from "next/cache";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { listCatalog, ownerName } from "@/lib/exam-config/service";

export const dynamic = "force-dynamic"; // live counts

const features = [
  {
    icon: Layers,
    title: "Nationwide exam catalogue",
    text: "National, state and university exams — each with its own configuration, dates, facts and verification status. Add or correct an exam without redesigning anything.",
    live: true,
  },
  {
    icon: CalendarClock,
    title: "Dashboard & exam countdown",
    text: "Track your own target dates, days remaining and what to do next in one focused workspace.",
    live: true,
  },
  {
    icon: ShieldCheck,
    title: "Honest data labelling",
    text: "Every pattern and date shows whether it is verified, pending or sample. Nothing is invented or guessed.",
    live: true,
  },
  {
    icon: BookOpenCheck,
    title: "Syllabus tracker",
    text: "Unit → chapter → topic progress with formula sheets, worked exam approaches, and revision tracking.",
    live: true,
  },
  {
    icon: FileSearch,
    title: "Previous-year paper analysis",
    text: "Practice bank and admin studio to publish questions and previous-year problems with step-by-step solutions.",
    live: true,
  },
  {
    icon: Timer,
    title: "Realistic mock tests",
    text: "Timed, palette-based CBT exam engine with server-enforced timers and real exam marking schemes.",
    live: true,
  },
  {
    icon: BarChart3,
    title: "Post-test analysis",
    text: "Subject breakdown, score and accuracy summaries, solution review, and automated mistake notebook.",
    live: true,
  },
  {
    icon: Bot,
    title: "AI study assistant",
    text: "Concept explanations, worked solutions, personalised study plans, and admission guidance.",
    live: true,
  },
  {
    icon: Bell,
    title: "Official update monitoring",
    text: "Source-linked, admin-verified exam announcements and 2026 pattern updates.",
    live: true,
  },
];

export default async function Landing() {
  const getLandingData = unstable_cache(
    () =>
      Promise.all([
        listCatalog(),
        db.user.count({ where: { role: "STUDENT" } }),
        db.studentAttempt.count({ where: { status: "SUBMITTED" } }),
        db.announcement.count({ where: { status: "VERIFIED" } }),
      ]),
    ["landing-stats"],
    { revalidate: 60 }
  );

  const [user, [catalog, students, attempts, verifiedAnn]] = await Promise.all([
    getCurrentUser(),
    getLandingData(),
  ]);

  const featured = catalog.filter((e) => e.category !== "ADMISSION_PROCESS").slice(0, 8);
  const verifiedExams = catalog.filter((e) => e.status === "VERIFIED").length;
  const processes = catalog.filter((e) => e.category === "ADMISSION_PROCESS").length;

  const stats = [
    { label: "Examinations & processes catalogued", value: catalog.length },
    { label: "Officially verified records", value: verifiedExams },
    { label: "Registered students", value: students },
    { label: "Mock tests completed", value: attempts },
  ];

  void verifiedAnn;
  void processes;

  const exploreHref = user ? "/explore" : "/login?next=%2Fexplore";

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <nav
            className="hidden items-center gap-7 text-sm font-medium text-muted-foreground md:flex"
            aria-label="Sections"
          >
            <a href="#exams" className="transition-colors hover:text-foreground">
              Exams
            </a>
            <a href="#features" className="transition-colors hover:text-foreground">
              Features
            </a>
            <a href="#how" className="transition-colors hover:text-foreground">
              How it works
            </a>
            <a href="#stats" className="transition-colors hover:text-foreground">
              Platform
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {user ? (
              <Button asChild size="sm" className="font-medium shadow-xs">
                <Link href="/dashboard">
                  Open dashboard
                  <ArrowRight className="ml-1 size-3.5" />
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                  <Link href="/login">Log in</Link>
                </Button>
                <Button asChild size="sm" className="font-medium shadow-xs">
                  <Link href="/register">Register</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-border/60">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(55%_55%_at_50%_0%,color-mix(in_oklch,var(--primary)_18%,transparent),transparent)]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,color-mix(in_oklch,var(--border)_45%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklch,var(--border)_45%,transparent)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_65%_55%_at_50%_0%,#000_60%,transparent_100%)]"
          />

          <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 sm:py-28 lg:py-32">
            <Reveal>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border/80 bg-background/80 px-3.5 py-1 text-xs font-medium text-muted-foreground shadow-xs backdrop-blur">
                <span className="size-2 rounded-full bg-emerald-500" aria-hidden />
                <span>Live build · Exam catalogue, CBT mocks &amp; analytics</span>
              </div>
            </Reveal>

            <Reveal delay={0.05}>
              <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl lg:leading-[1.08]">
                India&apos;s <span className="text-primary">AI-powered</span> engineering entrance
                prep &amp; admission guidance
              </h1>
            </Reveal>

            <Reveal delay={0.1}>
              <p className="mx-auto mt-6 max-w-2xl text-pretty text-base text-muted-foreground sm:text-lg sm:leading-relaxed">
                Explore national, state and university engineering entrance exams in one place.
                Every pattern, date and fact shows whether it is officially verified, pending, or
                sample data — nothing is guessed.
              </p>
            </Reveal>

            <Reveal delay={0.15} className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg" className="h-11 px-6 shadow-sm">
                <Link href={exploreHref}>
                  Explore exams
                  <ArrowRight className="ml-1.5 size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-11 bg-background/70 px-6">
                <a href="#exams">See supported exams</a>
              </Button>
            </Reveal>

            <Reveal delay={0.2}>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5 text-primary" aria-hidden />
                  Server-enforced CBT timers
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5 text-primary" aria-hidden />
                  Honest verification labels
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5 text-primary" aria-hidden />
                  Live database counts
                </span>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Exams Catalogue */}
        <section id="exams" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Catalogue
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
                Examinations in the catalogue
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
                Most entries are still <strong className="font-medium text-foreground">unverified</strong>{" "}
                and are labelled that way. Verified details always link to their official source.
              </p>
            </div>
            <Link
              href={exploreHref}
              className="group inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              View all {catalog.length}
              <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((e, i) => (
              <Reveal key={e.id} delay={(i % 4) * 0.04}>
                <Link href={`/exams/${e.slug}`} className="group block h-full focus:outline-none">
                  <Card className="flex h-full flex-col overflow-hidden border-border/70 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-primary/40 group-hover:shadow-md group-focus-visible:ring-2 group-focus-visible:ring-primary">
                    <div
                      className="h-1.5 w-full transition-all duration-200 group-hover:h-2"
                      style={{ background: e.accentColor }}
                    />
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-lg tracking-tight">{e.code}</CardTitle>
                        <ArrowUpRight
                          className="size-4 shrink-0 text-muted-foreground/60 transition-all group-hover:text-primary group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          aria-hidden
                        />
                      </div>
                      <CardDescription className="line-clamp-2 text-xs leading-relaxed">
                        {e.name}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="mt-auto space-y-3 pt-0 text-sm">
                      <p className="truncate text-xs text-muted-foreground">{ownerName(e)}</p>
                      <VerificationBadge status={e.status as never} />
                    </CardContent>
                  </Card>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Features */}
        <section id="features" className="scroll-mt-20 border-y border-border/60 bg-muted/30">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Capabilities
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
                Platform features
              </h2>
              <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                What works today, and what is being built next — we show the real status.
              </p>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((f, i) => (
                <Reveal key={f.title} delay={(i % 3) * 0.04}>
                  <Card className="h-full border-border/70 bg-background/80 transition-colors hover:border-border">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
                          <f.icon className="size-5" aria-hidden />
                        </div>
                        {f.live ? (
                          <Badge variant="success" className="text-[11px]">
                            Available now
                          </Badge>
                        ) : (
                          <Badge variant="muted" className="text-[11px]">
                            Planned
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="pt-3 text-base font-semibold tracking-tight">
                        {f.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm leading-relaxed text-muted-foreground">{f.text}</p>
                    </CardContent>
                  </Card>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Workflow
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">How it works</h2>
          </div>

          <ol className="mt-10 grid gap-6 sm:grid-cols-3">
            {[
              [
                "Create your account",
                "Register in under a minute and set your study profile.",
              ],
              [
                "Choose your exams",
                "Select one or more exams, pick a stream where relevant, and set your own target date and score.",
              ],
              [
                "Follow your dashboard",
                "See days remaining, your preparation status and the recommended next step.",
              ],
            ].map(([t, d], i) => (
              <Reveal key={t} delay={i * 0.06}>
                <li className="h-full list-none rounded-xl border border-border/70 bg-card p-6 shadow-xs">
                  <span className="mb-4 grid size-9 place-items-center rounded-lg bg-primary text-sm font-bold text-primary-foreground shadow-xs">
                    {i + 1}
                  </span>
                  <h3 className="text-base font-semibold tracking-tight">{t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </section>

        {/* Stats */}
        <section id="stats" className="scroll-mt-20 border-t border-border/60 bg-muted/30">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Transparency
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
                Platform at a glance
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Live counts straight from the database. We do not display invented success
                statistics.
              </p>
            </div>

            <dl className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {stats.map((s) => (
                <Card key={s.label} className="border-border/70 bg-background/80 shadow-xs">
                  <CardContent className="p-6">
                    <dd className="text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
                      {s.value}
                    </dd>
                    <dt className="mt-2 text-xs font-medium leading-snug text-muted-foreground sm:text-sm">
                      {s.label}
                    </dt>
                  </CardContent>
                </Card>
              ))}
            </dl>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/60 bg-background px-4 py-10 text-center text-xs text-muted-foreground sm:px-6">
        <div className="mx-auto max-w-4xl space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-medium">
            <Link href="/privacy" className="transition-colors hover:text-foreground hover:underline">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-foreground hover:underline">
              Terms &amp; Conditions
            </Link>
            <Link
              href="/cookie-policy"
              className="transition-colors hover:text-foreground hover:underline"
            >
              Cookie Policy
            </Link>
            <Link
              href="/refund-policy"
              className="transition-colors hover:text-foreground hover:underline"
            >
              Refund Policy
            </Link>
          </div>
          <p className="leading-relaxed">
            ENTRANCE PRO is an independent preparation platform. It is not affiliated with, or
            endorsed by, SRM, VIT, Shiv Nadar University, Amrita Vishwa Vidyapeetham or any other
            university or conducting authority.
          </p>
          <p>
            Always confirm dates, syllabus and eligibility on the official university website.
            Sample data is labelled as such.
          </p>
          <p className="pt-1">
            Operated by Rakesh Nagarajan · Chennai, Tamil Nadu, India · Support &amp; Grievance:{" "}
            <a
              href="mailto:rakeshnagarajan86@gmail.com"
              className="font-medium text-foreground/80 transition-colors hover:text-foreground hover:underline"
            >
              rakeshnagarajan86@gmail.com
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}