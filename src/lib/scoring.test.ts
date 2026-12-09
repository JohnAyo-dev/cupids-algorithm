import { describe, expect, it } from "vitest";
import { DEFAULT_CRITERIA } from "./criteria";
import type { Evaluation } from "./exportSchema";
import { scoreCandidate } from "./scoring";

const obs = (score: number): Evaluation => ({ score, confidence: "observed", notes: "" });

describe("scoreCandidate", () => {
  it("returns null, not zero, when nothing has been observed", () => {
    const report = scoreCandidate({}, DEFAULT_CRITERIA);
    expect(report.percentage).toBeNull();
    expect(report.coverage).toBe(0);
    expect(report.missing).toHaveLength(DEFAULT_CRITERIA.length);
  });

  it("excludes unknown and unscored criteria instead of treating them as zero", () => {
    const evals: Record<string, Evaluation> = {
      "physical-attraction": obs(8),
      "emotional-connection": { score: null, confidence: "unknown", notes: "" },
    };
    const report = scoreCandidate(evals, DEFAULT_CRITERIA);
    expect(report.percentage).toBe(80);
    expect(report.missing.map((c) => c.id)).toContain("emotional-connection");
    expect(report.coverage).toBeCloseTo(1 / 8);
  });

  it("applies weights correctly", () => {
    const criteria = [
      { ...DEFAULT_CRITERIA[0], weight: 3 },
      { ...DEFAULT_CRITERIA[1], weight: 1 },
    ];
    const evals = { [criteria[0].id]: obs(10), [criteria[1].id]: obs(2) };
    // (10*3 + 2*1) / 4 = 8 -> 80%
    expect(scoreCandidate(evals, criteria).percentage).toBe(80);
  });

  it("ignores criteria weighted at zero", () => {
    const criteria = [
      { ...DEFAULT_CRITERIA[0], weight: 0 },
      { ...DEFAULT_CRITERIA[1], weight: 1 },
    ];
    const evals = { [criteria[0].id]: obs(1), [criteria[1].id]: obs(6) };
    expect(scoreCandidate(evals, criteria).percentage).toBe(60);
  });

  it("flags low and uncertain areas for conversation", () => {
    const evals: Record<string, Evaluation> = {
      "values-beliefs": obs(3),
      "communication": { score: 8, confidence: "uncertain", notes: "" },
    };
    const report = scoreCandidate(evals, DEFAULT_CRITERIA);
    expect(report.toDiscuss.map((x) => x.reason).sort()).toEqual(["low", "uncertain"]);
  });
});
