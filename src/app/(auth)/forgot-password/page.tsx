import { Suspense } from "react";
import type { Metadata } from "next";
import { ForgotForm } from "@/components/auth/forms";

export const metadata: Metadata = { title: "Reset your password" };

export default function Page() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Reset your password</h1>
      <p className="mb-6 mt-1 text-sm text-muted-foreground">Enter your email and we will send a reset link.</p>
      <Suspense><ForgotForm /></Suspense>
    </>
  );
}
