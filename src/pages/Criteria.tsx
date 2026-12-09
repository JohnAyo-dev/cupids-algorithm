import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { PageHeader } from "../components/ui/PageHeader";
import { useCriteria, useDeleteCriterion, useResetCriteria, useSaveCriterion } from "../features/data";
import type { Criterion } from "../lib/exportSchema";

export function Criteria() {
  const { data: criteria = [] } = useCriteria();
  const saveCriterion = useSaveCriterion();
  const deleteCriterion = useDeleteCriterion();
  const resetCriteria = useResetCriteria();
  const [drafts, setDrafts] = useState<Record<string, number>>({});
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [armedReset, setArmedReset] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const weightOf = (c: Criterion) => drafts[c.id] ?? c.weight;
  const dirty = Object.entries(drafts).some(([id, w]) => criteria.find((c) => c.id === id)?.weight !== w);

  const saveWeights = async () => {
    for (const c of criteria) {
      const w = drafts[c.id];
      if (w !== undefined && w !== c.weight) await saveCriterion.mutateAsync({ ...c, weight: w });
    }
    setDrafts({});
    setStatus("Weights saved. Your scores update everywhere.");
  };

  const addCustom = async () => {
    const name = newName.trim();
    if (!name) return;
    await saveCriterion.mutateAsync({
      id: `custom-${crypto.randomUUID()}`,
      name,
      description: newDescription.trim(),
      weight: 1,
      isDefault: false,
    });
    setNewName("");
    setNewDescription("");
  };

  // Published pages can't show confirm(), so reset takes two taps.
  const reset = async () => {
    if (!armedReset) {
      setArmedReset(true);
      setTimeout(() => setArmedReset(false), 4000);
      return;
    }
    await resetCriteria.mutateAsync(undefined);
    setDrafts({});
    setArmedReset(false);
    setStatus("Back to the default dimensions, all weighted equally.");
  };

  return (
    <>
      <PageHeader title="What matters to you" intro="Set how much each dimension counts. A weight of 0 leaves it out of the score. Changes apply to every candidate." />

      <div className="grid gap-6">
        <Card title="Weights">
          <ul className="grid gap-5">
            {criteria.map((c) => (
              <li key={c.id}>
                <div className="flex justify-between gap-3 items-baseline">
                  <div>
                    <p className="font-semibold">{c.name}{!c.isDefault && <span className="text-xs text-muted"> (custom)</span>}</p>
                    <p className="text-sm text-muted">{c.description}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm w-10 text-right">{weightOf(c)}×</span>
                    {!c.isDefault && (
                      <button className="text-sm underline text-muted min-h-11" onClick={() => deleteCriterion.mutate(c.id)}>Remove</button>
                    )}
                  </div>
                </div>
                <label className="sr-only" htmlFor={`w-${c.id}`}>Weight for {c.name}</label>
                <input id={`w-${c.id}`} type="range" min={0} max={5} step={0.5} value={weightOf(c)}
                       onChange={(e) => setDrafts((d) => ({ ...d, [c.id]: Number(e.target.value) }))}
                       className="w-full accent-burgundy mt-2 min-h-11" />
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3 items-center">
            <Button onClick={saveWeights} disabled={!dirty || saveCriterion.isPending}>Save weights</Button>
            <Button variant="ghost" onClick={reset}>{armedReset ? "Tap again to reset everything" : "Reset to defaults"}</Button>
          </div>
          {status && <p role="status" className="mt-4 text-sm text-burgundy">{status}</p>}
        </Card>

        <Card title="Add a dimension">
          <div className="grid gap-3">
            <input value={newName} maxLength={60} onChange={(e) => setNewName(e.target.value)} placeholder="Name, e.g. Shared sense of humour"
                   className="rounded-xl border border-line bg-ivory px-4 py-3 text-ink" />
            <input value={newDescription} maxLength={300} onChange={(e) => setNewDescription(e.target.value)} placeholder="What does it mean to you? (optional)"
                   className="rounded-xl border border-line bg-ivory px-4 py-3 text-ink" />
            <div><Button onClick={addCustom} disabled={!newName.trim()}>Add dimension</Button></div>
          </div>
        </Card>
      </div>

      <Link to="/compatibility" className="mt-8 inline-block text-sm underline underline-offset-4 text-muted">Back to compatibility</Link>
    </>
  );
}
