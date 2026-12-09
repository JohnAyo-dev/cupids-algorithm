import { Link } from "react-router-dom";
import { Card } from "../components/ui/Card";
import { PageHeader } from "../components/ui/PageHeader";
import { useAssessments, useCandidates, useJournal } from "../features/data";
import { GOAL_OPTIONS } from "../lib/goals";
import { useSession } from "../state/session";

export function Dashboard() {
  const { profile, consents } = useSession();
  const { data: candidates = [] } = useCandidates();
  const { data: journal = [] } = useJournal();
  const { data: assessments = [] } = useAssessments();

  const firstGoal = GOAL_OPTIONS.find((g) => g.value === profile?.goals[0]);
  const name = profile?.displayName ? `, ${profile.displayName}` : "";
  const synced = consents.some((c) => c.type === "CLOUD_SYNC" && c.granted);
  const active = candidates.filter((c) => c.status === "active");
  const recent = [...journal].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3);

  return (
    <>
      <PageHeader
        title={`Welcome back${name}.`}
        intro={firstGoal ? `You're here to work on: ${firstGoal.label.toLowerCase()}.` : "Take things at your own pace."}
      />

      <div className="grid gap-6 md:grid-cols-2 stagger">
        <Card title="Know yourself" className="hover:-translate-y-1">
          <p className="text-muted">
            {assessments.length ? `${new Set(assessments.map((a) => a.assessmentId)).size} of 3 assessments taken.` : "No assessments taken yet."}
          </p>
          <Link to="/know-yourself" className="mt-3 inline-block font-semibold text-burgundy underline underline-offset-4 hover:opacity-80 transition">Go to Know Yourself</Link>
        </Card>

        <Card title="Compatibility" className="hover:-translate-y-1">
          <p className="text-muted">
            {active.length ? `${active.length} ${active.length === 1 ? "person" : "people"} on your list.` : "Nobody added yet."}
          </p>
          <p className="mt-2 text-sm text-muted">Private to you. Stored on this device{synced ? " and synced to your account" : ""}.</p>
          <Link to="/compatibility" className="mt-3 inline-block font-semibold text-burgundy underline underline-offset-4 hover:opacity-80 transition">Open compatibility</Link>
        </Card>

        <Card title="Recent reflections" className="hover:-translate-y-1">
          {recent.length ? (
            <ul className="grid gap-2 text-sm">
              {recent.map((e) => <li key={e.id}>{e.title || "Untitled"} · {new Date(e.createdAt).toLocaleDateString()}</li>)}
            </ul>
          ) : <p className="text-muted">Your journal is empty for now.</p>}
          <Link to="/journal" className="mt-3 inline-block font-semibold text-burgundy underline underline-offset-4 hover:opacity-80 transition">Open journal</Link>
        </Card>

        <Card title="Your plan" className="hover:-translate-y-1">
          <p className="text-muted">Free plan.</p>
          <p className="mt-2 text-sm text-muted">Paid plans will be introduced later, with prices confirmed before launch.</p>
        </Card>
      </div>
    </>
  );
}
