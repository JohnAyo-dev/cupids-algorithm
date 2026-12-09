export type Goal = "self-understanding" | "evaluate-a-partner" | "serious-relationship" | "explore";

export const GOAL_OPTIONS: { value: Goal; label: string; hint: string }[] = [
  { value: "self-understanding", label: "Understand myself better", hint: "Clarify what I want and need" },
  { value: "evaluate-a-partner", label: "Think through a decision", hint: "Weigh people I'm considering" },
  { value: "serious-relationship", label: "Prepare for something serious", hint: "Know what I'm looking for long term" },
  { value: "explore", label: "Just exploring", hint: "I'll decide as I go" },
];
