import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { PageHeader } from "../components/ui/PageHeader";
import { useCandidates, useCriteria, useSaveCandidate } from "../features/data";
import type { Candidate } from "../lib/exportSchema";
import { scoreCandidate, type ScoreReport } from "../lib/scoring";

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
        <Link to="/compatibility/criteria" className="rounded-full border border-burgundy text-burgundy px-6 py-3 font-semibold min-h-11 inline-flex items-center">
          Adjust what matters
        </Link>
      </div>

      {showAdd && <AddCandidate onDone={() => setShowAdd(false)} />}

      {isLoading && <p className="text-muted">Loading…</p>}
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
  const save = useSaveCandidate();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = alias.trim();
    if (!trimmed) return;
    await save.mutateAsync({
      id: crypto.randomUUID(),
      alias: trimmed,
      description: description.trim(),
      status: "active",
      evaluations: {},
      flags: [],
      updatedAt: new Date().toISOString(),
    });
    setAlias("");
    setDescription("");
    onDone();
  };

  return (
    <form onSubmit={submit} className="mb-8 rounded-3xl bg-surface border border-line p-6 grid gap-4">
      <label className="grid gap-1 text-sm text-muted">
        Alias (a name or nickname only you will see)
        <input required maxLength={40} value={alias} onChange={(e) => setAlias(e.target.value)} className="rounded-xl border border-line bg-ivory px-4 py-3 text-ink" />
      </label>
      <label className="grid gap-1 text-sm text-muted">
        A short note to remember them by (optional)
        <input maxLength={300} value={description} onChange={(e) => setDescription(e.target.value)} className="rounded-xl border border-line bg-ivory px-4 py-3 text-ink" />
      </label>
      <div><Button type="submit" disabled={save.isPending}>Add</Button></div>
    </form>
  );
}
