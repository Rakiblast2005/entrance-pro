"use client";

import { useState, useMemo } from "react";
import { BookOpen, CheckCircle2, Clock, FileText, FunctionSquare, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import studyNotes from "@/data/study-notes.json";

export type ProgressStatusType = "NOT_STARTED" | "STUDYING" | "COMPLETED" | "NEEDS_REVISION" | "MASTERED";

export interface TopicItem {
  id: string;
  title: string;
  difficulty: string;
  estimatedMinutes: number | null;
  theory: string | null;
  formulas: string | null;
  shortNotes: string | null;
  status: ProgressStatusType;
}

export interface ChapterItem {
  id: string;
  title: string;
  subjectName: string;
  unitTitle: string;
  topics: TopicItem[];
}

const STATUS_META: Record<ProgressStatusType, { label: string; color: string }> = {
  NOT_STARTED: { label: "Not Started", color: "bg-muted text-muted-foreground" },
  STUDYING: { label: "Studying", color: "bg-blue-500/15 text-blue-400" },
  COMPLETED: { label: "Completed", color: "bg-emerald-500/15 text-emerald-400" },
  NEEDS_REVISION: { label: "Needs Revision", color: "bg-amber-500/15 text-amber-400" },
  MASTERED: { label: "Mastered", color: "bg-purple-500/15 text-purple-400" },
};
const downloadTopicPdf = (topicTitle: string, theory: string, formulas: string, shortNotes: string) => {
  const esc = (v: string) => String(v || '').split('&').join('&amp;').split('<').join('&lt;').split('>').join('&gt;');
  const win = window.open('', '_blank', 'width=880,height=960');
  if (!win) return;
  const meta = "<p class=\'meta\'>Entrance Pro Study Sheet &bull; " + esc(new Date().toLocaleDateString()) + "</p>";
  const h1 = "<h1>" + esc(topicTitle) + "</h1>" + meta;
  const tSec = "<section class=\'card\'><h2>Concept Explanation &amp; Key Theory</h2><div class=\'notes\'>" + esc(theory) + "</div></section>";
  const fSec = "<section class=\'card\'><h2>Core Formulas &amp; Relations</h2><pre class=\'formulas\'>" + esc(formulas) + "</pre></section>";
  const nSec = "<section class=\'card\'><h2>High-Yield Revision &amp; Exam Traps</h2><div class=\'notes\'>" + esc(shortNotes) + "</div></section>";
  const style = "<style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:820px;margin:28px auto;padding:0 22px;color:#0f172a;line-height:1.6;background:#fff}h1{font-size:21px;margin:0 0 4px;line-height:1.3}.meta{font-size:12px;color:#64748b;margin:0 0 18px;padding-bottom:10px;border-bottom:2px solid #0f172a}.card{margin-bottom:18px;padding:14px 16px;border:1px solid #e2e8f0;border-radius:8px;break-inside:avoid}h2{font-size:13px;margin:0 0 8px;text-transform:uppercase;letter-spacing:.05em;color:#1e293b;border-bottom:1px solid #f1f5f9;padding-bottom:4px}pre.formulas{white-space:pre-wrap;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12.5px;background:#f8fafc;border:1px solid #e2e8f0;padding:12px;border-radius:6px;margin:0;line-height:1.55}div.notes{white-space:pre-line;font-size:13.5px;line-height:1.62}@media print{body{margin:12px;padding:0}.card{break-inside:avoid}}</style>";
  const scr = "<script>window.onload=function(){setTimeout(function(){window.print()},150)};</script>";
  const html = "<!doctype html><html><head><title>" + esc(topicTitle) + " - Entrance Pro Notes</title>" + style + "</head><body>" + h1 + tSec + fSec + nSec + scr + "</body></html>";
  win.document.write(html);
  win.document.close();
};

export function SyllabusWorkspace({
  examName,
  examCode,
  chapters,
}: {
  examName: string;
  examCode: string;
  chapters: ChapterItem[];
}) {
  const [statuses, setStatuses] = useState<Record<string, ProgressStatusType>>(() => {
    const map: Record<string, ProgressStatusType> = {};
    chapters.forEach((c) => c.topics.forEach((t) => (map[t.id] = t.status)));
    return map;
  });

  const [selectedSubject, setSelectedSubject] = useState<string>("ALL");
  const [previewTopicId, setPreviewTopicId] = useState<string | null>(null);
  const [expandedTopic, setExpandedTopic] = useState<string | null>(
    chapters[0]?.topics[0]?.id ?? null
  );
  const [savingId, setSavingId] = useState<string | null>(null);

  const subjects = useMemo(() => {
    const set = new Set<string>();
    chapters.forEach((c) => set.add(c.subjectName));
    return ["ALL", ...Array.from(set)];
  }, [chapters]);

  const filteredChapters = useMemo(() => {
    if (selectedSubject === "ALL") return chapters;
    return chapters.filter((c) => c.subjectName === selectedSubject);
  }, [chapters, selectedSubject]);

  const stats = useMemo(() => {
    const allTopics = chapters.flatMap((c) => c.topics);
    const total = allTopics.length;
    const completed = allTopics.filter((t) => {
      const s = statuses[t.id] ?? t.status;
      return s === "COMPLETED" || s === "MASTERED";
    }).length;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, pct };
  }, [chapters, statuses]);

  async function updateStatus(topicId: string, status: ProgressStatusType) {
    setStatuses((prev) => ({ ...prev, [topicId]: status }));
    setSavingId(topicId);
    try {
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topicId, status }),
      });
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {examCode} Preparation Workspace
              </p>
              <h2 className="text-xl font-semibold">{examName} — Syllabus &amp; Study Notes</h2>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-primary">{stats.pct}%</p>
              <p className="text-xs text-muted-foreground">
                {stats.completed} of {stats.total} topics completed
              </p>
            </div>
          </div>
          <Progress value={stats.pct} className="mt-4 h-2.5" />
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        {subjects.map((sub) => (
          <Button
            key={sub}
            size="sm"
            variant={selectedSubject === sub ? "default" : "outline"}
            onClick={() => setSelectedSubject(sub)}
          >
            {sub === "ALL" ? "All Subjects" : sub}
          </Button>
        ))}
      </div>

      <div className="space-y-4">
        {filteredChapters.map((chapter) => (
          <Card key={chapter.id}>
            <CardHeader className="pb-3">
              <div>
                <Badge variant="outline" className="mb-1">{chapter.subjectName}</Badge>
                <CardTitle className="text-lg">{chapter.title}</CardTitle>
                <p className="text-xs text-muted-foreground">{chapter.unitTitle}</p>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {chapter.topics.map((topic) => {
                const currentStatus = statuses[topic.id] ?? topic.status;
                const isExpanded = expandedTopic === topic.id;

                return (
                  <div key={topic.id} className="rounded-lg border bg-background/50 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <button
                          type="button"
                          onClick={() => setExpandedTopic(isExpanded ? null : topic.id)}
                          className="text-left font-medium hover:text-primary"
                        >
                          {topic.title}
                        </button>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <span className="rounded bg-muted px-2 py-0.5">{topic.difficulty}</span>
                          {topic.estimatedMinutes && (
                            <span className="flex items-center gap-1">
                              <Clock className="size-3" /> {topic.estimatedMinutes} mins
                            </span>
                          )}
                          <span className={`rounded px-2 py-0.5 font-medium ${STATUS_META[currentStatus].color}`}>
                            {STATUS_META[currentStatus].label}
                          </span>
                          {savingId === topic.id && <span className="text-primary">Saving...</span>}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label={`Status for ${topic.title}`}
                          value={currentStatus}
                          onChange={(e) => updateStatus(topic.id, e.target.value as ProgressStatusType)}
                          className="rounded-md border bg-card px-2.5 py-1.5 text-xs font-medium"
                        >
                          {Object.entries(STATUS_META).map(([val, meta]) => (
                            <option key={val} value={val}>{meta.label}</option>
                          ))}
                        </select>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => setExpandedTopic(isExpanded ? null : topic.id)}
                        >
                          <BookOpen className="mr-1.5 size-3.5" />
                          {isExpanded ? "Hide Notes" : "Study Notes"}
                        </Button>
                      </div>
                    </div>

                    {isExpanded && (() => {
  const fallbackNote = (studyNotes as Record<string, { theory?: string; formulas?: string; shortNotes?: string }>)[topic.title];
  const theoryText = topic.theory || fallbackNote?.theory || null;
  const formulasText = topic.formulas || fallbackNote?.formulas || null;
  const shortNotesText = topic.shortNotes || fallbackNote?.shortNotes || null;
  return (
                      <div className="mt-4 space-y-4 border-t pt-4 text-sm">
                        {theoryText && (
                          <div className="space-y-1">
                            <h4 className="flex items-center gap-1.5 font-semibold text-primary">
                              <FileText className="size-4" /> Concept Explanation
                            </h4>
                            <p className="leading-relaxed text-muted-foreground">{theoryText}</p>
                          </div>
                        )}
                        {formulasText && (
                          <div className="rounded-md border bg-muted/40 p-3">
                            <h4 className="mb-1.5 flex items-center gap-1.5 font-semibold">
                              <FunctionSquare className="size-4 text-amber-500" /> Key Formulas
                            </h4>
                            <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed">
                              {formulasText}
                            </pre>
                          </div>
                        )}
                        {shortNotesText && (
                          <div className="rounded-md border border-emerald-500/20 bg-emerald-500/5 p-3">
                            <h4 className="mb-1.5 flex items-center gap-1.5 font-semibold text-emerald-500">
                              <Sparkles className="size-4" /> Quick Revision Points
                            </h4>
                            <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-muted-foreground">
                              {shortNotesText}
                            </pre>
                          </div>
                        )}
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setPreviewTopicId(previewTopicId === topic.id ? null : topic.id)}
                            className="inline-flex h-8 items-center rounded-md border bg-card px-3 text-xs font-medium hover:bg-muted"
                          >
                            <FileText className="mr-1.5 size-3.5" />
                            Topic PDF
                          </button>
                          <a
                            href="/notes/entrance_pro_study_notes.pdf"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-8 items-center rounded-md border bg-card px-3 text-xs font-medium hover:bg-muted"
                          >
                            <FileText className="mr-1.5 size-3.5" />
                            Full Study Notes (PDF)
                          </a>
                          <Button
                            size="sm"
                            onClick={() => updateStatus(topic.id, "COMPLETED")}
                            disabled={currentStatus === "COMPLETED" || currentStatus === "MASTERED"}
                          >
                            <CheckCircle2 className="mr-1.5 size-4" />
                            Mark Topic Completed
                          </Button>
                        </div>
                      </div>
                    );})()}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
