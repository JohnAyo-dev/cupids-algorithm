import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useAssessments, useSaveAssessment } from "../features/data";
import { ASSESSMENTS, BAND_TEXT, SCALE_LABELS, bandFor, getAssessment, scoreAssessment, type AssessmentDef } from "../lib/assessments";
import type { AssessmentResult } from "../lib/exportSchema";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { PageHeader } from "../components/ui/PageHeader";

export function KnowYourself() {
  const { id } = useParams();
  if (id) {
    const def = getAssessment(id);
    if (!def) return <PageHeader title="Not found" intro="That assessment doesn't exist." />;
    return <AssessmentView def={def} />;
  }
  return <AssessmentList />;
}

function AssessmentList() {
  const { data: results = [], isLoading } = useAssessments();
  const completed = new Set(results.map((r) => r.assessmentId));
  const progress = ASSESSMENTS.filter((a) => completed.has(a.id)).length;
  return <>
    <PageHeader title="Know Yourself" intro="Short reflections on what you need. They're private, and they describe your preferences rather than diagnosing anything." />
    <Card className="mb-6" title="Your progress">
      <p className="text-muted">{isLoading ? "Checking your progress…" : `${progress} of ${ASSESSMENTS.length} completed`}</p>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-blush" role="progressbar" aria-label="Assessment progress" aria-valuemin={0} aria-valuemax={ASSESSMENTS.length} aria-valuenow={progress}>
        <div className="h-full bg-burgundy transition-all duration-500" style={{ width: `${(progress / ASSESSMENTS.length) * 100}%` }} />
      </div>
    </Card>
    <div className="grid gap-6 md:grid-cols-2 stagger">
      {ASSESSMENTS.map((def) => {
        const latest = results.filter((r) => r.assessmentId === def.id).sort((a, b) => b.completedAt.localeCompare(a.completedAt))[0];
        return <Card key={def.id} title={def.title} className="hover:-translate-y-1 hover:shadow-lg">
          <p className="text-muted">{def.description}</p>
          <p className="mt-3 text-sm text-muted">{isLoading ? "Checking…" : latest ? `Completed ${new Date(latest.completedAt).toLocaleDateString()}` : "Not taken yet"}</p>
          <Link to={`/know-yourself/${def.id}`} className="mt-4 inline-block font-semibold text-burgundy underline underline-offset-4 hover:opacity-80 transition">
            {latest ? "View or retake" : "Start"}
          </Link>
        </Card>;
      })}
    </div>
    {progress === ASSESSMENTS.length && <p className="mt-6 text-sm text-muted">All reflections are complete. You can revisit or retake any of them whenever you like.</p>}
  </>;
}

function AssessmentView({ def }: { def: AssessmentDef }) {
  const { data: results = [], isLoading } = useAssessments();
  const [search, setSearch] = useSearchParams();
  const retaking = search.get("take") === "1";
  if (isLoading) return <p className="text-muted">Loading…</p>;
  const mine = results.filter((r) => r.assessmentId === def.id).sort((a, b) => b.completedAt.localeCompare(a.completedAt));
  const latest = mine[0];
  return <>
    <PageHeader title={def.title} intro={def.description} />
    {latest && !retaking
      ? <ResultView def={def} result={latest} historyCount={mine.length} onRetake={() => setSearch({ take: "1" })} />
      : <AnswerForm def={def} previousAnswers={latest?.answers} results={results} />}
    <Link to="/know-yourself" className="mt-8 inline-block text-sm underline underline-offset-4 text-muted">Back to all assessments</Link>
  </>;
}

function AnswerForm({ def, previousAnswers, results }: { def: AssessmentDef; previousAnswers?: Record<string, number>; results: AssessmentResult[] }) {
  const [answers, setAnswers] = useState<Record<string, number>>(previousAnswers ?? {});
  const [error, setError] = useState<string | null>(null);
  const save = useSaveAssessment();
  const navigate = useNavigate();
  const complete = def.questions.every((q) => answers[q.id] !== undefined);
  const submit = async () => {
    const scored = scoreAssessment(def, answers);
    if (!scored.complete || save.isPending) return;
    try {
      await save.mutateAsync({ id: crypto.randomUUID(), assessmentId: def.id, assessmentVersion: def.version, answers, categories: scored.categories, completedAt: new Date().toISOString() });
      const taken = new Set(results.map((r) => r.assessmentId));
      taken.add(def.id);
      const next = ASSESSMENTS.find((a) => !taken.has(a.id));
      if (next) navigate("/know-yourself");
      else navigate("/compatibility");
    } catch {
      setError("We couldn't save this on your device. Your browser may be blocking storage.");
    }
  };
  return <div className="grid gap-6">
    {def.questions.map((q) => <fieldset key={q.id} className="rounded-3xl bg-surface border border-line p-5 transition-all hover:shadow-sm">
      <legend className="font-semibold px-1">{q.text}</legend>
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-5 gap-2">
        {SCALE_LABELS.map((label, i) => {
          const value = i + 1;
          const checked = answers[q.id] === value;
          return <label key={value} className={`text-center rounded-xl border p-3 text-sm cursor-pointer min-h-11 flex items-center justify-center transition-all duration-200 hover:border-rose ${checked ? "border-burgundy bg-blush" : "border-line"}`}>
            <input type="radio" className="sr-only" name={q.id} value={value} checked={checked} onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: value }))} />{label}
          </label>;
        })}
      </div>
    </fieldset>)}
    {error && <p role="alert" className="text-burgundy">{error}</p>}
    <div><Button onClick={submit} disabled={!complete || save.isPending}>{save.isPending ? "Saving…" : complete ? "Save my answers" : "Answer every question to continue"}</Button></div>
  </div>;
}

function ResultView({ def, result, historyCount, onRetake }: { def: AssessmentDef; result: AssessmentResult; historyCount: number; onRetake: () => void }) {
  return <div className="grid gap-6 animate-rise">
    <Card title="Your reflection">
      <p className="text-sm text-muted mb-4">Taken {new Date(result.completedAt).toLocaleDateString()} · version {result.assessmentVersion} · {historyCount} result{historyCount === 1 ? "" : "s"} kept</p>
      <ul className="grid gap-4">{Object.entries(def.categories).map(([key, label]) => {
        const value = result.categories[key];
        if (value === undefined) return null;
        return <li key={key}><div className="flex justify-between text-sm"><span className="font-semibold">{label}</span><span className="text-muted">{value} / 5</span></div>
          <div className="h-2 mt-1 rounded-full bg-blush overflow-hidden" aria-hidden="true"><div className="h-full bg-burgundy transition-all duration-700" style={{ width: `${(value / 5) * 100}%` }} /></div>
          <p className="text-sm text-muted mt-1">{BAND_TEXT[bandFor(value)]}</p></li>;
      })}</ul>
      <p className="mt-6 text-sm text-muted">This is a reflection tool. It isn't a clinical or validated psychological assessment, and your answers can change over time.</p>
    </Card>
    <div><Button variant="ghost" onClick={onRetake}>Retake this assessment</Button></div>
  </div>;
}
