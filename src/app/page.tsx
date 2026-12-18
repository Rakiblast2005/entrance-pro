import Link from "next/link";
import { ArrowRight, BarChart3, Bell, BookOpenCheck, Bot, CalendarClock, FileSearch, ShieldCheck, Timer } from "lucide-react";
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
  { icon: BookOpenCheck, title: "Nationwide exam catalogue", text: "National, state and university exams â€” each with its own configuration, dates, facts and verification status. Add or correct an exam without redesigning anything.", live: true },
  { icon: CalendarClock, title: "Dashboard & exam countdown", text: "Track your own target dates, days remaining and what to do next.", live: true },
  { icon: ShieldCheck, title: "Honest data labelling", text: "Every pattern and date shows whether it is verified, pending or sample. Nothing is invented.", live: true },
  { icon: BookOpenCheck, title: "Syllabus tracker", text: "Unit -> chapter -> topic progress with formula sheets, worked exam approaches, and revision tracking.", live: true },
  { icon: FileSearch, title: "Previous-year paper analysis", text: "Practice bank and admin studio to publish questions and previous-year problems with step-by-step solutions.", live: true },
  { icon: Timer, title: "Realistic mock tests", text: "Timed, palette-based CBT exam engine with server-enforced timers and exam marking schemes.", live: true },
  { icon: BarChart3, title: "Post-test analysis", text: "Subject breakdown, score and accuracy summaries, solution review, and automated mistake notebook.", live: true },
  { icon: Bot, title: "AI study assistant", text: "Concept explanations, worked solutions, study plans, and admission guidance.", live: true },
  { icon: Bell, title: "Official update monitoring", text: "Source-linked, admin-verified exam announcements and 2026 pattern updates.", live: true },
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
  void verifiedAnn; void processes;

  const exploreHref = user ? "/explore" : "/login?next=%2Fexplore";

  return (
    <div>
      <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Logo />
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex" aria-label="Sections">
            <a href="#exams" className="hover:text-foreground">Exams</a>
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#how" className="hover:text-foreground">How it works</a>
            <a href="#stats" className="hover:text-foreground">Platform</a>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {user ? (
              <Button asChild size="sm"><Link href="/dashboard">Open dashboard</Link></Button>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm"><Link href="/login">Log in</Link></Button>
                <Button asChild size="sm"><Link href="/register">Register</Link></Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main">
        <section className="relative overflow-hidden border-b">
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_0%,color-mix(in_oklch,var(--primary)_18%,transparent),transparent)]" />
          <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:py-28">
            <Reveal><Badge className="mb-5">Early build Â· exam catalogue, dashboard and comparison are live</Badge></Reveal>
            <Reveal delay={0.05}>
              <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">India&apos;s <span className="text-primary">AI-powered</span> engineering entrance examination preparation and admission guidance platform</h1>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mx-auto mt-5 max-w-2xl text-lg text-muted-foreground">
                Explore national, state and university engineering entrance exams in one place. Every pattern, date and fact shows whether it is
                officially verified, pending, or sample data â€” nothing is guessed.
              </p>
            </Reveal>
            <Reveal delay={0.15} className="mt-8 flex flex-wrap justify-center gap-3">
              <Button asChild size="lg"><Link href={exploreHref}>Explore exams <ArrowRight /></Link></Button>
              <Button asChild size="lg" variant="outline"><a href="#exams">See supported exams</a></Button>
            </Reveal>
          </div>
        </section>

        <section id="exams" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-16">
          <h2 className="text-2xl font-semibold tracking-tight">Examinations in the catalogue</h2>
          <p className="mt-1 text-muted-foreground">Most entries are still <strong>unverified</strong> and are labelled that way. Verified details always link to their official source.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((e, i) => (
              <Reveal key={e.id} delay={(i % 4) * 0.05}>
                <Link href={`/exams/${e.slug}`} className="block h-full">
                  <Card className="h-full transition-shadow hover:shadow-md">
                    <div className="h-1.5 rounded-t-xl" style={{ background: e.accentColor }} />
                    <CardHeader><CardTitle>{e.code}</CardTitle><CardDescription className="line-clamp-2">{e.name}</CardDescription></CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      <p className="text-xs text-muted-foreground">{ownerName(e)}</p>
                      <VerificationBadge status={e.status as never} />
                    </CardContent>
                  </Card>
                </Link>
              </Reveal>
            ))}
          </div>
          <p className="mt-6 text-sm"><Link href={exploreHref} className="font-medium text-primary hover:underline">Explore all {catalog.length} examinations and admission processes â†’</Link></p>
        </section>

        <section id="features" className="scroll-mt-16 border-y bg-muted/40">
          <div className="mx-auto max-w-6xl px-4 py-16">
            <h2 className="text-2xl font-semibold tracking-tight">Platform features</h2>
            <p className="mt-1 text-muted-foreground">What works today, and what is being built next â€” we show the real status.</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((f, i) => (
                <Reveal key={f.title} delay={(i % 3) * 0.05}>
                  <Card className="h-full">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <f.icon className="size-6 text-primary" aria-hidden />
                        {f.live ? <Badge variant="success">Available now</Badge> : <Badge variant="muted">Planned</Badge>}
                      </div>
                      <CardTitle className="pt-2">{f.title}</CardTitle>
                    </CardHeader>
                    <CardContent><p className="text-sm text-muted-foreground">{f.text}</p></CardContent>
                  </Card>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="how" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-16">
          <h2 className="text-2xl font-semibold tracking-tight">How it works</h2>
          <ol className="mt-8 grid gap-6 sm:grid-cols-3">
            {[
              ["Create your account", "Register in under a minute and set your study profile."],
              ["Choose your exams", "Select one or more exams, pick a stream where relevant, and set your own target date and score."],
              ["Follow your dashboard", "See days remaining, your preparation status and the recommended next step."],
            ].map(([t, d], i) => (
              <Reveal key={t} delay={i * 0.08}>
                <li className="list-none">
                  <span className="mb-3 grid size-9 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">{i + 1}</span>
                  <h3 className="font-semibold">{t}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{d}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </section>

        <section id="stats" className="scroll-mt-16 border-t bg-muted/40">
          <div className="mx-auto max-w-6xl px-4 py-14">
            <h2 className="text-2xl font-semibold tracking-tight">Platform at a glance</h2>
            <p className="mt-1 text-sm text-muted-foreground">Live counts straight from the database. We do not display invented success statistics.</p>
            <dl className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {stats.map((s) => (
                <Card key={s.label}><CardContent className="p-5">
                  <dd className="text-3xl font-bold tabular-nums">{s.value}</dd>
                  <dt className="mt-1 text-sm text-muted-foreground">{s.label}</dt>
                </CardContent></Card>
              ))}
            </dl>
          </div>
        </section>
      </main>

      <footer className="border-t px-4 py-8 text-center text-xs text-muted-foreground space-y-2">
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link href="/privacy" className="hover:text-foreground hover:underline">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-foreground hover:underline">Terms &amp; Conditions</Link>
          <Link href="/cookie-policy" className="hover:text-foreground hover:underline">Cookie Policy</Link>
          <Link href="/refund-policy" className="hover:text-foreground hover:underline">Refund Policy</Link>
        </div>
        <p>ENTRANCE PRO is an independent preparation platform. It is not affiliated with, or endorsed by, SRM, VIT, Shiv Nadar University, Amrita Vishwa Vidyapeetham or any other university or conducting authority.</p>
        <p>Always confirm dates, syllabus and eligibility on the official university website. Sample data is labelled as such.</p>
        <p>
          Operated by Rakesh Nagarajan &middot; Chennai, Tamil Nadu, India &middot; Support &amp; Grievance:{" "}
          <a href="mailto:rakeshnagarajan86@gmail.com" className="hover:text-foreground hover:underline">
            rakeshnagarajan86@gmail.com
          </a>
        </p>
      </footer>
    </div>
  );
}