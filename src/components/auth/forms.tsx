"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label } from "@/components/ui/input";
import { sendJson, type ApiResult } from "@/lib/client-api";

function useForm(url: string, onSuccess: (r: ApiResult) => void) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const [fields, setFields] = useState<Record<string, string[]>>({});
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true); setError(undefined); setFields({});
    const form = new FormData(e.currentTarget);
    const res = await sendJson(url, Object.fromEntries(form.entries()));
    setPending(false);
    if (res.ok) return onSuccess(res);
    setError(res.error); setFields(res.fieldErrors ?? {});
  }
  return { pending, error, fields, submit };
}

const Field = ({ label, name, type = "text", autoComplete, hint, errors, ...rest }: {
  label: string; name: string; type?: string; autoComplete?: string; hint?: string; errors?: string[]; defaultValue?: string; required?: boolean; minLength?: number;
}) => (
  <div className="space-y-1.5">
    <Label htmlFor={name}>{label}</Label>
    <Input id={name} name={name} type={type} autoComplete={autoComplete} required aria-invalid={!!errors?.length} {...rest} />
    {hint && !errors?.length && <p className="text-xs text-muted-foreground">{hint}</p>}
    <FieldError>{errors?.[0]}</FieldError>
  </div>
);

const Submit = ({ pending, children }: { pending: boolean; children: React.ReactNode }) => (
  <Button type="submit" className="w-full" disabled={pending}>{pending && <Loader2 className="animate-spin" />}{children}</Button>
);

const FormError = ({ message }: { message?: string }) =>
  message ? <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">{message}</p> : null;

function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
}

export function LoginForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const f = useForm("/api/auth/login", () => { router.replace(next); router.refresh(); });
  return (
    <form onSubmit={f.submit} className="space-y-4" noValidate>
      <FormError message={f.error} />
      <Field label="Email" name="email" type="email" autoComplete="email" errors={f.fields.email} />
      <Field label="Password" name="password" type="password" autoComplete="current-password" errors={f.fields.password} />
      <div className="text-right text-sm"><Link href="/forgot-password" className="text-primary hover:underline">Forgot password?</Link></div>
      <Submit pending={f.pending}>Sign in</Submit>
      <p className="text-center text-sm text-muted-foreground">New here? <Link href="/register" className="text-primary hover:underline">Create an account</Link></p>
    </form>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const f = useForm("/api/auth/register", () => { router.replace("/exams"); router.refresh(); });
  return (
    <form onSubmit={f.submit} className="space-y-4" noValidate>
      <FormError message={f.error} />
      <Field label="Full name" name="name" autoComplete="name" errors={f.fields.name} />
      <Field label="Email" name="email" type="email" autoComplete="email" errors={f.fields.email} />
      <Field label="Password" name="password" type="password" autoComplete="new-password" hint="At least 8 characters." errors={f.fields.password} />
      <Submit pending={f.pending}>Create account</Submit>
      <p className="text-center text-sm text-muted-foreground">Already registered? <Link href="/login" className="text-primary hover:underline">Sign in</Link></p>
    </form>
  );
}

export function ForgotForm() {
  const [done, setDone] = useState<{ devLink?: string }>();
  const f = useForm("/api/auth/forgot", (r) => setDone({ devLink: r.data?.devLink }));
  if (done) {
    return (
      <div className="space-y-4 text-sm">
        <p className="rounded-md border bg-muted px-3 py-2">If an account exists for that email, a reset link has been sent. The link expires in 30 minutes.</p>
        {done.devLink && (
          <p className="rounded-md border border-warning/40 bg-warning/10 px-3 py-2">
            <strong>Development mode:</strong> no email provider is configured, so here is your link:{" "}
            <Link href={done.devLink.replace(/^https?:\/\/[^/]+/, "")} className="break-all text-primary underline">open reset page</Link>
          </p>
        )}
        <Link href="/login" className="block text-center text-primary hover:underline">Back to sign in</Link>
      </div>
    );
  }
  return (
    <form onSubmit={f.submit} className="space-y-4" noValidate>
      <FormError message={f.error} />
      <Field label="Email" name="email" type="email" autoComplete="email" errors={f.fields.email} />
      <Submit pending={f.pending}>Send reset link</Submit>
      <p className="text-center text-sm"><Link href="/login" className="text-primary hover:underline">Back to sign in</Link></p>
    </form>
  );
}

export function ResetForm() {
  const router = useRouter();
  const token = useSearchParams().get("token") ?? "";
  const [done, setDone] = useState(false);
  const f = useForm("/api/auth/reset", () => { setDone(true); setTimeout(() => router.replace("/login"), 1500); });
  if (!token) return <FormError message="This reset link is missing its token. Request a new one." />;
  if (done) return <p className="rounded-md border bg-muted px-3 py-2 text-sm">Password updated. Redirecting to sign in…</p>;
  return (
    <form onSubmit={f.submit} className="space-y-4" noValidate>
      <input type="hidden" name="token" value={token} />
      <FormError message={f.error ?? f.fields.token?.[0]} />
      <Field label="New password" name="password" type="password" autoComplete="new-password" hint="At least 8 characters." errors={f.fields.password} />
      <Submit pending={f.pending}>Set new password</Submit>
    </form>
  );
}
