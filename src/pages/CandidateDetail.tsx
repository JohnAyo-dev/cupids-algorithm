import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { PageHeader } from "../components/ui/PageHeader";
import { useCandidates, useCriteria, useSaveCandidate } from "../features/data";
import type { Candidate, Criterion, Evaluation, Flag } from "../lib/exportSchema";
import { scoreCandidate } from "../lib/scoring";

export function CandidateDetail() {
  const { id } = useParams();
  const { data: candidates, isLoading } = useCandidates();
  const { data: criteria } = useCriteria();

  if (isLoading || !criteria) return <p className="text-muted">Loading…</p>;
  const candidate = candidates?.find((c) => c.id === id);
  if (!candidate) return <PageHeader title="Not found" intro="This profile doesn't exist on this device." />;

  // key forces a fresh editor if a different candidate is opened.
  return <Editor key={candidate.id} candidate={candidate} criteria={criteria} />;
}

const EMPTY: Evaluation = { score: 5, confidence: "observed", notes: "" };

function Editor({ candidate, criteria }: { candidate: Candidate; criteria: Criterion[] }) {
  const navigate = useNavigate();
  const save = useSaveCandidate();
  const [evals, setEvals] = useState<Record<string, Evaluation>>(() => {
    const base = { ...candidate.evaluations };
    for (const c of criteria) {
      if (!base[c.id]) base[c.id] = { ...EMPTY };
    }
    return base;
  });
  const [flags, setFlags] = useState<Flag[]>(candidate.flags);
  const [flagText, setFlagText] = useState("");
  const [flagKind, setFlagKind] = useState<Flag["kind"]>("green");
  const [saved, setSaved] = useState(false);
  const [armedArchive, setArmedArchive] = useState(false);

  const current = (id: string): Evaluation => evals[id] ?? EMPTY;
  const patch = (id: string, change: Partial<Evaluation>) =>
    setEvals((prev) => ({ ...prev, [id]: { ...current(id), ...change } }));

  const report = scoreCandidate(evals, criteria);

  const persist = async (status = candidate.status) => {
    await save.mutateAsync({ ...candidate, evaluations: evals, flags, status, updatedAt: new Date().toISOString() });
    setSaved(true);
  };

  const archive = async () => {
    if (!armedArchive) {
      setArmedArchive(true);
      setTimeout(() => setArmedArchive(false), 4000);
      return;
    }
    await persist("archived");
    navigate("/compatibility", { replace: true });
  };

  const addFlag = () => {
    const text = flagText.trim();
    if (!text) return;
    setFlags((prev) => [...prev, { kind: flagKind, text }]);
    setFlagText("");
    setSaved(false);
  };

  return (
    <>
      <PageHeader title={candidate.alias} intro={candidate.description || "Private profile. Rate what you've observed, and skip what you don't know yet."} />

      <Card className="mb-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <p className="font-semibold">Live reading</p>
          {report.percentage === null ? (
            <p className="text-muted">Rate at least one dimension to see a score.</p>
          ) : (
            <p className="font-display text-3xl text-burgundy">{report.percentage}<span className="text-base text-muted"> / 100</span></p>
          )}
        </div>
        <p className="text-sm text-muted mt-2">
          Coverage {Math.round(report.coverage * 100)}%. Unrated dimensions are left out of the score, never counted as zero.
        </p>
      </Card>

      <div className="grid gap-5">
        {criteria.map((c) => {
          const e = current(c.id);
          const unknown = e.confidence === "unknown" || e.score === null;
          return (
            <section key={c.id} className="rounded-3xl bg-surface border border-line p-5">
              <div className="flex flex-wrap justify-between gap-2 items-baseline">
                <h2 className="text-xl">{c.name}{c.weight === 0 && <span className="text-sm text-muted"> (weight 0, not scored)</span>}</h2>
                <label className="flex items-center gap-2 text-sm min-h-11">
                  <input type="checkbox" className="h-5 w-5 accent-burgundy" checked={unknown}
                         onChange={(ev) => {
                           setSaved(false);
                           patch(c.id, ev.target.checked ? { score: null, confidence: "unknown" } : { score: e.score ?? 5, confidence: "observed" });
                         }} />
                  Not observed yet
                </label>
              </div>
              <p className="text-sm text-muted mt-1">{c.description}</p>

              <div className="mt-4 grid gap-4 md:grid-cols-[2fr_1fr]">
                <label className="grid gap-1 text-sm">
                  <span>Rating: <b>{unknown ? "—" : e.score}</b> / 10</span>
                  <input type="range" min={1} max={10} disabled={unknown} value={e.score ?? 5} className="accent-burgundy min-h-11"
                         onChange={(ev) => { setSaved(false); patch(c.id, { score: Number(ev.target.value) }); }} />
                </label>
                <label className="grid gap-1 text-sm">
                  How sure are you?
                  <select disabled={unknown} value={e.confidence === "unknown" ? "observed" : e.confidence}
                          onChange={(ev) => { setSaved(false); patch(c.id, { confidence: ev.target.value as Evaluation["confidence"] }); }}
                          className="rounded-xl border border-line bg-ivory px-3 py-2 text-ink min-h-11">
                    <option value="observed">Clearly observed</option>
                    <option value="uncertain">Still unsure</option>
                  </select>
                </label>
              </div>

              <label className="grid gap-1 text-sm mt-4">
                Notes (optional)
                <textarea maxLength={500} value={e.notes} onChange={(ev) => { setSaved(false); patch(c.id, { notes: ev.target.value }); }}
                          className="rounded-xl border border-line bg-ivory px-3 py-2 text-ink min-h-16" />
              </label>
            </section>
          );
        })}
      </div>

      <section className="mt-10 rounded-3xl bg-surface border border-line p-5">
        <h2 className="text-xl">Green flags and concerns</h2>
        <ul className="mt-4 grid gap-2">
          {flags.map((f, i) => (
            <li key={i} className="flex justify-between gap-3 text-sm">
              <span><b className={f.kind === "green" ? "text-[color:var(--good,#4f7d5f)]" : "text-burgundy"}>{f.kind === "green" ? "Green" : "Concern"}:</b> {f.text}</span>
              <button className="text-muted underline min-h-11" onClick={() => { setFlags((p) => p.filter((_, j) => j !== i)); setSaved(false); }}>Remove</button>
            </li>
          ))}
        </ul>
        <div className="mt-4 grid gap-3 md:grid-cols-[auto_1fr_auto]">
          <select value={flagKind} onChange={(ev) => setFlagKind(ev.target.value as Flag["kind"])} className="rounded-xl border border-line bg-ivory px-3 py-2 text-ink min-h-11">
            <option value="green">Green flag</option>
            <option value="concern">Concern</option>
          </select>
          <input value={flagText} maxLength={300} onChange={(ev) => setFlagText(ev.target.value)} placeholder="What did you notice?"
                 className="rounded-xl border border-line bg-ivory px-3 py-2 text-ink min-h-11" />
          <Button variant="ghost" onClick={addFlag}>Add</Button>
        </div>
      </section>

      <div className="mt-10 flex flex-wrap items-center gap-3">
        <Button onClick={() => persist()} disabled={save.isPending}>{save.isPending ? "Saving…" : "Save ratings"}</Button>
        {saved && <span role="status" className="text-sm text-muted">Saved on this device.</span>}
        <Button variant="ghost" onClick={archive}>{armedArchive ? "Tap again to archive" : "Archive"}</Button>
        <Link to="/compatibility" className="text-sm underline underline-offset-4 text-muted">Back to comparison</Link>
      </div>
    </>
  );
}
