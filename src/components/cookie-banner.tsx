"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "ep_cookie_consent";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) setVisible(true);
    } catch {
      setVisible(false);
    }
  }, []);

  const choose = (value: "essential" | "all") => {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {}
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-2xl flex-col gap-3 rounded-lg border bg-background p-4 text-xs shadow-lg sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-muted-foreground">
        We use essential cookies to keep you signed in and remember your theme. No ad trackers.{" "}
        <Link href="/cookie-policy" className="text-primary underline">
          Cookie Policy
        </Link>
      </p>
      <div className="flex shrink-0 items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => choose("essential")}>
          Essential Only
        </Button>
        <Button size="sm" onClick={() => choose("all")}>
          Accept
        </Button>
      </div>
    </div>
  );
}
