import { checkSameOrigin } from "@/lib/origin";
﻿import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

const TutorSchema = z.object({
  prompt: z.string().min(2).max(2000),
  mode: z.enum(["DOUBT", "STUDY_PLAN", "EXAM_STRATEGY"]).default("DOUBT"),
});

export async function POST(req: Request) {
  const originErr = checkSameOrigin(req);
  if (originErr) return originErr;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = TutorSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid tutor prompt" }, { status: 400 });

  const { prompt, mode } = parsed.data;

  // Gather student's live context from DB
  const [enrollments, attempts, progressCount, matchingTopics, matchingQuestions] = await Promise.all([
    db.studentExam.findMany({
      where: { userId: user.id, archivedAt: null },
      include: { examination: { select: { code: true, name: true } } },
    }),
    db.studentAttempt.findMany({
      where: { userId: user.id, status: { in: ["SUBMITTED", "EXPIRED"] } },
      include: { mockTest: { select: { title: true, totalMarks: true } } },
      orderBy: { submittedAt: "desc" },
      take: 3,
    }),
    db.studentProgress.count({
      where: { userId: user.id, status: { in: ["COMPLETED", "MASTERED"] } },
    }),
    db.topic.findMany({
      where: {
        OR: [
          { title: { contains: prompt.slice(0, 40), mode: "insensitive" } },
          { theory: { contains: prompt.slice(0, 40), mode: "insensitive" } },
        ],
      },
      take: 2,
    }),
    db.question.findMany({
      where: {
        reviewStatus: "APPROVED",
        statement: { contains: prompt.slice(0, 40), mode: "insensitive" },
      },
      take: 2,
    }),
  ]);

  const examCodes = enrollments.map((e) => e.examination.code).join(", ") || "AEEE, VITEEE, SRMJEEE & JEE Main";

  // If OPENAI_API_KEY or GEMINI_API_KEY is configured in .env, use live LLM; otherwise use deterministic curriculum-grounded tutor
  const apiKey = process.env.OPENAI_API_KEY;
  if (apiKey) {
    try {
      const sys = `You are ENTRANCE PRO AI Mentor for Indian B.Tech entrance exams (${examCodes}). Student has completed ${progressCount} syllabus topics. Give concise, step-by-step derivations, formulas, and negative-marking advice.`;
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [{ role: "system", content: sys }, { role: "user", content: prompt }],
          temperature: 0.4,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const reply = data.choices?.[0]?.message?.content;
        if (reply) return NextResponse.json({ reply, source: "llm" });
      }
    } catch {}
  }

  // Deterministic curriculum-grounded response using live DB records
  if (mode === "STUDY_PLAN") {
    const planText = [
      `### Personalized Weekly Study Roadmap (${examCodes})`,
      `**Current Status:** ${progressCount} syllabus topics completed · ${attempts.length} recent mock test(s) analyzed.`,
      ``,
      `**1. Daily 3-Block Routine (3.5 Hours/Day):**`,
      `• **Block 1 (90 mins) — Core Concept + Formula Sheet:** Complete 2 pending chapters in *Syllabus & Notes* (prioritize Mechanics, Electrostatics, Calculus, and Organic Reaction Mechanisms).`,
      `• **Block 2 (60 mins) — Timed Question Bank Drill:** Solve 25 mixed MCQs in *Question Bank* without checking hints first.`,
      `• **Block 3 (60 mins) — Error Log & Revision:** Re-attempt every incorrect question from your mock reports and review Quick Revision Points.`,
      ``,
      `**2. Weekend Simulation:**`,
      `• Take 1 full CBT Mock Test every Saturday morning under strict timer conditions, followed by a 45-minute solution review.`,
    ].join("\n");

    await db.studyPlan.create({
      data: {
        userId: user.id,
        title: `AI Study Roadmap (${new Date().toLocaleDateString()})`,
        plan: { generatedFor: examCodes, text: planText },
      },
    });

    return NextResponse.json({ reply: planText, source: "curriculum-engine" });
  }

  if (matchingTopics.length > 0) {
    const t = matchingTopics[0];
    const reply = [
      `### Concept Breakdown: ${t.title}`,
      t.theory ?? "",
      t.formulas ? `\n**Key Formulas:**\n${t.formulas}` : "",
      t.shortNotes ? `\n**Exam Shortcuts & Pitfalls:**\n${t.shortNotes}` : "",
    ].filter(Boolean).join("\n");
    return NextResponse.json({ reply, source: "syllabus-kb" });
  }

  if (matchingQuestions.length > 0) {
    const q = matchingQuestions[0];
    const reply = [
      `### Solved Practice Reference`,
      `**Problem:** ${q.statement}`,
      `**Correct Option:** ${q.correctAnswer}`,
      `**Step-by-Step Solution:** ${q.explanation ?? "Apply standard conservation laws and verify units before marking."}`,
    ].join("\n\n");
    return NextResponse.json({ reply, source: "question-bank" });
  }

  const fallback = [
    `### AI Study Mentor Guidance (${examCodes})`,
    `Here is a structured approach to your query **"${prompt}"**:`,
    `1. **Identify Governing Principles:** Write down known quantities with SI units and identify the conservation law or theorem (e.g., Work-Energy Theorem, Gauss's Law, Gibbs Free Energy, or King's Definite Integral Property).`,
    `2. **Eliminate Traps:** In exams with negative marking (-1 per wrong answer), eliminate dimensional mismatches first and skip guesses where fewer than 2 options can be ruled out.`,
    `3. **Recommended Next Action:** Open **Syllabus & Notes** to review the formula card for this chapter, then test speed on 10 questions in **Question Bank**.`,
  ].join("\n\n");

  return NextResponse.json({ reply: fallback, source: "mentor-guide" });
}
