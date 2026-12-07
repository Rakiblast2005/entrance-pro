"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MathText } from "@/components/ui/math-text";

export interface MistakeItem {
  id: string;
  selected: string | null;
  mockTitle: string;
  examCode: string;
  subjectName: string;
  difficulty: string;
  year: number | null;
  statement: string;
  correctAnswer: string;
  explanation: string | null;
  options: { id: string; label: string; text: string }[];
}

const STORAGE_KEY = "entrance-pro:reviewed-mistakes:v1";

export function MistakesClient({ items }: { items: MistakeItem[] }) {
  const [selectedSubject, setSelectedSubject] = useState<string>("ALL");
  const [selectedExam, setSelectedExam] = useState<string>("ALL");
  const [onlyUnreviewed, setOnlyUnreviewed] = useState<boolean>(true);
  const [reviewedIds, setReviewedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setReviewedIds(parsed.filter((x): x is string => typeof x === "string"));
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  function toggleReviewed(id: string) {
    setReviewedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  const subjects = useMemo(
    () => ["ALL", ...Array.from(new Set(items.map((i) => i.subjectName)))],
    [items]
  );

  const exams = useMemo(
    () => ["ALL", ...Array.from(new Set(items.map((i) => i.examCode)))],
    [items]
  );

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (selectedSubject !== "ALL" && item.subjectName !== selectedSubject) return false;
      if (selectedExam !== "ALL" && item.examCode !== selectedExam) return false;
      if (onlyUnreviewed && reviewedIds.includes(item.id)) return false;
      return true;
    });
  }, [items, selectedSubject, selectedExam, onlyUnreviewed, reviewedIds]);

  const unreviewedCount = items.filter((i) => !reviewedIds.includes(i.id)).length;

  if (items.length === 0) {
    return (
      <Card>
        <CardContent className="space-y-3 py-12 text-center">
          <AlertCircle className="mx-auto size-8 text-muted-foreground" />
          <h2 className="text-lg font-semibold">No Logged Mistakes Yet</h2>
          <p className="text-sm text-muted-foreground">
            Complete a CBT mock test in Mock Tests — any wrong answers will automatically appear here with full solutions.
          </p>
          <Button asChild>
            <Link href="/mock-tests">Take a Mock Test</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 pt-6">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Badge variant="outline">Total Logged: {items.length}</Badge>
            <Badge variant="warning">Pending Review: {unreviewedCount}</Badge>
            <Badge variant="success">Reviewed: {reviewedIds.length}</Badge>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by exam"
              value={selectedExam}
              onChange={(e) => setSelectedExam(e.target.value)}
              className="h-9 rounded-md border bg-background px-3 text-xs font-medium"
            >
              {exams.map((exam) => (
                <option key={exam} value={exam}>
                  {exam === "ALL" ? "All Exams" : exam}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by subject"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="h-9 rounded-md border bg-background px-3 text-xs font-medium"
            >
              {subjects.map((sub) => (
                <option key={sub} value={sub}>
                  {sub === "ALL" ? "All Subjects" : sub}
                </option>
              ))}
            </select>
            <Button
              type="button"
              variant={onlyUnreviewed ? "default" : "outline"}
              size="sm"
              onClick={() => setOnlyUnreviewed((v) => !v)}
            >
              {onlyUnreviewed ? "Showing Pending Only" : "Showing All Mistakes"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="space-y-3 py-10 text-center">
            <CheckCircle2 className="mx-auto size-8 text-emerald-500" />
            <h2 className="text-base font-semibold">All Filtered Mistakes Cleared</h2>
            <p className="text-xs text-muted-foreground">
              Toggle filter mode or adjust exam/subject filters to inspect previously reviewed questions.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedExam("ALL");
                setSelectedSubject("ALL");
                setOnlyUnreviewed(false);
              }}
            >
              Reset Filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((item, idx) => {
            const isReviewed = reviewedIds.includes(item.id);
            return (
              <Card key={item.id} className={isReviewed ? "opacity-80" : undefined}>
                <CardHeader className="pb-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold">#{idx + 1}</span>
                      <Badge variant="outline">{item.examCode}</Badge>
                      <Badge variant="outline">{item.subjectName}</Badge>
                      <Badge variant="muted">{item.difficulty}</Badge>
                      {item.year && <Badge variant="outline">PYQ {item.year}</Badge>}
                      <Badge variant="destructive">
                        <XCircle className="mr-1 size-3" /> Your Pick: {item.selected ?? "Unanswered"}
                      </Badge>
                      <Badge variant="success">
                        <CheckCircle2 className="mr-1 size-3" /> Correct: {item.correctAnswer}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">{item.mockTitle}</span>
                      <Button
                        type="button"
                        size="sm"
                        variant={isReviewed ? "outline" : "default"}
                        onClick={() => toggleReviewed(item.id)}
                      >
                        {isReviewed ? (
                          <>
                            <RotateCcw className="mr-1.5 size-3.5" /> Restore
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="mr-1.5 size-3.5" /> Mark Reviewed
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                  <CardTitle className="pt-2 text-base font-medium leading-relaxed">
                    <MathText text={item.statement} />
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  {item.options.length > 0 && (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {item.options.map((opt) => {
                        const isRight = opt.label === item.correctAnswer;
                        const isPicked = opt.label === item.selected;
                        return (
                          <div
                            key={opt.id}
                            className={`rounded-md border px-3 py-2 ${
                              isRight
                                ? "border-emerald-500/50 bg-emerald-500/10 font-medium"
                                : isPicked
                                  ? "border-destructive/50 bg-destructive/10"
                                  : "bg-muted/30"
                            }`}
                          >
                            <span className="mr-2 font-bold">{opt.label}.</span>
                            <MathText text={opt.text} />
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {item.explanation && (
                    <div className="rounded-md bg-muted/50 p-3 leading-relaxed text-muted-foreground">
                      <strong className="text-foreground">Why {item.correctAnswer} is right: </strong>
                      <MathText text={item.explanation} />
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}