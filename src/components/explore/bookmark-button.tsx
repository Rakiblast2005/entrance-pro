"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { sendJson } from "@/lib/client-api";

export function BookmarkButton({ examinationId, initial }: { examinationId: string; initial: boolean }) {
  const router = useRouter();
  const [on, setOn] = useState(initial);
  const [pending, setPending] = useState(false);
  return (
    <Button variant="ghost" size="icon" disabled={pending} aria-pressed={on} aria-label={on ? "Remove bookmark" : "Bookmark this examination"}
      onClick={async () => {
        setPending(true);
        const r = await sendJson("/api/bookmarks", { examinationId });
        setPending(false);
        if (r.ok) { setOn(r.data.bookmarked); router.refresh(); }
      }}>
      <Bookmark className={on ? "fill-current text-primary" : ""} />
    </Button>
  );
}
