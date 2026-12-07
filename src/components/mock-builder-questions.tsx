"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MathText } from "@/components/ui/math-text";

export interface BankQuestionOption {
  id: string;
  statement: string;
  examCode: string;
  subjectName: string;
  difficulty: string;
}

export function MockBuilderQuestions({
  questions,
}: {
  questions: BankQuestionOption[];
}) {
  const [query, setQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return questions;
    return questions.filter(
      (item) =>
        item.statement.toLowerCase().includes(q) ||
        item.examCode.toLowerCase().includes(q) ||
        item.subjectName.toLowerCase().includes(q) ||
        item.difficulty.toLowerCase().includes(q)
    );
  }, [questions, query]);

  function toggleOne(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function selectAllFiltered() {
    setSelectedIds((prev) => {
      const merged = new Set(prev);
      for (const item of filtered) merged.add(item.id);
      return Array.from(merged);
    });
  }

  function clearSelection() {
    setSelectedIds([]);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter bank questions by statement, exam code, subject, or difficulty..."
            className="w-full rounded-md border bg-background py-2 pl-9 pr-3 text-xs"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Badge variant="default">Selected: {selectedIds.length}</Badge>
          <Button type="button" size="sm" variant="outline" onClick={selectAllFiltered}>
            Select Visible ({filtered.length})
          </Button>
          {selectedIds.length > 0 && (
            <Button type="button" size="sm" variant="ghost" onClick={clearSelection}>
              Clear
            </Button>
          )}
        </div>
      </div>

      <div className="max-h-72 space-y-2 overflow-y-auto rounded-md border p-3">
        {filtered.length === 0 ? (
          <p className="py-6 text-center text-xs text-muted-foreground">
            No matching questions found in the bank.
          </p>
        ) : (
          filtered.map((q) => {
            const checked = selectedIds.includes(q.id);
            return (
              <label
                key={q.id}
                className="flex cursor-pointer items-start gap-2.5 rounded-md border p-2.5 text-xs transition-colors hover:bg-muted/40"
              >
                <input
                  type="checkbox"
                  name="questionIds"
                  value={q.id}
                  checked={checked}
                  onChange={() => toggleOne(q.id)}
                  className="mt-1"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="outline">{q.examCode}</Badge>
                    <Badge variant="muted">{q.subjectName}</Badge>
                    <Badge variant="outline">{q.difficulty}</Badge>
                  </div>
                  <div className="leading-relaxed text-foreground">
                    <MathText text={q.statement} />
                  </div>
                </div>
              </label>
            );
          })
        )}
      </div>
    </div>
  );
}