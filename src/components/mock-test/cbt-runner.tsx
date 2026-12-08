"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, Flag, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type OptionItem = { id: string; label: string; text: string; position: number };
type QuestionItem = {
  id: string; position: number; sectionName: string | null;
  statement: string; marks: number; negativeMarks: number; subjectName: string;
  options: OptionItem[];
};
type AnswerStatus = "NOT_VISITED" | "NOT_ANSWERED" | "ANSWERED" | "MARKED" | "ANSWERED_MARKED";

export function CbtRunner({
  attemptId, title, examCode, category, durationMinutes, deadlineIso, questions,
}: {
  attemptId: string; title: string; examCode: string; category: string;
  durationMinutes: number; deadlineIso: string; questions: QuestionItem[];
}) {
  const router = useRouter();
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<Record<string, string | null>>({});
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [visited, setVisited] = useState<Record<string, boolean>>(() => (questions[0] ? { [questions[0].id]: true } : {}));
  const [secondsMap, setSecondsMap] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [remainingSec, setRemainingSec] = useState(() => {
    const diff = Math.floor((new Date(deadlineIso).getTime() - Date.now()) / 1000);
    return diff > 0 ? diff : durationMinutes * 60;
  });

  const current = questions[idx];

  useEffect(() => {
    const t = setInterval(() => {
      setRemainingSec((prev) => (prev > 0 ? prev - 1 : 0));
      if (current) {
        setSecondsMap((prev) => ({ ...prev, [current.id]: (prev[current.id] ?? 0) + 1 }));
      }
    }, 1000);
    return () => clearInterval(t);
  }, [current]);

  function goTo(nextIdx: number) {
    if (nextIdx < 0 || nextIdx >= questions.length) return;
    setIdx(nextIdx);
    setVisited((prev) => ({ ...prev, [questions[nextIdx].id]: true }));
  }

  function getStatus(qId: string): AnswerStatus {
    const ans = Boolean(selected[qId]);
    const isMark = Boolean(marked[qId]);
    if (ans && isMark) return "ANSWERED_MARKED";
    if (isMark) return "MARKED";
    if (ans) return "ANSWERED";
    if (visited[qId]) return "NOT_ANSWERED";
    return "NOT_VISITED";
  }

  async function handleSubmit() {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    const answersPayload: Record<string, { selected: string | null; status: AnswerStatus }> = {};
    for (const q of questions) {
      answersPayload[q.id] = { selected: selected[q.id] ?? null, status: getStatus(q.id) };
    }
    const res = await fetch("/api/mock-tests/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ attemptId, answers: answersPayload, questionSeconds: secondsMap }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.attemptId) {
      setError(data.error || "Could not submit test");
      setSubmitting(false);
      return;
    }
    router.push(`/mock-tests/result/${data.attemptId}`);
  }

  if (!current) {
    return <Card><CardContent className="p-6 text-sm text-muted-foreground">No questions linked to this mock test yet.</CardContent></Card>;
  }

  const mins = String(Math.floor(remainingSec / 60)).padStart(2, "0");
  const secs = String(remainingSec % 60).padStart(2, "0");

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_260px]">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4">
          <div>
            <p className="text-xs font-medium text-muted-foreground">{examCode} · {category}</p>
            <h1 className="text-lg font-bold">{title}</h1>
          </div>
          <div className="flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-semibold tabular-nums">
            <Clock className="size-4" /> {mins}:{secs}
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-base">
              <span>Question {idx + 1} of {questions.length} · {current.subjectName}</span>
              <span className="text-xs font-normal text-muted-foreground">+{current.marks} / -{current.negativeMarks}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-relaxed">{current.statement}</p>
            <div className="space-y-2">
              {current.options.map((opt) => {
                const active = selected[current.id] === opt.label;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelected((prev) => ({ ...prev, [current.id]: active ? null : opt.label }))}
                    className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left text-sm transition-colors ${active ? "border-primary bg-primary/10 font-medium" : "hover:bg-muted/50"}`}
                  >
                    <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold">{opt.label}</span>
                    <span>{opt.text}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setMarked((prev) => ({ ...prev, [current.id]: !prev[current.id] }))}>
                  <Flag className="mr-1.5 size-3.5" /> {marked[current.id] ? "Unmark" : "Mark for Review"}
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => setSelected((prev) => ({ ...prev, [current.id]: null }))}>
                  Clear Choice
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" size="sm" disabled={idx === 0} onClick={() => goTo(idx - 1)}>Previous</Button>
                {idx < questions.length - 1 ? (
                  <Button type="button" size="sm" onClick={() => goTo(idx + 1)}>Save & Next</Button>
                ) : (
                  <Button type="button" size="sm" disabled={submitting} onClick={handleSubmit}>
                    <Send className="mr-1.5 size-3.5" /> {submitting ? "Submitting..." : "Submit Test"}
                  </Button>
                )}
              </div>
            </div>
            {error && <p className="text-xs text-destructive">{error}</p>}
          </CardContent>
        </Card>
      </div>

      <Card className="h-fit">
        <CardHeader><CardTitle className="text-sm">Question Palette</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, i) => {
              const st = getStatus(q.id);
              const cls = i === idx ? "bg-primary text-primary-foreground" : st === "ANSWERED" || st === "ANSWERED_MARKED" ? "bg-emerald-600 text-white" : st === "MARKED" ? "bg-amber-500 text-white" : "border";
              return (
                <button key={q.id} type="button" onClick={() => goTo(i)} className={`h-8 rounded text-xs font-medium tabular-nums ${cls}`}>
                  {i + 1}
                </button>
              );
            })}
          </div>
          <Button type="button" className="w-full" disabled={submitting} onClick={handleSubmit}>
            <Send className="mr-1.5 size-4" /> {submitting ? "Submitting..." : "Submit Mock Test"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}