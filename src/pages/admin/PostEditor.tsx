import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { useAuth } from "@/hooks/useAuth";
import { ChevronLeft, Save, Eye } from "lucide-react";

function slugify(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
}

export default function PostEditor() {
  const { id } = useParams();
  const isNew = id === "new";
  const nav = useNavigate();
  const { user } = useAuth();

  const draftKey = `post-draft:${id ?? "new"}`;

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [subtitle, setSubtitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [cover, setCover] = useState<string | null>(null);
  const [gallery, setGallery] = useState<string[]>([]);
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDesc, setSeoDesc] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<"cover" | "content" | "gallery">("cover");
  const [hydrated, setHydrated] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState<number | null>(null);
  const [publishedAt, setPublishedAt] = useState<string>("");
  const [eventDate, setEventDate] = useState<string>("");

  // Load remote (if editing) then overlay any local unsaved draft
  useEffect(() => {
    (async () => {
      let remoteUpdatedAt = 0;
      if (!isNew) {
        const { data } = await supabase.from("posts").select("*").eq("id", id!).single();
        if (data) {
          setTitle(data.title); setSlug(data.slug); setExcerpt(data.excerpt ?? "");
          setSubtitle(data.subtitle ?? "");
          setContent(data.content ?? ""); setCover(data.cover_image);
          setGallery(Array.isArray(data.gallery) ? (data.gallery as string[]) : []);
          setStatus(data.status); setSeoTitle(data.seo_title ?? ""); setSeoDesc(data.seo_description ?? "");
          if (data.published_at) {
            const d = new Date(data.published_at);
            const pad = (n: number) => String(n).padStart(2, "0");
            setPublishedAt(`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`);
          }
          if (data.event_date) setEventDate(new Date(data.event_date).toISOString().slice(0,10));
          setSlugTouched(true);
          const upd = (data as any).updated_at ?? (data as any).created_at;
          if (upd) remoteUpdatedAt = new Date(upd).getTime();
        }
        setLoading(false);
      }
      // Overlay local draft ONLY if it's newer than the last remote save.
      // Otherwise a stale draft (e.g. empty gallery) would wipe fresh DB data.
      try {
        const raw = localStorage.getItem(draftKey);
        if (raw) {
          const d = JSON.parse(raw);
          const draftAt = typeof d?.savedAt === "number" ? d.savedAt : 0;
          if (d && typeof d === "object" && draftAt > remoteUpdatedAt) {
            if (typeof d.title === "string" && d.title) setTitle(d.title);
            if (typeof d.slug === "string" && d.slug) { setSlug(d.slug); setSlugTouched(true); }
            if (typeof d.subtitle === "string") setSubtitle(d.subtitle);
            if (typeof d.excerpt === "string") setExcerpt(d.excerpt);
            if (typeof d.content === "string" && d.content) setContent(d.content);
            if (typeof d.cover === "string" || d.cover === null) setCover(d.cover);
            if (Array.isArray(d.gallery) && d.gallery.length > 0) setGallery(d.gallery);
            if (typeof d.seoTitle === "string") setSeoTitle(d.seoTitle);
            if (typeof d.seoDesc === "string") setSeoDesc(d.seoDesc);
            if (typeof d.publishedAt === "string") setPublishedAt(d.publishedAt);
            if (typeof d.eventDate === "string") setEventDate(d.eventDate);
            setDraftSavedAt(draftAt);
          } else if (draftAt <= remoteUpdatedAt) {
            // Clean up obsolete draft so it doesn't come back later
            localStorage.removeItem(draftKey);
          }
        }
      } catch {}
      setHydrated(true);
    })();
  }, [id, isNew, draftKey]);

  useEffect(() => {
    if (!slugTouched) setSlug(slugify(title));
  }, [title, slugTouched]);

  // Autosave draft to localStorage on every change (debounced)
  useEffect(() => {
    if (!hydrated) return;
    const t = setTimeout(() => {
      try {
        const savedAt = Date.now();
        localStorage.setItem(
          draftKey,
          JSON.stringify({ title, slug, subtitle, excerpt, content, cover, gallery, seoTitle, seoDesc, publishedAt, eventDate, savedAt })
        );
        setDraftSavedAt(savedAt);
      } catch {}
    }, 500);
    return () => clearTimeout(t);
  }, [hydrated, draftKey, title, slug, subtitle, excerpt, content, cover, gallery, seoTitle, seoDesc, publishedAt, eventDate]);


  async function save(publish?: boolean) {
    setSaving(true);
    const finalStatus = publish ? "published" : status;
    let publishedIso: string | null = null;
    if (publishedAt) {
      const d = new Date(publishedAt);
      if (!isNaN(d.getTime())) publishedIso = d.toISOString();
    }
    if (finalStatus === "published" && !publishedIso) publishedIso = new Date().toISOString();
    const payload: any = {
      title, slug: slug || slugify(title), subtitle, excerpt, content,
      cover_image: cover, gallery, status: finalStatus,
      seo_title: seoTitle || null, seo_description: seoDesc || null,
      published_at: publishedIso,
      event_date: eventDate ? new Date(eventDate).toISOString() : null,
      author_id: user?.id ?? null,
    };
    if (isNew) {
      const { data, error } = await supabase.from("posts").insert(payload).select("id").single();
      setSaving(false);
      if (error) return alert(error.message);
      try { localStorage.removeItem(draftKey); } catch {}
      try { localStorage.removeItem(`post-draft:new`); } catch {}
      nav(`/admin/posts/${data.id}`, { replace: true });
    } else {
      const { error } = await supabase.from("posts").update(payload).eq("id", id!);
      setSaving(false);
      if (error) return alert(error.message);
      try { localStorage.removeItem(draftKey); } catch {}
      setStatus(finalStatus);
    }
  }

  function discardDraft() {
    if (!confirm("Scartare la bozza locale non salvata?")) return;
    try { localStorage.removeItem(draftKey); } catch {}
    setDraftSavedAt(null);
    window.location.reload();
  }

  if (loading) return <div>Caricamento...</div>;

  return (
    <div className="max-w-5xl mx-auto">
      <Link to="/admin/posts" className="inline-flex items-center text-sm text-muted-foreground hover:text-brand">
        <ChevronLeft className="h-4 w-4" /> Torna agli articoli
      </Link>

      <div className="flex items-center justify-between mt-4">
        <h1 className="text-3xl font-display text-brand-deep">{isNew ? "Nuovo articolo" : "Modifica articolo"}</h1>
        <div className="flex gap-2 items-center">
          {draftSavedAt && (
            <span className="text-xs text-muted-foreground mr-2">
              Bozza locale salvata · {new Date(draftSavedAt).toLocaleTimeString()}
              <button type="button" onClick={discardDraft} className="ml-2 underline hover:text-destructive">scarta</button>
            </span>
          )}

          {!isNew && status === "published" && (
            <a href={`/notizie/${slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border border-input px-4 py-2 text-sm hover:bg-muted">
              <Eye className="h-4 w-4" /> Anteprima
            </a>
          )}
          <button disabled={saving} onClick={() => save(false)} className="inline-flex items-center gap-2 border border-brand text-brand px-4 py-2 text-sm hover:bg-brand-soft">
            <Save className="h-4 w-4" /> Salva bozza
          </button>
          <button disabled={saving} onClick={() => save(true)} className="inline-flex items-center gap-2 bg-brand text-brand-foreground px-4 py-2 text-sm hover:bg-brand-deep">
            Pubblica
          </button>
        </div>
      </div>

      <div className="mt-8 grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-background border border-border p-6">
            <label className="text-xs uppercase tracking-wider text-muted-foreground">Titolo</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full text-2xl font-display border-0 border-b border-border focus:outline-none focus:border-brand py-2" placeholder="Titolo dell'articolo" />
            <div className="mt-4 flex items-center gap-2">
              <label className="text-xs uppercase tracking-wider text-muted-foreground">Slug</label>
              <input value={slug} onChange={(e) => { setSlug(e.target.value); setSlugTouched(true); }} className="flex-1 text-sm border border-input px-2 py-1 focus:outline-none focus:border-brand" />
            </div>
          </div>
          <div className="bg-background border border-border p-6 space-y-4">
            <div>
              <label className="text-xs uppercase tracking-wider text-muted-foreground">Sottotitolo</label>
              <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="Una frase breve mostrata sotto al titolo" className="mt-1 w-full border border-input px-3 py-2 text-sm focus:outline-none focus:border-brand" />
              <p className="text-[11px] text-muted-foreground mt-1">Frase breve, max ~140 caratteri.</p>
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-muted-foreground">Estratto</label>
              <textarea value={excerpt} onChange={(e) => setExcerpt(e.target.value)} rows={3} maxLength={300} placeholder="Descrizione breve visibile nell'elenco notizie (max 300 caratteri)" className="mt-1 w-full border border-input px-3 py-2 text-sm focus:outline-none focus:border-brand" />
              <p className="text-[11px] text-muted-foreground mt-1">{excerpt.length}/300 caratteri</p>
            </div>
          </div>
          <div className="bg-background border border-border p-6">
            <label className="text-xs uppercase tracking-wider text-muted-foreground">Contenuto</label>
            <div className="mt-2">
              <RichTextEditor
                value={content}
                onChange={setContent}
                onPickImage={() => new Promise((resolve) => {
                  setPickerTarget("content");
                  setPickerOpen(true);
                  // resolve via picker
                  const handler = (url: string) => resolve(url);
                  (window as any).__mediaPickHandler = handler;
                })}
              />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-background border border-border p-6">
            <h3 className="font-display text-lg text-brand-deep">Immagine di copertina</h3>
            {cover && <img src={cover} alt="" className="mt-3 w-full aspect-video object-cover" />}
            <button type="button" onClick={() => { setPickerTarget("cover"); setPickerOpen(true); }} className="mt-3 w-full border border-input py-2 text-sm hover:bg-muted">
              {cover ? "Cambia immagine" : "Scegli immagine"}
            </button>
            {cover && <button type="button" onClick={() => setCover(null)} className="mt-2 w-full text-xs text-destructive">Rimuovi</button>}
          </div>
          <div className="bg-background border border-border p-6">
            <h3 className="font-display text-lg text-brand-deep">Galleria immagini</h3>
            <p className="text-xs text-muted-foreground mt-1">Aggiungi più foto per il carousel nell'articolo.</p>
            {gallery.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-2">
                {gallery.map((url, i) => (
                  <div key={i} className="relative group">
                    <img src={url} alt="" className="w-full aspect-square object-cover" />
                    <button type="button" onClick={() => setGallery((g) => g.filter((_, j) => j !== i))} className="absolute top-1 right-1 bg-background/90 text-destructive text-xs px-1.5 py-0.5 opacity-0 group-hover:opacity-100">✕</button>
                  </div>
                ))}
              </div>
            )}
            <button type="button" onClick={() => { setPickerTarget("gallery"); setPickerOpen(true); }} className="mt-3 w-full border border-input py-2 text-sm hover:bg-muted">
              + Aggiungi immagine
            </button>
          </div>

          <div className="bg-background border border-border p-6">
            <h3 className="font-display text-lg text-brand-deep">Date</h3>
            <div className="mt-3 space-y-3">
              <div>
                <label className="text-xs uppercase tracking-wider text-muted-foreground">Data di pubblicazione</label>
                <input
                  type="datetime-local"
                  value={publishedAt}
                  onChange={(e) => setPublishedAt(e.target.value)}
                  className="mt-1 w-full border border-input px-3 py-2 text-sm focus:outline-none focus:border-brand"
                />
                <p className="text-[11px] text-muted-foreground mt-1">Modificabile — non viene sovrascritta al salvataggio.</p>
                {publishedAt && (
                  <button type="button" onClick={() => setPublishedAt("")} className="mt-1 text-[11px] text-destructive underline">Rimuovi</button>
                )}
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-muted-foreground">Data evento (opzionale)</label>
                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="mt-1 w-full border border-input px-3 py-2 text-sm focus:outline-none focus:border-brand"
                />
                {eventDate && (
                  <button type="button" onClick={() => setEventDate("")} className="mt-1 text-[11px] text-destructive underline">Rimuovi</button>
                )}
              </div>
            </div>
          </div>


          <div className="bg-background border border-border p-6">
            <h3 className="font-display text-lg text-brand-deep">SEO</h3>
            <div className="mt-3 space-y-3">
              <div>
                <label className="text-xs uppercase tracking-wider text-muted-foreground">Title</label>
                <input value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} className="mt-1 w-full border border-input px-3 py-2 text-sm focus:outline-none focus:border-brand" />
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-muted-foreground">Meta description</label>
                <textarea value={seoDesc} onChange={(e) => setSeoDesc(e.target.value)} rows={3} className="mt-1 w-full border border-input px-3 py-2 text-sm focus:outline-none focus:border-brand" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <MediaPicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        onSelect={(url) => {
          if (pickerTarget === "cover") setCover(url);
          else if (pickerTarget === "gallery") setGallery((g) => [...g, url]);
          else {
            const h = (window as any).__mediaPickHandler;
            if (h) h(url);
          }
        }}
      />
    </div>
  );
}
