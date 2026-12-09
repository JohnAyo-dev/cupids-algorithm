import { useState, type ChangeEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { PageHeader } from "../components/ui/PageHeader";
import { signOut } from "../lib/auth";
import { exportSchema, type ExportFile } from "../lib/exportSchema";
import { exportAll, importAll, wipeAll } from "../lib/storage";
import { useSession } from "../state/session";

export function Profile() {
  const { profile, userEmail, authConfigured, hasConsent, setConsent, updateProfile, refresh } = useSession();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState(profile?.displayName ?? "");
  const [country, setCountry] = useState(profile?.country ?? "");
  const [timezone, setTimezone] = useState(profile?.timezone ?? "");
  const [status, setStatus] = useState<string | null>(null);
  const [pendingImport, setPendingImport] = useState<ExportFile | null>(null);
  const [armedWipe, setArmedWipe] = useState(false);

  const saveDetails = async () => {
    await updateProfile({ displayName: displayName.trim(), country: country.trim().toUpperCase(), timezone: timezone.trim() });
    setStatus("Saved on this device.");
  };

  const download = async () => {
    const data = await exportAll();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cupids-algorithm-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus("Export downloaded.");
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setPendingImport(null);
    if (!file) return;
    try {
      const parsed = exportSchema.safeParse(JSON.parse(await file.text()));
      if (!parsed.success) {
        setStatus("That file isn't a valid Cupid's Algorithm export, so nothing was changed.");
        return;
      }
      setPendingImport(parsed.data);
      setStatus("File checked. Confirm below to replace what's on this device.");
    } catch {
      setStatus("That file couldn't be read, so nothing was changed.");
    }
  };

  const confirmImport = async () => {
    if (!pendingImport) return;
    await importAll(pendingImport);
    await refresh();
    setPendingImport(null);
    setStatus("Import complete.");
  };

  // Published pages can't show confirm(), so deletion takes two taps.
  const wipe = async () => {
    if (!armedWipe) {
      setArmedWipe(true);
      setTimeout(() => setArmedWipe(false), 4000);
      return;
    }
    await wipeAll();
    await refresh();
    navigate("/start", { replace: true });
  };

  const toggleSync = async () => {
    await setConsent("CLOUD_SYNC", !hasConsent("CLOUD_SYNC"));
    setStatus(hasConsent("CLOUD_SYNC") ? "Cloud sync is off. Your data stays on this device." : "Cloud sync choice recorded.");
  };

  const logout = async () => {
    await signOut();
    setStatus("Signed out.");
  };

  return (
    <>
      <PageHeader title="Profile" intro="Your details and your privacy controls. Everything here is yours to change or remove." />

      <div className="grid gap-6">
        <Card title="Your details">
          <label className="block text-sm text-muted mt-2" htmlFor="displayName">Display name</label>
          <input id="displayName" className="mt-1 w-full rounded-xl border border-line bg-ivory px-4 py-3"
                 maxLength={80} value={displayName} onChange={(e) => setDisplayName(e.target.value)} />

          <label className="block text-sm text-muted mt-4" htmlFor="country">Country code (e.g. NG)</label>
          <input id="country" className="mt-1 w-full rounded-xl border border-line bg-ivory px-4 py-3"
                 maxLength={4} value={country} onChange={(e) => setCountry(e.target.value)} />

          <label className="block text-sm text-muted mt-4" htmlFor="timezone">Time zone</label>
          <input id="timezone" className="mt-1 w-full rounded-xl border border-line bg-ivory px-4 py-3"
                 maxLength={64} value={timezone} onChange={(e) => setTimezone(e.target.value)} />

          <Button className="mt-6" onClick={saveDetails}>Save details</Button>
        </Card>

        <Card title="Account">
          {!authConfigured && (
            <p className="text-muted">Accounts aren't set up on this deployment yet. Your data stays on this device.</p>
          )}
          {authConfigured && userEmail && (
            <>
              <p className="text-muted">Signed in as {userEmail}.</p>
              <Button variant="ghost" className="mt-4" onClick={logout}>Sign out</Button>
            </>
          )}
          {authConfigured && !userEmail && (
            <>
              <p className="text-muted">You're using Cupid's Algorithm as a guest. Your data stays on this device.</p>
              <Link to="/sign-in" className="mt-4 inline-block font-semibold text-burgundy underline underline-offset-4">Sign in or create an account</Link>
            </>
          )}
        </Card>

        <Card title="Cloud sync">
          <p className="text-muted">
            Off by default. Your records stay on this device unless you turn this on. Turning it on records your choice,
            and uploading starts in the next Phase 2 release. You'll need an account first.
          </p>
          <Button className="mt-4" variant={hasConsent("CLOUD_SYNC") ? "ghost" : "primary"} onClick={toggleSync}
                  disabled={!authConfigured || !userEmail}>
            {hasConsent("CLOUD_SYNC") ? "Turn cloud sync off" : "Turn cloud sync on"}
          </Button>
        </Card>

        <Card title="Your data">
          <p className="text-muted">Download everything Cupid's Algorithm holds for you on this device, as a JSON file.</p>
          <Button className="mt-4" onClick={download}>Export my data</Button>

          <p className="text-muted mt-8">Restore from a previous export. This replaces what's on this device.</p>
          <input type="file" accept="application/json,.json" onChange={onFile} className="mt-3 block text-sm" aria-label="Choose export file to restore" />
          {pendingImport && (
            <Button variant="ghost" className="mt-4" onClick={confirmImport}>Replace my data with this file</Button>
          )}

          <p className="text-muted mt-8">Delete all private data on this device.</p>
          <Button variant="ghost" className="mt-4" onClick={wipe}>
            {armedWipe ? "Tap again to delete everything" : "Delete my data on this device"}
          </Button>
        </Card>

        {status && <p role="status" className="text-burgundy">{status}</p>}
      </div>
    </>
  );
}
