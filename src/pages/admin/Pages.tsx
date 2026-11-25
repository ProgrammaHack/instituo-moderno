import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Save, Plus } from "lucide-react";

// Generic JSON-section editor per page.
// Each "page" row has a `sections` JSON object with arbitrary keys.

const KNOWN_PAGES = [
  { slug: "home", title: "Homepage" },
  { slug: "chi-siamo", title: "Chi siamo" },
  { slug: "offerta-formativa", title: "Offerta formativa" },
  { slug: "internazionale", title: "Internazionalizzazione" },
  { slug: "tirocini", title: "Tirocini" },
  { slug: "orientamento", title: "Orientamento" },
  { slug: "eventi", title: "Eventi" },
  { slug: "convenzioni", title: "Convenzioni" },
  { slug: "info-utili", title: "Info utili" },
  { slug: "contatti", title: "Contatti" },
  { slug: "docenti", title: "Docenti" },
];

export default function AdminPages() {
  const { data, refetch } = useQuery({
    queryKey: ["pages"],
    queryFn: async () => (await supabase.from("pages").select("*").order("slug")).data ?? [],
  });
  const [selected, setSelected] = useState<string | null>(null);
  const [draft, setDraft] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  const current = (data ?? []).find((p: any) => p.slug === selected);

  useEffect(() => {
    if (current) setDraft({ title: current.title, meta_description: current.meta_description ?? "", sections: current.sections ?? {} });
    else setDraft(null);
  }, [selected]);

  async function ensure(slug: string, title: string) {
    await supabase.from("pages").upsert({ slug, title, sections: {} }, { onConflict: "slug" });
    refetch();
    setSelected(slug);
  }

  async function save() {
    if (!current || !draft) return;
    setSaving(true);
    await supabase.from("pages").update({
      title: draft.title,
      meta_description: draft.meta_description,
      sections: draft.sections,
    }).eq("id", current.id);
    setSaving(false);
    refetch();
  }

  function setSection(key: string, value: any) {
    setDraft((d: any) => ({ ...d, sections: { ...(d.sections ?? {}), [key]: value } }));
  }

  return (
    <div>
      <h1 className="text-3xl font-display text-brand-deep">Pagine</h1>
      <p className="text-sm text-muted-foreground mt-1">Modifica titoli, sottotitoli e testi delle pagine del sito.</p>

      <div className="mt-6 grid lg:grid-cols-4 gap-6">
        <aside className="bg-background border border-border p-3 lg:col-span-1">
          <div className="text-xs uppercase tracking-wider text-muted-foreground px-2 py-2">Pagine</div>
          <ul className="space-y-0.5">
            {KNOWN_PAGES.map((p) => {
              const exists = (data ?? []).some((x: any) => x.slug === p.slug);
              return (
                <li key={p.slug}>
                  <button
                    onClick={() => (exists ? setSelected(p.slug) : ensure(p.slug, p.title))}
                    className={`w-full text-left px-2 py-2 text-sm hover:bg-muted ${selected === p.slug ? "bg-brand-soft text-brand" : ""}`}
                  >
                    {p.title}
                    {!exists && <Plus className="h-3 w-3 inline ml-2 opacity-60" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        <div className="lg:col-span-3 bg-background border border-border p-6">
          {!current || !draft ? (
            <div className="text-sm text-muted-foreground">Seleziona una pagina per modificarla.</div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">/{current.slug}</div>
                  <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="text-2xl font-display text-brand-deep border-0 border-b border-border focus:outline-none focus:border-brand py-1" />
                </div>
                <button onClick={save} disabled={saving} className="inline-flex items-center gap-2 bg-brand text-brand-foreground px-4 py-2 text-sm">
                  <Save className="h-4 w-4" /> Salva
                </button>
              </div>
              <div className="mt-5">
                <label className="text-xs uppercase tracking-wider text-muted-foreground">Meta description (SEO)</label>
                <textarea value={draft.meta_description} onChange={(e) => setDraft({ ...draft, meta_description: e.target.value })} rows={2} className="mt-1 w-full border border-input px-3 py-2 text-sm" />
              </div>

              <div className="mt-6">
                <h3 className="font-display text-lg text-brand-deep">Sezioni</h3>
                <p className="text-xs text-muted-foreground">Ogni sezione è una coppia chiave/valore. Le pagine pubbliche già visibili continuano a usare i testi di default; i valori qui inseriti li sovrascrivono dove il template è collegato (Home eyebrow / titolo / sottotitolo già attivi).</p>
                <SectionEditor sections={draft.sections} onChange={(s) => setDraft({ ...draft, sections: s })} slug={current.slug} />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const SUGGESTED: Record<string, string[]> = {
  home: ["hero_eyebrow", "hero_title", "hero_subtitle", "cta_label", "cta_link"],
  "chi-siamo": ["intro_title", "intro_text"],
  contatti: ["intro_title", "intro_text"],
};

function SectionEditor({ sections, onChange, slug }: { sections: Record<string, any>; onChange: (s: any) => void; slug: string }) {
  const suggested = SUGGESTED[slug] ?? [];
  const allKeys = Array.from(new Set([...suggested, ...Object.keys(sections ?? {})]));
  const [newKey, setNewKey] = useState("");

  return (
    <div className="mt-4 space-y-4">
      {allKeys.map((k) => (
        <div key={k}>
          <label className="text-xs uppercase tracking-wider text-muted-foreground">{k}</label>
          <textarea
            value={sections[k] ?? ""}
            onChange={(e) => onChange({ ...sections, [k]: e.target.value })}
            rows={k.includes("text") || k.includes("subtitle") ? 3 : 1}
            className="mt-1 w-full border border-input px-3 py-2 text-sm"
          />
        </div>
      ))}
      <div className="flex gap-2 pt-2 border-t border-border">
        <input value={newKey} onChange={(e) => setNewKey(e.target.value)} placeholder="nuova_chiave" className="flex-1 border border-input px-2 py-1 text-sm" />
        <button
          onClick={() => { if (newKey.trim()) { onChange({ ...sections, [newKey.trim()]: "" }); setNewKey(""); } }}
          className="bg-brand text-brand-foreground px-3 text-sm"
        >
          + Aggiungi sezione
        </button>
      </div>
    </div>
  );
}
