import Link from "next/link";
import { Building2, Calendar, ExternalLink, GraduationCap, ShieldCheck } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { Badge } from "@/components/ui/badge";
import { CampusStatusBadge } from "@/components/campus-status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AdmissionsGuidePage() {
  await requireUser("/admissions");

  const [exams, campuses] = await Promise.all([
    db.examination.findMany({
      where: { archivedAt: null },
      include: {
        university: true,
        keyDates: { orderBy: { startsOn: "asc" }, take: 3 },
        facts: { take: 4 },
      },
      orderBy: [{ status: "asc" }, { code: "asc" }],
      take: 24,
    }),
    db.campus.findMany({
      include: {
        university: { select: { name: true, shortName: true } },
        programmes: { include: { programme: true }, take: 6 },
      },
      orderBy: [{ university: { shortName: "asc" } }, { name: "asc" }], take: 60,
    }),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Admission &amp; Counselling Guide</h1>
          <p className="text-sm text-muted-foreground">
            Parent &amp; student reference for entrance vs. board-merit admissions (TNEA, JoSAA, AEEE, VITEEE, SRMJEEE, SNUCEE), campuses, and official portals.
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/compare">Compare Entrance Exams</Link>
        </Button>
      </div>

      {/* Admission Pathways Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <Badge variant="default" className="w-fit">Pathway 1 Â· National CBT</Badge>
            <CardTitle className="pt-1 text-base">JEE Main / JoSAA &amp; CSAB</CardTitle>
          </CardHeader>
          <CardContent className="text-xs leading-relaxed text-muted-foreground">
            Centralized seat allocation for NITs, IIITs, and GFTIs based on JEE Main CRL/Category rank and 75% Class 12 board eligibility.
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <Badge variant="success" className="w-fit">Pathway 2 Â· Board Marks Counselling</Badge>
            <CardTitle className="pt-1 text-base">TNEA (Anna University / Tamil Nadu)</CardTitle>
          </CardHeader>
          <CardContent className="text-xs leading-relaxed text-muted-foreground">
            100% Class 12 PCM normalized aggregate (200-mark scale: Maths 100 + Physics 50 + Chemistry 50) with single-window online choice filling.
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <Badge variant="warning" className="w-fit">Pathway 3 Â· University Entrance</Badge>
            <CardTitle className="pt-1 text-base">AEEE Â· VITEEE Â· SRMJEEE Â· SNUCEE</CardTitle>
          </CardHeader>
          <CardContent className="text-xs leading-relaxed text-muted-foreground">
            Dedicated university CBT exams with multi-phase slots, scholarship fee slabs, and campus-specific B.Tech branch counselling.
          </CardContent>
        </Card>
      </div>

      {/* Participating Campuses & B.Tech Programmes */}
      {campuses.length > 0 && (
        <div className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Building2 className="size-5 text-primary" /> Verified University Campuses &amp; B.Tech Programmes
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {campuses.map((c) => (
              <Card key={c.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5"><Badge variant="outline">{c.university.shortName}</Badge><CampusStatusBadge status={(c as { status?: string }).status} /></div>
                    <span className="text-xs text-muted-foreground">
                      {[c.city, c.state].filter(Boolean).join(", ")}
                    </span>
                  </div>
                  <CardTitle className="pt-1 text-base">{c.name}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {c.programmes.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {c.programmes.map((cp) => (
                        <Badge key={cp.id} variant="muted" className="text-[11px]">
                          {cp.programme.code ?? cp.programme.name}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">B.Tech Engineering Programmes</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Official Examination & Counselling Directory */}
      <div className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <GraduationCap className="size-5 text-primary" /> Examination &amp; Admission Directory
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {exams.map((ex) => (
            <Card key={ex.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{ex.code}</Badge>
                    <Badge variant="muted">{((ex as { admissionMethod?: string }).admissionMethod ?? ex.category).replace(/_/g, " ")}</Badge>
                  </div>
                  {ex.status === "VERIFIED" && (
                    <span className="flex items-center gap-1 text-xs text-emerald-500">
                      <ShieldCheck className="size-3.5" /> Verified
                    </span>
                  )}
                </div>
                <CardTitle className="pt-1 text-base">{ex.name}</CardTitle>
                {ex.conductingAuthority && (
                  <p className="text-xs text-muted-foreground">{ex.conductingAuthority}</p>
                )}
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                {ex.keyDates.length > 0 && (
                  <div className="space-y-1 rounded-md bg-muted/40 p-2.5">
                    {ex.keyDates.map((kd) => (
                      <div key={kd.id} className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          <Calendar className="size-3" /> {kd.label ?? kd.kind}
                        </span>
                        <span className="font-medium">
                          {kd.startsOn ? new Date(kd.startsOn).toLocaleDateString() : "TBA"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex items-center justify-between pt-1">
                  <Button size="sm" variant="outline" asChild>
                    <Link href={`/exams/${ex.slug}`}>View Pattern &amp; Details</Link>
                  </Button>
                  {(ex.admissionWebsite || ex.officialWebsite) && (
                    <a
                      href={ex.admissionWebsite ?? ex.officialWebsite ?? "#"}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 text-primary hover:underline"
                    >
                      Official Portal <ExternalLink className="size-3" />
                    </a>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}


