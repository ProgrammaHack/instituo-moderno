import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Loader2 } from "lucide-react";

export function ProtectedAdmin({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, loading } = useAuth();
  const loc = useLocation();
  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center">
        <Loader2 className="h-6 w-6 animate-spin text-brand" />
      </div>
    );
  }
  if (!user) return <Navigate to="/admin/login" replace state={{ from: loc.pathname }} />;
  if (!isAdmin) {
    return (
      <div className="min-h-screen grid place-items-center px-6 text-center">
        <div className="max-w-md">
          <h1 className="text-2xl font-display text-brand-deep">Accesso negato</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Il tuo account non ha i permessi di amministratore. Contatta un amministratore esistente
            per ricevere l'accesso al pannello.
          </p>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
