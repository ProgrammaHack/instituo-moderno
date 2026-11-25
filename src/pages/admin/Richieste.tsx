import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Trash2, Mail, Phone } from "lucide-react";

type Richiesta = {
  id: string;
  nome: string;
  cognome: string;
  email: string;
  telefono: string | null;
  corso: string | null;
  messaggio: string | null;
  source: string | null;
  created_at: string;
};

export default function AdminRichieste() {
  const qc = useQueryClient();

  const { data = [], isLoading } = useQuery({
    queryKey: ["contact_requests"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contact_requests")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Richiesta[];
    },
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("contact_requests").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["contact_requests"] });
      toast.success("Richiesta eliminata");
    },
    onError: () => toast.error("Eliminazione non riuscita"),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-brand-deep">Richieste di contatto</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Messaggi inviati dai moduli del sito.
        </p>
      </div>

      {isLoading ? (
        <div className="text-sm text-muted-foreground">Caricamento…</div>
      ) : data.length === 0 ? (
        <div className="text-sm text-muted-foreground">Nessuna richiesta ricevuta.</div>
      ) : (
        <div className="space-y-3">
          {data.map((r) => (
            <div key={r.id} className="bg-background border border-border p-5 rounded-md">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="font-medium text-brand-deep">
                    {r.nome} {r.cognome}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {new Date(r.created_at).toLocaleString("it-IT")}
                    {r.corso ? ` · ${r.corso}` : ""}
                    {r.source ? ` · ${r.source}` : ""}
                  </div>
                </div>
                <button
                  onClick={() => del.mutate(r.id)}
                  className="text-muted-foreground hover:text-destructive p-1"
                  aria-label="Elimina richiesta"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-4 text-sm">
                <a href={`mailto:${r.email}`} className="inline-flex items-center gap-1.5 link-underline">
                  <Mail className="h-3.5 w-3.5" /> {r.email}
                </a>
                {r.telefono && (
                  <a href={`tel:${r.telefono.replace(/[^+0-9]/g, "")}`} className="inline-flex items-center gap-1.5 link-underline">
                    <Phone className="h-3.5 w-3.5" /> {r.telefono}
                  </a>
                )}
              </div>

              {r.messaggio && (
                <p className="mt-3 text-sm text-foreground/85 whitespace-pre-line">{r.messaggio}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
