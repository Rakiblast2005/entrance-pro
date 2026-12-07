"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export function Logo({
  href = "/",
  compact = false,
}: {
  href?: string;
  compact?: boolean;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-2 rounded-lg bg-white/95 px-2 py-1 shadow-sm ring-1 ring-black/10 transition-transform duration-200 hover:scale-[1.02] select-none"
    >
      {!imgError ? (
        <Image
          src="/images/entrance-pro-logo.png"
          alt="ENTRANCE PRO"
          width={compact ? 128 : 176}
          height={compact ? 28 : 36}
          unoptimized
          onError={() => setImgError(true)}
          className={
            compact
              ? "h-7 w-auto max-w-[128px] object-contain"
              : "h-9 w-auto max-w-[176px] object-contain"
          }
        />
      ) : (
        <span className="flex items-center gap-1.5 px-1 text-sm font-extrabold tracking-tight text-slate-900">
          <span>ENTRANCE</span>
          <span className="text-blue-600">PRO</span>
        </span>
      )}
    </Link>
  );
}