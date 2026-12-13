"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function RevokeSessionsButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleRevokeAll() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/revoke-sessions", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not revoke active sessions.");
        setLoading(false);
        return;
      }
      router.push(data.redirectTo || "/login");
      router.refresh();
    } catch {
      setError("Network error while revoking sessions.");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <button type="button" onClick={() => void handleRevokeAll()} disabled={loading} className="rounded-md border border-amber-500/60 bg-amber-500/10 px-3.5 py-2 text-xs font-medium text-amber-900 dark:text-amber-200 disabled:opacity-50">
        {loading ? "Signing out of all devices..." : "Sign out of all devices"}
      </button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
