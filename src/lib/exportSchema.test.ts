import { describe, expect, it } from "vitest";
import { exportSchema } from "./exportSchema";

const valid = {
  format: "cupids-algorithm-export",
  version: 2,
  exportedAt: "2026-12-09T00:00:00.000Z",
  data: {
    profile: {
      id: "me",
      displayName: "Test",
      country: "NG",
      language: "en",
      timezone: "Africa/Lagos",
      goals: ["explore"],
      onboardingCompleted: true,
      updatedAt: "2026-12-09T00:00:00.000Z",
    },
    consents: [{ type: "CLOUD_SYNC", granted: false, policyVersion: "2026-12-01-draft", revokedAt: "2026-12-09T00:00:00.000Z" }],
    criteria: [{ id: "trust", name: "Trust", description: "", weight: 1, isDefault: true }],
    candidates: [{
      id: "c1", alias: "Candidate A", description: "", status: "active",
      evaluations: { trust: { score: 7, confidence: "observed", notes: "" } },
      flags: [], updatedAt: "2026-12-09T00:00:00.000Z",
    }],
    journal: [],
    assessments: [],
  },
};

describe("export file validation", () => {
  it("accepts a well-formed export", () => {
    expect(exportSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects a score outside 1 to 10", () => {
    const bad = structuredClone(valid);
    bad.data.candidates[0].evaluations = { trust: { score: 11, confidence: "observed", notes: "" } };
    expect(exportSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects a file from another app", () => {
    const bad = { ...structuredClone(valid), format: "something-else" };
    expect(exportSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects an unknown consent type", () => {
    const bad = structuredClone(valid);
    bad.data.consents[0].type = "SELL_DATA" as never;
    expect(exportSchema.safeParse(bad).success).toBe(false);
  });
});
