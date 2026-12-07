import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/forms";

export const metadata: Metadata = { title: "Welcome back" };

export default function Page() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
      <p className="mb-6 mt-1 text-sm text-muted-foreground">Sign in to continue your preparation.</p>
      <Suspense><LoginForm /></Suspense>
    </>
  );
}
