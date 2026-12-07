"use client";

import { useState } from "react";
import { Bot, CalendarRange, Send, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Message {
  role: "user" | "assistant";
  content: string;
  badge?: string;
}

const QUICK_PROMPTS = [
  { label: "Generate My Weekly Study Plan", prompt: "Build a personalized weekly study plan for my target exams", mode: "STUDY_PLAN" as const },
  { label: "Projectile Motion Formulas", prompt: "Projectile Motion", mode: "DOUBT" as const },
  { label: "Cannizzaro vs Aldol Reaction", prompt: "Cannizzaro", mode: "DOUBT" as const },
  { label: "Negative Marking Strategy", prompt: "How should I manage negative marking and time in CBT mock tests?", mode: "EXAM_STRATEGY" as const },
];

export function AiTutorClient({
  enrolledCodes,
  completedTopics,
  mockCount,
}: {
  enrolledCodes: string[];
  completedTopics: number;
  mockCount: number;
}) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      badge: "AI Study Mentor",
      content: `Welcome! I am synced with your preparation profile (${
        enrolledCodes.length > 0 ? enrolledCodes.join(", ") : "B.Tech Entrance Track"
      } · ${completedTopics} topics completed · ${mockCount} mock attempts). Ask any Physics, Chemistry, or Mathematics doubt, or generate a personalized study plan below.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function askTutor(promptText: string, mode: "DOUBT" | "STUDY_PLAN" | "EXAM_STRATEGY" = "DOUBT") {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: trimmed, mode }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          badge: mode === "STUDY_PLAN" ? "Saved Study Plan" : "AI Explanation",
          content: data.reply ?? "Unable to generate response right now.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((qp) => (
          <Button
            key={qp.label}
            size="sm"
            variant="outline"
            onClick={() => askTutor(qp.prompt, qp.mode)}
            disabled={loading}
          >
            {qp.mode === "STUDY_PLAN" ? (
              <CalendarRange className="mr-1.5 size-3.5 text-primary" />
            ) : (
              <Sparkles className="mr-1.5 size-3.5 text-amber-500" />
            )}
            {qp.label}
          </Button>
        ))}
      </div>

      <Card>
        <CardHeader className="border-b pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Bot className="size-5 text-primary" /> ENTRANCE PRO Doubt Solver &amp; Study Planner
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <div className="max-h-[28rem] space-y-3 overflow-y-auto pr-1">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`rounded-lg p-3.5 text-sm ${
                  m.role === "user"
                    ? "ml-auto max-w-[85%] bg-primary text-primary-foreground"
                    : "mr-auto max-w-[92%] border bg-muted/40"
                }`}
              >
                {m.badge && (
                  <Badge variant="outline" className="mb-1.5 text-[10px]">
                    {m.badge}
                  </Badge>
                )}
                <pre className="whitespace-pre-wrap font-sans leading-relaxed">{m.content}</pre>
              </div>
            ))}
            {loading && (
              <div className="rounded-lg border bg-muted/40 p-3 text-xs text-muted-foreground">
                Analyzing syllabus &amp; generating explanation...
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              askTutor(input, "DOUBT");
            }}
            className="flex gap-2 border-t pt-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a formula, concept doubt (e.g., Bohr model, Integration), or exam strategy..."
              className="flex-1 rounded-md border bg-background px-3 py-2 text-sm"
            />
            <Button type="submit" disabled={loading || !input.trim()}>
              <Send className="mr-1.5 size-4" /> Ask
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
