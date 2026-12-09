import type { Criterion, Evaluation } from "./exportSchema";

export const ALIGNED_THRESHOLD = 7;
export const DISCUSS_THRESHOLD = 4;

export type ScoreReport = {
  // 0 to 100, or null when nothing usable has been observed. Null is never shown as zero.
  percentage: number | null;
  // Share of total weight backed by usable data (0 to 1).
  coverage: number;
  missing: Criterion[];
  aligned: { criterion: Criterion; score: number }[];
  toDiscuss: { criterion: Criterion; score: number; reason: "low" | "uncertain" }[];
};

export function scoreCandidate(evaluations: Record<string, Evaluation>, criteria: Criterion[]): ScoreReport {
  const active = criteria.filter((c) => c.weight > 0);
  const totalWeight = active.reduce((sum, c) => sum + c.weight, 0);

  const counted: { criterion: Criterion; score: number; confidence: Evaluation["confidence"] }[] = [];
  const missing: Criterion[] = [];

  for (const criterion of active) {
    const e = evaluations[criterion.id];
    if (e && e.score !== null && e.confidence !== "unknown") {
      counted.push({ criterion, score: e.score, confidence: e.confidence });
    } else {
      missing.push(criterion);
    }
  }

  const countedWeight = counted.reduce((sum, x) => sum + x.criterion.weight, 0);
  const coverage = totalWeight > 0 ? countedWeight / totalWeight : 0;

  if (countedWeight === 0) {
    return { percentage: null, coverage, missing, aligned: [], toDiscuss: [] };
  }

  // Weighted score = sum(score x weight) / sum(weight); percentage = weighted score x 10 (PRD 3.3).
  const weighted = counted.reduce((sum, x) => sum + x.score * x.criterion.weight, 0) / countedWeight;
  const percentage = Math.round(weighted * 100) / 10;

  const aligned = counted
    .filter((x) => x.confidence === "observed" && x.score >= ALIGNED_THRESHOLD)
    .map((x) => ({ criterion: x.criterion, score: x.score }));

  const toDiscuss: ScoreReport["toDiscuss"] = [];
  for (const x of counted) {
    if (x.score <= DISCUSS_THRESHOLD) toDiscuss.push({ criterion: x.criterion, score: x.score, reason: "low" });
    else if (x.confidence === "uncertain") toDiscuss.push({ criterion: x.criterion, score: x.score, reason: "uncertain" });
  }

  return { percentage, coverage, missing, aligned, toDiscuss };
}
