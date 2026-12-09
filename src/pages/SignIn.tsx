import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { authConfigured, requestPasswordReset, signIn, signUp } from "../lib/auth";

type Mode = "signin" | "create" | "reset";

export function SignIn() {
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    let error: string | null = null;
    if (mode === "signin") error = await signIn(email, password);
    if (mode === "create") error = await signUp(email, password);
    if (mode === "reset") error = await requestPasswordReset(email);
    setBusy(false);

    if (error) {
      setMessage(error);
      return;
    }
    if (mode === "reset") setMessage("If that email has an account, a reset link is on its way.");
    else if (mode === "create") setMessage("Check your email to verify your address, then sign in.");
    else navigate("/profile", { replace: true });
  };

  return (
    <div className="min-h-dvh mx-auto max-w-md px-4 py-12">
      <Link to="/" className="font-display text-2xl text-burgundy">Cupid's Algorithm</Link>
      <h1 className="mt-8 text-4xl text-burgundy">
        {mode === "signin" && "Welcome back."}
        {mode === "create" && "Create your account."}
        {mode === "reset" && "Reset your password."}
      </h1>

      {!authConfigured && (
        <p className="mt-4 text-muted">Accounts aren't set up on this deployment yet. You can keep using Cupid's Algorithm as a guest.</p>
      )}

      <form onSubmit={submit} className="mt-6 grid gap-4">
        <label className="grid gap-1 text-sm text-muted">
          Email
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
                 className="rounded-xl border border-line bg-surface px-4 py-3 text-ink" disabled={!authConfigured} />
        </label>
        {mode !== "reset" && (
          <label className="grid gap-1 text-sm text-muted">
            Password
            <input type="password" required minLength={8} autoComplete={mode === "create" ? "new-password" : "current-password"}
                   value={password} onChange={(e) => setPassword(e.target.value)}
                   className="rounded-xl border border-line bg-surface px-4 py-3 text-ink" disabled={!authConfigured} />
          </label>
        )}
        <Button type="submit" disabled={busy || !authConfigured}>
          {busy ? "One moment…" : mode === "signin" ? "Sign in" : mode === "create" ? "Create account" : "Send reset link"}
        </Button>
      </form>

      {message && <p role="status" className="mt-4 text-burgundy">{message}</p>}

      <div className="mt-8 grid gap-2 text-sm">
        {mode !== "signin" && <button className="text-left underline underline-offset-4 min-h-11" onClick={() => setMode("signin")}>I already have an account</button>}
        {mode !== "create" && <button className="text-left underline underline-offset-4 min-h-11" onClick={() => setMode("create")}>Create an account</button>}
        {mode !== "reset" && <button className="text-left underline underline-offset-4 min-h-11" onClick={() => setMode("reset")}>Forgot my password</button>}
      </div>
    </div>
  );
}
