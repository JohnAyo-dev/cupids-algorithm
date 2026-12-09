import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { authConfigured, supabase } from "../lib/auth";
import { POLICY_VERSION, type Consent, type ConsentType, type Profile } from "../lib/exportSchema";
import { getConsents, getProfile, saveConsent, saveProfile } from "../lib/storage";

type Session = {
  ready: boolean;
  profile: Profile | null;
  consents: Consent[];
  onboardingCompleted: boolean;
  userEmail: string | null;
  authConfigured: boolean;
  refresh: () => Promise<void>;
  updateProfile: (patch: Partial<Omit<Profile, "id" | "updatedAt">>) => Promise<void>;
  setConsent: (type: ConsentType, granted: boolean) => Promise<void>;
  hasConsent: (type: ConsentType) => boolean;
};

const SessionContext = createContext<Session | null>(null);

function blankProfile(): Profile {
  return {
    id: "me",
    displayName: "",
    country: "",
    language: (navigator.language || "en").slice(0, 2),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
    goals: [],
    onboardingCompleted: false,
    updatedAt: new Date().toISOString(),
  };
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [consents, setConsents] = useState<Consent[]>([]);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const [p, c] = await Promise.all([getProfile(), getConsents()]);
    setProfile(p ?? null);
    setConsents(c);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await refresh();
      } catch {
        // IndexedDB unavailable (for example, some private browsing modes). Continue as a guest with defaults.
      }
      if (supabase) {
        const { data } = await supabase.auth.getSession();
        if (!cancelled) setUserEmail(data.session?.user.email ?? null);
      }
      if (!cancelled) setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [refresh]);

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user.email ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const updateProfile = useCallback(
    async (patch: Partial<Omit<Profile, "id" | "updatedAt">>) => {
      const base = profile ?? blankProfile();
      const next: Profile = { ...base, ...patch, id: "me", updatedAt: new Date().toISOString() };
      await saveProfile(next);
      setProfile(next);
    },
    [profile]
  );

  const setConsent = useCallback(async (type: ConsentType, granted: boolean) => {
    const now = new Date().toISOString();
    const record: Consent = {
      type,
      granted,
      policyVersion: POLICY_VERSION,
      grantedAt: granted ? now : undefined,
      revokedAt: granted ? undefined : now,
    };
    await saveConsent(record);
    setConsents((prev) => [...prev.filter((c) => c.type !== type), record]);
  }, []);

  const value = useMemo<Session>(
    () => ({
      ready,
      profile,
      consents,
      onboardingCompleted: Boolean(profile?.onboardingCompleted),
      userEmail,
      authConfigured,
      refresh,
      updateProfile,
      setConsent,
      hasConsent: (type) => consents.some((c) => c.type === type && c.granted),
    }),
    [ready, profile, consents, userEmail, refresh, updateProfile, setConsent]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): Session {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside SessionProvider");
  return ctx;
}
