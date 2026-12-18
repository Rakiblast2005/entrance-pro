import Link from "next/link";

export default function RefundPolicyPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-6 py-12 text-sm leading-relaxed">
      <h1 className="text-3xl font-bold tracking-tight">Refund &amp; Cancellation Policy</h1>
      <p className="text-muted-foreground">Last updated: December 18, 2026</p>

      <section className="space-y-2">
        <h2 className="text-base font-semibold">1. Free Platform Status &amp; No Hidden Fees</h2>
        <p>
          Entrance Pro is currently provided free of charge for B.Tech entrance examination
          preparation. There are no subscription charges, automatic renewals, or hidden fees.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold">2. Future Paid Features</h2>
        <p>
          If paid mock-test packs or premium study plans are introduced in the future, pricing
          and refund terms will be displayed clearly before checkout. Any duplicate or erroneous
          charge will be refunded within 7 business days upon verification.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold">3. Contact for Billing Queries</h2>
        <p>
          For questions about payments or refunds, contact{" "}
          <a href="mailto:rakeshnagarajan86@gmail.com" className="text-primary hover:underline">
            rakeshnagarajan86@gmail.com
          </a>
          . See also our{" "}
          <Link href="/terms" className="text-primary hover:underline">Terms</Link> and{" "}
          <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>.
        </p>
      </section>
    </main>
  );
}
