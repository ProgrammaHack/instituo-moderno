import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { uploadMediaFile } from "@/lib/media";
import { useAuth } from "@/hooks/useAuth";
import { Plus, Trash2, ArrowUp, ArrowDown, Upload, FileText, ExternalLink, Save } from "lucide-react";

type Bando = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  pdf_url: string | null;
  pdf_path: string | null;
  pdf_filename: string | null;
  published_at: string | null;
  sort_order: number;
  active: boolean;
};

const CATEGORIES = [
  { value: "bando", label: "Bando" },
  { value: "modulistica", label: "Modulistica" },
  { value: "atto", label: "Atto" },
  { value: "erasmus_bando", label: "Bando Erasmus (pagina Erasmus)" },
  { value: "erasmus_modulistica", label: "Modulistica Erasmus (pagina Erasmus)" },
  { value: "erasmus_atto", label: "Atto Erasmus (pagina Erasmus)" },
];


export default function AdminBandi() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const [saving, setSaving] = useState<string | null>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const fileInputs = useRef<Record<string, HTMLInputElement | null>>({});

  const { data } = useQuery({
    queryKey: ["admin", "bandi"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bandi" as any)
        .select("*")
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return (data ?? []) as unknown as Bando[];
    },
  });

  function refresh() {
    qc.invalidateQueries({ queryKey: ["admin", "bandi"] });
    qc.invalidateQueries({ queryKey: ["cms", "bandi"] });
  }

  async function add() {
    const max = (data ?? []).reduce((m, b) => Math.max(m, b.sort_order), 0);
    await supabase.from("bandi" as any).insert({
      title: "Nuovo bando",
      category: "bando",
      sort_order: max + 10,
      active: true,
      published_at: new Date().toISOString().slice(0, 10),
    } as any);
    refresh();
  }

  async function update(id: string, patch: Partial<Bando>) {
    setSaving(id);
    await supabase.from("bandi" as any).update(patch as any).eq("id", id);
    setSaving(null);
    refresh();
  }

  async function remove(b: Bando) {
    if (!confirm(`Eliminare "${b.title}"?`)) return;
    if (b.pdf_path) {
      await supabase.storage.from("media").remove([b.pdf_path]);
    }
    await supabase.from("bandi" as any).delete().eq("id", b.id);
    refresh();
  }

  async function move(b: Bando, dir: -1 | 1) {
    const list = [...(data ?? [])];
    const idx = list.findIndex((x) => x.id === b.id);
    const swap = list[idx + dir];
    if (!swap) return;
    await Promise.all([
      supabase.from("bandi" as any).update({ sort_order: swap.sort_order }).eq("id", b.id),
      supabase.from("bandi" as any).update({ sort_order: b.sort_order }).eq("id", swap.id),
    ]);
    refresh();
  }

  async function handleUpload(b: Bando, file: File) {
    if (file.type !== "application/pdf") {
      alert("Carica solo file PDF.");
      return;
    }
    setUploadingId(b.id);
    try {
      // Remove old PDF if present
      if (b.pdf_path) {
        await supabase.storage.from("media").remove([b.pdf_path]).catch(() => null);
      }
      const row = await uploadMediaFile(file, user?.id ?? null);
      await update(b.id, {
        pdf_url: row.url,
        pdf_path: row.path,
        pdf_filename: file.name,
      });
    } catch (e: any) {
      alert("Errore upload: " + (e?.message ?? e));
    } finally {
      setUploadingId(null);
    }
  }

  async function removePdf(b: Bando) {
    if (!confirm("Rimuovere il PDF allegato?")) return;
    if (b.pdf_path) {
      await supabase.storage.from("media").remove([b.pdf_path]).catch(() => null);
    }
    await update(b.id, { pdf_url: null, pdf_path: null, pdf_filename: null });
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-display text-brand-deep">Bandi, Modulistica e Atti</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gestisci bandi, modulistica e atti pubblicati sul sito. Allega file PDF a ciascuna voce.
          </p>
        </div>
        <button
          onClick={add}
          className="inline-flex items-center gap-2 bg-brand text-brand-foreground px-4 py-2 text-sm"
        >
          <Plus className="h-4 w-4" /> Aggiungi voce
        </button>
      </div>

      <div className="space-y-3">
        {(data ?? []).map((b, i) => (
          <div
            key={b.id}
            className="bg-background border border-border p-4 grid md:grid-cols-[1fr_auto] gap-4 items-start"
          >
            <div className="grid gap-2 min-w-0">
              <div className="grid md:grid-cols-[2fr_1fr_1fr] gap-2">
                <input
                  className="border border-input px-3 py-2 text-sm"
                  value={b.title}
                  onChange={(e) => update(b.id, { title: e.target.value })}
                  placeholder="Titolo"
                />
                <select
                  className="border border-input px-3 py-2 text-sm bg-background"
                  value={b.category}
                  onChange={(e) => update(b.id, { category: e.target.value })}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  className="border border-input px-3 py-2 text-sm"
                  value={b.published_at ?? ""}
                  onChange={(e) => update(b.id, { published_at: e.target.value || null })}
                />
              </div>
              <textarea
                className="border border-input px-3 py-2 text-sm min-h-[60px]"
                value={b.description ?? ""}
                onChange={(e) => update(b.id, { description: e.target.value })}
                placeholder="Descrizione (opzionale)"
              />

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <input
                  ref={(el) => {
                    fileInputs.current[b.id] = el;
                  }}
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUpload(b, f);
                    e.target.value = "";
                  }}
                />
                <button
                  onClick={() => fileInputs.current[b.id]?.click()}
                  disabled={uploadingId === b.id}
                  className="inline-flex items-center gap-2 border border-input px-3 py-1.5 text-xs hover:bg-muted disabled:opacity-50"
                >
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingId === b.id ? "Caricamento..." : b.pdf_url ? "Sostituisci PDF" : "Carica PDF"}
                </button>
                {b.pdf_url && (
                  <>
                    <a
                      href={b.pdf_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-brand hover:underline truncate max-w-[260px]"
                    >
                      <FileText className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{b.pdf_filename ?? "Apri PDF"}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                    <button
                      onClick={() => removePdf(b)}
                      className="text-xs text-destructive hover:underline"
                    >
                      Rimuovi
                    </button>
                  </>
                )}
                <label className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={b.active}
                    onChange={(e) => update(b.id, { active: e.target.checked })}
                  />
                  Visibile sul sito
                </label>
              </div>
            </div>

            <div className="flex flex-col gap-1 items-end">
              <button
                onClick={() => move(b, -1)}
                disabled={i === 0}
                className="p-1.5 hover:bg-muted disabled:opacity-30"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                onClick={() => move(b, 1)}
                disabled={i === (data?.length ?? 0) - 1}
                className="p-1.5 hover:bg-muted disabled:opacity-30"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                onClick={() => remove(b)}
                className="p-1.5 hover:bg-muted text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              {saving === b.id && <Save className="h-3 w-3 animate-pulse text-brand" />}
            </div>
          </div>
        ))}
        {(data ?? []).length === 0 && (
          <div className="text-sm text-muted-foreground text-center py-12 border border-dashed">
            Nessuna voce. Aggiungine una per iniziare.
          </div>
        )}
      </div>
    </div>
  );
}
