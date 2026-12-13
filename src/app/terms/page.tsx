export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-10 text-sm leading-relaxed">
      <h1 className="text-2xl font-bold tracking-tight">Terms and Conditions</h1>
      <p className="text-muted-foreground">Last updated: December 13, 2026</p>

      <section className="space-y-2">
        <h2 className="text-base font-semibold">1. Acceptable Use</h2>
        <p>
          Use Entrance Pro strictly for lawful personal exam preparation. Tampering with test
          timers, scoring, authentication, or unauthorized endpoints is prohibited.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold">2. Disclaimer</h2>
        <p>
          Mock tests, syllabus guides, and study analytics are provided for practice and do not
          guarantee admissions or official examination results.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold">3. Intellectual Property &amp; Open-Source Licenses</h2>
        <p>
          Entrance Pro application code, original study materials, and branding are protected by
          applicable copyright laws. This application also relies on open-source software packages
          (including Next.js, React, Prisma, Tailwind CSS, and PostgreSQL) distributed under their
          respective open-source licenses.
        </p>
      </section>
    </main>
  );
}