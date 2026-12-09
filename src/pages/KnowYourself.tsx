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
  const completedCount = ASSESSMENTS.filter((def) => results.some((r) => r.assessmentId === def.id)).length;
  return (
    <>
      <PageHeader
        title="Know Yourself"
        intro="Short reflections on what you need. They're private, and they describe your preferences rather than diagnosing anything."
      />
      <div className="mb-6 flex flex-wrap items-center gap-3 animate-fade">
        <p className="text-sm font-semibold text-burgundy">{completedCount} of {ASSESSMENTS.length} completed</p>
        <div className="h-2 flex-1 min-w-40 max-w-xs rounded-full bg-blush overflow-hidden" aria-hidden="true">
          <div className="h-full bg-burgundy transition-all duration-700" style={{ width: `${(completedCount / ASSESSMENTS.length) * 100}%` }} />
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-2 stagger">
        {ASSESSMENTS.map((def) => {
          const latest = results
            .filter((r) => r.assessmentId === def.id)
            .sort((a, b) => b.completedAt.localeCompare(a.completedAt))[0];
          return (
            <Card key={def.id} title={def.title} className="transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
              <div className="flex items-start justify-between gap-3">
                <p className="text-muted">{def.description}</p>
                {latest && <span className="shrink-0 rounded-full bg-blush px-3 py-1 text-xs font-semibold text-burgundy">Completed</span>}
              </div>
              <p className="mt-3 text-sm text-muted">
                {isLoading ? "Checking..." : latest ? `Last completed ${new Date(latest.completedAt).toLocaleDateString()}` : "Not taken yet"}
              </p>
              <Link to={`/know-yourself/${def.id}${latest ? "" : "?take=1"}`} className="mt-4 inline-block font-semibold text-burgundy underline underline-offset-4 hover:opacity-80 transition">
                {latest ? "View or retake" : "Start"}
              </Link>
            </Card>
          );
        })}
      </div>
    </>
  );
}

function AssessmentView({ def }: { def: AssessmentDef }) {
  const { data: results = [], isLoading } = useAssessments();
  const [search, setSearch] = useSearchParams();
  const retaking = search.get("take") === "1";
  if (isLoading) return <p className="text-muted">Loading...</p>;

  const mine = results
    .filter((r) => r.assessmentId === def.id)
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt));
  const latest = mine[0];

  return (
    <>
      <PageHeader title={def.title} intro={def.description} />
      {latest && !retaking ? (
        <ResultView def={def} result={latest} historyCount={mine.length} onRetake={() => setSearch({ take: "1" })} />
      ) : (
        <AnswerForm def={def} onSaved={() => setSearch({})} />
      )}
      <Link to="/know-yourself" className="mt-8 inline-block text-sm underline underline-offset-4 text-muted">Back to all assessments</Link>
    </>
  );
}

function AnswerForm({ def, onSaved }: { def: AssessmentDef; onSaved: () => void }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | null>(null);
  const save = useSaveAssessment();
  const navigate = useNavigate();
  const { data: results = [] } = useAssessments();
  const complete = def.questions.every((q) => answers[q.id] !== undefined);

  const submit = async () => {
    const scored = scoreAssessment(def, answers);
    if (!scored.complete) return;
    try {
      await save.mutateAsync({
        id: crypto.randomUUID(),
        assessmentId: def.id,
        assessmentVersion: def.version,
        answers,
        categories: scored.categories,
        completedAt: new Date().toISOString(),
      });
      const taken = new Set(results.map((r) => r.assessmentId));
      taken.add(def.id);
      const allDone = ASSESSMENTS.every((a) => taken.has(a.id));
      if (allDone) navigate("/compatibility");
      else navigate("/know-yourself");
      onSaved();
    } catch {
      setError("We couldn't save this on your device. Your browser may be blocking storage.");
    }
  };

  return (
    <div className="grid gap-6">
      {def.questions.map((q) => (
        <fieldset key={q.id} className="rounded-3xl bg-surface border border-line p-5 transition-all hover:shadow-sm hover:-translate-y-0.5">
          <legend className="font-semibold px-1">{q.text}</legend>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-5 gap-2">
            {SCALE_LABELS.map((label, i) => {
              const value = i + 1;
              const checked = answers[q.id] === value;
              return (
                <label key={value} className={`text-center rounded-xl border p-3 text-sm cursor-pointer min-h-11 flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 hover:border-rose ${checked ? "border-burgundy bg-blush scale-[1.02]" : "border-line"}`}>
                  <input type="radio" className="sr-only" name={q.id} value={value} checked={checked}
                         onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: value }))} />
                  {label}
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
      {error && <p role="alert" className="text-burgundy">{error}</p>}
      <div>
        <Button onClick={submit} disabled={!complete || save.isPending}>
          {save.isPending ? "Saving..." : complete ? "Save my answers" : "Answer every question to continue"}
        </Button>
      </div>
    </div>
  );
}

function ResultView({ def, result, historyCount, onRetake }: {
  def: AssessmentDef; result: AssessmentResult; historyCount: number; onRetake: () => void;
}) {
  return (
    <div className="grid gap-6 animate-rise">
      <Card title="Your reflection">
        <p className="text-sm text-muted mb-4">
          Taken {new Date(result.completedAt).toLocaleDateString()} · version {result.assessmentVersion} · {historyCount} result{historyCount === 1 ? "" : "s"} kept
        </p>
        <ul className="grid gap-4">
          {Object.entries(def.categories).map(([key, label]) => {
            const value = result.categories[key];
            if (value === undefined) return null;
            return (
              <li key={key}>
                <div className="flex justify-between text-sm"><span className="font-semibold">{label}</span><span className="text-muted">{value} / 5</span></div>
                <div className="h-2 mt-1 rounded-full bg-blush overflow-hidden" aria-hidden="true">
                  <div className="h-full bg-burgundy transition-all duration-700" style={{ width: `${(value / 5) * 100}%` }} />
                </div>
                <p className="text-sm text-muted mt-1">{BAND_TEXT[bandFor(value)]}</p>
              </li>
            );
          })}
        </ul>
        <p className="mt-6 text-sm text-muted">
          This is a reflection tool. It isn't a clinical or validated psychological assessment, and your answers can change over time.
        </p>
      </Card>
      <div>
        <Button variant="ghost" onClick={onRetake}>Retake this assessment</Button>
      </div>
    </div>
  );
}




