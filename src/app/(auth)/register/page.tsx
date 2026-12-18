import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/forms";

export const metadata: Metadata = { title: "Create your account" };

export default function Page() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Create your account</h1>
      <p className="mb-6 mt-1 text-sm text-muted-foreground">
        Free to start. Prepare for several exams from one account.
      </p>
      <Suspense>
        <RegisterForm />
      </Suspense>
      <div className="mt-4 space-y-2 text-xs leading-relaxed text-muted-foreground">
        <p>
          By creating an account, you provide explicit consent under India&apos;s Digital Personal
          Data Protection (DPDP) Act and GDPR principles to process your profile and study
          activity in accordance with our{" "}
          <Link href="/privacy" className="underline hover:text-foreground">
            Privacy Policy
          </Link>
          ,{" "}
          <Link href="/terms" className="underline hover:text-foreground">
            Terms and Conditions
          </Link>
          ,{" "}
          <Link href="/cookie-policy" className="underline hover:text-foreground">
            Cookie Policy
          </Link>
          , and{" "}
          <Link href="/refund-policy" className="underline hover:text-foreground">
            Refund Policy
          </Link>
          .
        </p>
        <p>
          Applicants under 18 must have parent or guardian review and consent before registering.
          You can export or request deletion of your account data anytime from your profile.
        </p>
      </div>
    </>
  );
}
