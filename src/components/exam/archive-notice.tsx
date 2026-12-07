"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Archive } from "lucide-react";
import { Button } from "@/components/ui/button";
import { sendJson } from "@/lib/client-api";

export function ArchiveNotice({ count }: { count: number }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  return (
    <div role="status" className="flex flex-wrap items-start gap-3 rounded-lg border border-warning/40 bg-warning/10 p-4 text-sm">
      <Archive className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="font-medium">{count === 1 ? "A placeholder exam in your account was archived" : `${count} placeholder exams in your account were archived`}</p>
        <p className="mt-0.5 text-muted-foreground">ENTRANCE PRO had mistakenly listed “AME” as Aircraft Maintenance Engineering. Your data was kept and nothing was moved automatically. If you are preparing for <strong>AEEE</strong> (Amrita Entrance Examination – Engineering), add it yourself.</p>
        <div className="mt-3 flex gap-2">
          <Button asChild size="sm"><Link href="/exams/aeee#enroll">Add AEEE</Link></Button>
          <Button size="sm" variant="outline" disabled={pending} onClick={async () => { setPending(true); await sendJson("/api/enrollments/ack"); setPending(false); router.refresh(); }}>Dismiss</Button>
        </div>
      </div>
    </div>
  );
}
