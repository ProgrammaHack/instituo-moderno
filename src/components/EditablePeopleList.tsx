import { useId, useRef, useState } from "react";
import { ArrowDown, ArrowUp, FileDown, Plus, Trash2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { usePageContent } from "@/hooks/useEditableContent";
import { uploadMediaFile } from "@/lib/media";

import { personNames, readPeople, type PersonEntry, type ProfileMedia } from "@/lib/people";
export type { PersonEntry } from "@/lib/people";

type PeopleListProps = {
  slug: string;
  storageKey: string;
  defaults: PersonEntry[];
  newEntry: PersonEntry;
  addLabel: string;
  emptyMessage?: string;
  cvLabel?: string;
  formMode?: boolean;
  featured?: { name: string; role: string; media: ProfileMedia };
};

export function EditablePeopleList({
  slug, storageKey, defaults, newEntry, addLabel, emptyMessage,
  cvLabel = "Curriculum (PDF)", featured, formMode = false,
}: PeopleListProps) {
  const { editMode: inlineEdit, t, set } = usePageContent(slug);
  const editMode = formMode || inlineEdit;
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const active = useRef(false);
  const raw = t(storageKey, "");
  let items = readPeople(raw, defaults);
  if (!editMode) items = items.filter((person) => personNames(person.nome).length > 0);

  // CMS values take precedence. An explicit null keeps a removed attachment hidden.
  if (featured) items = items.map((item) => item.ruolo === featured.role && item.nome.split("\n").some((name) => name.trim() === featured.name) ? {
    ...item,
    profili: {
      ...item.profili,
      [featured.name]: { ...featured.media, ...item.profili?.[featured.name] },
    },
  } : item);

  async function save(change: () => Promise<PersonEntry[]>) {
    if (active.current) return;
    active.current = true;
    setBusy(true);
    setError("");
    try {
      const next = await change();
      await set(storageKey, JSON.stringify(next), { reportErrors: true });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Impossibile salvare la modifica.");
    } finally {
      active.current = false;
      setBusy(false);
    }
  }

  const persist = (next: PersonEntry[]) => void save(async () => next);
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
      if (file && (field === "cv" ? file.type !== "application/pdf" && !(!file.type && /\.pdf$/i.test(file.name)) : !file.type.startsWith("image/") && !(!file.type && /\.hei[cf]$/i.test(file.name)))) {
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
  const add = () => persist([...items, newEntry]);

  return (
    <>
      {editMode && error && <p role="alert" className="mb-4 text-sm text-destructive">{error}</p>}
      {editMode && busy && <p role="status" className="mb-4 text-sm text-muted-foreground">Salvataggio in corso…</p>}
      {!items.length && emptyMessage && <p className="max-w-3xl font-serif text-lg leading-relaxed">{emptyMessage}</p>}
      {items.length > 0 && <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-border">
        {items.map((o, i) => (
          <div key={i} className={`relative bg-background p-6 border-t-2 border-gold group ${featured && o.ruolo === featured.role && o.profili?.[featured.name]?.foto ? "md:col-span-2" : ""}`}>
            {editMode && (
              <div className="mb-3 flex justify-end gap-1">
                <button type="button" disabled={busy || i === 0} onClick={() => move(i, -1)} className="bg-background border border-border p-1.5 hover:bg-muted" aria-label="Sposta su"><ArrowUp className="h-3.5 w-3.5" /></button>
                <button type="button" disabled={busy || i === items.length - 1} onClick={() => move(i, 1)} className="bg-background border border-border p-1.5 hover:bg-muted" aria-label="Sposta giù"><ArrowDown className="h-3.5 w-3.5" /></button>
                <button type="button" disabled={busy} onClick={() => { if (confirm("Eliminare questa voce?")) remove(i); }} className="bg-background border border-border p-1.5 hover:bg-destructive hover:text-destructive-foreground" aria-label="Elimina"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            )}
            {editMode ? (
              <div className="grid gap-3">
                <PersonField key={`role-${i}-${o.ruolo}`} label="Ruolo" value={o.ruolo} disabled={busy} onSave={(value) => updateField(i, "ruolo", value)} />
                <PersonField key={`name-${i}-${o.nome}`} label="Nome e cognome" value={o.nome} disabled={busy} onSave={(value) => updateField(i, "nome", value)} />
              </div>
            ) : (
              <div className="text-xs uppercase tracking-[0.18em] text-brand font-semibold">{o.ruolo}</div>
            )}
            {personNames(o.nome).map((name) => {
              const media = o.profili?.[name];
              return (
                <div key={name} className="mt-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      {!editMode && <div className="font-display text-xl text-brand-deep">{name}</div>}
                      {media?.cv && (
                        <a href={media.cv} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 border border-border px-3 py-2 text-sm text-brand hover:bg-brand-soft" aria-label={`${cvLabel} · ${name}`}>
                          <FileDown className="size-4 shrink-0" /> {cvLabel}
                        </a>
                      )}
                    </div>
                    {media?.foto && (
                      <img src={media.foto} alt={name} loading="lazy" className={`shrink-0 object-cover object-[58%_35%] ${featured && o.ruolo === featured.role ? "h-28 w-24 sm:h-40 sm:w-36" : "size-20"}`} />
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
              <div className="mt-3">
                <PersonField key={`email-${i}-${o.email}`} label="Email (facoltativa)" value={o.email} disabled={busy} onSave={(value) => updateField(i, "email", value)} />
              </div>
            ) : o.email ? (
              <a href={`mailto:${o.email}`} className="mt-2 inline-block text-sm text-brand link-underline break-all">{o.email}</a>
            ) : null}
          </div>
        ))}
      </div>}
      {editMode && (
        <button type="button" disabled={busy} onClick={add} className="mt-6 inline-flex items-center gap-2 text-sm border border-border px-4 py-2 hover:bg-muted">
          <Plus className="h-4 w-4" /> {addLabel}
        </button>
      )}
    </>
  );
}



function PersonField({ label, value, disabled, onSave }: {
  label: string;
  value: string;
  disabled: boolean;
  onSave: (value: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  const id = useId();
  return (
    <form className="grid gap-1" onSubmit={(event) => {
      event.preventDefault();
      onSave(draft.trim());
    }}>
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
        {label === "Nome e cognome" ? (
          <textarea id={id} rows={value.includes("\n") ? 3 : 1} value={draft} onChange={(event) => setDraft(event.target.value)} disabled={disabled}
            className="min-w-0 border border-input px-2 py-1.5 font-normal" />
        ) : (
          <input id={id} value={draft} onChange={(event) => setDraft(event.target.value)} disabled={disabled}
            className="min-w-0 border border-input px-2 py-1.5 font-normal"
            type={label.startsWith("Email") ? "email" : "text"} />
        )}
      {draft !== value && (
        <button type="submit" disabled={disabled} className="justify-self-start border border-brand px-3 py-1 text-xs text-brand">
          Salva {label.toLowerCase().split(" (")[0]}
        </button>
      )}
    </form>
  );
}
