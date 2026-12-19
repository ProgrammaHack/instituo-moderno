import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/Layout";
import { ArrowRight, MapPin, Users2, Plus, Trash2, ArrowUp, ArrowDown, ExternalLink, FileDown } from "lucide-react";
import hero from "@/assets/hero-campus.jpg";
import rome from "@/assets/rome.jpg";
import { Editable, EditableImage, usePageContent, useEditableContent } from "@/hooks/useEditableContent";

import { useAuth } from "@/hooks/useAuth";
import { uploadMediaFile } from "@/lib/media";

const SLUG = "chi-siamo";

type ProfileMedia = { foto?: string | null; cv?: string | null };
const directorName = "Silvia D'Annibale";
const directorMedia: ProfileMedia = {
  foto: "/organigramma/silvia-d-annibale.jpeg",
  cv: "/organigramma/silvia-d-annibale-curriculum.pdf",
};
type OrgItem = {
  ruolo: string;
  nome: string;
  email: string;
  profili?: Record<string, ProfileMedia>;
};

const defaultOrganigramma: OrgItem[] = [
  { ruolo: "Direzione", nome: "Silvia D'Annibale", email: "direzionessml@gregoriosettimo.eu" },
  { ruolo: "Responsabile Didattica", nome: "Barbara Centra", email: "segreteriadidattica@gregoriosettimo.eu" },
  { ruolo: "Amministrazione", nome: "Federico Alfani\nAndrea Cuneghi", email: "amministrazionessml@gregoriosettimo.eu" },
  { ruolo: "Responsabile Orientamento", nome: "Eleonora Tocci", email: "orientamento@gregoriosettimo.eu" },
  { ruolo: "Responsabile Comunicazione", nome: "Matteo Cicerano", email: "cicerano.matteo@gregoriosettimo.eu" },
  { ruolo: "Responsabile Erasmus", nome: "Prof.ssa Cinzia Pierantonelli", email: "erasmus@gregoriosettimo.eu" },
];

function Organigramma() {
  const { editMode, t, set } = usePageContent(SLUG);
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const active = useRef(false);
  const raw = t("organigramma_json", "");
  let items: OrgItem[] = defaultOrganigramma;
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) items = parsed;
    } catch { /* ignore */ }
  }

  // CMS values take precedence. An explicit null keeps a removed attachment hidden.
  items = items.map((item) => item.ruolo === "Direzione" && item.nome.split("\n").some((name) => name.trim() === directorName) ? {
    ...item,
    profili: {
      ...item.profili,
      [directorName]: { ...directorMedia, ...item.profili?.[directorName] },
    },
  } : item);

  async function save(change: () => Promise<OrgItem[]>) {
    if (active.current) return;
    active.current = true;
    setBusy(true);
    setError("");
    try {
      const next = await change();
      await set("organigramma_json", JSON.stringify(next), { reportErrors: true });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Impossibile salvare la modifica.");
    } finally {
      active.current = false;
      setBusy(false);
    }
  }

  const persist = (next: OrgItem[]) => void save(async () => next);
  const updateField = (i: number, field: "ruolo" | "nome" | "email", value: string) => {
    if (items[i][field] === value) return;
    persist(items.map((item, index) => {
      if (index !== i) return item;
      if (field === "nome" && item.profili && !item.nome.includes("\n") && !value.includes("\n")) {
        const { [item.nome.trim()]: media, ...profiles } = item.profili;
        if (media) profiles[value.trim()] = media;
        return { ...item, nome: value, profili: profiles };
      }
      return { ...item, [field]: value };
    }));
  };

  function updateMedia(i: number, name: string, field: keyof ProfileMedia, file?: File) {
    void save(async () => {
      if (file && (field === "cv" ? file.type !== "application/pdf" : !file.type.startsWith("image/"))) {
        throw new Error(field === "cv" ? "Seleziona un curriculum in formato PDF." : "Seleziona un file immagine.");
      }
      const url = file ? (await uploadMediaFile(file, user?.id ?? null)).url : null;
      return items.map((item, index) => index === i ? {
        ...item,
        profili: { ...item.profili, [name]: { ...item.profili?.[name], [field]: url } },
      } : item);
    });
  }

  const remove = (i: number) => persist(items.filter((_, idx) => idx !== i));
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = items.slice();
    [next[i], next[j]] = [next[j], next[i]];
    persist(next);
  };
  const add = () => persist([...items, { ruolo: "Nuovo ruolo", nome: "Nome Cognome", email: "email@gregoriosettimo.eu" }]);

  return (
    <>
      {editMode && error && <p role="alert" className="mb-4 text-sm text-destructive">{error}</p>}
      {editMode && busy && <p role="status" className="mb-4 text-sm text-muted-foreground">Salvataggio in corso…</p>}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-border">
        {items.map((o, i) => (
          <div key={i} className={`relative bg-background p-6 border-t-2 border-gold group ${o.ruolo === "Direzione" && o.profili?.[directorName]?.foto ? "md:col-span-2" : ""}`}>
            {editMode && (
              <div className="absolute top-2 right-2 z-10 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button type="button" disabled={busy} onClick={() => move(i, -1)} className="bg-background border border-border p-1.5 hover:bg-muted" aria-label="Sposta su"><ArrowUp className="h-3.5 w-3.5" /></button>
                <button type="button" disabled={busy} onClick={() => move(i, 1)} className="bg-background border border-border p-1.5 hover:bg-muted" aria-label="Sposta giù"><ArrowDown className="h-3.5 w-3.5" /></button>
                <button type="button" disabled={busy} onClick={() => { if (confirm("Eliminare questa voce?")) remove(i); }} className="bg-background border border-border p-1.5 hover:bg-destructive hover:text-destructive-foreground" aria-label="Elimina"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            )}
            <div
              className="text-xs uppercase tracking-[0.18em] text-brand font-semibold outline-none"
              contentEditable={editMode && !busy}
              suppressContentEditableWarning
              onBlur={(e) => editMode && updateField(i, "ruolo", e.currentTarget.textContent || "")}
            >{o.ruolo}</div>
            {editMode && (
              <div
                className="mt-3 font-display text-xl text-brand-deep whitespace-pre-line outline-none"
                contentEditable={!busy}
                suppressContentEditableWarning
                onBlur={(e) => updateField(i, "nome", e.currentTarget.innerText || "")}
              >{o.nome}</div>
            )}
            {Array.from(new Set(o.nome.split("\n").map((name) => name.trim()).filter(Boolean))).map((name) => {
              const media = o.profili?.[name];
              return (
                <div key={name} className="mt-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      {!editMode && <div className="font-display text-xl text-brand-deep">{name}</div>}
                      {media?.cv && (
                        <a href={media.cv} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 border border-border px-3 py-2 text-sm text-brand hover:bg-brand-soft" aria-label={`Apri il curriculum PDF di ${name}`}>
                          <FileDown className="size-4 shrink-0" /> Curriculum (PDF)
                        </a>
                      )}
                    </div>
                    {media?.foto && (
                      <img src={media.foto} alt={name} loading="lazy" className={`shrink-0 object-cover object-[58%_35%] ${o.ruolo === "Direzione" ? "h-28 w-24 sm:h-40 sm:w-36" : "size-20"}`} />
                    )}
                  </div>
                  {editMode && (
                    <fieldset disabled={busy} className="mt-2 grid gap-2 text-sm">
                      <legend className="font-medium">{name}</legend>
                      {([["foto", "Foto", "image/*"], ["cv", "Curriculum (PDF)", "application/pdf"]] as const).map(([field, label, accept]) => (
                        <div key={field}>
                          <label className="grid gap-1">
                            <span>{media?.[field] ? "Sostituisci" : "Carica"} {label}</span>
                            <input type="file" accept={accept} className="w-full text-xs" onChange={(event) => {
                              const file = event.currentTarget.files?.[0];
                              event.currentTarget.value = "";
                              if (file) updateMedia(i, name, field, file);
                            }} />
                          </label>
                          {media?.[field] && (
                            <button type="button" className="mt-1 text-xs text-destructive underline" onClick={() => updateMedia(i, name, field)}>
                              Rimuovi {label}
                            </button>
                          )}
                        </div>
                      ))}
                    </fieldset>
                  )}
                </div>
              );
            })}
            {editMode ? (
              <div
                className="mt-2 inline-block text-sm text-brand break-all outline-none"
                contentEditable={!busy}
                suppressContentEditableWarning
                onBlur={(e) => updateField(i, "email", e.currentTarget.textContent || "")}
              >{o.email}</div>
            ) : (
              <a href={`mailto:${o.email}`} className="mt-2 inline-block text-sm text-brand link-underline break-all">{o.email}</a>
            )}
          </div>
        ))}
      </div>
      {editMode && (
        <button type="button" disabled={busy} onClick={add} className="mt-6 inline-flex items-center gap-2 text-sm border border-border px-4 py-2 hover:bg-muted">
          <Plus className="h-4 w-4" /> Aggiungi voce
        </button>
      )}
    </>
  );
}

type Tappa = { anno: string; t: string; d: string };

const defaultTappe: Tappa[] = [
  { anno: "1986", t: "Fondazione", d: "Nasce a Roma la prima Scuola Superiore per Interpreti e Traduttori, la Gregorio VII." },
  { anno: "2001", t: "Triennale L-12", d: "Attivazione del ciclo Triennale L-12 — Mediazione Linguistica." },
  { anno: "2003", t: "Equipollenza universitaria", d: "La SSML Gregorio VII ottiene lo status di equipollenza universitaria, riconoscimento ufficiale del valore accademico dei titoli rilasciati." },
  { anno: "2010", t: "Master Doppiaggio", d: "Nasce il Master in Adattamento e Traduzione per il Doppiaggio Cine-televisivo." },
  { anno: "2018", t: "Magistrale LM-94", d: "Attivazione del ciclo Magistrale LM-94 — Interpretariato di Conferenza e Traduzione Specialistica." },
  { anno: "2025", t: "Logos", d: "La Gregorio VII entra a far parte del Network Universitario nazionale Logos New Educational." },
];

function StoriaTimeline() {
  const { editMode, t, set } = usePageContent(SLUG);
  const raw = t("storia_tappe_json", "");
  let tappe: Tappa[] = defaultTappe;
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) tappe = parsed;
    } catch { /* ignore */ }
  }

  const persist = (next: Tappa[]) => set("storia_tappe_json", JSON.stringify(next));

  const updateField = (i: number, field: keyof Tappa, value: string) => {
    const next = tappe.map((x, idx) => (idx === i ? { ...x, [field]: value } : x));
    persist(next);
  };
  const remove = (i: number) => persist(tappe.filter((_, idx) => idx !== i));
  const add = () => persist([...tappe, { anno: String(new Date().getFullYear()), t: "Nuova tappa", d: "Descrizione della tappa." }]);

  return (
    <div className="grid md:grid-cols-5 gap-px bg-border">
      {tappe.map((tp, i) => (
        <div key={i} className="relative bg-background p-6 border-t-2 border-gold group">
          {editMode && (
            <button
              type="button"
              onClick={() => { if (confirm("Eliminare questa tappa?")) remove(i); }}
              className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity bg-background border border-border p-1.5 hover:bg-destructive hover:text-destructive-foreground"
              aria-label="Elimina tappa"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
          <EditableField editMode={editMode} value={tp.anno} onSave={(v) => updateField(i, "anno", v)} className="font-display text-3xl text-brand-deep" />
          <EditableField editMode={editMode} value={tp.t} onSave={(v) => updateField(i, "t", v)} className="mt-3 text-sm uppercase tracking-[0.18em] text-brand font-semibold block" />
          <EditableField editMode={editMode} value={tp.d} onSave={(v) => updateField(i, "d", v)} multiline as="p" className="mt-3 text-sm text-muted-foreground leading-relaxed block" />
        </div>
      ))}
      {editMode && (
        <button
          type="button"
          onClick={add}
          className="bg-background p-6 border-t-2 border-dashed border-brand/40 hover:border-brand hover:bg-brand-soft transition-colors flex flex-col items-center justify-center gap-2 text-brand min-h-[140px]"
        >
          <Plus className="h-6 w-6" />
          <span className="text-sm font-medium">Aggiungi tappa</span>
        </button>
      )}
    </div>
  );
}

function EditableField({
  editMode, value, onSave, className, as = "div", multiline = false,
}: {
  editMode: boolean; value: string; onSave: (v: string) => void;
  className?: string; as?: React.ElementType; multiline?: boolean;
}) {
  const Tag = as as any;
  if (!editMode) return <Tag className={className}>{value}</Tag>;
  return (
    <Tag
      contentEditable
      suppressContentEditableWarning
      className={`${className ?? ""} outline-none ring-1 ring-dashed ring-brand/50 hover:ring-brand focus:ring-2 focus:ring-brand rounded-sm px-1 -mx-1 cursor-text`}
      onBlur={(e: any) => {
        const next = e.currentTarget.innerText.replace(/^\n+|\n+$/g, "");
        if (next !== value) onSave(next);
      }}
      onKeyDown={(e: any) => {
        if (!multiline && e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); }
        if (e.key === "Escape") { e.currentTarget.innerText = value; e.currentTarget.blur(); }
      }}
      dangerouslySetInnerHTML={{ __html: value.replace(/</g, "&lt;") }}
    />
  );
}

function MissionGallery() {
  const { editMode, t, set } = usePageContent(SLUG);
  const { openMediaPicker } = useEditableContent();
  const raw = t("mission_gallery_json", "");
  let photos: string[] = [];
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) photos = parsed.filter((x) => typeof x === "string");
    } catch { /* ignore */ }
  }

  const persist = (next: string[]) => set("mission_gallery_json", JSON.stringify(next));
  const addPhoto = () => openMediaPicker((url) => persist([...photos, url]));
  const removePhoto = (i: number) => persist(photos.filter((_, idx) => idx !== i));

  if (!editMode && photos.length === 0) return null;

  return (
    <section className="container-x pb-20">
      <div className="grid md:grid-cols-12 gap-12">
        <div className="md:col-span-4">
          <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="gallery_eyebrow">Galleria</Editable></div>
          <h2 className="mt-4 text-3xl"><Editable slug={SLUG} k="gallery_title">L'Istituto in immagini</Editable></h2>
        </div>
        <div className="md:col-span-8">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {photos.map((url, i) => (
              <div key={i} className="relative group aspect-square bg-muted overflow-hidden">
                <img src={url} alt={`Galleria ${i + 1}`} loading="lazy" className="w-full h-full object-cover" />
                {editMode && (
                  <button
                    type="button"
                    onClick={() => { if (confirm("Eliminare questa foto?")) removePhoto(i); }}
                    className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity bg-background border border-border p-1.5 hover:bg-destructive hover:text-destructive-foreground"
                    aria-label="Elimina foto"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
            {editMode && (
              <button
                type="button"
                onClick={addPhoto}
                className="aspect-square border-2 border-dashed border-brand/40 hover:border-brand hover:bg-brand-soft transition-colors flex flex-col items-center justify-center gap-2 text-brand"
              >
                <Plus className="h-6 w-6" />
                <span className="text-sm font-medium">Aggiungi foto</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}




export default function ChiSiamo() {
  return (
    <Layout>
      <Helmet>
        <title>Chi siamo — SSML Gregorio VII</title>
        <meta name="description" content="Istituto Universitario per Mediatori Linguistici riconosciuto dal MUR. Fondato nel 1986 a Roma." />
      </Helmet>
      <section className="relative bg-brand-deep text-brand-foreground overflow-hidden">
        <div className="absolute inset-0">
          <EditableImage slug={SLUG} k="hero_image" src={hero} alt="Sede Gregorio VII" className="h-full w-full object-cover opacity-25" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-brand-deep/70 to-brand-deep pointer-events-none" />
        <div className="relative container-x py-28">
          <div className="eyebrow text-gold"><span className="gold-rule" /><Editable slug={SLUG} k="hero_eyebrow">La Scuola</Editable></div>
          <h1 className="mt-5 font-display text-5xl md:text-6xl text-brand-foreground max-w-4xl">
            <Editable slug={SLUG} k="hero_title">Un'istituzione accademica con quarant'anni di storia.</Editable>
          </h1>
        </div>
      </section>

      <section className="container-x py-20 grid md:grid-cols-12 gap-12">
        <div className="md:col-span-4">
          <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="mission_eyebrow">Identità</Editable></div>
          <h2 className="mt-4 text-3xl"><Editable slug={SLUG} k="mission_title">La nostra missione</Editable></h2>
        </div>
        <div className="md:col-span-8 space-y-6 font-serif text-lg leading-relaxed text-foreground/85">
          <Editable slug={SLUG} k="mission_p1" as="p" multiline>
            L'Istituto Universitario Gregorio VII, attivo a Roma dal 1986, è riconosciuto dal Ministero dell'Università e della Ricerca. Dal 2025 è parte attiva del network universitario Logos New Educational Group.
          </Editable>
          <Editable slug={SLUG} k="mission_p2" as="p" multiline>
            La nostra missione è formare professionisti in grado di operare a livello nazionale e internazionale affrontando con competenza le sfide di un mercato del lavoro sempre più globalizzato.
          </Editable>
          <blockquote className="border-l-4 border-gold pl-6 py-2 italic font-display text-2xl text-brand-deep leading-snug">
            <Editable slug={SLUG} k="mission_quote" multiline>
              "Crediamo nel valore dell'essere umano, in una formazione fondata sul rapporto costante tra docenti e studenti, nell'internazionalizzazione come orizzonte e nella collaborazione con il mondo del lavoro come obiettivo concreto."
            </Editable>
          </blockquote>
        </div>
      </section>

      <MissionGallery />



      <section id="storia" className="bg-brand-soft py-20 scroll-mt-24">
        <div className="container-x">
          <div className="grid md:grid-cols-12 gap-10 mb-12">
            <div className="md:col-span-5">
              <div className="eyebrow"><span className="gold-rule" />Storia</div>
              <h2 className="mt-3 text-4xl"><Editable slug={SLUG} k="storia_title">Dal 1986, una storia di crescita continua.</Editable></h2>
            </div>
            <Editable slug={SLUG} k="storia_sub" as="p" multiline className="md:col-span-7 font-serif text-lg text-muted-foreground leading-relaxed self-end block">
              Quarant'anni di formazione universitaria d'eccellenza, costruita anno dopo anno attorno alle esigenze degli studenti e del mondo del lavoro.
            </Editable>
          </div>
          <StoriaTimeline />

        </div>
      </section>

      <section id="organigramma" className="container-x py-20 scroll-mt-24">
        <div className="grid md:grid-cols-12 gap-10 mb-12">
          <div className="md:col-span-5">
            <Users2 className="h-8 w-8 text-brand mb-4" strokeWidth={1.3} />
            <div className="eyebrow"><span className="gold-rule" />Organigramma</div>
            <h2 className="mt-3 text-4xl"><Editable slug={SLUG} k="org_title">La struttura organizzativa.</Editable></h2>
          </div>
          <Editable slug={SLUG} k="org_sub" as="p" multiline className="md:col-span-7 font-serif text-lg text-muted-foreground leading-relaxed self-end block">
            Un team dedicato al coordinamento e alla gestione accademica, amministrativa e operativa dell'Università.
          </Editable>
        </div>
        <Organigramma />
      </section>

      <section id="logos" className="bg-brand-deep text-brand-foreground py-20 scroll-mt-24">
        <div className="container-x">
          <div className="grid md:grid-cols-12 gap-10 mb-12">
            <div className="md:col-span-5">
              <div className="eyebrow text-gold"><span className="gold-rule" />Network</div>
              <h2 className="mt-3 text-4xl text-brand-foreground"><Editable slug={SLUG} k="logos_title">Logos · New Educational Group</Editable></h2>
            </div>
            <div className="md:col-span-7 self-end space-y-4">
              <Editable slug={SLUG} k="logos_sub" as="p" multiline className="font-serif text-lg opacity-90 leading-relaxed block">
                La Gregorio VII è la sede di Roma del network universitario Logos New Educational, presente in quattro città italiane. Una dimensione di rete che garantisce continuità organizzativa, confronto tra docenti e un sistema formativo coerente.
              </Editable>
              <Editable slug={SLUG} k="logos_sub2" as="p" multiline className="font-serif text-lg opacity-90 leading-relaxed block">
                Programmi accademici interdisciplinari che stimolano la creatività e l'innovazione, ispirati dal territorio della Capitale.
              </Editable>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-brand-foreground/10">
            {[
              { c: "Roma", i: "SSML Gregorio VII", url: null },
              { c: "Milano", i: "LIMEC SSML", url: "https://unilimecssml.com" },
              { c: "Varese", i: "Uni International SSML", url: "https://uninternational-ssml.com" },
              { c: "Ancona", i: "SSML Ancona", url: "https://www.mediatorilinguistici.it" },
            ].map((s) => {
              const inner = (
                <div className="bg-brand-deep p-6 border-t-2 border-gold h-full transition-colors hover:bg-brand">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs uppercase tracking-[0.18em] text-gold font-semibold">{s.c}</div>
                    {s.url && <ExternalLink className="h-3.5 w-3.5 text-gold/70" />}
                  </div>
                  <div className="mt-2 font-display text-xl">{s.i}</div>
                </div>
              );
              return s.url ? (
                <a key={s.c} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`${s.i} — sito ufficiale`} className="block">
                  {inner}
                </a>
              ) : (
                <div key={s.c}>{inner}</div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="dove-siamo" className="bg-brand-soft py-20 scroll-mt-24">
        <div className="container-x grid md:grid-cols-2 gap-16 items-center">
          <EditableImage slug={SLUG} k="dove_image" src={rome} alt="Roma" className="w-full aspect-[4/3] object-cover" />
          <div>
            <MapPin className="h-8 w-8 text-brand mb-4" strokeWidth={1.3} />
            <div className="eyebrow"><span className="gold-rule" />Dove siamo</div>
            <h2 className="mt-3 text-4xl"><Editable slug={SLUG} k="dove_title">Nel cuore di Roma.</Editable></h2>
            <Editable slug={SLUG} k="dove_text" as="p" multiline className="mt-6 font-serif text-lg text-muted-foreground leading-relaxed block">
              Tra Ministeri, Ambasciate, Istituzioni centrali e rappresentanze diplomatiche, la città vive quotidianamente di scambi culturali, relazioni internazionali, negoziazioni e cooperazione globale. Studiare alla SSML Gregorio VII, nella sua sede storica nel cuore di Roma, significa confrontarsi con un ambiente internazionale reale, accedere a opportunità di tirocinio qualificate e osservare da vicino i contesti nei quali la mediazione linguistica diventa decisiva.
            </Editable>
            <Editable slug={SLUG} k="dove_quote" as="p" multiline className="mt-4 font-display text-xl text-brand-deep leading-snug block">
              Roma non è una scenografia. È un'estensione del percorso formativo.
            </Editable>
            <Link to="/info-utili#raggiungerci" className="mt-8 inline-flex items-center gap-2 text-brand font-medium link-underline">
              Come raggiungerci <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
