"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function AccountPrivacyActions() {
  const router = useRouter();
  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleExport() {
    setExporting(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/account/export", { cache: "no-store" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to export account data.");
      }
      const payload = await res.json();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `entrance-pro-account-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setStatusMessage("Account data export downloaded.");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Export failed.");
    } finally {
      setExporting(false);
    }
  }

  async function handleDelete() {
    const typed = window.prompt('Type DELETE to permanently erase your account and personal data:');
    if (typed !== "DELETE") {
      setStatusMessage("Account deletion cancelled (exact DELETE confirmation required).");
      return;
    }

    setDeleting(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: "DELETE" }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to delete account.");
      }
      router.push("/login");
      router.refresh();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Deletion failed.");
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="outline" onClick={handleExport} disabled={exporting || deleting}>
          {exporting ? "Exporting..." : "Export my data (JSON)"}
        </Button>
        <Button type="button" variant="destructive" onClick={handleDelete} disabled={exporting || deleting}>
          {deleting ? "Deleting..." : "Delete account"}
        </Button>
      </div>
      {statusMessage && <p className="text-xs text-muted-foreground">{statusMessage}</p>}
      {errorMessage && <p className="text-xs text-destructive">{errorMessage}</p>}
    </div>
  );
}