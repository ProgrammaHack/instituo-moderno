import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { Plus, Trash2, ArrowUp, ArrowDown, Image as ImageIcon, Save } from "lucide-react";
import type { Partner } from "@/hooks/useCmsData";
import { Button } from "@/components/ui/button";
import { dropCmsCache } from "@/lib/cmsFallback";

export default function AdminPartners() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["admin", "partners"],
    queryFn: async () => {
      const { data, error } = await supabase.from("partners").select("*").order("sort_order", { ascending: true });
      if (error) throw error;
      return (data ?? []) as Partner[];
    },
  });
  const [pickerFor, setPickerFor] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);

  function refresh() {
    dropCmsCache("partners");
    qc.invalidateQueries({ queryKey: ["admin", "partners"] });
    qc.invalidateQueries({ queryKey: ["cms", "partners"] });
  }

  async function add() {
    const max = (data ?? []).reduce((m, p) => Math.max(m, p.sort_order), 0);
    await supabase.from("partners").insert({ name: "Nuovo partner", sort_order: max + 10, active: true });
    refresh();
  }

  async function update(id: string, patch: Partial<Partner>) {
    setSaving(id);
    const { error } = await supabase.from("partners").update(patch).eq("id", id);
    setSaving(null);
    if (error) {
      alert("Impossibile salvare il partner: " + error.message);
      return;
    }
    refresh();
  }

  async function remove(id: string) {
    if (!confirm("Eliminare questo partner?")) return;
    await supabase.from("partners").delete().eq("id", id);
    refresh();
  }

  async function move(p: Partner, dir: -1 | 1) {
    const list = [...(data ?? [])];
    const idx = list.findIndex((x) => x.id === p.id);
    const swap = list[idx + dir];
    if (!swap) return;
    await Promise.all([
      supabase.from("partners").update({ sort_order: swap.sort_order }).eq("id", p.id),
      supabase.from("partners").update({ sort_order: p.sort_order }).eq("id", swap.id),
    ]);
    refresh();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-display text-brand-deep">Partner</h1>
          <p className="text-sm text-muted-foreground mt-1">Gestisci i partner mostrati sulla home in modalità carousel.</p>
        </div>
        <button onClick={add} className="inline-flex items-center gap-2 bg-brand text-brand-foreground px-4 py-2 text-sm">
          <Plus className="h-4 w-4" /> Aggiungi partner
        </button>
      </div>

      <div className="space-y-3">
        {(data ?? []).map((p, i) => (
          <div key={p.id} className="bg-background border border-border p-4 grid md:grid-cols-[120px_1fr_auto] gap-4 items-start">
            <div className="flex flex-col gap-2">
            <Button
              variant="ghost"
              aria-label={`Scegli logo per ${p.name}`}
              onClick={() => setPickerFor(p.id)}
              className="aspect-square h-auto w-full bg-brand-soft border border-border grid place-items-center hover:border-brand overflow-hidden p-0"
            >
              {p.logo_url ? (
                <img src={p.logo_url} alt={p.name} className="w-full h-full object-contain p-2" />
              ) : (
                <ImageIcon className="h-6 w-6 text-muted-foreground" />
              )}
            </Button>
            {p.logo_url && (
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive"
                disabled={saving === p.id}
                onClick={() => update(p.id, { logo_url: null })}
                aria-label={`Rimuovi logo di ${p.name}`}
              >
                <Trash2 /> Rimuovi logo
              </Button>
            )}
            </div>
            <div className="grid gap-2">
              <input
                className="border border-input px-3 py-2 text-sm"
                value={p.name}
                onChange={(e) => update(p.id, { name: e.target.value })}
                placeholder="Nome"
              />
              <input
                className="border border-input px-3 py-2 text-sm"
                value={p.website_url ?? ""}
                onChange={(e) => update(p.id, { website_url: e.target.value })}
                placeholder="https://..."
              />
              <textarea
                className="border border-input px-3 py-2 text-sm min-h-[60px]"
                value={p.description ?? ""}
                onChange={(e) => update(p.id, { description: e.target.value })}
                placeholder="Descrizione breve"
              />
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                <input type="checkbox" checked={p.active} onChange={(e) => update(p.id, { active: e.target.checked })} />
                Visibile sul sito
              </label>
            </div>
            <div className="flex flex-col gap-1 items-end">
              <button onClick={() => move(p, -1)} disabled={i === 0} className="p-1.5 hover:bg-muted disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
              <button onClick={() => move(p, 1)} disabled={i === (data?.length ?? 0) - 1} className="p-1.5 hover:bg-muted disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
              <button onClick={() => remove(p.id)} className="p-1.5 hover:bg-muted text-destructive"><Trash2 className="h-4 w-4" /></button>
              {saving === p.id && <Save className="h-3 w-3 animate-pulse text-brand" />}
            </div>
          </div>
        ))}
        {(data ?? []).length === 0 && (
          <div className="text-sm text-muted-foreground text-center py-12 border border-dashed">Nessun partner. Aggiungine uno per iniziare.</div>
        )}
      </div>

      <MediaPicker
        open={pickerFor !== null}
        onOpenChange={(o) => !o && setPickerFor(null)}
        onSelect={(url) => {
          if (pickerFor) update(pickerFor, { logo_url: url });
          setPickerFor(null);
        }}
      />
    </div>
  );
}
