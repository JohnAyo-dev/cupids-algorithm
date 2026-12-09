export type AssessmentQuestion = { id: string; category: string; text: string };

export type AssessmentDef = {
  id: string;
  version: number;
  title: string;
  description: string;
  categories: Record<string, string>;
  questions: AssessmentQuestion[];
};

// Versioned definitions. Changing a question means publishing a new version; old results keep their version number.
export const ASSESSMENTS: AssessmentDef[] = [
  {
    id: "relationship-goals",
    version: 1,
    title: "Relationship goals",
    description: "What you hope a relationship can give you. Reflection, not a verdict.",
    categories: { commitment: "Commitment", companionship: "Companionship", growth: "Growing together", family: "Family and future" },
    questions: [
      { id: "rg-1", category: "commitment", text: "I want a partner who is clearly committed to me." },
      { id: "rg-2", category: "companionship", text: "Doing everyday things together matters to me." },
      { id: "rg-3", category: "growth", text: "I want a partner who pushes me to become a better person." },
      { id: "rg-4", category: "family", text: "Building a family or long-term home together is important to me." },
    ],
  },
  {
    id: "communication-style",
    version: 1,
    title: "Communication style",
    description: "How you like to talk, disagree and feel reassured.",
    categories: { openness: "Openness", directness: "Directness", conflict: "Handling conflict", reassurance: "Reassurance" },
    questions: [
      { id: "cs-1", category: "openness", text: "I want to hear how my partner really feels, even when it's uncomfortable." },
      { id: "cs-2", category: "directness", text: "I prefer direct answers over hints." },
      { id: "cs-3", category: "conflict", text: "I need to talk through a disagreement soon rather than let it sit." },
      { id: "cs-4", category: "reassurance", text: "I need regular words of affection to feel secure." },
    ],
  },
  {
    id: "boundaries",
    version: 1,
    title: "Boundaries and non-negotiables",
    description: "The things you need protected to feel respected.",
    categories: { autonomy: "Personal space", time: "Time with others", privacy: "Privacy" },
    questions: [
      { id: "bd-1", category: "autonomy", text: "I need regular time alone and I'm not willing to give that up." },
      { id: "bd-2", category: "time", text: "I need my friendships and family time to stay intact in a relationship." },
      { id: "bd-3", category: "privacy", text: "I expect my phone and personal accounts to remain private from a partner." },
    ],
  },
];

export const SCALE_LABELS = ["Not like me", "Slightly", "Somewhat", "Mostly", "Very much like me"] as const;

export function getAssessment(id: string): AssessmentDef | undefined {
  return ASSESSMENTS.find((a) => a.id === id);
}

export type AssessmentScore = {
  complete: boolean;
  categories: Record<string, number>;
};

// Average answer per category, on the 1 to 5 scale. Missing answers mean the result is incomplete.
export function scoreAssessment(def: AssessmentDef, answers: Record<string, number>): AssessmentScore {
  const complete = def.questions.every((q) => answers[q.id] !== undefined);
  const categories: Record<string, number> = {};
  for (const key of Object.keys(def.categories)) {
    const values = def.questions.filter((q) => q.category === key).map((q) => answers[q.id]).filter((v) => v !== undefined);
    if (values.length > 0) categories[key] = Math.round((values.reduce((s, v) => s + v, 0) / values.length) * 10) / 10;
  }
  return { complete, categories };
}

// Plain-language band, deliberately not clinical.
export function bandFor(average: number): "higher" | "moderate" | "lower" {
  if (average >= 4) return "higher";
  if (average >= 2.5) return "moderate";
  return "lower";
}

export const BAND_TEXT = {
  higher: "You placed high importance here",
  moderate: "You placed moderate importance here",
  lower: "You placed lower importance here",
} as const;
