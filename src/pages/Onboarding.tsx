import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Steps } from "../components/ui/Steps";
import { GOAL_OPTIONS, type Goal } from "../lib/goals";
import { useSession } from "../state/session";

const TOTAL_STEPS = 4;

export function Onboarding() {
  const [step, setStep] = useState(0);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [error, setError] = useState<string | null>(null);
  const { updateProfile } = useSession();
  const navigate = useNavigate();

  const toggleGoal = (goal: Goal) =>
    setGoals((prev) => (prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]));

  const finish = async () => {
    try {
      await updateProfile({ goals, onboardingCompleted: true });
      navigate("/dashboard", { replace: true });
    } catch {
      setError("We couldn't save on this device. Your browser may be blocking storage.");
    }
  };

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="mx-auto w-full max-w-2xl px-4 py-5 flex items-center justify-between">
        <Steps current={step} total={TOTAL_STEPS} />
        <button onClick={finish} className="text-sm text-muted underline underline-offset-4 min-h-11">Skip setup</button>
      </header>

      <main className="flex-1 mx-auto w-full max-w-2xl px-4 py-8">
        {step === 0 && (
          <section>
            <h1 className="text-4xl md:text-5xl text-burgundy">Welcome.</h1>
            <p className="mt-4 text-lg text-muted">
              This takes about two minutes. Every question is optional, and you can come back to anything later.
            </p>
          </section>
        )}

        {step === 1 && (
          <section>
            <h1 className="text-4xl text-burgundy">What brings you here?</h1>
            <p className="mt-3 text-muted">Pick any that fit. This only shapes what we show you first.</p>
            <fieldset className="mt-6 grid gap-3">
              <legend className="sr-only">Your goals</legend>
              {GOAL_OPTIONS.map((g) => (
                <label key={g.value}
                       className={`flex items-start gap-4 rounded-2xl border p-4 cursor-pointer min-h-11 ${
                         goals.includes(g.value) ? "border-burgundy bg-blush" : "border-line bg-surface"
                       }`}>
                  <input type="checkbox" className="mt-1 h-5 w-5 accent-burgundy"
                         checked={goals.includes(g.value)} onChange={() => toggleGoal(g.value)} />
                  <span>
                    <span className="block font-semibold">{g.label}</span>
                    <span className="block text-sm text-muted">{g.hint}</span>
                  </span>
                </label>
              ))}
            </fieldset>
          </section>
        )}

        {step === 2 && (
          <section>
            <h1 className="text-4xl text-burgundy">Your privacy, plainly.</h1>
            <ul className="mt-6 grid gap-4 text-lg">
              <li>Your journal and private notes stay on this device by default.</li>
              <li>Nothing is shared publicly. Dating and discovery stay off until you turn them on.</li>
              <li>AI features only see what you explicitly choose to share with them.</li>
              <li>You can export or delete your information at any time.</li>
            </ul>
          </section>
        )}

        {step === 3 && (
          <section>
            <h1 className="text-4xl text-burgundy">You're all set.</h1>
            <p className="mt-4 text-lg text-muted">
              Self-discovery assessments are coming soon. You can skip them for now and start from your dashboard.
            </p>
          </section>
        )}

        {error && <p role="alert" className="mt-6 text-burgundy">{error}</p>}

        <div className="mt-10 flex justify-between gap-3">
          <Button variant="ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
            Back
          </Button>
          {step < TOTAL_STEPS - 1 ? (
            <Button onClick={() => setStep((s) => s + 1)}>Continue</Button>
          ) : (
            <Button onClick={finish}>Go to my dashboard</Button>
          )}
        </div>
      </main>
    </div>
  );
}
