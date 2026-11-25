import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { Plus, Trash2, ArrowUp, ArrowDown, User, FileDown, Upload, Copy, Save } from "lucide-react";
import { uploadMediaFile } from "@/lib/media";
import { useAuth } from "@/hooks/useAuth";
import type { Docente, Dipartimento } from "@/hooks/useCmsData";

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

function bySortOrder<T extends { sort_order: number; id: string }>(a: T, b: T) {
  if (a.sort_order !== b.sort_order) return a.sort_order - b.sort_order;
  return a.id.localeCompare(b.id);
}

function reorderWithGap<T extends { id: string; sort_order: number }>(items: T[], id: string, dir: -1 | 1) {
  const ordered = [...items].sort(bySortOrder);
  const from = ordered.findIndex((item) => item.id === id);
  const to = from + dir;
  if (from < 0 || to < 0 || to >= ordered.length) return null;

  const [moved] = ordered.splice(from, 1);
  if (!moved) return null;
  ordered.splice(to, 0, moved);

  return ordered.map((item, index) => ({ id: item.id, sort_order: (index + 1) * 10 }));
}

export default function AdminDocenti() {
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data: dips } = useQuery({
    queryKey: ["admin", "dipartimenti"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("docenti_dipartimenti")
        .select("*")
        .order("sort_order");
      if (error) throw error;
      return (data ?? []) as Dipartimento[];
    },
  });

  const { data } = useQuery({
    queryKey: ["admin", "docenti"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("docenti")
        .select("*")
        .order("dipartimento")
        .order("sort_order");
      if (error) throw error;
      return (data ?? []) as Docente[];
    },
  });

  const [pickerFor, setPickerFor] = useState<string | null>(null);
  const [newDipLabel, setNewDipLabel] = useState("");

  function refresh() {
    qc.invalidateQueries({ queryKey: ["admin", "docenti"] });
    qc.invalidateQueries({ queryKey: ["admin", "dipartimenti"] });
    qc.invalidateQueries({ queryKey: ["cms", "docenti"] });
    qc.invalidateQueries({ queryKey: ["cms", "dipartimenti"] });
  }

  // ---- Department CRUD ----
  async function addDip() {
    const label = newDipLabel.trim();
    if (!label) return;
    let slug = slugify(label);
    if (!slug) slug = `dip-${Date.now()}`;
    if ((dips ?? []).some((d) => d.slug === slug)) slug = `${slug}-${Date.now().toString().slice(-4)}`;
    const max = (dips ?? []).reduce((m, d) => Math.max(m, d.sort_order), 0);
    const { error } = await supabase
      .from("docenti_dipartimenti")
      .insert({ label, slug, sort_order: max + 10, active: true });
    if (error) return alert(error.message);
    setNewDipLabel("");
    refresh();
  }

  async function updateDip(id: string, patch: Partial<Dipartimento>) {
    await supabase.from("docenti_dipartimenti").update(patch).eq("id", id);
    refresh();
  }

  async function removeDip(d: Dipartimento) {
    const count = (data ?? []).filter((x) => x.dipartimento === d.slug).length;
    if (count > 0) {
      return alert(`Impossibile eliminare: ci sono ${count} docenti in questo dipartimento. Spostali o eliminali prima.`);
    }
    if (!confirm(`Eliminare il dipartimento "${d.label}"?`)) return;
    await supabase.from("docenti_dipartimenti").delete().eq("id", d.id);
    refresh();
  }

  async function moveDip(d: Dipartimento, dir: -1 | 1) {
    const updates = reorderWithGap(dips ?? [], d.id, dir);
    if (!updates) return;
    const orderMap = new Map(updates.map((item) => [item.id, item.sort_order]));

    qc.setQueryData<Dipartimento[]>(["admin", "dipartimenti"], (prev) =>
      (prev ?? [])
        .map((x) => ({ ...x, sort_order: orderMap.get(x.id) ?? x.sort_order }))
        .sort(bySortOrder)
    );

    try {
      const results = await Promise.all(
        updates.map((item) =>
          supabase.from("docenti_dipartimenti").update({ sort_order: item.sort_order }).eq("id", item.id)
        )
      );
      const error = results.find((result) => result.error)?.error;
      if (error) throw error;
      qc.invalidateQueries({ queryKey: ["cms", "dipartimenti"] });
    } catch (e) {
      refresh();
    }
  }

  // ---- Docente CRUD ----
  async function add() {
    const firstDip = (dips ?? [])[0]?.slug ?? "linguistici";
    const max = (data ?? []).reduce((m, d) => Math.max(m, d.sort_order), 0);
    await supabase
      .from("docenti")
      .insert({ nome: "Nuovo docente", dipartimento: firstDip, sort_order: max + 10, active: true });
    refresh();
  }

  async function update(id: string, patch: Partial<Docente>) {
    await supabase.from("docenti").update(patch).eq("id", id);
    refresh();
  }

  async function remove(id: string) {
    if (!confirm("Eliminare questo docente?")) return;
    await supabase.from("docenti").delete().eq("id", id);
    refresh();
  }

  async function duplicate(d: Docente) {
    const { id, ...rest } = d as any;
    await supabase.from("docenti").insert({ ...rest, nome: `${d.nome} (copia)`, sort_order: d.sort_order + 1 });
    refresh();
  }

  async function move(d: Docente, dir: -1 | 1) {
    const sameDepartment = (data ?? []).filter((x) => x.dipartimento === d.dipartimento);
    const updates = reorderWithGap(sameDepartment, d.id, dir);
    if (!updates) return;
    const orderMap = new Map(updates.map((item) => [item.id, item.sort_order]));

    qc.setQueryData<Docente[]>(["admin", "docenti"], (prev) =>
      (prev ?? [])
        .map((x) => ({ ...x, sort_order: orderMap.get(x.id) ?? x.sort_order }))
        .sort((a, b) => a.dipartimento.localeCompare(b.dipartimento) || bySortOrder(a, b))
    );

    try {
      const results = await Promise.all(
        updates.map((item) => supabase.from("docenti").update({ sort_order: item.sort_order }).eq("id", item.id))
      );
      const error = results.find((result) => result.error)?.error;
      if (error) throw error;
      qc.invalidateQueries({ queryKey: ["cms", "docenti"] });
    } catch (e) {
      refresh();
    }
  }

  async function uploadCv(id: string, file: File) {
    const row = await uploadMediaFile(file, user?.id ?? null);
    await update(id, { cv_url: row.url });
  }

  const dipList = [...(dips ?? [])].sort(bySortOrder);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-display text-brand-deep">Corpo docente</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gestisci dipartimenti (uno per indirizzo) e i docenti associati.
          </p>
        </div>
        <button onClick={add} className="inline-flex items-center gap-2 bg-brand text-brand-foreground px-4 py-2 text-sm">
          <Plus className="h-4 w-4" /> Aggiungi docente
        </button>
      </div>

      {/* Departments manager */}
      <div className="bg-background border border-border p-4 mb-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-display text-brand-deep">Dipartimenti / Indirizzi</h2>
          <div className="text-xs text-muted-foreground">{dipList.length} dipartimenti</div>
        </div>
        <div className="space-y-2">
          {dipList.map((d, i) => {
            const count = (data ?? []).filter((x) => x.dipartimento === d.slug).length;
            return (
              <div key={d.id} className="grid grid-cols-[1fr_140px_auto_auto] gap-2 items-center">
                <input
                  className="border border-input px-3 py-2 text-sm"
                  value={d.label}
                  onChange={(e) => updateDip(d.id, { label: e.target.value })}
                />
                <input
                  className="border border-input px-3 py-2 text-sm font-mono text-xs"
                  value={d.slug}
                  onChange={(e) => updateDip(d.id, { slug: e.target.value })}
                  title="Slug (identificatore)"
                />
                <label className="inline-flex items-center gap-1 text-xs text-muted-foreground px-2">
                  <input
                    type="checkbox"
                    checked={d.active}
                    onChange={(e) => updateDip(d.id, { active: e.target.checked })}
                  />
                  Visibile
                </label>
                <div className="flex items-center gap-1">
                  <span className="text-[11px] text-muted-foreground px-2">{count} doc.</span>
                  <button onClick={() => moveDip(d, -1)} disabled={i === 0} className="p-1.5 hover:bg-muted disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
                  <button onClick={() => moveDip(d, 1)} disabled={i === dipList.length - 1} className="p-1.5 hover:bg-muted disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
                  <button onClick={() => removeDip(d)} className="p-1.5 hover:bg-muted text-destructive"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex gap-2 border-t border-border pt-3">
          <input
            className="border border-input px-3 py-2 text-sm flex-1"
            placeholder="Nome nuovo dipartimento (es. Interpretariato e Traduzione)"
            value={newDipLabel}
            onChange={(e) => setNewDipLabel(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addDip()}
          />
          <button onClick={addDip} className="inline-flex items-center gap-2 bg-brand text-brand-foreground px-4 py-2 text-sm">
            <Plus className="h-4 w-4" /> Aggiungi dipartimento
          </button>
        </div>
      </div>

      {/* Docenti grouped */}
      {dipList.map((d) => {
        const list = (data ?? []).filter((x) => x.dipartimento === d.slug).sort(bySortOrder);
        return (
          <div key={d.id} className="mb-8">
            <h2 className="text-lg font-display text-brand-deep mb-3 border-b border-border pb-2">{d.label}</h2>
            <div className="space-y-3">
              {list.map((doc, i) => (
                <div key={doc.id} className="bg-background border border-border p-4 grid md:grid-cols-[100px_1fr_auto] gap-4">
                  <button
                    onClick={() => setPickerFor(doc.id)}
                    className="aspect-square w-full bg-brand-soft border border-border grid place-items-center hover:border-brand overflow-hidden"
                  >
                    {doc.foto_url ? (
                      <img src={doc.foto_url} alt={doc.nome} className="w-full h-full object-cover" />
                    ) : (
                      <User className="h-6 w-6 text-muted-foreground" />
                    )}
                  </button>
                  <div className="grid gap-2">
                    <div className="grid grid-cols-2 gap-2">
                      <input className="border border-input px-3 py-2 text-sm" placeholder="Nome" value={doc.nome} onChange={(e) => update(doc.id, { nome: e.target.value })} />
                      <input className="border border-input px-3 py-2 text-sm" placeholder="Ruolo (es. Docente)" value={doc.ruolo ?? ""} onChange={(e) => update(doc.id, { ruolo: e.target.value })} />
                    </div>
                    <input className="border border-input px-3 py-2 text-sm" placeholder="Materia" value={doc.materia ?? ""} onChange={(e) => update(doc.id, { materia: e.target.value })} />
                    <div className="grid grid-cols-2 gap-2">
                      <input className="border border-input px-3 py-2 text-sm" placeholder="Email" value={doc.email ?? ""} onChange={(e) => update(doc.id, { email: e.target.value })} />
                      <input className="border border-input px-3 py-2 text-sm" placeholder="Telefono" value={doc.telefono ?? ""} onChange={(e) => update(doc.id, { telefono: e.target.value })} />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <input className="border border-input px-3 py-2 text-sm" placeholder="LinkedIn URL" value={(doc.social as any)?.linkedin ?? ""} onChange={(e) => update(doc.id, { social: { ...(doc.social ?? {}), linkedin: e.target.value } as any })} />
                      <input className="border border-input px-3 py-2 text-sm" placeholder="Twitter/X URL" value={(doc.social as any)?.twitter ?? ""} onChange={(e) => update(doc.id, { social: { ...(doc.social ?? {}), twitter: e.target.value } as any })} />
                      <input className="border border-input px-3 py-2 text-sm" placeholder="Sito web" value={(doc.social as any)?.website ?? ""} onChange={(e) => update(doc.id, { social: { ...(doc.social ?? {}), website: e.target.value } as any })} />
                    </div>
                    <textarea className="border border-input px-3 py-2 text-sm min-h-[60px]" placeholder="Biografia" value={doc.bio ?? ""} onChange={(e) => update(doc.id, { bio: e.target.value })} />
                    <div className="flex items-center gap-3 text-xs flex-wrap">
                      <select className="border border-input px-2 py-1.5" value={doc.dipartimento} onChange={(e) => update(doc.id, { dipartimento: e.target.value })}>
                        {dipList.map((x) => <option key={x.id} value={x.slug}>{x.label}</option>)}
                      </select>
                      <label className="inline-flex items-center gap-1 cursor-pointer text-brand">
                        <Upload className="h-3.5 w-3.5" /> Carica CV (PDF)
                        <input type="file" accept="application/pdf" className="hidden" onChange={(e) => e.target.files?.[0] && uploadCv(doc.id, e.target.files[0])} />
                      </label>
                      {doc.cv_url && (
                        <a href={doc.cv_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 link-underline">
                          <FileDown className="h-3.5 w-3.5" /> CV attuale
                        </a>
                      )}
                      <label className="inline-flex items-center gap-1 ml-auto text-muted-foreground">
                        <input type="checkbox" checked={doc.active} onChange={(e) => update(doc.id, { active: e.target.checked })} />
                        Visibile
                      </label>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 items-end">
                    <button onClick={() => move(doc, -1)} disabled={i === 0} className="p-1.5 hover:bg-muted disabled:opacity-30" title="Sposta su"><ArrowUp className="h-4 w-4" /></button>
                    <button onClick={() => move(doc, 1)} disabled={i === list.length - 1} className="p-1.5 hover:bg-muted disabled:opacity-30" title="Sposta giù"><ArrowDown className="h-4 w-4" /></button>
                    <button onClick={() => duplicate(doc)} className="p-1.5 hover:bg-muted text-foreground/70" title="Duplica"><Copy className="h-4 w-4" /></button>
                    <button onClick={() => remove(doc.id)} className="p-1.5 hover:bg-muted text-destructive" title="Elimina"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              ))}
              {list.length === 0 && <div className="text-xs text-muted-foreground py-4">Nessun docente in questo dipartimento.</div>}
            </div>
          </div>
        );
      })}

      {/* Orphan docenti (dipartimento non più esistente) */}
      {(() => {
        const validSlugs = new Set(dipList.map((d) => d.slug));
        const orphans = (data ?? []).filter((d) => !validSlugs.has(d.dipartimento));
        if (orphans.length === 0) return null;
        return (
          <div className="mb-8">
            <h2 className="text-lg font-display text-destructive mb-3 border-b border-border pb-2">
              Docenti senza dipartimento valido ({orphans.length})
            </h2>
            <div className="space-y-2">
              {orphans.map((doc) => (
                <div key={doc.id} className="border border-destructive/40 bg-destructive/5 p-3 flex items-center gap-3 text-sm">
                  <span className="flex-1">{doc.nome} — <span className="font-mono text-xs">{doc.dipartimento}</span></span>
                  <select className="border border-input px-2 py-1.5 text-xs" value="" onChange={(e) => e.target.value && update(doc.id, { dipartimento: e.target.value })}>
                    <option value="">Sposta in…</option>
                    {dipList.map((x) => <option key={x.id} value={x.slug}>{x.label}</option>)}
                  </select>
                  <button onClick={() => remove(doc.id)} className="p-1.5 hover:bg-muted text-destructive"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      <MediaPicker
        open={pickerFor !== null}
        onOpenChange={(o) => !o && setPickerFor(null)}
        onSelect={(url) => {
          if (pickerFor) update(pickerFor, { foto_url: url });
          setPickerFor(null);
        }}
      />
    </div>
  );
}
