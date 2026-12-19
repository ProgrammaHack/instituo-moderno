import { useState } from "react";
import { Link } from "react-router-dom";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { EditablePeopleList } from "@/components/EditablePeopleList";
import { useEditableContent, usePageContent } from "@/hooks/useEditableContent";
import {
  ICCD_SLUG, iccdTitle, iccdSections, iccdLogos, iccdResourceFields,
  committeeVisibilityKey, committeePeopleKey, newCommitteeMember,
} from "@/data/iccd";
import { hasNamedPeople } from "@/lib/people";
import { webLink } from "@/lib/siteLinks";

type Language = "it" | "en";
type Attachment = { key: string; label: string; fallback: string; kind: "image" | "pdf" };

const inputStyle = "mt-1 w-full border border-input bg-background px-3 py-2 font-normal";
const panelStyle = "rounded-sm border border-border bg-background p-4 sm:p-5";
const buttonStyle = "inline-flex items-center gap-2 border border-border px-3 py-2 text-sm hover:bg-muted disabled:opacity-50";

export default function AdminICCD() {
  const { ready, loadError, saveFields } = useEditableContent();
  const { t } = usePageContent(ICCD_SLUG);
  const [language, setLanguage] = useState<Language>("it");
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [attachment, setAttachment] = useState<Attachment | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean } | null>(null);
  const hasMembers = hasNamedPeople(t(committeePeopleKey, ""));
  const published = t(committeeVisibilityKey, "false") === "true";
  const wantsPublication = (draft[committeeVisibilityKey] ?? String(published)) === "true";

  function change(key: string, value: string) {
    setFeedback(null);
    setDraft((current) => ({ ...current, [key]: value }));
  }
  function value(key: string, fallback = "") {
    return draft[key] ?? t(key, fallback);
  }
  function field(key: string, label: string, fallback = "", rows = 1) {
    return (
      <div key={key}>
        <label htmlFor={`iccd-${key}`} className="block text-sm font-medium">{label}</label>
        {rows > 1
          ? <textarea id={`iccd-${key}`} value={value(key, fallback)} rows={rows} className={inputStyle} onChange={(event) => change(key, event.target.value)} />
          : <input id={`iccd-${key}`} value={value(key, fallback)} className={inputStyle} onChange={(event) => change(key, event.target.value)} />}
      </div>
    );
  }
  function media(item: Attachment) {
    const current = value(item.key, item.fallback) || item.fallback;
    return (
      <div key={item.key} className="space-y-2 border border-border p-3 text-sm">
        <p className="font-medium">{item.label}</p>
        {current && (item.kind === "image"
          ? <img src={current} alt={item.label} className="h-16 max-w-full bg-brand-soft object-contain" />
          : <a href={current} target="_blank" rel="noreferrer" className="block text-brand underline">Apri il PDF selezionato</a>)}
        <div className="flex flex-wrap gap-2">
          <button type="button" className={buttonStyle} onClick={() => setAttachment(item)}>{current ? "Sostituisci file" : "Scegli o carica file"}</button>
          {current !== item.fallback && (
            <button type="button" className={buttonStyle} onClick={() => change(item.key, "")}>
              {item.fallback ? "Usa il logo originale" : "Rimuovi PDF"}
            </button>
          )}
        </div>
      </div>
    );
  }
  async function save() {
    const fields = { ...draft };
    for (const { id } of iccdSections) {
      const key = `${id}_link`;
      if (fields[key]?.trim() && !webLink(fields[key])) {
        setFeedback({ text: "Controlla il collegamento inserito. Usa https:// oppure un percorso del sito come /contatti.", error: true });
        return;
      }
    }
    if (fields[committeeVisibilityKey] === "true" && !hasMembers) {
      setFeedback({ text: "Salva almeno un nome prima di pubblicare il comitato.", error: true });
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      await saveFields(ICCD_SLUG, fields);
      setDraft({});
      setFeedback({ text: "Modifiche pubblicate." });
    } catch (reason) {
      setFeedback({ text: (reason as Error).message, error: true });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-4xl space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-brand-deep">ICCD</h1>
          <p className="mt-1 text-sm text-muted-foreground">Gestisci i testi, i loghi, i documenti e il comitato.</p>
        </div>
        <Link to="/iccd" className={buttonStyle}>Apri la pagina</Link>
      </div>
      {loadError ? <p role="alert">Caricamento non riuscito. Ricarica la pagina per riprovare.</p> : !ready ? <p role="status">Caricamento dei contenuti…</p> : (
        <>
          <form onSubmit={(event) => { event.preventDefault(); void save(); }} className="space-y-4">
            <fieldset disabled={saving} className="space-y-4">
              <div className={panelStyle}>
                <p className="mb-2 text-sm font-medium">Lingua dei testi</p>
                <div className="flex gap-2">
                  {(["it", "en"] as const).map((lang) => (
                    <button key={lang} type="button" aria-pressed={lang === language}
                      className={`${buttonStyle} ${lang === language ? "bg-brand-soft" : ""}`}
                      onClick={() => setLanguage(lang)}>{lang === "it" ? "Italiano" : "Inglese"}</button>
                  ))}
                </div>
                <div className="mt-4">{field(`hero_title_${language}`, "Titolo della pagina", iccdTitle)}</div>
              </div>

              {iccdSections.filter(({ id }) => id !== "comitato-scientifico").map((section) => (
                <details key={section.id} className={panelStyle}>
                  <summary className="cursor-pointer font-medium">{section.it.title}</summary>
                  <div className="mt-4 space-y-3">
                    {field(`${section.id}_title_${language}`, "Titolo della sezione", section[language].title)}
                    {section[language].paragraphs.map((text, index) =>
                      field(`${section.id}_paragraph_${index}_${language}`, `Paragrafo ${index + 1}`, text, 4))}
                    <div className="border-t border-border pt-3">
                      <p className="mb-2 text-sm text-muted-foreground">Collegamento e documento facoltativi, validi per entrambe le lingue.</p>
                      {iccdResourceFields(section.id).map((item) => (
                        <div key={item.key} className="mb-3 space-y-2">
                          {item.kind === "pdf" ? media(item) : field(item.key, "Indirizzo del collegamento")}
                          {value(item.key) && field(`${item.key}_label_${language}`, "Testo del pulsante",
                            item.kind === "pdf" ? language === "it" ? "Apri documento (PDF)" : "View document (PDF)"
                              : language === "it" ? "Scopri di più" : "Find out more")}
                        </div>
                      ))}
                    </div>
                  </div>
                </details>
              ))}

              <details className={panelStyle}>
                <summary className="cursor-pointer font-medium">Loghi</summary>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {iccdLogos.map(({ key, label, src }) => media({ key, label, fallback: src, kind: "image" }))}
                </div>
              </details>

              <details className={panelStyle}>
                <summary className="cursor-pointer font-medium">Titolo e visibilità del comitato</summary>
                <div className="mt-4 space-y-3">
                  {field(`comitato-scientifico_title_${language}`, "Titolo del comitato",
                    iccdSections.find(({ id }) => id === "comitato-scientifico")![language].title)}
                  <label className="flex items-center gap-2 text-sm font-medium">
                    <input type="checkbox" checked={wantsPublication} disabled={!hasMembers && !wantsPublication}
                      onChange={(event) => change(committeeVisibilityKey, String(event.target.checked))} />
                    Mostra il comitato sul sito
                  </label>
                  {!hasMembers && <p className="text-sm text-muted-foreground">Aggiungi e salva un nome nella sezione qui sotto per poterla pubblicare.</p>}
                </div>
              </details>
            </fieldset>

            <div className="sticky bottom-0 flex flex-wrap items-center gap-3 border border-border bg-background p-3">
              <button type="submit" disabled={saving || !Object.keys(draft).length}
                className="bg-brand px-4 py-2 text-sm text-brand-foreground disabled:opacity-50">
                {saving ? "Salvataggio…" : "Salva e pubblica"}
              </button>
              {!!Object.keys(draft).length && <button type="button" className={buttonStyle} disabled={saving} onClick={() => { setDraft({}); setFeedback(null); }}>Annulla modifiche</button>}
              {feedback && <span role={feedback.error ? "alert" : "status"} className={`text-sm ${feedback.error ? "text-destructive" : ""}`}>{feedback.text}</span>}
            </div>
          </form>

          <details className={panelStyle}>
            <summary className="cursor-pointer font-medium">Membri del comitato</summary>
            <p className="mt-3 text-sm text-muted-foreground">Inserisci il nome, poi aggiungi foto e curriculum. I campi di ciascun profilo si salvano qui.</p>
            <div className="mt-4">
              <EditablePeopleList slug={ICCD_SLUG} storageKey={committeePeopleKey} defaults={[]}
                newEntry={newCommitteeMember} addLabel="Aggiungi membro" formMode />
            </div>
          </details>
        </>
      )}
      <MediaPicker open={!!attachment} onOpenChange={(open) => { if (!open) setAttachment(null); }}
        accept={attachment?.kind === "pdf" ? "application/pdf" : "image/*"}
        onSelect={(url) => { if (attachment) change(attachment.key, url); }} />
    </div>
  );
}
