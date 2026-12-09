import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { PageHeader } from "../components/ui/PageHeader";
import { useCandidates, useCriteria, useSaveCandidate } from "../features/data";
import type { Candidate } from "../lib/exportSchema";
import { scoreCandidate, type ScoreReport } from "../lib/scoring";

const GENDERS = [
  { value: "woman", label: "Woman" },
  { value: "man", label: "Man" },
  { value: "non-binary", label: "Non-binary" },
  { value: "other", label: "Other" },
  { value: "prefer-not-to-say", label: "Prefer not to say" },
] as const;

export function Compatibility() {
  const { data: candidates = [], isLoading } = useCandidates();
  const { data: criteria = [] } = useCriteria();
  const [showAdd, setShowAdd] = useState(false);

  const active = candidates.filter((c) => c.status === "active");
  const ranked = active
    .map((c) => ({ candidate: c, report: scoreCandidate(c.evaluations, criteria) }))
    .sort((a, b) => (b.report.percentage ?? -1) - (a.report.percentage ?? -1));

  return (
    <>
      <PageHeader
        title="Compatibility"
        intro="Private profiles you rate on the dimensions that matter to you. Scores are a reflection aid, not a probability of success."
      />

      <div className="flex flex-wrap gap-3 mb-8">
        <Button onClick={() => setShowAdd((v) => !v)}>{showAdd ? "Close" : "Add someone"}</Button>
        <Link to="/compatibility/criteria" className="rounded-full border border-burgundy text-burgundy px-6 py-3 font-semibold min-h-11 inline-flex items-center hover:bg-blush transition">
          Adjust what matters
        </Link>
      </div>

      {showAdd && <AddCandidate onDone={() => setShowAdd(false)} />}

      {isLoading && <p className="text-muted">Loadingâ€¦</p>}
      {!isLoading && active.length === 0 && (
        <Card><p className="text-muted">No one added yet. Add someone when you're ready.</p></Card>
      )}

      <div className="grid gap-5">
        {ranked.map(({ candidate, report }, i) => (
          <CandidateCard key={candidate.id} candidate={candidate} report={report} rank={i + 1} />
        ))}
      </div>
    </>
  );
}

function CandidateCard({ candidate, report, rank }: { candidate: Candidate; report: ScoreReport; rank: number }) {
  return (
    <article className="rounded-3xl bg-surface border border-line p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-muted">{rank === 1 && report.percentage !== null ? "Highest so far" : `No. ${rank}`}</p>
          <h2 className="text-2xl">{candidate.alias}</h2>
        </div>
        <div className="text-right">
          {report.percentage === null ? (
            <p className="text-muted">Not enough information yet</p>
          ) : (
            <p className="font-display text-3xl text-burgundy">{report.percentage}<span className="text-base text-muted"> / 100</span></p>
          )}
          <p className="text-xs text-muted">Coverage {Math.round(report.coverage * 100)}% of your weighted criteria</p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2 text-sm">
        <div>
          <p className="font-semibold text-burgundy">Aligned</p>
          {report.aligned.length ? (
            <ul className="mt-1 list-disc pl-5">{report.aligned.map((x) => <li key={x.criterion.id}>{x.criterion.name} ({x.score}/10)</li>)}</ul>
          ) : <p className="text-muted mt-1">Nothing observed as clearly aligned yet.</p>}
        </div>
        <div>
          <p className="font-semibold text-burgundy">Worth a conversation</p>
          {report.toDiscuss.length ? (
            <ul className="mt-1 list-disc pl-5">
              {report.toDiscuss.map((x) => (
                <li key={x.criterion.id}>
                  {x.criterion.name}: {x.reason === "low" ? `low (${x.score}/10)` : "still uncertain"}
                </li>
              ))}
            </ul>
          ) : <p className="text-muted mt-1">Nothing flagged.</p>}
        </div>
      </div>

      {report.missing.length > 0 && (
        <p className="mt-4 text-sm text-muted">Not yet observed: {report.missing.map((c) => c.name).join(", ")}.</p>
      )}

      <div className="mt-5">
        <Link to={`/compatibility/${candidate.id}`} className="font-semibold text-burgundy underline underline-offset-4">Update ratings</Link>
      </div>
    </article>
  );
}

function AddCandidate({ onDone }: { onDone: () => void }) {
  const [alias, setAlias] = useState("");
  const [description, setDescription] = useState("");
  const [step, setStep] = useState<"name" | "gender">("name");
  const [gender, setGender] = useState<Candidate["gender"] | "">("");
  const save = useSaveCandidate();
  const navigate = useNavigate();

  const [createdId, setCreatedId] = useState<string | null>(null);

  const begin = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = alias.trim();
    if (!trimmed) return;
    const id = crypto.randomUUID();
    await save.mutateAsync({
      id,
      alias: trimmed,
      description: description.trim(),
      status: "active",
      evaluations: {},
      flags: [],
      updatedAt: new Date().toISOString(),
    });
    setCreatedId(id);
    setStep("gender");
  };

  const finish = async (chosen?: Candidate["gender"]) => {
    if (!createdId) return;
    if (chosen) {
      await save.mutateAsync({
        id: createdId,
        alias: alias.trim(),
        gender: chosen,
        description: description.trim(),
        status: "active",
        evaluations: {},
        flags: [],
        updatedAt: new Date().toISOString(),
      });
    }
    onDone();
    navigate(`/compatibility/${createdId}`);
  };

  if (step === "gender") {
    return (
      <div className="mb-8 rounded-3xl bg-surface border border-line p-6 grid gap-4 animate-rise">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-rose font-semibold">Step 2</p>
          <h2 className="text-2xl mt-1">How does {alias.trim()} identify?</h2>
          <p className="text-sm text-muted mt-1">Optional. This stays private on this device.</p>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {GENDERS.map((g) => (
            <label key={g.value} className={`rounded-xl border p-3 min-h-11 flex items-center gap-3 cursor-pointer transition-all hover:-translate-y-0.5 ${gender === g.value ? "border-burgundy bg-blush" : "border-line"}`}>
              <input type="radio" name="gender" value={g.value} checked={gender === g.value} onChange={() => setGender(g.value)} className="accent-burgundy" />
              <span className="text-sm">{g.label}</span>
            </label>
          ))}
        </div>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => void finish(gender || undefined)} disabled={save.isPending}>{save.isPending ? "Saving..." : "Continue to ratings"}</Button>
          <Button variant="ghost" onClick={() => void finish(undefined)} disabled={save.isPending}>Skip</Button>
          <Button variant="ghost" onClick={() => setStep("name")} disabled={save.isPending}>Back</Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={begin} className="mb-8 rounded-3xl bg-surface border border-line p-6 grid gap-4 animate-rise">
      <p className="text-xs uppercase tracking-[0.18em] text-rose font-semibold">Step 1</p>
      <label className="grid gap-1 text-sm text-muted">
        Alias (a name or nickname only you will see)
        <input required maxLength={40} value={alias} onChange={(e) => setAlias(e.target.value)} className="rounded-xl border border-line bg-ivory px-4 py-3 text-ink" />
      </label>
      <label className="grid gap-1 text-sm text-muted">
        A short note to remember them by (optional)
        <input maxLength={300} value={description} onChange={(e) => setDescription(e.target.value)} className="rounded-xl border border-line bg-ivory px-4 py-3 text-ink" />
      </label>
      <div><Button type="submit">Continue</Button></div>
    </form>
  );
}

