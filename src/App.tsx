import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { AppShell } from "./components/layout/AppShell";
import { ComingSoon } from "./pages/ComingSoon";
import { CandidateDetail } from "./pages/CandidateDetail";
import { Compatibility } from "./pages/Compatibility";
import { Criteria } from "./pages/Criteria";
import { Dashboard } from "./pages/Dashboard";
import { Journal } from "./pages/Journal";
import { KnowYourself } from "./pages/KnowYourself";
import { Landing } from "./pages/Landing";
import { Onboarding } from "./pages/Onboarding";
import { Profile } from "./pages/Profile";
import { SignIn } from "./pages/SignIn";
import { SessionProvider } from "./state/session";
import { useDynamicFavicon } from "./components/ui/useDynamicFavicon";
import { useMouseGlow } from "./components/ui/Reveal";

const queryClient = new QueryClient();

function FaviconSync() {
  useDynamicFavicon();
  return null;
}

function StandalonePage({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  useMouseGlow();
  return <div key={pathname} className="animate-rise">{children}</div>;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <BrowserRouter>
          <FaviconSync />
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/start" element={<StandalonePage><Onboarding /></StandalonePage>} />
            <Route path="/sign-in" element={<StandalonePage><SignIn /></StandalonePage>} />
            <Route element={<AppShell />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/know-yourself" element={<KnowYourself />} />
              <Route path="/know-yourself/:id" element={<KnowYourself />} />
              <Route path="/compatibility" element={<Compatibility />} />
              <Route path="/compatibility/criteria" element={<Criteria />} />
              <Route path="/compatibility/:id" element={<CandidateDetail />} />
              <Route path="/journal" element={<Journal />} />
              <Route path="/insights" element={<ComingSoon title="Insights" phase="Phase 4" description="AI-assisted reflection, only with your explicit consent." />} />
              <Route path="/profile" element={<Profile />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </SessionProvider>
    </QueryClientProvider>
  );
}
