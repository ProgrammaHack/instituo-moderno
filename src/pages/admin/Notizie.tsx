import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { uploadMediaFile } from "@/lib/media";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Plus,
  Save,
  Trash2,
  Edit3,
  Image as ImageIcon,
  Paperclip,
  ExternalLink,
  X,
  Eye,
  FileText,
} from "lucide-react";

type Attachment = { name: string; url: string };

type CardForm = {
  id: string | null;
  title: string;
  subtitle: string;
  slug: string;
  excerpt: string;
  category: string;
  event_date: string; // yyyy-mm-dd
  cover_image: string | null;
  link: string;
  attachments: Attachment[];
  status: "draft" | "published";
};

const empty: CardForm = {
  id: null,
  title: "",
  subtitle: "",
  slug: "",
  excerpt: "",
  category: "",
  event_date: "",
  cover_image: null,
  link: "",
  attachments: [],
  status: "draft",
};

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

function formatDate(d?: string | null) {
  if (!d) return "";
  try {
    return new Date(d).toLocaleDateString("it-IT", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export default function AdminNotizie() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [form, setForm] = useState<CardForm>(empty);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [picker, setPicker] = useState(false);
  const [confirmDel, setConfirmDel] = useState<{ id: string; title: string } | null>(null);

  const { data: cards = [] } = useQuery({
    queryKey: ["admin-notizie"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("posts")
        .select("*")
        .is("deleted_at", null)
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  // Realtime sync
  useEffect(() => {
    const ch = supabase
      .channel("admin-notizie-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "posts" },
        () => qc.invalidateQueries({ queryKey: ["admin-notizie"] }),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [qc]);

  useEffect(() => {
    if (!slugTouched) setForm((f) => ({ ...f, slug: slugify(f.title) }));
  }, [form.title, slugTouched]);

  function resetForm() {
    setForm(empty);
    setSlugTouched(false);
  }

  function loadCard(c: any) {
    setForm({
      id: c.id,
      title: c.title ?? "",
      subtitle: c.subtitle ?? "",
      slug: c.slug ?? "",
      excerpt: c.excerpt ?? "",
      category: c.category ?? "",
      event_date: c.event_date ? new Date(c.event_date).toISOString().slice(0, 10) : "",
      cover_image: c.cover_image ?? null,
      link: c.link ?? "",
      attachments: Array.isArray(c.attachments) ? c.attachments : [],
      status: c.status,
    });
    setSlugTouched(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function save(publish?: boolean) {
    if (!form.title.trim()) {
      toast.error("Inserisci un titolo");
      return;
    }
    setSaving(true);
    const finalStatus = publish ? "published" : form.status;
    const payload: any = {
      title: form.title,
      slug: form.slug || slugify(form.title),
      subtitle: form.subtitle || null,
      excerpt: form.excerpt || null,
      category: form.category || null,
      event_date: form.event_date ? new Date(form.event_date).toISOString() : null,
      cover_image: form.cover_image,
      link: form.link || null,
      attachments: form.attachments,
      status: finalStatus,
      published_at:
        finalStatus === "published" ? new Date().toISOString() : null,
      content: "",
      author_id: user?.id ?? null,
    };
    let error;
    if (form.id) {
      ({ error } = await supabase.from("posts").update(payload).eq("id", form.id));
    } else {
      ({ error } = await supabase.from("posts").insert(payload));
    }
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(form.id ? "Notizia aggiornata" : "Notizia creata");
    resetForm();
  }

  async function softDelete(id: string, title: string) {
    const { error } = await supabase
      .from("posts")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", id);
    if (error) return toast.error(error.message);
    toast.success(`"${title}" eliminata`, {
      action: {
        label: "Annulla",
        onClick: async () => {
          await supabase.from("posts").update({ deleted_at: null }).eq("id", id);
          toast.success("Ripristinata");
        },
      },
      duration: 10000,
    });
    if (form.id === id) resetForm();
  }

  async function onUploadAttachment(file: File) {
    try {
      const row = await uploadMediaFile(file, user?.id ?? null);
      setForm((f) => ({
        ...f,
        attachments: [...f.attachments, { name: row.filename, url: row.url }],
      }));
      toast.success("Allegato caricato");
    } catch (e: any) {
      toast.error(e.message ?? "Errore upload");
    }
  }

  const previewDate = useMemo(
    () => formatDate(form.event_date || new Date().toISOString()),
    [form.event_date],
  );

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display text-brand-deep">Gestione Notizie</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Crea, modifica ed elimina le card notizie. Aggiornamenti in tempo reale.
          </p>
        </div>
        <button
          onClick={resetForm}
          className="inline-flex items-center gap-2 border border-input px-4 py-2.5 text-sm hover:bg-muted"
        >
          <Plus className="h-4 w-4" /> Nuova notizia
        </button>
      </div>

      <div className="mt-8 grid lg:grid-cols-5 gap-6">
        {/* FORM */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-background border border-border p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl text-brand-deep">
                {form.id ? "Modifica card" : "Nuova card"}
              </h2>
              <span
                className={`text-[11px] uppercase tracking-wider px-2 py-0.5 ${
                  form.status === "published"
                    ? "bg-brand-soft text-brand"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {form.status === "published" ? "Pubblicata" : "Bozza"}
              </span>
            </div>

            <Field label="Titolo *">
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full border border-input px-3 py-2 text-sm focus:outline-none focus:border-brand"
                placeholder="Titolo della notizia"
              />
            </Field>

            <Field label="Sottotitolo">
              <input
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                className="w-full border border-input px-3 py-2 text-sm focus:outline-none focus:border-brand"
              />
            </Field>

            <Field label="Slug (URL)">
              <input
                value={form.slug}
                onChange={(e) => {
                  setForm({ ...form, slug: e.target.value });
                  setSlugTouched(true);
                }}
                className="w-full border border-input px-3 py-2 text-sm font-mono focus:outline-none focus:border-brand"
              />
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field label="Categoria">
                <input
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="es. Eventi, Bandi, News"
                  className="w-full border border-input px-3 py-2 text-sm focus:outline-none focus:border-brand"
                />
              </Field>
              <Field label="Data">
                <input
                  type="date"
                  value={form.event_date}
                  onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                  className="w-full border border-input px-3 py-2 text-sm focus:outline-none focus:border-brand"
                />
              </Field>
            </div>

            <Field label="Descrizione">
              <textarea
                value={form.excerpt}
                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                rows={4}
                className="w-full border border-input px-3 py-2 text-sm focus:outline-none focus:border-brand"
              />
            </Field>

            <Field label="Link esterno (opzionale)">
              <input
                value={form.link}
                onChange={(e) => setForm({ ...form, link: e.target.value })}
                placeholder="https://..."
                className="w-full border border-input px-3 py-2 text-sm focus:outline-none focus:border-brand"
              />
            </Field>

            <Field label="Immagine di copertina">
              <div className="flex items-center gap-3">
                {form.cover_image ? (
                  <img
                    src={form.cover_image}
                    alt=""
                    className="w-24 h-16 object-cover border border-border"
                  />
                ) : (
                  <div className="w-24 h-16 flex items-center justify-center bg-muted text-muted-foreground border border-border">
                    <ImageIcon className="h-5 w-5" />
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setPicker(true)}
                  className="border border-input px-3 py-2 text-sm hover:bg-muted"
                >
                  {form.cover_image ? "Cambia" : "Scegli"}
                </button>
                {form.cover_image && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, cover_image: null })}
                    className="text-xs text-destructive"
                  >
                    Rimuovi
                  </button>
                )}
              </div>
            </Field>

            <Field label="Allegati">
              <div className="space-y-2">
                {form.attachments.map((a, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between border border-border px-3 py-2 text-sm"
                  >
                    <a
                      href={a.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 text-brand hover:underline truncate"
                    >
                      <FileText className="h-4 w-4 shrink-0" />
                      <span className="truncate">{a.name}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          attachments: form.attachments.filter((_, idx) => idx !== i),
                        })
                      }
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <label className="inline-flex items-center gap-2 cursor-pointer border border-input px-3 py-2 text-sm hover:bg-muted">
                  <Paperclip className="h-4 w-4" /> Aggiungi allegato
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) onUploadAttachment(f);
                      e.currentTarget.value = "";
                    }}
                  />
                </label>
              </div>
            </Field>

            <div className="flex gap-2 pt-2 border-t border-border">
              <button
                disabled={saving}
                onClick={() => save(false)}
                className="inline-flex items-center gap-2 border border-brand text-brand px-4 py-2 text-sm hover:bg-brand-soft disabled:opacity-50"
              >
                <Save className="h-4 w-4" /> Salva bozza
              </button>
              <button
                disabled={saving}
                onClick={() => save(true)}
                className="inline-flex items-center gap-2 bg-brand text-brand-foreground px-4 py-2 text-sm hover:bg-brand-deep disabled:opacity-50"
              >
                Pubblica
              </button>
              {form.id && (
                <button
                  onClick={resetForm}
                  className="ml-auto text-sm text-muted-foreground hover:text-foreground"
                >
                  Annulla modifica
                </button>
              )}
            </div>
          </div>
        </div>

        {/* PREVIEW + LIST */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground mb-3 flex items-center gap-2">
              <Eye className="h-3.5 w-3.5" /> Anteprima live
            </div>
            <PreviewCard form={form} dateLabel={previewDate} />
          </div>

          <div>
            <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground mb-3">
              Notizie pubblicate ({cards.length})
            </div>
            <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
              {cards.length === 0 && (
                <div className="text-sm text-muted-foreground border border-dashed border-border p-6 text-center">
                  Nessuna notizia ancora.
                </div>
              )}
              {cards.map((c: any) => (
                <div
                  key={c.id}
                  className={`flex gap-3 border p-2 ${
                    form.id === c.id ? "border-brand bg-brand-soft/40" : "border-border bg-background"
                  }`}
                >
                  <div className="w-16 h-16 shrink-0 bg-muted overflow-hidden">
                    {c.cover_image ? (
                      <img src={c.cover_image} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        <ImageIcon className="h-5 w-5" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] uppercase tracking-wider text-brand font-semibold truncate">
                      {c.category || "News"} · {formatDate(c.event_date || c.published_at || c.updated_at)}
                    </div>
                    <div className="text-sm font-medium truncate">{c.title}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <button
                        onClick={() => loadCard(c)}
                        className="text-xs inline-flex items-center gap-1 text-brand hover:underline"
                      >
                        <Edit3 className="h-3 w-3" /> Modifica
                      </button>
                      <button
                        onClick={() => setConfirmDel({ id: c.id, title: c.title })}
                        className="text-xs inline-flex items-center gap-1 text-destructive hover:underline"
                      >
                        <Trash2 className="h-3 w-3" /> Elimina
                      </button>
                      {c.status === "published" && (
                        <a
                          href={`/notizie/${c.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="ml-auto text-xs text-muted-foreground hover:text-brand inline-flex items-center gap-1"
                        >
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <MediaPicker
        open={picker}
        onOpenChange={setPicker}
        onSelect={(url) => setForm((f) => ({ ...f, cover_image: url }))}
      />

      <AlertDialog open={!!confirmDel} onOpenChange={(o) => !o && setConfirmDel(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminare questa notizia?</AlertDialogTitle>
            <AlertDialogDescription>
              "{confirmDel?.title}" verrà rimossa dal sito. Potrai annullare l'operazione entro 10 secondi.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annulla</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (confirmDel) softDelete(confirmDel.id, confirmDel.title);
                setConfirmDel(null);
              }}
            >
              Elimina
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs uppercase tracking-wider text-muted-foreground block mb-1">
        {label}
      </label>
      {children}
    </div>
  );
}

function PreviewCard({ form, dateLabel }: { form: CardForm; dateLabel: string }) {
  return (
    <div className="border border-border bg-background overflow-hidden">
      <div className="aspect-[4/3] bg-muted overflow-hidden">
        {form.cover_image ? (
          <img src={form.cover_image} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            <ImageIcon className="h-8 w-8" />
          </div>
        )}
      </div>
      <div className="p-5">
        <div className="text-xs uppercase tracking-[0.18em] text-brand font-semibold">
          {form.category || "News"} · {dateLabel}
        </div>
        <h3 className="mt-3 text-xl leading-snug">{form.title || "Titolo della notizia"}</h3>
        {form.subtitle && (
          <div className="mt-1 text-sm text-muted-foreground italic">{form.subtitle}</div>
        )}
        <p className="mt-3 text-sm text-muted-foreground line-clamp-3 leading-relaxed">
          {form.excerpt || "Anteprima della descrizione che apparirà nella card pubblica."}
        </p>
        {form.attachments.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {form.attachments.map((a, i) => (
              <span
                key={i}
                className="text-[11px] inline-flex items-center gap-1 bg-muted px-2 py-0.5"
              >
                <FileText className="h-3 w-3" /> {a.name}
              </span>
            ))}
          </div>
        )}
        {form.link && (
          <div className="mt-3 text-xs text-brand inline-flex items-center gap-1">
            <ExternalLink className="h-3 w-3" /> {form.link}
          </div>
        )}
      </div>
    </div>
  );
}
