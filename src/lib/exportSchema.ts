import { z } from "zod";

export const EXPORT_FORMAT = "cupids-algorithm-export" as const;
export const EXPORT_VERSION = 2 as const;

// Bump POLICY_VERSION whenever the privacy text changes, so consent records show which text was agreed to.
export const POLICY_VERSION = "2026-12-01-draft";

export const CONSENT_TYPES = [
  "CLOUD_SYNC",
  "AI_CONTEXT_PROCESSING",
  "SOCIAL_DISCOVERY",
  "PROFILE_VISIBILITY",
  "MARKETING_COMMUNICATIONS",
] as const;

export const CONFIDENCE_LEVELS = ["observed", "uncertain", "unknown"] as const;
export const JOURNAL_CATEGORIES = ["reflection", "observation", "conversation", "value"] as const;

const score = z.number().int().min(1).max(10);
const isoDate = z.string().max(40);

export const profileSchema = z.object({
  id: z.literal("me"),
  displayName: z.string().max(80),
  country: z.string().max(4),
  language: z.string().max(10),
  timezone: z.string().max(64),
  goals: z.array(z.string().max(60)).max(10),
  onboardingCompleted: z.boolean(),
  updatedAt: isoDate,
});

export const consentSchema = z.object({
  type: z.enum(CONSENT_TYPES),
  granted: z.boolean(),
  policyVersion: z.string().max(40),
  grantedAt: isoDate.optional(),
  revokedAt: isoDate.optional(),
});

export const criterionSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().min(1).max(60),
  description: z.string().max(300),
  weight: z.number().min(0).max(5),
  isDefault: z.boolean(),
});

// A null score means "not observed yet". It is never treated as zero (PRD 3.3).
export const evaluationSchema = z.object({
  score: score.nullable(),
  confidence: z.enum(CONFIDENCE_LEVELS),
  notes: z.string().max(500),
});

export const flagSchema = z.object({
  kind: z.enum(["green", "concern"]),
  text: z.string().min(1).max(300),
});

export const candidateSchema = z.object({
  id: z.string().min(1).max(80),
  alias: z.string().min(1).max(40),
  gender: z.enum(["woman", "man", "non-binary", "other", "prefer-not-to-say"]).optional(),
  description: z.string().max(300),
  status: z.enum(["active", "archived"]),
  evaluations: z.record(z.string().max(80), evaluationSchema),
  flags: z.array(flagSchema).max(50),
  updatedAt: isoDate,
});

export const journalSchema = z.object({
  id: z.string().min(1).max(80),
  title: z.string().max(120),
  content: z.string().max(20000),
  category: z.enum(JOURNAL_CATEGORIES),
  candidateId: z.string().max(80).optional(),
  color: z.string().max(40).optional(),
  rotation: z.number().min(-10).max(10).optional(),
  pinned: z.boolean().optional(),
  createdAt: isoDate,
  updatedAt: isoDate,
});

export const assessmentResultSchema = z.object({
  id: z.string().min(1).max(80),
  assessmentId: z.string().min(1).max(60),
  assessmentVersion: z.number().int().min(1),
  answers: z.record(z.string().max(60), z.number().int().min(1).max(5)),
  categories: z.record(z.string().max(60), z.number().min(1).max(5)),
  completedAt: isoDate,
});

export const exportSchema = z.object({
  format: z.literal(EXPORT_FORMAT),
  version: z.literal(EXPORT_VERSION),
  exportedAt: isoDate,
  data: z.object({
    profile: profileSchema.nullable(),
    consents: z.array(consentSchema).max(50),
    criteria: z.array(criterionSchema).max(50),
    candidates: z.array(candidateSchema).max(500),
    journal: z.array(journalSchema).max(5000),
    assessments: z.array(assessmentResultSchema).max(2000),
  }),
});

export type Profile = z.infer<typeof profileSchema>;
export type Consent = z.infer<typeof consentSchema>;
export type ConsentType = (typeof CONSENT_TYPES)[number];
export type Criterion = z.infer<typeof criterionSchema>;
export type Evaluation = z.infer<typeof evaluationSchema>;
export type Flag = z.infer<typeof flagSchema>;
export type Candidate = z.infer<typeof candidateSchema>;
export type JournalCategory = (typeof JOURNAL_CATEGORIES)[number];
export type JournalEntry = z.infer<typeof journalSchema>;
export type AssessmentResult = z.infer<typeof assessmentResultSchema>;
export type ExportFile = z.infer<typeof exportSchema>;
