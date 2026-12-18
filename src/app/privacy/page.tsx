import Link from "next/link";

export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-10 text-sm leading-relaxed">
      <h1 className="text-2xl font-bold tracking-tight">Privacy Policy (DPDP Act &amp; GDPR Notice)</h1>
      <p className="text-muted-foreground">Last updated: December 18, 2026</p>

      <section className="space-y-2">
        <h2 className="text-base font-semibold">1. Data We Collect (Data Minimization)</h2>
        <p>
          Entrance Pro collects only the personal information required for account authentication,
          exam preparation, mock test attempts, bookmarks, and study progress tracking. Optional
          profile details (such as school, city, or daily study hours) are never required to use
          core features.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold">2. Consent &amp; DPDP Act Rights</h2>
        <p>
          We process personal data with your explicit consent under India&apos;s Digital Personal
          Data Protection (DPDP) Act. Applicants under 18 must have verifiable parent or guardian
          consent before creating an account. You may export or delete your account and personal
          data from your profile at any time.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold">3. GDPR Rights (Where Applicable)</h2>
        <p>Depending on your jurisdiction, you have the right to:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li><strong>Access &amp; Portability:</strong> Request a copy of your data via your profile export tool.</li>
          <li><strong>Rectification:</strong> Update or correct inaccurate profile information.</li>
          <li><strong>Erasure (&ldquo;Right to be Forgotten&rdquo;):</strong> Permanently delete your account and associated records.</li>
          <li><strong>Restriction &amp; Objection:</strong> Withdraw consent or object to non-essential processing.</li>
          <li><strong>Lodge a Complaint:</strong> Contact a competent data protection authority if you believe your rights have been infringed.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold">4. Third-Party Infrastructure &amp; Cookies</h2>
        <p>
          We do not use advertising networks, cross-site trackers, or data brokers. Core
          infrastructure relies on PostgreSQL hosting (database), Vercel (application hosting),
          and SMTP/email delivery for transactional authentication emails. See our{" "}
          <Link href="/cookie-policy" className="text-primary underline">Cookie Policy</Link>,{" "}
          <Link href="/terms" className="text-primary underline">Terms &amp; Conditions</Link>, and{" "}
          <Link href="/refund-policy" className="text-primary underline">Refund Policy</Link>.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold">5. Data Controller &amp; Grievance Contact</h2>
        <p>
          Operated by <strong>Rakesh Nagarajan</strong>, Chennai, Tamil Nadu, India. For privacy
          requests, data deletion assistance, or DPDP grievances, contact{" "}
          <a href="mailto:rakeshnagarajan86@gmail.com" className="text-primary underline">
            rakeshnagarajan86@gmail.com
          </a>
          .
        </p>
      </section>
    </main>
  );
}
