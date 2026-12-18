/**
 * Idempotent catalogue seed (safe to run repeatedly; upserts by natural keys; never deletes).
 *
 * DATA POLICY
 *  - VERIFIED  : only facts read from an official page during seeding, each with its source URL and verification date.
 *  - PENDING   : catalogue entries / values not yet checked against an official source (no dates, fees or patterns invented).
 *  - SAMPLE    : placeholder exam patterns for UI/engine development only.
 *  Run `npm run db:seed` any time; nothing is duplicated.
 */
import bcrypt from "bcryptjs";
import type { AliasKind, ExamCategory, ExamLifecycle, KeyDateKind, VerificationStatus } from "@prisma/client";
import { createPrisma } from "../../src/lib/prisma-client";

try { (process as any).loadEnvFile?.(".env"); } catch { /* optional */ }
const db = createPrisma();

const VERIFIED_ON = new Date("2026-12-02T00:00:00.000Z");
const AMRITA_ADMISSIONS = "https://www.amrita.edu/admissions/engineering/";
const PES_FAQ = "https://pes.edu/?p=20398";
const SNU_BROCHURE = "https://snuchennaiadmissions.com/download/Admissions-Brochure-2026-revised-compressed.pdf";
const UNVERIFIED_NOTE = "Catalogue entry added by ENTRANCE PRO maintainers. Name, authority, dates, eligibility and pattern are NOT yet verified against an official source.";
const SAMPLE_NOTE = "SAMPLE pattern for development only – NOT the official pattern. Replace after verifying the official notification.";

// ───────── universities / authorities that host exams or campuses ─────────
type Uni = { slug: string; name: string; shortName: string; officialUrl?: string; state?: string; city?: string; status: VerificationStatus; verifiedAt?: Date };
const universities: Uni[] = [
  { slug: "srm", name: "SRM Institute of Science and Technology", shortName: "SRM", officialUrl: "https://www.srmist.edu.in", status: "PENDING" },
  { slug: "vit", name: "Vellore Institute of Technology", shortName: "VIT", officialUrl: "https://vit.ac.in", status: "PENDING" },
  { slug: "snu-chennai", name: "Shiv Nadar University Chennai", shortName: "SNU Chennai", officialUrl: "https://snuchennai.edu.in", state: "Tamil Nadu", city: "Chennai", status: "PENDING" },
  { slug: "amrita", name: "Amrita Vishwa Vidyapeetham", shortName: "Amrita", officialUrl: "https://www.amrita.edu", status: "VERIFIED", verifiedAt: VERIFIED_ON },
  { slug: "bits-pilani", name: "Birla Institute of Technology and Science, Pilani", shortName: "BITS", status: "PENDING" },
  { slug: "iiit-hyderabad", name: "International Institute of Information Technology, Hyderabad", shortName: "IIITH", state: "Telangana", status: "PENDING" },
  { slug: "mahe", name: "Manipal Academy of Higher Education", shortName: "MAHE", status: "PENDING" },
  { slug: "kiit", name: "Kalinga Institute of Industrial Technology", shortName: "KIIT", state: "Odisha", status: "PENDING" },
  { slug: "lpu", name: "Lovely Professional University", shortName: "LPU", state: "Punjab", status: "PENDING" },
  { slug: "gitam", name: "GITAM University", shortName: "GITAM", status: "PENDING" },
  { slug: "sathyabama", name: "Sathyabama Institute of Science and Technology", shortName: "Sathyabama", state: "Tamil Nadu", status: "PENDING" },
  { slug: "hits", name: "Hindustan Institute of Technology and Science", shortName: "HITS", state: "Tamil Nadu", status: "PENDING" },
  { slug: "bharath", name: "Bharath Institute of Higher Education and Research", shortName: "BIHER", state: "Tamil Nadu", status: "PENDING" },
  { slug: "centurion", name: "Centurion University of Technology and Management", shortName: "CUTM", status: "PENDING" },
  { slug: "cusat", name: "Cochin University of Science and Technology", shortName: "CUSAT", state: "Kerala", status: "PENDING" },
  { slug: "pes", name: "PES University", shortName: "PES", state: "Karnataka", city: "Bengaluru", status: "PENDING" },
];

// ───────── examination catalogue ─────────
type Ex = {
  slug: string; code: string; name: string; fullName?: string; category: ExamCategory; lifecycle: ExamLifecycle; status?: VerificationStatus;
  uni?: string; authority?: string; state?: string; color?: string; streams?: string[]; mode?: string; notes?: string;
  officialWebsite?: string; admissionWebsite?: string; sourceUrl?: string; verifiedAt?: Date; description?: string;
  aliases?: [string, AliasKind][]; academicYear?: string; sample?: { duration: number; sections: { name: string; subject: string; count: number; marks: number; neg?: number; stream?: string }[] };
};
const u = (extra: Partial<Ex> & Pick<Ex, "slug" | "code" | "name" | "category">): Ex => ({ lifecycle: "UNVERIFIED", status: "PENDING", notes: UNVERIFIED_NOTE, ...extra });

const exams: Ex[] = [
  // — verified-in-this-session entries —
  {
    slug: "aeee", code: "AEEE", name: "Amrita Entrance Examination – Engineering", fullName: "Amrita Entrance Examination – Engineering",
    category: "PRIVATE_UNIVERSITY", lifecycle: "ACTIVE", status: "VERIFIED", uni: "amrita", authority: "Amrita Vishwa Vidyapeetham", color: "#be123c",
    officialWebsite: "https://aeee.amrita.edu", admissionWebsite: AMRITA_ADMISSIONS, sourceUrl: AMRITA_ADMISSIONS, verifiedAt: VERIFIED_ON,
    academicYear: "2027", mode: "Computer-based test (CBT)",
    description: "Entrance examination for B.Tech admission at Amrita Vishwa Vidyapeetham engineering campuses. Admission uses an AEEE rank or a JEE Main score through Amrita's Centralised Seat Allotment Process (CSAP).",
    notes: "Name, exam window, application opening, CBT mode, campuses and CSAP were read from the official Amrita admissions page (see sources). Detailed eligibility, fees, the 2027 pattern and campus-wise programme availability still need confirmation against the AEEE 2027 Information Handbook.",
    aliases: [["Amrita Engineering Entrance Examination", "ALTERNATE_SPELLING"], ["Amrita Entrance Examination - Engineering", "ALTERNATE_SPELLING"], ["AME", "INCORRECT_LEGACY"]],
  },
  {
    slug: "snucee", code: "SNUCEE", name: "Shiv Nadar University Chennai Entrance Examination", fullName: "Shiv Nadar University Chennai Entrance Examination",
    category: "PRIVATE_UNIVERSITY", lifecycle: "UNVERIFIED", status: "PENDING", uni: "snu-chennai", authority: "Shiv Nadar University Chennai", color: "#059669",
    sourceUrl: SNU_BROCHURE, academicYear: "2027",
    description: "University-level entrance examination for admission to Shiv Nadar University Chennai. B.Tech admission has two tracks: SNUCEE or a JEE Main score (per the university's admissions brochure).",
    notes: "The name SNUCEE comes from the university's own admissions brochure; earlier ENTRANCE PRO builds called it 'SNUEEE', which is not the official name. Dates reported by third-party sites are shown as unverified. Confirm everything on the official site.",
    aliases: [["SNUEEE", "FORMER_NAME"], ["SNUEE", "FORMER_NAME"]],
    sample: { duration: 120, sections: [
      { name: "Mathematics", subject: "mathematics", count: 30, marks: 2, neg: 0.5 }, { name: "Physics", subject: "physics", count: 25, marks: 2, neg: 0.5 },
      { name: "Chemistry", subject: "chemistry", count: 25, marks: 2, neg: 0.5 }, { name: "English", subject: "english", count: 10, marks: 1, neg: 0.25 } ] },
  },
  {
    slug: "pessat", code: "PESSAT", name: "PES Scholastic Aptitude Test", fullName: "PES Scholastic Aptitude Test", category: "PRIVATE_UNIVERSITY",
    lifecycle: "DISCONTINUED", status: "VERIFIED", uni: "pes", authority: "PES University", color: "#64748b", sourceUrl: PES_FAQ, admissionWebsite: "https://admissions.pes.edu/", verifiedAt: VERIFIED_ON,
    description: "No longer an engineering entrance examination: PES University admits B.Tech students only through KCET and JEE Main scores.",
    notes: "Discontinued for B.Tech per PES University's own FAQ. PESSAT/'PES Entrance Process' remains for some non-B.Tech programmes, which are out of scope here.",
  },
  // — existing sample-pattern exams (patterns remain SAMPLE) —
  u({ slug: "viteee", code: "VITEEE", name: "VIT Engineering Entrance Examination", category: "PRIVATE_UNIVERSITY", uni: "vit", authority: "Vellore Institute of Technology", color: "#dc2626", streams: ["PCM", "PCB"],
      notes: UNVERIFIED_NOTE + " Pattern shown is SAMPLE data.",
      sample: { duration: 150, sections: [
        { name: "Physics", subject: "physics", count: 30, marks: 1 }, { name: "Chemistry", subject: "chemistry", count: 30, marks: 1 },
        { name: "Mathematics", subject: "mathematics", count: 40, marks: 1, stream: "PCM" }, { name: "Biology", subject: "biology", count: 40, marks: 1, stream: "PCB" },
        { name: "Aptitude", subject: "aptitude", count: 10, marks: 1 }, { name: "English", subject: "english", count: 5, marks: 1 } ] } }),
  u({ slug: "srmjeee", code: "SRMJEEE", name: "SRM Joint Engineering Entrance Examination", category: "PRIVATE_UNIVERSITY", uni: "srm", authority: "SRM Institute of Science and Technology", color: "#2563eb",
      notes: UNVERIFIED_NOTE + " Pattern shown is SAMPLE data.",
      sample: { duration: 150, sections: [
        { name: "Physics", subject: "physics", count: 20, marks: 1 }, { name: "Chemistry", subject: "chemistry", count: 20, marks: 1 },
        { name: "Mathematics", subject: "mathematics", count: 25, marks: 1 }, { name: "English", subject: "english", count: 5, marks: 1 }, { name: "Aptitude", subject: "aptitude", count: 10, marks: 1 } ] } }),

  // — national —
  u({ slug: "jee-main", code: "JEE Main", name: "Joint Entrance Examination (Main)", category: "NATIONAL", authority: "National Testing Agency", color: "#0ea5e9", aliases: [["JEE Mains", "ALTERNATE_SPELLING"], ["JEE", "ABBREVIATION"]], notes: UNVERIFIED_NOTE + " Suggested official site to verify: jeemain.nta.nic.in" }),
  u({ slug: "jee-advanced", code: "JEE Advanced", name: "Joint Entrance Examination (Advanced)", category: "NATIONAL", color: "#0284c7", notes: UNVERIFIED_NOTE + " Suggested official site to verify: jeeadv.ac.in" }),
  u({ slug: "bitsat", code: "BITSAT", name: "BITS Admission Test", category: "NATIONAL", uni: "bits-pilani", authority: "BITS Pilani", color: "#7c3aed", notes: UNVERIFIED_NOTE + " Campuses to verify: Pilani, Goa, Hyderabad." }),
  u({ slug: "cuet-ug", code: "CUET UG", name: "Common University Entrance Test (Undergraduate)", category: "NATIONAL", authority: "National Testing Agency", color: "#0891b2", notes: UNVERIFIED_NOTE + " Relevant only for engineering-related pathways where officially applicable." }),
  u({ slug: "iiith-ugee", code: "UGEE", name: "Undergraduate Entrance Examination (IIIT Hyderabad)", category: "NATIONAL", uni: "iiit-hyderabad", authority: "IIIT Hyderabad", color: "#9333ea", aliases: [["IIITH UGEE", "ABBREVIATION"]] }),
  // — private universities —
  u({ slug: "met", code: "MET", name: "Manipal Entrance Test", category: "PRIVATE_UNIVERSITY", uni: "mahe", authority: "Manipal Academy of Higher Education", color: "#ea580c" }),
  u({ slug: "kiitee", code: "KIITEE", name: "KIIT Entrance Examination", category: "PRIVATE_UNIVERSITY", uni: "kiit", authority: "KIIT", color: "#16a34a" }),
  u({ slug: "lpunest", code: "LPUNEST", name: "LPUNEST", category: "PRIVATE_UNIVERSITY", uni: "lpu", authority: "Lovely Professional University", color: "#f59e0b", notes: UNVERIFIED_NOTE + " Expansion of the abbreviation not verified." }),
  u({ slug: "gitam-gat", code: "GITAM GAT", name: "GITAM Admission Test", category: "PRIVATE_UNIVERSITY", uni: "gitam", authority: "GITAM University", color: "#0d9488" }),
  u({ slug: "saeee", code: "SAEEE", name: "SAEEE", category: "PRIVATE_UNIVERSITY", uni: "sathyabama", authority: "Sathyabama Institute of Science and Technology", state: "Tamil Nadu", color: "#4f46e5", notes: UNVERIFIED_NOTE + " Expansion of the abbreviation not verified." }),
  u({ slug: "hitseee", code: "HITSEEE", name: "HITSEEE", category: "PRIVATE_UNIVERSITY", uni: "hits", authority: "Hindustan Institute of Technology and Science", state: "Tamil Nadu", color: "#b45309", notes: UNVERIFIED_NOTE + " Expansion of the abbreviation not verified." }),
  u({ slug: "beee", code: "BEEE", name: "BEEE", category: "PRIVATE_UNIVERSITY", uni: "bharath", authority: "Bharath Institute of Higher Education and Research", state: "Tamil Nadu", color: "#be185d", notes: UNVERIFIED_NOTE + " Expansion of the abbreviation not verified." }),
  u({ slug: "cuee", code: "CUEE", name: "CUEE", category: "PRIVATE_UNIVERSITY", uni: "centurion", authority: "Centurion University of Technology and Management", color: "#65a30d", notes: UNVERIFIED_NOTE + " Expansion of the abbreviation not verified." }),
  u({ slug: "cusat-cat", code: "CUSAT CAT", name: "CUSAT Common Admission Test", category: "PRIVATE_UNIVERSITY", uni: "cusat", authority: "Cochin University of Science and Technology", state: "Kerala", color: "#0369a1", notes: UNVERIFIED_NOTE + " CUSAT is a public university; category to be confirmed." }),
  // — state level —
  u({ slug: "comedk-uget", code: "COMEDK UGET", name: "COMEDK Undergraduate Entrance Test", category: "STATE", state: "Karnataka", authority: "COMEDK", color: "#c2410c" }),
  u({ slug: "kcet", code: "KCET", name: "Karnataka Common Entrance Test", category: "STATE", state: "Karnataka", authority: "Karnataka Examinations Authority", color: "#d97706" }),
  u({ slug: "mht-cet", code: "MHT CET", name: "Maharashtra Common Entrance Test", category: "STATE", state: "Maharashtra", authority: "State Common Entrance Test Cell, Maharashtra", color: "#2563eb" }),
  u({ slug: "wbjee", code: "WBJEE", name: "West Bengal Joint Entrance Examination", category: "STATE", state: "West Bengal", authority: "West Bengal Joint Entrance Examinations Board", color: "#dc2626" }),
  u({ slug: "ap-eapcet", code: "AP EAPCET", name: "Andhra Pradesh Engineering, Agriculture & Pharmacy Common Entrance Test", category: "STATE", state: "Andhra Pradesh", color: "#16a34a" }),
  u({ slug: "tg-eapcet", code: "TG EAPCET", name: "Telangana Engineering, Agriculture & Pharmacy Common Entrance Test", category: "STATE", state: "Telangana", color: "#7c3aed" }),
  u({ slug: "keam", code: "KEAM", name: "Kerala Engineering Architecture Medical Entrance Examination", category: "STATE", state: "Kerala", authority: "Commissioner for Entrance Examinations, Kerala", color: "#0891b2" }),
  u({ slug: "gujcet", code: "GUJCET", name: "Gujarat Common Entrance Test", category: "STATE", state: "Gujarat", color: "#ea580c" }),
  u({ slug: "assam-cee", code: "Assam CEE", name: "Assam Combined Entrance Examination", category: "STATE", state: "Assam", color: "#65a30d" }),
  u({ slug: "cg-pet", code: "CG PET", name: "Chhattisgarh Pre-Engineering Test", category: "STATE", state: "Chhattisgarh", color: "#0d9488" }),
  u({ slug: "hpcet", code: "HPCET", name: "Himachal Pradesh Common Entrance Test", category: "STATE", state: "Himachal Pradesh", color: "#4f46e5" }),
  u({ slug: "jkcet", code: "JKCET", name: "Jammu and Kashmir Common Entrance Test", category: "STATE", state: "Jammu and Kashmir", authority: "J&K Board of Professional Entrance Examinations", color: "#b45309" }),
  // — admission / counselling processes (NOT entrance examinations) —
  u({ slug: "tnea", code: "TNEA", name: "Tamil Nadu Engineering Admissions", category: "ADMISSION_PROCESS", state: "Tamil Nadu", authority: "Directorate of Technical Education, Tamil Nadu", color: "#be123c", description: "Counselling-based admission process – not an entrance examination." }),
  u({ slug: "josaa", code: "JoSAA", name: "Joint Seat Allocation Authority counselling", category: "ADMISSION_PROCESS", color: "#0369a1", description: "Counselling process for IITs, NITs, IIITs and GFTIs – not an entrance examination." }),
  u({ slug: "csab", code: "CSAB", name: "Central Seat Allocation Board counselling", category: "ADMISSION_PROCESS", color: "#0e7490", description: "Supplementary central counselling – not an entrance examination." }),
  u({ slug: "jac-delhi", code: "JAC Delhi", name: "Joint Admission Counselling Delhi", category: "ADMISSION_PROCESS", state: "Delhi", color: "#6d28d9", description: "State counselling process – not an entrance examination." }),
];

// ───────── AEEE: campuses / programmes (official page; programme availability still PENDING confirmation) ─────────
const AMRITA_CAMPUSES = [
  { slug: "amaravati", name: "Amaravati", city: "Amaravati", state: "Andhra Pradesh" }, { slug: "amritapuri", name: "Amritapuri", city: "Amritapuri (Vallikavu)", state: "Kerala" },
  { slug: "bengaluru", name: "Bengaluru", city: "Bengaluru", state: "Karnataka" }, { slug: "chennai", name: "Chennai", city: "Chennai", state: "Tamil Nadu" },
  { slug: "coimbatore", name: "Coimbatore", city: "Coimbatore (Ettimadai)", state: "Tamil Nadu" }, { slug: "faridabad", name: "Faridabad", city: "Faridabad", state: "Haryana" },
  { slug: "nagercoil", name: "Nagercoil", city: "Nagercoil", state: "Tamil Nadu" }, { slug: "haridwar", name: "Haridwar", city: "Haridwar", state: "Uttarakhand" },
];
const PROGRAMMES: Record<string, string> = {
  CSE: "Computer Science and Engineering", CAI: "Computer Science and Engineering (Artificial Intelligence)", CYS: "Computer Science and Engineering (Cyber Security)",
  CCE: "Computer and Communication Engineering", AID: "Artificial Intelligence and Data Science", "AID-CPSS": "AI & Data Science (Cyber Physical Systems and Security)",
  "AID-AARS": "AI & Data Science (Autonomous Agents and Robotic Systems)", "AID-QT": "AI & Data Science (Quantum Technologies)", "AID-ME": "AI & Data Science (Medical Engineering)",
  ECE: "Electronics and Communication Engineering", EEE: "Electrical and Electronics Engineering", ELC: "Electrical and Computer Engineering", EAC: "Electronics and Computer Engineering",
  MEE: "Mechanical Engineering", RAI: "Robotics and Artificial Intelligence", AEE: "Aerospace Engineering", CHE: "Chemical Engineering", CIE: "Civil Engineering", ARE: "Automation and Robotics Engineering",
};
const CAMPUS_PROGRAMMES: Record<string, string[]> = {
  amaravati: ["AID", "CSE", "CAI", "CCE", "ECE"],
  amritapuri: ["CSE", "CAI", "ELC", "CYS", "ECE", "EAC", "EEE", "MEE", "AID", "RAI"],
  bengaluru: ["CSE", "CAI", "ELC", "EEE", "ECE", "EAC", "MEE", "AID", "RAI"],
  chennai: ["CSE", "CAI", "CYS", "ECE", "CCE", "AID", "MEE", "RAI"],
  coimbatore: ["AEE", "CHE", "CIE", "ARE", "AID", "AID-CPSS", "AID-AARS", "CSE", "CAI", "CYS", "CCE", "AID-QT", "ECE", "EEE", "ELC", "MEE", "AID-ME"],
  faridabad: ["AID-ME", "AID"], nagercoil: ["CSE", "ECE", "AID"], haridwar: ["CSE", "AID", "ECE"],
};

const subjectsList: [string, string][] = [["physics", "Physics"], ["chemistry", "Chemistry"], ["mathematics", "Mathematics"], ["biology", "Biology"], ["english", "English"], ["aptitude", "Aptitude"]];

async function main() {
  for (const [slug, name] of subjectsList) await db.subject.upsert({ where: { slug }, update: { name }, create: { slug, name } });
  const subjectId = Object.fromEntries((await db.subject.findMany()).map((s) => [s.slug, s.id]));

  const uniId: Record<string, string> = {};
  for (const x of universities) {
    const data = { name: x.name, shortName: x.shortName, officialUrl: x.officialUrl ?? null, state: x.state ?? null, city: x.city ?? null, status: x.status, verifiedAt: x.verifiedAt ?? null };
    // update only descriptive fields so a renamed/verified row is never downgraded by re-seeding
    const existing = await db.university.findUnique({ where: { slug: x.slug } });
    const row = existing
      ? await db.university.update({ where: { slug: x.slug }, data: existing.status === "VERIFIED" && x.status !== "VERIFIED" ? { name: x.name } : data })
      : await db.university.create({ data: { slug: x.slug, ...data } });
    uniId[x.slug] = row.id;
  }

  for (const e of exams) {
    const verified = e.status === "VERIFIED";
    const data = {
      code: e.code, name: e.name, fullName: e.fullName ?? null, category: e.category, lifecycle: e.lifecycle, status: e.status ?? "PENDING",
      universityId: e.uni ? uniId[e.uni] : null, conductingAuthority: e.authority ?? null, state: e.state ?? null,
      description: e.description ?? null, notes: e.notes ?? null, academicYear: e.academicYear ?? null, mode: e.mode ?? null,
      streamOptions: e.streams ?? [], accentColor: e.color ?? "#4f46e5", isActive: true,
      sourceUrl: e.sourceUrl ?? null, officialWebsite: e.officialWebsite ?? null, admissionWebsite: e.admissionWebsite ?? null,
      verifiedAt: verified ? (e.verifiedAt ?? VERIFIED_ON) : null,
    };
    const exam = await db.examination.upsert({ where: { slug: e.slug }, update: data, create: { slug: e.slug, ...data } });

    for (const [alias, kind] of e.aliases ?? []) {
      await db.examAlias.upsert({ where: { aliasKey: alias.toLowerCase() }, update: { examinationId: exam.id, alias, kind }, create: { examinationId: exam.id, alias, aliasKey: alias.toLowerCase(), kind } });
    }
    await db.examAlias.upsert({ where: { aliasKey: e.code.toLowerCase() }, update: { examinationId: exam.id }, create: { examinationId: exam.id, alias: e.code, aliasKey: e.code.toLowerCase(), kind: "ABBREVIATION" } });

    await db.syllabus.upsert({ where: { examinationId_version: { examinationId: exam.id, version: 1 } }, update: {}, create: { examinationId: exam.id, version: 1, status: "PENDING" } });

    if (e.sample) { // create-if-absent: never overwrite an admin-edited pattern
      const has = await db.examPattern.findFirst({ where: { examinationId: exam.id } });
      if (!has) {
        const stream0 = e.streams?.[0] ?? null;
        const applicable = e.sample.sections.filter((s) => !s.stream || !stream0 || s.stream === stream0);
        await db.examPattern.create({ data: {
          examinationId: exam.id, version: 1, label: "Sample pattern v1", academicYear: "sample", durationMinutes: e.sample.duration,
          totalQuestions: applicable.reduce((n, s) => n + s.count, 0), totalMarks: applicable.reduce((n, s) => n + s.count * s.marks, 0),
          negativeMarking: e.sample.sections.some((s) => (s.neg ?? 0) > 0), notes: SAMPLE_NOTE, isCurrent: true, status: "SAMPLE",
          navigationRules: { sectionLocked: false, allowMarkForReview: true, allowClearResponse: true },
          sections: { create: e.sample.sections.map((s, i) => ({ name: s.name, position: i + 1, subjectId: subjectId[s.subject], stream: s.stream ?? null, questionCount: s.count, marksPerQuestion: s.marks, negativeMarks: s.neg ?? 0 })) },
        } });
      }
    }
  }

  const ex = async (slug: string) => (await db.examination.findUniqueOrThrow({ where: { slug } })).id;

  // ───── AEEE: key dates & facts (official page, read 2026-12-02) ─────
  const aeee = await ex("aeee");
  const keyDate = async (examinationId: string, academicYear: string, kind: KeyDateKind, startsOn: string | null, endsOn: string | null, status: VerificationStatus, sourceUrl: string, sourceAuthority: string, label?: string) => {
    const where = { examinationId, academicYear, kind, startsOn: startsOn ? new Date(startsOn) : null };
    const data = { label: label ?? null, endsOn: endsOn ? new Date(endsOn) : null, status, sourceUrl, sourceAuthority, verifiedAt: status === "VERIFIED" ? VERIFIED_ON : null };
    const found = await db.examKeyDate.findFirst({ where });
    if (found) await db.examKeyDate.update({ where: { id: found.id }, data }); else await db.examKeyDate.create({ data: { ...where, ...data } });
  };
  await keyDate(aeee, "2027", "APPLICATION_OPEN", "2026-11-07", null, "VERIFIED", AMRITA_ADMISSIONS, "Amrita Vishwa Vidyapeetham", "B.Tech 2027 applications opened");
  await keyDate(aeee, "2027", "EXAM_WINDOW", "2027-04-15", "2027-05-07", "VERIFIED", AMRITA_ADMISSIONS, "Amrita Vishwa Vidyapeetham", "AEEE 2027 examination window");

  const setFact = async (examinationId: string, academicYear: string, key: string, value: string, status: VerificationStatus, sourceUrl: string, sourceAuthority: string) => {
    const data = { value, status, sourceUrl, sourceAuthority, verifiedAt: status === "VERIFIED" ? VERIFIED_ON : null };
    await db.examFact.upsert({ where: { examinationId_academicYear_key: { examinationId, academicYear, key } }, update: data, create: { examinationId, academicYear, key, ...data } });
  };
  const AUTH = "Amrita Vishwa Vidyapeetham";
  await setFact(aeee, "2027", "official_name", "Amrita Entrance Examination – Engineering (AEEE)", "VERIFIED", AMRITA_ADMISSIONS, AUTH);
  await setFact(aeee, "2027", "mode", "Computer-based test (CBT)", "VERIFIED", AMRITA_ADMISSIONS, AUTH);
  await setFact(aeee, "2027", "counselling", "Centralised Seat Allotment Process (CSAP): registration, slot booking, admit card, AEEE, then CSAP based on performance", "VERIFIED", AMRITA_ADMISSIONS, AUTH);
  await setFact(aeee, "2027", "eligibility_note", "Students appearing for Class 12 (or equivalent) in 2027 may register, subject to the prescribed eligibility criteria. Detailed marks/age criteria must be read in the AEEE 2027 Information Handbook – not yet verified here.", "PENDING", AMRITA_ADMISSIONS, AUTH);
  await setFact(aeee, "2027", "admission_route", "AEEE rank or JEE Main score, followed by CSAP (stated for earlier cycles on the official page; confirm for 2027)", "PENDING", AMRITA_ADMISSIONS, AUTH);
  await setFact(aeee, "2026", "information_handbook", "https://webfiles.amrita.edu/2025/11/aeee-2026-information-handbook.pdf (2026 handbook; the 2027 handbook was not reviewed)", "PENDING", AMRITA_ADMISSIONS, AUTH);
  await setFact(aeee, "2026", "fee_structure_document", "https://webfiles.amrita.edu/2026/04/btech-fee-2026.pdf (2026 fee structure; application fee and 2027 fees not verified)", "PENDING", AMRITA_ADMISSIONS, AUTH);

  // AEEE reference pattern: counts/duration/negative marking are from the official FAQ (AEEE 2024 text); positive marks and the 2027 pattern are NOT verified.
  if (!(await db.examPattern.findFirst({ where: { examinationId: aeee } }))) {
    await db.examPattern.create({ data: {
      examinationId: aeee, version: 1, label: "Reference pattern (Amrita FAQ, AEEE 2024 text)", academicYear: "2024", durationMinutes: 150, totalQuestions: 100, totalMarks: null,
      negativeMarking: true, isCurrent: true, status: "PENDING", sourceUrl: AMRITA_ADMISSIONS, navigationRules: { sectionLocked: false },
      notes: "From the official Amrita FAQ for AEEE 2024: 100 MCQs (Mathematics 40, Physics 30, Chemistry 25, English 5), 2.5 hours, one mark deducted per wrong answer. Marks per correct answer and the 2027 pattern are NOT verified – confirm in the 2027 Information Handbook.",
      sections: { create: [["Mathematics", "mathematics", 40], ["Physics", "physics", 30], ["Chemistry", "chemistry", 25], ["English", "english", 5]].map(([n, s, c], i) => ({
        name: n as string, position: i + 1, subjectId: subjectId[s as string], questionCount: c as number, marksPerQuestion: null, negativeMarks: 1 })) },
    } });
  }

  // ───── SNUCEE dates reported by third-party sites (UNVERIFIED) ─────
  const snucee = await ex("snucee");
  for (const d of ["2027-04-10", "2027-04-17", "2027-04-22", "2027-04-29", "2027-05-02"]) {
    await keyDate(snucee, "2027", "EXAM_DATE", d, null, "PENDING", "https://www.collegeadmission.in/notice/exam/snucee-2027-841", "Third-party site (not official)", "Reported by a third-party site – confirm on the official website");
  }
  await setFact(snucee, "", "official_name", "Shiv Nadar University Chennai Entrance Examination (SNUCEE)", "PENDING", SNU_BROCHURE, "Shiv Nadar University Chennai (admissions brochure)");
  await setFact(snucee, "", "admission_route", "B.Tech: through SNUCEE, or on a JEE Main score (two tracks, per the admissions brochure)", "PENDING", SNU_BROCHURE, "Shiv Nadar University Chennai (admissions brochure)");

  // ───── PESSAT discontinued for B.Tech ─────
  await setFact(await ex("pessat"), "", "btech_admission_route", "PES University B.Tech admission is only through KCET and JEE Main scores; PESSAT is discontinued for B.Tech.", "VERIFIED", PES_FAQ, "PES University");

  // University campuses & programmes
  const programmeId: Record<string, string> = {};
  for (const [code, name] of Object.entries(PROGRAMMES)) {
    const slug = code.toLowerCase();
    const row = await db.programme.upsert({
      where: { slug },
      update: { name, code },
      create: { slug, name, code, degree: "B.Tech" },
    });
    programmeId[code] = row.id;
  }

  const CAMPUS_CATALOGUE: Array<{
    uniSlug: string;
    sourceUrl: string;
    campusStatus: "VERIFIED" | "PENDING";
    programmeStatus: "VERIFIED" | "PENDING";
    campuses: Array<{ slug: string; name: string; city: string; state: string }>;
    programmes: Record<string, string[]>;
  }> = [
    {
      uniSlug: "amrita",
      sourceUrl: AMRITA_ADMISSIONS,
      campusStatus: "VERIFIED",
      programmeStatus: "PENDING",
      campuses: AMRITA_CAMPUSES,
      programmes: CAMPUS_PROGRAMMES,
    },
    {
      uniSlug: "vit",
      sourceUrl: "https://vit.ac.in",
      campusStatus: "PENDING",
      programmeStatus: "PENDING",
      campuses: [
        { slug: "vellore", name: "Vellore Campus", city: "Vellore", state: "Tamil Nadu" },
        { slug: "chennai", name: "Chennai Campus", city: "Chennai", state: "Tamil Nadu" },
        { slug: "ap", name: "AP Campus", city: "Amaravati", state: "Andhra Pradesh" },
        { slug: "bhopal", name: "Bhopal Campus", city: "Bhopal", state: "Madhya Pradesh" },
      ],
      programmes: {},
    },
    {
      uniSlug: "srm",
      sourceUrl: "https://www.srmist.edu.in",
      campusStatus: "PENDING",
      programmeStatus: "PENDING",
      campuses: [
        { slug: "ktr", name: "Kattankulathur (KTR)", city: "Chengalpattu", state: "Tamil Nadu" },
        { slug: "ramapuram", name: "Ramapuram", city: "Chennai", state: "Tamil Nadu" },
        { slug: "vadapalani", name: "Vadapalani", city: "Chennai", state: "Tamil Nadu" },
        { slug: "tiruchirappalli", name: "Tiruchirappalli", city: "Tiruchirappalli", state: "Tamil Nadu" },
      ],
      programmes: {},
    },
    {
      uniSlug: "bits-pilani",
      sourceUrl: "https://www.bitsadmission.com",
      campusStatus: "PENDING",
      programmeStatus: "PENDING",
      campuses: [
        { slug: "pilani", name: "Pilani Campus", city: "Pilani", state: "Rajasthan" },
        { slug: "goa", name: "K. K. Birla Goa Campus", city: "Zuarinagar", state: "Goa" },
        { slug: "hyderabad", name: "Hyderabad Campus", city: "Hyderabad", state: "Telangana" },
      ],
      programmes: {},
    },
    {
      uniSlug: "mahe",
      sourceUrl: "https://manipal.edu",
      campusStatus: "PENDING",
      programmeStatus: "PENDING",
      campuses: [
        { slug: "manipal", name: "Manipal Institute of Technology", city: "Manipal", state: "Karnataka" },
        { slug: "bengaluru", name: "MIT Bengaluru", city: "Bengaluru", state: "Karnataka" },
      ],
      programmes: {},
    },
    {
      uniSlug: "pes",
      sourceUrl: "https://pes.edu",
      campusStatus: "PENDING",
      programmeStatus: "PENDING",
      campuses: [
        { slug: "rr", name: "Ring Road Campus", city: "Bengaluru", state: "Karnataka" },
        { slug: "ec", name: "Electronic City Campus", city: "Bengaluru", state: "Karnataka" },
      ],
      programmes: {},
    },
    {
      uniSlug: "snu-chennai",
      sourceUrl: "https://snuchennai.edu.in",
      campusStatus: "PENDING",
      programmeStatus: "PENDING",
      campuses: [
        { slug: "kalavakkam", name: "Chennai Campus", city: "Chennai", state: "Tamil Nadu" },
      ],
      programmes: {},
    },
    {
      uniSlug: "kiit",
      sourceUrl: "https://kiit.ac.in",
      campusStatus: "PENDING",
      programmeStatus: "PENDING",
      campuses: [
        { slug: "bhubaneswar", name: "Bhubaneswar Campuses", city: "Bhubaneswar", state: "Odisha" },
      ],
      programmes: {},
    },
    {
      uniSlug: "iiit-hyderabad",
      sourceUrl: "https://www.iiit.ac.in",
      campusStatus: "PENDING",
      programmeStatus: "PENDING",
      campuses: [
        { slug: "gachibowli", name: "Hyderabad Campus", city: "Hyderabad", state: "Telangana" },
      ],
      programmes: {},
    },
  ];

  for (const entry of CAMPUS_CATALOGUE) {
    const uId = uniId[entry.uniSlug];
    if (!uId) continue;

    const campusId: Record<string, string> = {};
    for (const c of entry.campuses) {
      const data = {
        name: c.name,
        city: c.city,
        state: c.state,
        status: entry.campusStatus,
        sourceUrl: entry.sourceUrl,
        verifiedAt: entry.campusStatus === "VERIFIED" ? VERIFIED_ON : null,
      };
      const row = await db.campus.upsert({
        where: { universityId_slug: { universityId: uId, slug: c.slug } },
        update: data,
        create: { universityId: uId, slug: c.slug, ...data },
      });
      campusId[c.slug] = row.id;
    }

    for (const [campusSlug, codes] of Object.entries(entry.programmes)) {
      if (!campusId[campusSlug]) continue;
      for (const code of codes) {
        if (!programmeId[code]) continue;
        const key = {
          campusId: campusId[campusSlug],
          programmeId: programmeId[code],
          academicYear: "2027",
        };
        await db.campusProgramme.upsert({
          where: { campusId_programmeId_academicYear: key },
          update: { sourceUrl: entry.sourceUrl },
          create: { ...key, status: entry.programmeStatus, sourceUrl: entry.sourceUrl },
        });
      }
    }
  }
  if (process.env.NODE_ENV !== "production") {
    const email = (process.env.SEED_ADMIN_EMAIL ?? "admin@entrancepro.local").toLowerCase();
    const password = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMe-Admin-123";
    const existing = await db.user.findUnique({ where: { email } });
    const admin = existing ?? await db.user.create({ data: { email, name: "Dev Admin", role: "ADMIN", passwordHash: await bcrypt.hash(password, 12), profile: { create: {} } } });
    if (admin.role !== "ADMIN") await db.user.update({ where: { id: admin.id }, data: { role: "ADMIN" } });
    await db.adminUser.upsert({ where: { userId: admin.id }, update: {}, create: { userId: admin.id, scopes: ["*"] } });
    console.log(existing ? `Dev admin already exists (${email}); password untouched.` : `Dev admin created → ${email} / ${password} (development only)`);
  }
  const n = await db.examination.count();
  console.log(`Catalogue ready: ${n} examination records (${exams.length} managed by this seed).`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => db.$disconnect());
