"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label, Select } from "@/components/ui/input";
import { sendJson } from "@/lib/client-api";

type Props = {
  email: string;
  initial: { name: string; school: string; city: string; preparationLevel: string; studyHoursPerDay: number; preferredSubjects: string[] };
  subjects: { slug: string; name: string }[];
};

export function ProfileForm({ email, initial, subjects }: Props) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string }>();
  const [fields, setFields] = useState<Record<string, string[]>>({});

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true); setMsg(undefined); setFields({});
    const f = new FormData(e.currentTarget);
    const res = await sendJson("/api/profile", {
      name: String(f.get("name") ?? ""),
      school: String(f.get("school") ?? "") || null,
      city: String(f.get("city") ?? "") || null,
      preparationLevel: String(f.get("preparationLevel")),
      studyHoursPerDay: Number(f.get("studyHoursPerDay")),
      preferredSubjects: f.getAll("preferredSubjects").map(String),
    }, "PUT");
    setPending(false);
    if (res.ok) { setMsg({ ok: true, text: "Profile saved." }); router.refresh(); }
    else { setMsg({ ok: false, text: res.error ?? "Could not save" }); setFields(res.fieldErrors ?? {}); }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5"><Label htmlFor="name">Full name</Label><Input id="name" name="name" defaultValue={initial.name} required minLength={2} /><FieldError>{fields.name?.[0]}</FieldError></div>
        <div className="space-y-1.5"><Label htmlFor="email">Email</Label><Input id="email" value={email} disabled readOnly /></div>
        <div className="space-y-1.5"><Label htmlFor="school">School / college</Label><Input id="school" name="school" defaultValue={initial.school} /></div>
        <div className="space-y-1.5"><Label htmlFor="city">City</Label><Input id="city" name="city" defaultValue={initial.city} /></div>
        <div className="space-y-1.5">
          <Label htmlFor="preparationLevel">Current preparation level</Label>
          <Select id="preparationLevel" name="preparationLevel" defaultValue={initial.preparationLevel}>
            <option value="BEGINNER">Beginner</option><option value="INTERMEDIATE">Intermediate</option><option value="ADVANCED">Advanced</option>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="studyHoursPerDay">Study hours per day</Label>
          <Input id="studyHoursPerDay" name="studyHoursPerDay" type="number" min={0.5} max={16} step={0.5} defaultValue={initial.studyHoursPerDay} required />
          <FieldError>{fields.studyHoursPerDay?.[0]}</FieldError>
        </div>
      </div>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Preferred subjects</legend>
        <div className="flex flex-wrap gap-3">
          {subjects.map((s) => (
            <label key={s.slug} className="flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm">
              <input type="checkbox" name="preferredSubjects" value={s.slug} defaultChecked={initial.preferredSubjects.includes(s.slug)} className="size-4 accent-[var(--primary)]" /> {s.name}
            </label>
          ))}
        </div>
      </fieldset>
      {msg && <p role={msg.ok ? "status" : "alert"} className={msg.ok ? "flex items-center gap-1.5 text-sm text-success" : "text-sm text-destructive"}>{msg.ok && <CheckCircle2 className="size-4" />}{msg.text}</p>}
      <Button type="submit" disabled={pending}>{pending && <Loader2 className="animate-spin" />} Save profile</Button>
    </form>
  );
}
