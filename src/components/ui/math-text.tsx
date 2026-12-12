"use client";

import { useMemo } from "react";
import katex from "katex";

function renderSegment(segment: string, displayMode: boolean): string {
  try {
    return katex.renderToString(segment, {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: false,
    });
  } catch {
    return segment;
  }
}

export function MathText({ text, className = "" }: { text: string; className?: string }) {
  const parts = useMemo(() => {
    if (!text) return [];
    // Matches $$...$$ (block) or $...$ (inline) without crossing newlines for inline
    const regex = /(\$\$[\s\S]+?\$\$|\$(?!\$)[^\n$]+?\$(?!\$))/g;
    const tokens: { type: "text" | "inline" | "block"; content: string }[] = [];
    let lastIndex = 0;

    for (const match of text.matchAll(regex)) {
      const idx = match.index ?? 0;
      if (idx > lastIndex) {
        tokens.push({ type: "text", content: text.slice(lastIndex, idx) });
      }
      const raw = match[0];
      if (raw.startsWith("$$") && raw.endsWith("$$")) {
        tokens.push({ type: "block", content: raw.slice(2, -2).trim() });
      } else if (raw.startsWith("$") && raw.endsWith("$")) {
        tokens.push({ type: "inline", content: raw.slice(1, -1).trim() });
      }
      lastIndex = idx + raw.length;
    }

    if (lastIndex < text.length) {
      tokens.push({ type: "text", content: text.slice(lastIndex) });
    }
    return tokens;
  }, [text]);

  if (!text) return null;

  return (
    <span className={className}>
      {parts.map((part, i) => {
        if (part.type === "text") {
          return <span key={i}>{part.content}</span>;
        }
        const html = renderSegment(part.content, part.type === "block");
        return (
          <span
            key={i}
            className={part.type === "block" ? "my-2 block overflow-x-auto" : "inline-block align-middle"}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      })}
    </span>
  );
}