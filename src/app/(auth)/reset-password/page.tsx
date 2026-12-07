import { Suspense } from "react";
import type { Metadata } from "next";
import { ResetForm } from "@/components/auth/forms";

export const metadata: Metadata = { title: "Choose a new password" };

export default function Page() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Choose a new password</h1>
      <p className="mb-6 mt-1 text-sm text-muted-foreground">Pick a password you have not used elsewhere.</p>
      <Suspense><ResetForm /></Suspense>
    </>
  );
}
