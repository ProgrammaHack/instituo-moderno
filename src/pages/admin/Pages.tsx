import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useEditableContent } from "@/hooks/useEditableContent";

const groups = [
  { title: "L’istituto", pages: [
    ["Home", "/"], ["Chi siamo e storia", "/chi-siamo"], ["Organigramma", "/chi-siamo#organigramma"],
    ["Docenti", "/docenti", "/admin/docenti"],
  ] },
  { title: "Studiare", pages: [
    ["Offerta formativa", "/offerta-formativa"], ["Triennale", "/offerta-formativa/triennale"],
    ["Magistrale", "/offerta-formativa/magistrale"], ["Master", "/offerta-formativa/master"],
    ["Certificazioni", "/offerta-formativa/certificazioni"], ["Tirocini", "/tirocini"],
    ["Erasmus+", "/internazionale"], ["Orientamento", "/orientamento"],
  ] },
  { title: "Informazioni", pages: [
    ["Informazioni utili", "/info-utili"], ["Contatti", "/contatti"],
    ["Notizie", "/notizie", "/admin/notizie"], ["Eventi", "/eventi", "/admin/eventi"],
    ["Bandi e modulistica", "/bandi-modulistica-atti", "/admin/bandi"],
  ] },
] as const;

export default function AdminPages() {
  const { setEditMode } = useEditableContent();
  return (
    <div className="max-w-4xl space-y-5">
      <div>
        <h1 className="font-display text-3xl text-brand-deep">Pagine</h1>
        <p className="mt-1 text-sm text-muted-foreground">Scegli una pagina. Nella modifica sul sito, clicca sui testi riquadrati o su «Cambia immagine».</p>
      </div>
      <Link to="/admin/iccd" className="block border border-border bg-background px-4 py-4 font-medium text-brand hover:bg-brand-soft">
        Gestisci ICCD · Testi, loghi, documenti e comitato
      </Link>
      {groups.map((group) => (
        <section key={group.title} className="border border-border bg-background p-4">
          <h2 className="mb-2 font-display text-xl">{group.title}</h2>
          <ul className="divide-y divide-border">
            {group.pages.map(([label, href, adminHref]) => (
              <li key={href} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <span>{label}</span>
                <div className="flex gap-4">
                  {adminHref && <Link to={adminHref} className="text-brand underline">Gestisci elenco</Link>}
                  <Link to={href} onClick={() => setEditMode(true)} className="text-brand underline" aria-label={`Modifica sul sito · ${label}`}>Modifica sul sito</Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <details className="border border-border bg-background p-4">
        <summary className="cursor-pointer text-sm font-medium">Impostazioni tecniche delle pagine</summary>
        <TechnicalPageEditor />
      </details>
    </div>
  );
}

function TechnicalPageEditor() {
  const { pages, ready } = useEditableContent();
  const [slug, setSlug] = useState("");
  const [text, setText] = useState("");
  const [original, setOriginal] = useState<{ id: string; updated_at: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  async function select(value: string) {
    setSlug(value);
    setOriginal(null);
    setMessage("");
    setText("");
    if (!value) return;
    setBusy(true);
    try {
      const { data, error } = await supabase.from("pages").select("id, updated_at, title, meta_description, sections").eq("slug", value).single();
      if (error) throw error;
      setOriginal(data);
      setText(JSON.stringify({ title: data.title, meta_description: data.meta_description, sections: data.sections }, null, 2));
    } catch {
      setError(true);
      setMessage("Caricamento non riuscito.");
    } finally { setBusy(false); }
  }

  async function save() {
    if (!original) return;
    setBusy(true);
    setMessage("");
    try {
      const data = JSON.parse(text);
      if (typeof data.title !== "string" || (data.meta_description !== null && typeof data.meta_description !== "string")
        || !data.sections || typeof data.sections !== "object" || Array.isArray(data.sections)) {
        throw new Error("Controlla titolo, descrizione e sezioni.");
      }
      const { data: saved, error } = await supabase.from("pages").update({
        title: data.title, meta_description: data.meta_description, sections: data.sections,
      }).eq("id", original.id).eq("updated_at", original.updated_at).select("id, updated_at").maybeSingle();
      if (error || !saved) throw new Error("Salvataggio non riuscito. Riapri la pagina per caricare la versione corrente.");
      setOriginal(saved);
      setError(false);
      setMessage("Salvato.");
    } catch (reason) {
      setError(true);
      setMessage(reason instanceof SyntaxError ? "Il formato JSON non è valido." : (reason as Error).message);
    } finally { setBusy(false); }
  }

  return (
    <div className="mt-3 space-y-3">
      <label className="block text-sm">
        Pagina
        <select value={slug} onChange={(event) => void select(event.target.value)} disabled={busy || !ready}
          className="ml-2 border border-border p-2">
          <option value="">Seleziona</option>
          {Object.keys(pages).sort().map((key) => <option key={key} value={key}>{key}</option>)}
        </select>
      </label>
      {original && (
        <>
          <label className="block text-sm">Dati della pagina (JSON)
            <textarea value={text} onChange={(event) => setText(event.target.value)} rows={12}
              disabled={busy} className="block w-full border border-input p-2 font-mono" />
          </label>
          <button type="button" disabled={busy} onClick={() => void save()} className="bg-brand px-3 py-2 text-sm text-brand-foreground">Salva impostazioni tecniche</button>
        </>
      )}
      {message && <p role={error ? "alert" : "status"} className="text-sm">{message}</p>}
    </div>
  );
}
