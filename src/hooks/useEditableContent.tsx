import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Pencil, Eye, Save, Check, Image as ImageIcon, Palette, Link2 } from "lucide-react";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { HexColorPicker } from "react-colorful";
import { useQueryClient } from "@tanstack/react-query";
import { readCacheFresh, writeCache, snapshotPages, setCmsForceFresh, ensureCmsVersion } from "@/lib/cmsFallback";

type Sections = Record<string, string>;
type SaveOptions = { reportErrors?: boolean };
type PageCache = Record<string, Sections>; // slug -> sections

type Ctx = {
  editMode: boolean;
  setEditMode: (b: boolean) => void;
  pages: PageCache;
  get: (slug: string, key: string, fallback: string) => string;
  save: (slug: string, key: string, value: string, options?: SaveOptions) => Promise<void>;
  saveFields: (slug: string, fields: Sections) => Promise<void>;
  ready: boolean;
  loadError: boolean;
  saveError: string;
  saving: boolean;
  savedAt: number | null;
  openMediaPicker: (cb: (url: string) => void) => void;
};

const EditCtx = createContext<Ctx | null>(null);

export function EditableContentProvider({ children }: { children: ReactNode }) {
  const { isAdmin } = useAuth();
  const [editMode, setEditMode] = useState(false);
  const [pages, setPages] = useState<PageCache>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [loadedForAdmin, setLoadedForAdmin] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const pending = useRef(0);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const pickerCb = useRef<((url: string) => void) | null>(null);

  useEffect(() => {
    let active = true;
    setLoadedForAdmin(false);
    setLoadError(false);
    const load = async () => {
      // Visitors reuse the browser cache while the content version is unchanged;
      // admins always load live.
      if (!isAdmin) await ensureCmsVersion();
      if (!active) return;
      const cached = !isAdmin ? readCacheFresh<PageCache>("pages") : null;
      if (cached) {
        setPages(cached);
        return;
      }
      const { data, error } = await supabase.from("pages").select("slug, sections");
      if (!active) return;
      if (error || !data) {
        if (!isAdmin) setPages(snapshotPages());
        else setLoadError(true);
        return;
      }
      const map: PageCache = {};
      data.forEach((r: any) => { map[r.slug] = (r.sections ?? {}) as Sections; });
      setPages(map);
      if (isAdmin) setLoadedForAdmin(true);
      writeCache("pages", map);
    };
    void load();


    // Realtime only for admins: public visitors don't keep a websocket open.
    if (!isAdmin) return () => { active = false; };
    const ch = supabase
      .channel("pages-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "pages" }, (payload: any) => {
        const row = payload.new ?? payload.old;
        if (!row?.slug) return;
        setPages((p) => {
          const next = { ...p, [row.slug]: (payload.new?.sections ?? {}) as Sections };
          writeCache("pages", next);
          return next;
        });
      })
      .subscribe();

    return () => { active = false; supabase.removeChannel(ch); };
  }, [isAdmin]);

  useEffect(() => { if (!isAdmin) setEditMode(false); }, [isAdmin]);

  // While "Modifica sito" is active, all public CMS reads bypass the cache.
  useEffect(() => { setCmsForceFresh(editMode); }, [editMode]);

  const get = useCallback(
    (slug: string, key: string, fallback: string) => {
      const v = pages[slug]?.[key];
      return v && v.length > 0 ? v : fallback;
    },
    [pages]
  );

  const saveFields = useCallback(async (slug: string, fields: Sections) => {
    pending.current++;
    setSaving(true);
    setSaveError("");
    const task = queue.current.then(async () => {
      for (let attempt = 0; attempt < 3; attempt++) {
        const { data: existing, error: readError } = await supabase.from("pages")
          .select("id, sections, updated_at").eq("slug", slug).maybeSingle();
        if (readError) throw readError;

        const sections = { ...((existing?.sections as Sections) ?? {}), ...fields };
        const { data, error } = existing
          ? await supabase.from("pages").update({ sections }).eq("id", existing.id)
              .eq("updated_at", existing.updated_at).select("id").maybeSingle()
          : await supabase.from("pages").insert({ slug, title: slug, sections }).select("id").single();
        if (error?.code === "23505" || (!error && !data)) continue;
        if (error) throw error;

        setPages((pages) => {
          const next = { ...pages, [slug]: sections };
          writeCache("pages", next);
          return next;
        });
        setSavedAt(Date.now());
        return;
      }
      throw new Error("La pagina è stata aggiornata durante il salvataggio.");
    });
    queue.current = task.catch(() => {});
    try {
      await task;
    } catch {
      const message = "Impossibile salvare la modifica nel CMS. Riprova.";
      setSaveError(message);
      throw new Error(message);
    } finally {
      pending.current--;
      if (pending.current === 0) setSaving(false);
    }
  }, []);

  const save = useCallback(async (slug: string, key: string, value: string, options?: SaveOptions) => {
    try {
      await saveFields(slug, { [key]: value });
    } catch (reason) {
      if (options?.reportErrors) throw reason;
    }
  }, [saveFields]);

  const openMediaPicker = useCallback((cb: (url: string) => void) => {
    pickerCb.current = cb;
    setPickerOpen(true);
  }, []);

  return (
    <EditCtx.Provider value={{ editMode, setEditMode, pages, get, save, saveFields, ready: loadedForAdmin, loadError, saveError, saving, savedAt, openMediaPicker }}>
      {children}
      {isAdmin && <EditModeBar />}
      <MediaPicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        onSelect={(url) => { pickerCb.current?.(url); pickerCb.current = null; }}
      />
    </EditCtx.Provider>
  );
}

export function useEditableContent() {
  const c = useContext(EditCtx);
  if (!c) throw new Error("useEditableContent must be used within EditableContentProvider");
  return c;
}

export function usePageContent(slug: string) {
  const { get, save, editMode } = useEditableContent();
  return {
    editMode,
    t: (key: string, fallback: string) => get(slug, key, fallback),
    set: (key: string, value: string, options?: SaveOptions) => save(slug, key, value, options),
  };
}

function EditModeBar() {
  const { editMode, setEditMode, saving, saveError, savedAt } = useEditableContent();
  const { pathname } = useLocation();
  const [justSaved, setJustSaved] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);

  useEffect(() => {
    if (!savedAt) return;
    setJustSaved(true);
    const t = setTimeout(() => setJustSaved(false), 1500);
    return () => clearTimeout(t);
  }, [savedAt]);

  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      <div className="fixed bottom-5 right-5 z-[100] flex max-w-[calc(100%-2.5rem)] flex-wrap items-center justify-end gap-2">
        {editMode && (
          <>
            <div className="bg-background border border-border shadow-lg px-3 py-2 text-xs flex items-center gap-2">
              {saving ? (
                <><Save className="h-3.5 w-3.5 animate-pulse text-brand" /> Salvataggio…</>
              ) : saveError ? (
                <span role="alert" className="text-destructive">{saveError}</span>
              ) : justSaved ? (
                <><Check className="h-3.5 w-3.5 text-green-600" /> Salvato</>
              ) : (
                <span className="text-muted-foreground">Clicca testi e immagini per modificarli</span>
              )}
            </div>
            <button
              onClick={() => setThemeOpen(!themeOpen)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium shadow-lg bg-background border border-border hover:bg-muted"
            >
              <Palette className="h-4 w-4" /> Tema
            </button>
          </>
        )}
        <button
          onClick={() => setEditMode(!editMode)}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium shadow-lg transition-colors ${
            editMode ? "bg-gold text-brand-deep" : "bg-brand text-brand-foreground hover:bg-brand-deep"
          }`}
        >
          {editMode ? <><Eye className="h-4 w-4" /> Esci modifica</> : <><Pencil className="h-4 w-4" /> Modifica sito</>}
        </button>
      </div>
      {editMode && themeOpen && <ThemeQuickPanel onClose={() => setThemeOpen(false)} />}
    </>
  );
}

/* ---------- Theme quick edit panel ---------- */

const THEME_FIELDS: { key: string; label: string; defaultHex: string }[] = [
  { key: "brand", label: "Principale", defaultHex: "#163b67" },
  { key: "brandDeep", label: "Blu scuro", defaultHex: "#0f1b3d" },
  { key: "brandSoft", label: "Sfondo soft", defaultHex: "#eef2fb" },
  { key: "gold", label: "Accento oro", defaultHex: "#c9a84c" },
  { key: "background", label: "Sfondo", defaultHex: "#ffffff" },
  { key: "foreground", label: "Testo", defaultHex: "#0f172a" },
];

function ThemeQuickPanel({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const [theme, setTheme] = useState<Record<string, string>>({});
  const [active, setActive] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.from("site_settings").select("key,value").eq("key", "theme").maybeSingle().then(({ data }) => {
      if (data?.value) setTheme(data.value as any);
    });
  }, []);

  // Live preview as user picks
  useEffect(() => {
    const map: Record<string, string> = {
      brand: "--brand", brandDeep: "--brand-deep", brandSoft: "--brand-soft",
      gold: "--gold", background: "--background", foreground: "--foreground",
    };
    Object.entries(theme).forEach(([k, v]) => {
      const cssVar = map[k];
      if (cssVar && v) document.documentElement.style.setProperty(cssVar, v);
    });
    if (theme.brand) document.documentElement.style.setProperty("--primary", theme.brand);
  }, [theme]);

  async function save() {
    setSaving(true);
    await supabase.from("site_settings").upsert({ key: "theme", value: theme }, { onConflict: "key" });
    qc.invalidateQueries({ queryKey: ["site_settings"] });
    setSaving(false);
    onClose();
  }

  return (
    <div className="fixed bottom-24 right-5 z-[101] bg-background border border-border shadow-2xl p-5 w-[340px]">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-display text-lg text-brand-deep">Palette colori</h3>
        <button onClick={onClose} className="text-xs text-muted-foreground">Chiudi</button>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {THEME_FIELDS.map((f) => {
          const value = theme[f.key] || f.defaultHex;
          const open = active === f.key;
          return (
            <div key={f.key} className="relative">
              <label className="text-[10px] uppercase tracking-wider text-muted-foreground">{f.label}</label>
              <button
                type="button"
                onClick={() => setActive(open ? null : f.key)}
                className="mt-1 w-full flex items-center gap-2 border border-input p-1.5 hover:border-brand"
              >
                <span className="h-6 w-6 border border-border" style={{ background: value }} />
                <span className="text-[11px] font-mono truncate">{value}</span>
              </button>
              {open && (
                <div className="absolute z-30 mt-1 bg-background border border-border p-2 shadow-lg">
                  <HexColorPicker color={value} onChange={(c) => setTheme((t) => ({ ...t, [f.key]: c }))} />
                </div>
              )}
            </div>
          );
        })}
      </div>
      <button
        onClick={save}
        disabled={saving}
        className="mt-4 w-full bg-brand text-brand-foreground py-2 text-sm font-medium hover:bg-brand-deep disabled:opacity-50"
      >
        {saving ? "Salvataggio…" : "Salva e pubblica"}
      </button>
    </div>
  );
}

/* ---------- Inline editable text ---------- */

type EditableProps = {
  slug: string;
  k: string;
  as?: React.ElementType;
  multiline?: boolean;
  className?: string;
  children: string;
};

export function Editable({ slug, k, as = "span", multiline = false, className, children }: EditableProps) {
  const { editMode, get, save } = useEditableContent();
  const value = get(slug, k, children);
  const ref = useRef<HTMLElement>(null);
  const lastSaved = useRef<string>(value);

  useEffect(() => {
    if (!ref.current) return;
    if (document.activeElement === ref.current) return;
    if (ref.current.innerText !== value) ref.current.innerText = value;
    lastSaved.current = value;
  }, [value]);

  const Tag = as as any;

  if (!editMode) return <Tag className={className}>{value}</Tag>;

  return (
    <Tag
      ref={ref as any}
      contentEditable
      suppressContentEditableWarning
      data-editable
      className={`${className ?? ""} outline-none ring-1 ring-dashed ring-brand/50 hover:ring-brand focus:ring-2 focus:ring-brand rounded-sm px-1 -mx-1 cursor-text`}
      onClick={(e: any) => { e.preventDefault(); e.stopPropagation(); }}
      onMouseDown={(e: any) => { e.stopPropagation(); }}
      onBlur={async (e: React.FocusEvent<HTMLElement>) => {
        const field = e.currentTarget;
        const next = field.innerText.replace(/^\n+|\n+$/g, "");
        if (next === lastSaved.current) return;
        try {
          await save(slug, k, next, { reportErrors: true });
          lastSaved.current = next;
        } catch {
          if (field.innerText === next) field.innerText = lastSaved.current;
        }
      }}
      onKeyDown={(e: any) => {
        if (!multiline && e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); }
        if (e.key === "Escape") { e.currentTarget.innerText = lastSaved.current; e.currentTarget.blur(); }
      }}
    >
      {value}
    </Tag>
  );
}

/* ---------- Inline editable image ---------- */

type EditableImageProps = {
  slug: string;
  k: string;
  src: string; // fallback
  alt?: string;
  className?: string;
  loading?: "lazy" | "eager";
};

export function EditableImage({ slug, k, src, alt = "", className, loading = "lazy" }: EditableImageProps) {
  const { editMode, get, save, openMediaPicker } = useEditableContent();
  const value = get(slug, k, src);

  if (!editMode) return <img src={value} alt={alt} loading={loading} className={className} />;

  return (
    <div
      className="relative group ring-1 ring-dashed ring-brand/50 hover:ring-brand"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <img src={value} alt={alt} loading={loading} className={`${className ?? ""} pointer-events-none`} />
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          openMediaPicker((url) => void save(slug, k, url));
        }}
        onMouseDown={(e) => e.stopPropagation()}
        className="absolute inset-0 z-20 grid place-items-center bg-brand-deep/35 group-hover:bg-brand-deep/60 transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center gap-2 bg-background text-brand-deep px-4 py-2 text-sm font-medium shadow-lg">
          <ImageIcon className="h-4 w-4" /> Cambia immagine
        </span>
      </button>
    </div>
  );
}

/* ---------- Inline editable link (href) ---------- */

type EditableLinkProps = {
  slug: string;
  k: string;
  href: string; // fallback
  className?: string;
  children: ReactNode;
};

export function EditableLink({ slug, k, href, className, children }: EditableLinkProps) {
  const { editMode, get, save } = useEditableContent();
  const value = get(slug, k, href);
  const isExternal = /^(https?:)?\/\//i.test(value) || value.startsWith("mailto:") || value.startsWith("tel:");

  const editButton = editMode ? (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const next = window.prompt("Modifica link (URL o percorso interno, es. /orientamento):", value);
        if (next !== null && next.trim() !== value) void save(slug, k, next.trim());
      }}
      title={`Link attuale: ${value}`}
      className="absolute -top-2 -right-2 z-10 bg-gold text-brand-deep p-1 shadow rounded-full"
    >
      <Link2 className="h-3 w-3" />
    </button>
  ) : null;

  if (isExternal) {
    return (
      <span className={editMode ? "relative inline-block" : "contents"}>
        <a href={value} target={value.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={className}>
          {children}
        </a>
        {editButton}
      </span>
    );
  }

  return (
    <span className={editMode ? "relative inline-block" : "contents"}>
      <Link to={value} className={className}>{children}</Link>
      {editButton}
    </span>
  );
}

