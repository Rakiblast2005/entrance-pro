"use client";

import { useState } from "react";

export function ExportPdfButton({
  studentId,
  studentName,
}: {
  studentId: string;
  studentName: string | null;
}) {
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [errMsg, setErrMsg] = useState<string | null>(null);

  async function handleExport() {
    if (status === "loading") return;
    setStatus("loading");
    setErrMsg(null);

    try {
      const res = await fetch(
        `/api/admin/students/${encodeURIComponent(studentId)}/progress-pdf`,
        { cache: "no-store" }
      );

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(
          typeof data?.error === "string" ? data.error : `Export failed (${res.status})`
        );
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      const safeName = (studentName ?? "student").replace(/[^a-z0-9_-]/gi, "_");
      link.href = url;
      link.download = `${safeName}_Progress_Report.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => window.URL.revokeObjectURL(url), 2000);

      setStatus("done");
      window.setTimeout(() => {
        setStatus((prev) => (prev === "done" ? "idle" : prev));
      }, 2500);
    } catch (err) {
      setStatus("error");
      setErrMsg(err instanceof Error ? err.message : "Could not export PDF");
    }
  }

  return (
    <div className="inline-flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleExport}
        disabled={status === "loading"}
        className="inline-flex items-center rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-50"
      >
        {status === "loading"
          ? "Exporting..."
          : status === "done"
          ? "Downloaded"
          : "Export PDF for Parent"}
      </button>
      {status === "error" && errMsg ? (
        <span className="text-[11px] text-red-500">{errMsg}</span>
      ) : null}
    </div>
  );
}