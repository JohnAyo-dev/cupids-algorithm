import { Link } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Reveal, useMouseGlow } from "../components/ui/Reveal";

export function Landing() {
  useMouseGlow();
  return (
    <div className="min-h-dvh flex flex-col relative overflow-hidden">
      <div className="mouse-glow" aria-hidden="true" />
      <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-blush/60 blur-3xl animate-floaty" aria-hidden="true" />
      <div className="pointer-events-none absolute top-1/2 -left-24 h-64 w-64 rounded-full bg-rose/20 blur-3xl animate-floaty" style={{ animationDelay: "1.5s" }} aria-hidden="true" />

      <header className="mx-auto w-full max-w-5xl px-4 py-5 flex items-center justify-between relative">
        <span className="font-display text-2xl text-burgundy">Cupid's Algorithm</span>
        <Link to="/start" className="text-sm font-semibold text-burgundy underline underline-offset-4 hover:opacity-80 transition">Get started</Link>
      </header>

      <main className="flex-1 mx-auto w-full max-w-3xl px-4 py-12 md:py-20 text-center relative">
        <p className="uppercase tracking-[0.2em] text-sm text-rose font-semibold animate-rise">Relationship intelligence</p>
        <h1 className="mt-4 text-5xl md:text-6xl text-burgundy animate-rise" style={{ animationDelay: ".08s" }}>Hear your own heart over the noise.</h1>
        <p className="mt-6 text-lg text-muted max-w-xl mx-auto animate-rise" style={{ animationDelay: ".16s" }}>
          Understand what you want, think clearly about the people in front of you, and keep your reflections private.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center animate-rise" style={{ animationDelay: ".24s" }}>
          <Link to="/start"><Button>Begin</Button></Link>
        </div>

        <ul className="mt-16 grid gap-6 md:grid-cols-3 text-left">
          {[
            { title: "Know yourself", body: "Clarify your values, boundaries and expectations at your own pace." },
            { title: "Weigh your options", body: "Rate people on the things that matter to you, with room for uncertainty." },
            { title: "Reflect privately", body: "Journal your thinking. Your notes stay on your device unless you choose otherwise." },
          ].map((item, i) => (
            <Reveal key={item.title} delay={i * 90}>
              <li className="rounded-3xl bg-surface border border-line p-6 h-full transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg hover:border-rose/40">
                <h2 className="text-2xl text-burgundy">{item.title}</h2>
                <p className="mt-2 text-muted">{item.body}</p>
              </li>
            </Reveal>
          ))}
        </ul>

        <Reveal delay={120}>
          <p className="mt-12 text-sm text-muted">
            A score is a reflection aid, not a prediction. Human judgment stays in charge.
          </p>
        </Reveal>
      </main>
    </div>
  );
}
