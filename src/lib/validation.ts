import { z } from "zod";

export const password = z.string().min(8, "Use at least 8 characters").max(128, "Too long");
const email = z.string().trim().toLowerCase().email("Enter a valid email address").max(254);

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email,
  password,
});
export const loginSchema = z.object({ email, password: z.string().min(1, "Enter your password").max(128) });
export const forgotSchema = z.object({ email });
export const resetSchema = z.object({ token: z.string().min(20).max(200), password });

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  school: z.string().trim().max(120).optional().nullable(),
  city: z.string().trim().max(80).optional().nullable(),
  preparationLevel: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  studyHoursPerDay: z.number().min(0.5).max(16),
  preferredSubjects: z.array(z.string().max(40)).max(10),
});

export const enrollSchema = z.object({
  examinationId: z.string().uuid(),
  stream: z.enum(["PCM", "PCB"]).optional().nullable(),
  targetExamDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid date").optional().nullable(),
  targetScore: z.number().min(0).max(1000).optional().nullable(),
  isPrimary: z.boolean().optional(),
});
