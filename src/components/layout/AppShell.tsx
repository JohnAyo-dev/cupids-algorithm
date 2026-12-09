import { NavLink, Navigate, Outlet } from "react-router-dom";
import { useSession } from "../../state/session";

// Discover is deliberately absent: it appears only after explicit opt-in (PRD 2.2, 3.7).
export const NAV_ITEMS = [
  { to: "/dashboard", label: "Overview" },
  { to: "/know-yourself", label: "Know Yourself" },
  { to: "/compatibility", label: "Compatibility" },
  { to: "/journal", label: "Journal" },
  { to: "/insights", label: "Insights" },
  { to: "/profile", label: "Profile" },
] as const;

function linkClass({ isActive }: { isActive: boolean }) {
  return `rounded-full px-4 py-2 text-sm font-semibold transition min-h-11 inline-flex items-center ${
    isActive ? "bg-burgundy text-ivory" : "text-ink hover:bg-blush"
  }`;
}

export function AppShell() {
  const { ready, onboardingCompleted } = useSession();
  if (!ready) return <p className="p-8 text-muted">Loading your space…</p>;
  if (!onboardingCompleted) return <Navigate to="/start" replace />;

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="sticky top-0 z-10 bg-ivory/95 backdrop-blur border-b border-line"
              style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}>
        <div className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between gap-4">
          <NavLink to="/dashboard" className="font-display text-2xl text-burgundy">Cupid's Algorithm</NavLink>
          <nav aria-label="Primary" className="hidden md:flex gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} className={linkClass}>{item.label}</NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-8 pb-28 md:pb-12">
        <Outlet />
      </main>

      <nav aria-label="Primary mobile"
           className="md:hidden fixed bottom-0 inset-x-0 bg-surface border-t border-line"
           style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
        <ul className="grid grid-cols-6">
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavLink to={item.to} className={({ isActive }) =>
                `flex flex-col items-center justify-center min-h-14 text-[11px] font-semibold ${isActive ? "text-burgundy" : "text-muted"}`
              }>
                {item.label.split(" ")[0]}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
