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
      <a
        href="/api/auth/google"
        className="flex w-full items-center justify-center gap-2 rounded-md border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#4285F4" d="M23.49 12.275c0-.85-.075-1.675-.215-2.475H12v4.685h6.445c-.28 1.495-1.125 2.765-2.395 3.615v3.005h3.875c2.265-2.085 3.565-5.155 3.565-8.83z" />
          <path fill="#34A853" d="M12 24c3.24 0 5.955-1.075 7.94-2.905l-3.875-3.005c-1.075.72-2.45 1.15-4.065 1.15-3.125 0-5.77-2.11-6.715-4.945H1.28v3.1C3.255 21.315 7.31 24 12 24z" />
          <path fill="#FBBC05" d="M5.285 14.295c-.24-.72-.38-1.49-.38-2.295s.14-1.575.38-2.295v-3.1H1.28C.465 8.23 0 10.065 0 12s.465 3.77 1.28 5.395l4.005-3.1z" />
          <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.605 4.585 1.79l3.435-3.435C17.95 1.19 15.235 0 12 0 7.31 0 3.255 2.685 1.28 6.605l4.005 3.1C6.23 6.86 8.875 4.75 12 4.75z" />
        </svg>
        Continue with Google
      </a>
      <p className="text-center text-sm text-muted-foreground">New here? <Link href="/register" className="text-primary hover:underline">Create an account</Link></p>
    </form>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [consentChecked, setConsentChecked] = useState(false);
  const [consentError, setConsentError] = useState<string | null>(null);
  const f = useForm("/api/auth/register", () => { router.replace("/exams"); router.refresh(); });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    if (!consentChecked) {
      e.preventDefault();
      setConsentError("Please confirm age / parental consent before creating an account.");
      return;
    }
    setConsentError(null);
    f.submit(e);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <FormError message={f.error ?? consentError ?? undefined} />
      <Field label="Full name" name="name" autoComplete="name" errors={f.fields.name} />
      <Field label="Email" name="email" type="email" autoComplete="email" errors={f.fields.email} />
      <Field label="Password" name="password" type="password" autoComplete="new-password" hint="At least 8 characters." errors={f.fields.password} />
      <label className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
        <input
          type="checkbox"
          name="ageConsent"
          checked={consentChecked}
          onChange={(e) => {
            setConsentChecked(e.target.checked);
            if (e.target.checked) setConsentError(null);
          }}
          className="mt-0.5 h-4 w-4 rounded border"
          required
        />
        <span>
          I confirm that I am 18 or older, OR have verifiable parent/guardian consent to create this account.
        </span>
      </label>
      <Submit pending={f.pending}>Create account</Submit>
      <a href="/api/auth/google" className="flex w-full items-center justify-center gap-2 rounded-md border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted">
        <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.275c0-.85-.075-1.675-.215-2.475H12v4.685h6.445c-.28 1.495-1.125 2.765-2.395 3.615v3.005h3.875c2.265-2.085 3.565-5.155 3.565-8.83z" /><path fill="#34A853" d="M12 24c3.24 0 5.955-1.075 7.94-2.905l-3.875-3.005c-1.075.72-2.45 1.15-4.065 1.15-3.125 0-5.77-2.11-6.715-4.945H1.28v3.1C3.255 21.315 7.31 24 12 24z" /><path fill="#FBBC05" d="M5.285 14.295c-.24-.72-.38-1.49-.38-2.295s.14-1.575.38-2.295v-3.1H1.28C.465 8.23 0 10.065 0 12s.465 3.77 1.28 5.395l4.005-3.1z" /><path fill="#EA4335" d="M12 4.75c1.76 0 3.34.605 4.585 1.79l3.435-3.435C17.95 1.19 15.235 0 12 0 7.31 0 3.255 2.685 1.28 6.605l4.005 3.1C6.23 6.86 8.875 4.75 12 4.75z" /></svg>
        Continue with Google
      </a>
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
  if (done) return <p className="rounded-md border bg-muted px-3 py-2 text-sm">Password updated. Redirecting to sign inâ€¦</p>;
  return (
    <form onSubmit={f.submit} className="space-y-4" noValidate>
      <input type="hidden" name="token" value={token} />
      <FormError message={f.error ?? f.fields.token?.[0]} />
      <Field label="New password" name="password" type="password" autoComplete="new-password" hint="At least 8 characters." errors={f.fields.password} />
      <Submit pending={f.pending}>Set new password</Submit>
    </form>
  );
}