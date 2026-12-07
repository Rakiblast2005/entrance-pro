"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label, Select } from "@/components/ui/input";
import { sendJson } from "@/lib/client-api";

type Existing = { stream: string | null; targetExamDate: string; targetScore: number | null; isPrimary: boolean } | null;

export function EnrollForm({ examinationId, streamOptions, existing, maxScore }: {
  examinationId: string; streamOptions: string[]; existing: Existing; maxScore?: number;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string }>();
  const [fields, setFields] = useState<Record<string, string[]>>({});

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true); setMsg(undefined); setFields({});
    const f = new FormData(e.currentTarget);
    const score = String(f.get("targetScore") ?? "");
    const res = await sendJson("/api/enrollments", {
      examinationId,
      stream: streamOptions.length ? String(f.get("stream") || "") || null : null,
      targetExamDate: String(f.get("targetExamDate") || "") || null,
      targetScore: score ? Number(score) : null,
      isPrimary: f.get("isPrimary") === "on",
    });
    setPending(false);
    if (res.ok) { setMsg({ ok: true, text: existing ? "Settings saved." : "Added to your exams." }); router.refresh(); }
    else { setMsg({ ok: false, text: res.error ?? "Could not save" }); setFields(res.fieldErrors ?? {}); }
  }

  async function remove() {
    if (!confirm("Remove this exam from your account?")) return;
    setPending(true);
    const res = await sendJson("/api/enrollments", { examinationId }, "DELETE");
    setPending(false);
    if (res.ok) router.refresh(); else setMsg({ ok: false, text: res.error ?? "Could not remove" });
  }

  return (
    <form onSubmit={save} className="space-y-4" key={existing ? "e" : "n"}>
      {streamOptions.length > 0 && (
        <div className="space-y-1.5">
          <Label htmlFor="stream">Stream</Label>
          <Select id="stream" name="stream" defaultValue={existing?.stream ?? ""} required>
            <option value="" disabled>Choose stream…</option>
            {streamOptions.map((s) => <option key={s} value={s}>{s === "PCM" ? "PCM – Mathematics" : s === "PCB" ? "PCB – Biology" : s}</option>)}
          </Select>
          <FieldError>{fields.stream?.[0]}</FieldError>
        </div>
      )}
      <div className="space-y-1.5">
        <Label htmlFor="targetExamDate">Your target exam date</Label>
        <Input id="targetExamDate" name="targetExamDate" type="date" defaultValue={existing?.targetExamDate ?? ""} />
        <p className="text-xs text-muted-foreground">Your own planning date – not an official date.</p>
        <FieldError>{fields.targetExamDate?.[0]}</FieldError>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="targetScore">Target score{maxScore ? ` (out of ${maxScore})` : ""}</Label>
        <Input id="targetScore" name="targetScore" type="number" min={0} max={maxScore ?? 1000} step="any" defaultValue={existing?.targetScore ?? ""} />
        <FieldError>{fields.targetScore?.[0]}</FieldError>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isPrimary" defaultChecked={existing?.isPrimary} className="size-4 accent-[var(--primary)]" /> Make this my primary exam
      </label>
      {msg && <p role={msg.ok ? "status" : "alert"} className={msg.ok ? "flex items-center gap-1.5 text-sm text-success" : "text-sm text-destructive"}>{msg.ok && <CheckCircle2 className="size-4" />}{msg.text}</p>}
      <div className="flex gap-2">
        <Button type="submit" disabled={pending} className="flex-1">{pending && <Loader2 className="animate-spin" />}{existing ? "Save changes" : "Add to my exams"}</Button>
        {existing && <Button type="button" variant="outline" disabled={pending} onClick={remove}>Remove</Button>}
      </div>
    </form>
  );
}

export function UnenrollButton({ examinationId }: { examinationId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  return (
    <Button variant="outline" size="sm" disabled={pending} onClick={async () => {
      if (!confirm("Remove this exam from your account?")) return;
      setPending(true);
      await sendJson("/api/enrollments", { examinationId }, "DELETE");
      setPending(false);
      router.refresh();
    }}>Remove</Button>
  );
}
