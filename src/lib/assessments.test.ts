import { describe, expect, it } from "vitest";
import { ASSESSMENTS, bandFor, scoreAssessment } from "./assessments";

const goals = ASSESSMENTS[0];

describe("scoreAssessment", () => {
  it("is incomplete until every question is answered", () => {
    expect(scoreAssessment(goals, { "rg-1": 5 }).complete).toBe(false);
  });

  it("averages answers per category", () => {
    const answers = Object.fromEntries(goals.questions.map((q) => [q.id, 4]));
    const result = scoreAssessment(goals, answers);
    expect(result.complete).toBe(true);
    expect(result.categories.commitment).toBe(4);
  });
});

describe("bandFor", () => {
  it("maps averages to plain-language bands", () => {
    expect(bandFor(4.5)).toBe("higher");
    expect(bandFor(3)).toBe("moderate");
    expect(bandFor(1.5)).toBe("lower");
  });
});
