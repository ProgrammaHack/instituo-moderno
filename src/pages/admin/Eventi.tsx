import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { Plus, Trash2, ArrowUp, ArrowDown, Image as ImageIcon, Save } from "lucide-react";

type Evento = {
  id: string;
  titolo: string;
  data_evento: string;
  luogo: string;
  image_url: string | null;
  tipo: "openday" | "talk" | "seminari";
  sort_order: number;
  iscrizione_url: string | null;
  iscrizione_label: string | null;
};

const TABS: { key: Evento["tipo"]; label: string }[] = [
  { key: "openday", label: "Open Day" },
  { key: "talk", label: "Talk" },
  { key: "seminari", label: "Seminari" },
];

export default function AdminEventi() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<Evento["tipo"]>("openday");
  const [pickerFor, setPickerFor] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);

  const { data } = useQuery({
    queryKey: ["admin", "eventi"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("eventi")
        .select("*")
        .order("tipo", { ascending: true })
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return (data ?? []) as Evento[];
    },
  });

  function refresh() {
    qc.invalidateQueries({ queryKey: ["admin", "eventi"] });
    qc.invalidateQueries({ queryKey: ["public", "eventi"] });
  }

  const list = (data ?? []).filter((e) => e.tipo === tab);

  async function add() {
    const max = list.reduce((m, e) => Math.max(m, e.sort_order), 0);
    await supabase.from("eventi").insert({
      titolo: "Nuovo evento",
      data_evento: "Data da definire",
      luogo: "",
      tipo: tab,
      sort_order: max + 10,
    });
    refresh();
  }

  async function update(id: string, patch: Partial<Evento>) {
    setSaving(id);
    await supabase.from("eventi").update(patch).eq("id", id);
    setSaving(null);
    refresh();
  }

  async function remove(id: string) {
    if (!confirm("Eliminare questo evento?")) return;
    await supabase.from("eventi").delete().eq("id", id);
    refresh();
  }

  async function move(e: Evento, dir: -1 | 1) {
    const idx = list.findIndex((x) => x.id === e.id);
    const swap = list[idx + dir];
    if (!swap) return;
    await Promise.all([
      supabase.from("eventi").update({ sort_order: swap.sort_order }).eq("id", e.id),
      supabase.from("eventi").update({ sort_order: e.sort_order }).eq("id", swap.id),
    ]);
    refresh();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-display text-brand-deep">Eventi</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gestisci le card della pagina Eventi: Open Day, Talk e Seminari.
          </p>
        </div>
        <button
          onClick={add}
          className="inline-flex items-center gap-2 bg-brand text-brand-foreground px-4 py-2 text-sm"
        >
          <Plus className="h-4 w-4" /> Aggiungi in {TABS.find((t) => t.key === tab)?.label}
        </button>
      </div>

      <div className="flex gap-1 border-b border-border mb-6">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-sm border-b-2 -mb-px transition-colors ${
              tab === t.key
                ? "border-brand text-brand font-medium"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label} ({(data ?? []).filter((e) => e.tipo === t.key).length})
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {list.map((e, i) => (
          <div
            key={e.id}
            className="bg-background border border-border p-4 grid md:grid-cols-[140px_1fr_auto] gap-4 items-start"
          >
            <button
              onClick={() => setPickerFor(e.id)}
              className="aspect-[4/3] w-full bg-brand-soft border border-border grid place-items-center hover:border-brand overflow-hidden"
            >
              {e.image_url ? (
                <img src={e.image_url} alt={e.titolo} className="w-full h-full object-cover" />
              ) : (
                <ImageIcon className="h-6 w-6 text-muted-foreground" />
              )}
            </button>
            <div className="grid gap-2">
              <input
                className="border border-input px-3 py-2 text-sm"
                value={e.titolo}
                onChange={(ev) => update(e.id, { titolo: ev.target.value })}
                placeholder="Titolo"
              />
              <input
                className="border border-input px-3 py-2 text-sm"
                value={e.data_evento}
                onChange={(ev) => update(e.id, { data_evento: ev.target.value })}
                placeholder="Es. 14 Marzo 2026"
              />
              <input
                className="border border-input px-3 py-2 text-sm"
                value={e.luogo ?? ""}
                onChange={(ev) => update(e.id, { luogo: ev.target.value })}
                placeholder="Luogo"
              />
              <select
                className="border border-input px-3 py-2 text-sm bg-background"
                value={e.tipo}
                onChange={(ev) => update(e.id, { tipo: ev.target.value as Evento["tipo"] })}
              >
                {TABS.map((t) => (
                  <option key={t.key} value={t.key}>
                    {t.label}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-[1fr_180px] gap-2 pt-1 border-t border-dashed border-border mt-1">
                <input
                  className="border border-input px-3 py-2 text-sm"
                  value={e.iscrizione_url ?? ""}
                  onChange={(ev) => update(e.id, { iscrizione_url: ev.target.value } as any)}
                  placeholder="Link iscrizione (Eventbrite, Google Moduli, ecc.)"
                />
                <input
                  className="border border-input px-3 py-2 text-sm"
                  value={e.iscrizione_label ?? ""}
                  onChange={(ev) => update(e.id, { iscrizione_label: ev.target.value } as any)}
                  placeholder="Testo bottone (default: Iscriviti)"
                />
              </div>
            </div>
            <div className="flex flex-col gap-1 items-end">
              <button
                onClick={() => move(e, -1)}
                disabled={i === 0}
                className="p-1.5 hover:bg-muted disabled:opacity-30"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                onClick={() => move(e, 1)}
                disabled={i === list.length - 1}
                className="p-1.5 hover:bg-muted disabled:opacity-30"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                onClick={() => remove(e.id)}
                className="p-1.5 hover:bg-muted text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              {saving === e.id && <Save className="h-3 w-3 animate-pulse text-brand" />}
            </div>
          </div>
        ))}
        {list.length === 0 && (
          <div className="text-sm text-muted-foreground text-center py-12 border border-dashed">
            Nessun evento in questa sezione. Aggiungine uno per iniziare.
          </div>
        )}
      </div>

      <MediaPicker
        open={pickerFor !== null}
        onOpenChange={(o) => !o && setPickerFor(null)}
        onSelect={(url) => {
          if (pickerFor) update(pickerFor, { image_url: url });
          setPickerFor(null);
        }}
      />
    </div>
  );
}
