import { Link } from "react-router-dom";
import { Button } from "../components/ui/Button";

export function Landing() {
  return (
    <div className="min-h-dvh flex flex-col">
      <header className="mx-auto w-full max-w-5xl px-4 py-5 flex items-center justify-between">
        <span className="font-display text-2xl text-burgundy">Cupid's Algorithm</span>
        <Link to="/start" className="text-sm font-semibold text-burgundy underline underline-offset-4">Get started</Link>
      </header>

      <main className="flex-1 mx-auto w-full max-w-3xl px-4 py-12 md:py-20 text-center">
        <p className="uppercase tracking-[0.2em] text-sm text-rose font-semibold">Relationship intelligence</p>
        <h1 className="mt-4 text-5xl md:text-6xl text-burgundy">Hear your own heart over the noise.</h1>
        <p className="mt-6 text-lg text-muted max-w-xl mx-auto">
          Understand what you want, think clearly about the people in front of you, and keep your reflections private.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/start"><Button>Begin</Button></Link>
        </div>

        <ul className="mt-16 grid gap-6 md:grid-cols-3 text-left">
          {[
            { title: "Know yourself", body: "Clarify your values, boundaries and expectations at your own pace." },
            { title: "Weigh your options", body: "Rate people on the things that matter to you, with room for uncertainty." },
            { title: "Reflect privately", body: "Journal your thinking. Your notes stay on your device unless you choose otherwise." },
          ].map((item) => (
            <li key={item.title} className="rounded-3xl bg-surface border border-line p-6">
              <h2 className="text-2xl text-burgundy">{item.title}</h2>
              <p className="mt-2 text-muted">{item.body}</p>
            </li>
          ))}
        </ul>

        <p className="mt-12 text-sm text-muted">
          A score is a reflection aid, not a prediction. Human judgment stays in charge.
        </p>
      </main>
    </div>
  );
}
