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
      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        By creating an account, you provide explicit consent under India&apos;s Digital Personal Data
        Protection (DPDP) Act to process your profile and study activity in accordance with our{" "}
        <Link href="/privacy" className="underline hover:text-foreground">
          Privacy Policy
        </Link>{" "}
        and{" "}
        <Link href="/terms" className="underline hover:text-foreground">
          Terms and Conditions
        </Link>
        .
      </p>
    </>
  );
}