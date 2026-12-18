"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Clock, FileCheck2, Play, RotateCcw, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export type MockCardItem = {
  id: string;
  title: string;
  category: string;
  durationMinutes: number;
  totalMarks: number;
  questionCount: number;
  examCode: string;
  examName: string;
  subjects: string[];
  topicsBySubject: Record<string, string[]>;
};

export type AttemptSummaryItem = {
  id: string;
  mockTestId: string;
  title: string;
  examCode: string;
  status: string;
  score: number | null;
  totalMarks: number;
  startedAt: string;
};

export function MockTestBrowser({
  mocks,
  attempts,
}: {
  mocks: MockCardItem[];
  attempts: AttemptSummaryItem[];
}) {
  const [query, setQuery] = useState("");
  const [selectedSubjectByMock, setSelectedSubjectByMock] = useState<Record<string, string>>({});
  const [selectedTopicByMock, setSelectedTopicByMock] = useState<Record<string, string>>({});

  const filteredMocks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return mocks;
    return mocks.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.examCode.toLowerCase().includes(q) ||
        m.examName.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
    );
  }, [mocks, query]);

  return (
    <div className="space-y-8">
      <div className="rounded-xl border bg-card p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search box (e.g., VIT, VITEEE, MET, AEEE)..."
            className="pl-9"
            aria-label="Search mock tests"
          />
        </div>
      </div>

      {filteredMocks.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            No mock tests found for &ldquo;{query}&rdquo;.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredMocks.map((m) => {
            const chosenSubject = selectedSubjectByMock[m.id] ?? "";
            const availableTopics = chosenSubject ? (m.topicsBySubject[chosenSubject] ?? []) : [];
            const rawTopic = selectedTopicByMock[m.id] ?? "";
            const chosenTopic =
              chosenSubject && availableTopics.includes(rawTopic) ? rawTopic : "";

            const params = new URLSearchParams();
            if (chosenSubject) params.set("subject", chosenSubject);
            if (chosenTopic) params.set("topic", chosenTopic);
            if (chosenSubject || chosenTopic) params.set("fresh", "1");

            const startQuery = params.toString() ? `?${params.toString()}` : "";
            const freshParams = new URLSearchParams(params);
            freshParams.set("fresh", "1");
            const freshQuery = `?${freshParams.toString()}`;

            return (
              <Card key={m.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="outline">{m.examCode}</Badge>
                    <Badge variant="muted">{m.category}</Badge>
                  </div>
                  <CardTitle className="pt-2 text-lg">{m.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <FileCheck2 className="size-3.5" /> {chosenSubject || chosenTopic ? `Up to ${m.questionCount} Questions` : `${m.questionCount} Questions`}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="size-3.5" /> {chosenSubject || chosenTopic ? `Up to ${m.durationMinutes} Mins` : `${m.durationMinutes} Mins`}
                    </span>
                    <span>Max Marks: {m.totalMarks}</span>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label
                        htmlFor={`subject-${m.id}`}
                        className="block text-xs font-medium text-muted-foreground"
                      >
                        Subject
                      </label>
                      <select
                        id={`subject-${m.id}`}
                        value={chosenSubject}
                        onChange={(e) => {
                          const nextSub = e.target.value;
                          setSelectedSubjectByMock((prev) => ({
                            ...prev,
                            [m.id]: nextSub,
                          }));
                          setSelectedTopicByMock((prev) => ({
                            ...prev,
                            [m.id]: "",
                          }));
                        }}
                        className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                      >
                        <option value="">Select Subject</option>
                        {m.subjects.map((sub) => (
                          <option key={sub} value={sub}>
                            {sub}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor={`topic-${m.id}`}
                        className="block text-xs font-medium text-muted-foreground"
                      >
                        Topic ({m.examCode} {chosenSubject || "Syllabus"})
                      </label>
                      <select
                        id={`topic-${m.id}`}
                        value={chosenTopic}
                        disabled={!chosenSubject}
                        onChange={(e) =>
                          setSelectedTopicByMock((prev) => ({
                            ...prev,
                            [m.id]: e.target.value,
                          }))
                        }
                        className="h-9 w-full rounded-md border bg-background px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <option value="">
                          {!chosenSubject
                            ? "Select subject first"
                            : availableTopics.length > 0
                              ? `All ${chosenSubject} Topics`
                              : `No syllabus topics listed for ${chosenSubject}`}
                        </option>
                        {availableTopics.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button asChild className="flex-1">
                      <Link href={`/mock-tests/${m.id}${startQuery}`}>
                        <Play className="mr-1.5 size-4" /> Start Test
                      </Link>
                    </Button>
                    <Button asChild variant="outline" size="icon" title="Start fresh attempt">
                      <Link href={`/mock-tests/${m.id}${freshQuery}`}>
                        <RotateCcw className="size-4" />
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {attempts.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Recent Attempts</h2>
          <div className="space-y-2">
            {attempts.map((a) => (
              <Card key={a.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div>
                    <p className="font-medium">{a.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {a.examCode} · {new Date(a.startedAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {a.status === "IN_PROGRESS" ? (
                      <Button size="sm" asChild>
                        <Link href={`/mock-tests/${a.mockTestId}`}>Resume</Link>
                      </Button>
                    ) : (
                      <>
                        <Badge variant="muted">
                          Score: {a.score ?? 0} / {a.totalMarks}
                        </Badge>
                        <Button size="sm" variant="outline" asChild>
                          <Link href={`/mock-tests/result/${a.id}`}>View Analysis</Link>
                        </Button>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}