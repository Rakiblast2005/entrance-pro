import Link from "next/link";

export default function CookiePolicyPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-6 py-12 text-sm leading-relaxed">
      <h1 className="text-3xl font-bold tracking-tight">Cookie Policy</h1>
      <p className="text-muted-foreground">Last updated: December 18, 2026</p>

      <section className="space-y-2">
        <h2 className="text-base font-semibold">1. Essential Cookies Only</h2>
        <p>
          Entrance Pro uses strictly necessary cookies and browser storage to keep you signed in,
          protect sessions against unauthorized access, and remember your light/dark theme preference.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold">2. No Advertising or Cross-Site Tracking</h2>
        <p>
          We do not run third-party advertising networks, cross-site trackers, or behavioral
          profiling cookies.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold">3. Managing Your Preferences</h2>
        <p>
          You can clear cookies or local storage at any time in your browser settings. Note that
          disabling essential session cookies will prevent login. For more details, read our{" "}
          <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>.
        </p>
      </section>
    </main>
  );
}
