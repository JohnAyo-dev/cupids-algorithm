import type { Criterion } from "./exportSchema";

// The PRD's eight default dimensions (section 3.3). Every weight starts equal, so the app makes no value judgment for you.
export const DEFAULT_CRITERIA: Criterion[] = [
  { id: "physical-attraction", name: "Physical attraction", description: "The pull you feel toward them physically.", weight: 1, isDefault: true },
  { id: "intellectual-connection", name: "Intellectual connection", description: "Enjoying how they think and talk about ideas.", weight: 1, isDefault: true },
  { id: "emotional-connection", name: "Emotional connection", description: "Feeling understood, and able to be honest with them.", weight: 1, isDefault: true },
  { id: "values-beliefs", name: "Values and beliefs", description: "Alignment on what matters, such as faith, family and money.", weight: 1, isDefault: true },
  { id: "lifestyle", name: "Lifestyle compatibility", description: "Day-to-day rhythms, habits and how you spend your time.", weight: 1, isDefault: true },
  { id: "communication", name: "Communication compatibility", description: "How you disagree, repair and check in with each other.", weight: 1, isDefault: true },
  { id: "long-term", name: "Long-term potential", description: "Whether you can picture a shared future, and what it would take.", weight: 1, isDefault: true },
  { id: "reciprocity", name: "Reciprocity and mutual interest", description: "Whether interest and effort flow both ways.", weight: 1, isDefault: true },
];
