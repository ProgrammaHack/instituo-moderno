import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Navigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Lock, Loader2 } from "lucide-react";

export default function AdminLogin() {
  const { signIn, signUp, user, isAdmin, loading } = useAuth();
  const { state } = useLocation();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user && isAdmin) {
    return <Navigate to={state?.from ?? "/admin"} replace />;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const fn = mode === "signin" ? signIn : signUp;
    const { error } = await fn(email, password);
    setSubmitting(false);
    if (error) setError(error);
    else if (mode === "signup") setError("Account creato. Un amministratore esistente deve assegnarti il ruolo.");
  }

  return (
    <div className="min-h-screen grid place-items-center bg-brand-soft px-4">
      <Helmet>
        <title>Area Riservata — SSML Gregorio VII</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>
      <div className="w-full max-w-md bg-background border border-border shadow-lg p-8">
        <Link to="/" className="text-xs text-muted-foreground link-underline">← Torna al sito</Link>
        <div className="mt-4 flex items-center gap-3">
          <div className="h-10 w-10 grid place-items-center bg-brand text-brand-foreground">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-display text-brand-deep leading-none">Area Riservata</h1>
            <div className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground mt-1">Amministratore</div>
          </div>
        </div>

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <div>
            <label htmlFor="admin-email" className="text-xs uppercase tracking-wider text-muted-foreground">Email</label>
            <input
              id="admin-email"
              autoComplete="username"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full border border-input px-3 py-2.5 bg-background focus:outline-none focus:border-brand"
            />
          </div>
          <div>
            <label htmlFor="admin-password" className="text-xs uppercase tracking-wider text-muted-foreground">Password</label>
            <input
              id="admin-password"
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              type="password"
              required
              minLength={mode === "signup" ? 8 : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full border border-input px-3 py-2.5 bg-background focus:outline-none focus:border-brand"
            />
          </div>
          {error && <div role="status" className="text-sm text-destructive bg-destructive/10 border border-destructive/20 px-3 py-2">{error}</div>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-brand text-brand-foreground py-3 font-medium hover:bg-brand-deep transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "signin" ? "Accedi" : "Crea account"}
          </button>
          <div className="text-xs text-center text-muted-foreground">
            {mode === "signin" ? (
              <>
                Primo accesso?{" "}
                <button type="button" className="text-brand link-underline" onClick={() => setMode("signup")}>
                  Crea un account
                </button>
              </>
            ) : (
              <>
                Hai già un account?{" "}
                <button type="button" className="text-brand link-underline" onClick={() => setMode("signin")}>
                  Accedi
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
