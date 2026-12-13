import Link from "next/link";
import type { Metadata } from "next";
import { ProfileForm } from "@/components/profile/profile-form";
import { AccountPrivacyActions } from "@/components/profile/account-privacy-actions";
import { UnenrollButton } from "@/components/exam/enroll-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { getEnrollments, ownerName } from "@/lib/exam-config/service";
import { formatDate } from "@/lib/utils";
import { RevokeSessionsButton } from "./RevokeSessionsButton";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const user = await requireUser("/profile");
  const [profile, subjects, enrollments] = await Promise.all([
    db.studentProfile.findUnique({ where: { userId: user.id } }),
    db.subject.findMany({ orderBy: { name: "asc" }, select: { slug: true, name: true } }),
    getEnrollments(user.id),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Your profile</h1>
        <p className="text-sm text-muted-foreground">Member since {formatDate(user.createdAt)}</p>
      </div>
      <Card>
        <CardHeader><CardTitle>Study profile</CardTitle><CardDescription>Used to personalise targets and, later, your study plan.</CardDescription></CardHeader>
        <CardContent>
          <ProfileForm email={user.email} subjects={subjects} initial={{
            name: user.name, school: profile?.school ?? "", city: profile?.city ?? "",
            preparationLevel: profile?.preparationLevel ?? "BEGINNER", studyHoursPerDay: profile?.studyHoursPerDay ?? 2,
            preferredSubjects: profile?.preferredSubjects ?? [],
          }} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>My examinations</CardTitle><CardDescription>Exams you are preparing for.</CardDescription></CardHeader>
        <CardContent className="space-y-3">
          {enrollments.length === 0 && <p className="text-sm text-muted-foreground">None yet. <Link href="/exams" className="text-primary hover:underline">Browse examinations</Link>.</p>}
          {enrollments.map((e) => (
            <div key={e.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-sm">
              <div>
                <Link href={`/exams/${e.examination.slug}`} className="font-medium hover:underline">{e.examination.code}</Link>
                <span className="text-muted-foreground"> · {ownerName(e.examination)}{e.stream ? ` · ${e.stream}` : ""}</span>
                {e.isPrimary && <Badge className="ml-2">Primary</Badge>}
                <p className="text-xs text-muted-foreground">Target date: {e.targetExamDate ? formatDate(e.targetExamDate) : "not set"}</p>
              </div>
              <UnenrollButton examinationId={e.examinationId} />
            </div>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Active sessions</CardTitle>
          <CardDescription>Sign out of your active session and clear any admin step-up MFA verification.</CardDescription>
        </CardHeader>
        <CardContent>
          <RevokeSessionsButton />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Data &amp; privacy (DPDP Act)</CardTitle>
          <CardDescription>
            Download a JSON export of your account profile or permanently delete your account. See our{" "}
            <Link href="/privacy" className="underline hover:text-foreground">Privacy Policy</Link> and{" "}
            <Link href="/terms" className="underline hover:text-foreground">Terms</Link>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AccountPrivacyActions />
        </CardContent>
      </Card>
    </div>
  );
}