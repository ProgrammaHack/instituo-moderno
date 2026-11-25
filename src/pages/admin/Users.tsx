import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Shield, ShieldOff } from "lucide-react";

export default function AdminUsers() {
  const { user } = useAuth();
  const { data: roles, refetch: refetchRoles } = useQuery({
    queryKey: ["admin-users-roles"],
    queryFn: async () => (await supabase.from("user_roles").select("user_id, role, created_at")).data ?? [],
  });
  const { data: profiles, refetch: refetchProfiles } = useQuery({
    queryKey: ["admin-users-profiles"],
    queryFn: async () => (await supabase.from("profiles").select("user_id, email")).data ?? [],
  });

  const profileById = new Map((profiles ?? []).map((profile: any) => [profile.user_id, profile]));

  async function revoke(uid: string) {
    if (uid === user?.id && !confirm("Stai rimuovendo TE STESSO come admin. Procedere?")) return;
    await supabase.from("user_roles").delete().eq("user_id", uid).eq("role", "admin");
    refetchRoles();
  }

  async function grantByEmail() {
    const email = prompt("Email dell'utente (deve essersi già registrato):");
    if (!email) return;
    const normalizedEmail = email.trim().toLowerCase();
    const profile = (profiles ?? []).find((item: any) => item.email?.toLowerCase() === normalizedEmail);
    if (!profile) {
      alert("Utente non trovato. Deve prima effettuare registrazione/login almeno una volta.");
      return;
    }
    const { error } = await supabase.from("user_roles").insert({ user_id: profile.user_id, role: "admin" });
    if (error && error.code !== "23505") alert(error.message);
    await Promise.all([refetchRoles(), refetchProfiles()]);
  }

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display text-brand-deep">Utenti</h1>
          <p className="text-sm text-muted-foreground mt-1">Amministratori abilitati al pannello.</p>
        </div>
        <button onClick={grantByEmail} className="bg-brand text-brand-foreground px-4 py-2 text-sm">+ Nuovo amministratore</button>
      </div>

      <div className="mt-8 bg-background border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">User ID</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Ruolo</th>
              <th className="px-4 py-3 font-medium">Dal</th>
              <th className="px-4 py-3 w-24"></th>
            </tr>
          </thead>
          <tbody>
            {(roles ?? []).map((r: any) => (
              <tr key={r.user_id + r.role} className="border-t border-border">
                <td className="px-4 py-3 font-mono text-xs">{r.user_id}{r.user_id === user?.id && <span className="ml-2 text-brand">(tu)</span>}</td>
                <td className="px-4 py-3">{profileById.get(r.user_id)?.email ?? "—"}</td>
                <td className="px-4 py-3"><span className="inline-flex items-center gap-1 text-brand"><Shield className="h-3.5 w-3.5" /> {r.role}</span></td>
                <td className="px-4 py-3 text-muted-foreground">{new Date(r.created_at).toLocaleDateString("it-IT")}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => revoke(r.user_id)} className="inline-flex items-center gap-1 text-destructive text-xs"><ShieldOff className="h-3.5 w-3.5" /> Revoca</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
