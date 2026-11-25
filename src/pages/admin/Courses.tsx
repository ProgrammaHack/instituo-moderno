import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Trash2, ArrowUp, ArrowDown, Save, Image as ImageIcon, ChevronDown, ChevronRight, Copy, Move } from "lucide-react";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { indirizziTriennale } from "@/data/programmi";
import masterFallback from "@/assets/offerta/master.jpg";
import { COURSE_ICON_NAMES, CourseIcon } from "@/lib/courseIcons";

const KEYWORDS: Record<string, [number, number]> = {
  center: [50, 50],
  top: [50, 0],
  bottom: [50, 100],
  left: [0, 50],
  right: [100, 50],
  "left top": [0, 0], "top left": [0, 0],
  "right top": [100, 0], "top right": [100, 0],
  "left bottom": [0, 100], "bottom left": [0, 100],
  "right bottom": [100, 100], "bottom right": [100, 100],
};

function parsePosition(pos: string): [number, number] {
  const key = pos.trim().toLowerCase();
  if (KEYWORDS[key]) return KEYWORDS[key];
  const parts = key.split(/\s+/);
  const toNum = (p: string, fallback: number) => {
    const m = p.match(/^(-?\d+(?:\.\d+)?)%$/);
    return m ? Math.max(0, Math.min(100, parseFloat(m[1]))) : fallback;
  };
  if (parts.length === 2) return [toNum(parts[0], 50), toNum(parts[1], 50)];
  if (parts.length === 1) return [toNum(parts[0], 50), 50];
  return [50, 50];
}

function DraggableImagePosition({
  src,
  position,
  onChange,
}: {
  src: string;
  position: string;
  onChange: (next: string) => void;
}) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [local, setLocal] = useState<[number, number] | null>(null);
  const [x, y] = local ?? parsePosition(position);

  function updateFromEvent(e: React.PointerEvent) {
    const box = boxRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setLocal([Math.round(px * 100), Math.round(py * 100)]);
  }

  return (
    <div
      ref={boxRef}
      onPointerDown={(e) => {
        (e.target as Element).setPointerCapture(e.pointerId);
        setDragging(true);
        updateFromEvent(e);
      }}
      onPointerMove={(e) => {
        if (!dragging) return;
        updateFromEvent(e);
      }}
      onPointerUp={(e) => {
        if (!dragging) return;
        setDragging(false);
        (e.target as Element).releasePointerCapture(e.pointerId);
        if (local) {
          onChange(`${local[0]}% ${local[1]}%`);
          setLocal(null);
        }
      }}
      className="relative h-24 w-32 border border-border overflow-hidden cursor-move select-none touch-none bg-muted"
      title="Trascina per scegliere la porzione visibile"
    >
      <img
        src={src}
        alt=""
        draggable={false}
        style={{ objectPosition: `${x}% ${y}%` }}
        className="h-full w-full object-cover pointer-events-none"
      />
      <div
        className="absolute h-5 w-5 -mt-2.5 -ml-2.5 rounded-full border-2 border-white shadow-md bg-brand/80 pointer-events-none flex items-center justify-center"
        style={{ left: `${x}%`, top: `${y}%` }}
      >
        <Move className="h-2.5 w-2.5 text-white" />
      </div>
      <div className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[9px] text-center py-0.5 pointer-events-none">
        {x}% · {y}%
      </div>
    </div>
  );
}


function isBrokenImageUrl(u: string | null | undefined) {
  return !u || u.startsWith("/__l5e/");
}
function resolveCourseImage(c: { category: string; slug: string | null; image_url: string | null }) {
  if (!isBrokenImageUrl(c.image_url)) return c.image_url;
  if (c.category === "triennale" && c.slug) {
    const src = indirizziTriennale.find((i) => i.slug === c.slug);
    if (src?.img) return src.img as unknown as string;
  }
  if (c.category === "master") return masterFallback as unknown as string;
  return c.image_url;
}

type Materia = { nome: string; ssd?: string; cfu: number };
type Anno = { anno: string; materie: Materia[] };
type Module = { icon?: string; title: string; description?: string };

type Course = {
  id: string;
  category: string;
  slug: string | null;
  title: string;
  subtitle: string | null;
  description: string | null;
  long_description: string | null;
  image_url: string | null;
  image_position: string | null;
  badge: string | null;
  hours_badge: string | null;
  hero_badge_left: string | null;
  hero_badge_modules_label: string | null;
  hero_badge_tirocinio: string | null;
  items: string[];
  outcomes: string[];
  plan: Anno[];
  modules: Module[];
  tirocinio_title: string | null;
  tirocinio_items: string[];
  tirocinio_eyebrow: string | null;
  tirocinio_badge: string | null;
  intro_title: string | null;
  intro_icon: string | null;
  icon: string;
  cta_title: string | null;
  cta_text: string | null;
  sort_order: number;
  active: boolean;
};

const CATEGORIES = [
  { value: "certificazioni", label: "Certificazioni e altri corsi" },
  { value: "triennale", label: "Triennale — Indirizzo" },
  { value: "master", label: "Master e alta formazione" },
];

const ICONS = COURSE_ICON_NAMES;

function slugify(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
}

export default function AdminCourses() {
  const qc = useQueryClient();
  const [saving, setSaving] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [pickerFor, setPickerFor] = useState<string | null>(null);

  const { data } = useQuery({
    queryKey: ["admin", "courses"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("courses" as any)
        .select("*")
        .order("category", { ascending: true })
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return (data ?? []) as unknown as Course[];
    },
  });

  function refresh() {
    qc.invalidateQueries({ queryKey: ["admin", "courses"] });
    qc.invalidateQueries({ queryKey: ["cms", "courses", "certificazioni"] });
    qc.invalidateQueries({ queryKey: ["cms", "courses", "triennale"] });
    qc.invalidateQueries({ queryKey: ["cms", "courses", "master"] });
  }

  async function add() {
    const max = (data ?? []).reduce((m, c) => Math.max(m, c.sort_order), 0);
    await supabase.from("courses" as any).insert({
      title: "Nuovo corso",
      category: "master",
      icon: "GraduationCap",
      items: [],
      outcomes: [],
      plan: [],
      sort_order: max + 10,
      active: true,
    } as any);
    refresh();
  }

  async function update(id: string, patch: Partial<Course>) {
    setSaving(id);
    await supabase.from("courses" as any).update(patch as any).eq("id", id);
    setSaving(null);
    refresh();
  }

  async function remove(c: Course) {
    if (!confirm(`Eliminare "${c.title}"?`)) return;
    await supabase.from("courses" as any).delete().eq("id", c.id);
    refresh();
  }

  async function duplicate(c: Course) {
    const max = (data ?? []).reduce((m, x) => Math.max(m, x.sort_order), 0);
    const baseSlug = c.slug ? `${c.slug}-copia` : null;
    const existingSlugs = new Set((data ?? []).map((x) => x.slug).filter(Boolean) as string[]);
    let newSlug = baseSlug;
    if (newSlug) {
      let i = 2;
      while (existingSlugs.has(newSlug)) { newSlug = `${baseSlug}-${i++}`; }
    }
    const clone = <T,>(v: T): T => (v == null ? v : JSON.parse(JSON.stringify(v)));
    // Fallback: per i triennali storici i contenuti vivono in programmi.ts, non nel DB
    const src = c.category === "triennale" && c.slug
      ? indirizziTriennale.find((i) => i.slug === c.slug)
      : undefined;
    const planFromDb: Anno[] = Array.isArray(c.plan) ? c.plan : [];
    const sourcePlan: Anno[] = planFromDb.length > 0
      ? planFromDb
      : src ? src.pianoStudi.map((a) => ({ anno: a.anno, materie: a.materie })) : [];
    const sourceOutcomes = (c.outcomes && c.outcomes.length > 0) ? c.outcomes : (src?.sbocchi ?? []);
    const sourceDescription = c.description ?? src?.sottotitolo ?? null;
    const sourceLong = c.long_description ?? src?.descrizione ?? null;
    const { data: inserted } = await supabase.from("courses" as any).insert({
      title: `${c.title} (copia)`,
      category: c.category,
      slug: newSlug,
      subtitle: c.subtitle ?? src?.sottotitolo ?? null,
      description: sourceDescription,
      long_description: sourceLong,
      image_url: resolveCourseImage(c),
      image_position: c.image_position,
      badge: c.badge,
      hours_badge: c.hours_badge,
      hero_badge_left: c.hero_badge_left,
      hero_badge_modules_label: c.hero_badge_modules_label,
      hero_badge_tirocinio: c.hero_badge_tirocinio,
      items: clone(c.items ?? []),
      outcomes: clone(sourceOutcomes),
      plan: clone(sourcePlan),
      modules: clone(c.modules ?? []),
      tirocinio_title: c.tirocinio_title,
      tirocinio_eyebrow: c.tirocinio_eyebrow,
      tirocinio_badge: c.tirocinio_badge,
      tirocinio_items: clone(c.tirocinio_items ?? []),
      intro_title: c.intro_title,
      intro_icon: c.intro_icon,
      icon: c.icon,
      cta_title: c.cta_title,
      cta_text: c.cta_text,
      sort_order: max + 10,
      active: false,
    } as any).select("id").single() as any;
    refresh();
    if (inserted?.id) setExpanded((s) => ({ ...s, [inserted.id]: true }));
  }

  async function move(c: Course, dir: -1 | 1) {
    const list = (data ?? []).filter((x) => x.category === c.category);
    const idx = list.findIndex((x) => x.id === c.id);
    const swap = list[idx + dir];
    if (!swap) return;
    await Promise.all([
      supabase.from("courses" as any).update({ sort_order: swap.sort_order }).eq("id", c.id),
      supabase.from("courses" as any).update({ sort_order: c.sort_order }).eq("id", swap.id),
    ]);
    refresh();
  }

  function updatePlan(c: Course, plan: Anno[]) {
    update(c.id, { plan } as any);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-display text-brand-deep">Corsi, Triennale & Master</h1>
          <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
            Gestisci indirizzi triennali, Master, Alta Formazione e certificazioni. Modifica immagine, testi,
            piano di studi e sbocchi professionali. I nuovi corsi appariranno automaticamente sulle rispettive pagine pubbliche.
          </p>
        </div>
        <button onClick={add} className="inline-flex items-center gap-2 bg-brand text-brand-foreground px-4 py-2 text-sm">
          <Plus className="h-4 w-4" /> Aggiungi corso
        </button>
      </div>

      <div className="space-y-3">
        {(data ?? []).map((c, i) => {
          const isOpen = expanded[c.id];
          return (
            <div key={c.id} className="bg-background border border-border">
              <div className="p-4 grid md:grid-cols-[auto_1fr_auto] gap-4 items-start">
                <button
                  onClick={() => setExpanded((s) => ({ ...s, [c.id]: !s[c.id] }))}
                  className="p-1.5 hover:bg-muted mt-1"
                  title={isOpen ? "Chiudi" : "Espandi"}
                >
                  {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </button>

                <div className="grid gap-2 min-w-0">
                  <div className="grid md:grid-cols-[2fr_1fr_1fr] gap-2">
                    <input
                      className="border border-input px-3 py-2 text-sm"
                      value={c.title}
                      onChange={(e) => update(c.id, { title: e.target.value })}
                      placeholder="Titolo"
                    />
                    <select
                      className="border border-input px-3 py-2 text-sm bg-background"
                      value={c.category}
                      onChange={(e) => update(c.id, { category: e.target.value })}
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat.value} value={cat.value}>{cat.label}</option>
                      ))}
                    </select>
                    <select
                      className="border border-input px-3 py-2 text-sm bg-background"
                      value={c.icon}
                      onChange={(e) => update(c.id, { icon: e.target.value })}
                    >
                      {ICONS.map((ic) => (
                        <option key={ic} value={ic}>{ic}</option>
                      ))}
                    </select>
                  </div>
                  <input
                    className="border border-input px-3 py-2 text-sm"
                    value={c.subtitle ?? ""}
                    onChange={(e) => update(c.id, { subtitle: e.target.value })}
                    placeholder="Sottotitolo"
                  />
                  <div className="flex items-center gap-4 pt-1 text-xs">
                    <label className="flex items-center gap-2 text-muted-foreground">
                      <input
                        type="checkbox"
                        checked={c.active}
                        onChange={(e) => update(c.id, { active: e.target.checked })}
                      />
                      Visibile sul sito
                    </label>
                    {saving === c.id && (
                      <span className="text-brand inline-flex items-center gap-1">
                        <Save className="h-3 w-3 animate-pulse" /> Salvato
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-1 items-end">
                  <button onClick={() => move(c, -1)} disabled={i === 0} className="p-1.5 hover:bg-muted disabled:opacity-30">
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button onClick={() => move(c, 1)} disabled={i === (data?.length ?? 0) - 1} className="p-1.5 hover:bg-muted disabled:opacity-30">
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button onClick={() => duplicate(c)} className="p-1.5 hover:bg-muted text-brand" title="Duplica corso">
                    <Copy className="h-4 w-4" />
                  </button>
                  <button onClick={() => remove(c)} className="p-1.5 hover:bg-muted text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className={`border-t border-border p-4 grid gap-6 bg-muted/20 ${c.category === "certificazioni" ? "md:grid-cols-1" : "md:grid-cols-2"}`}>
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs uppercase tracking-wider text-muted-foreground">Slug URL</label>
                      <div className="flex gap-2 mt-1">
                        <input
                          className="border border-input px-3 py-2 text-sm flex-1"
                          value={c.slug ?? ""}
                          onChange={(e) => update(c.id, { slug: e.target.value })}
                          placeholder="es. master-fashion-design"
                        />
                        <button
                          type="button"
                          onClick={() => update(c.id, { slug: slugify(c.title) })}
                          className="text-xs px-3 border border-input hover:bg-muted"
                        >
                          Genera
                        </button>
                      </div>
                      {c.slug && (c.category === "triennale" || c.category === "master") && (
                        <div className="text-[11px] text-muted-foreground mt-1">
                          URL: /offerta-formativa/{c.category}/c/{c.slug}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="text-xs uppercase tracking-wider text-muted-foreground">Badge (etichetta)</label>
                      <input
                        className="border border-input px-3 py-2 text-sm w-full mt-1"
                        value={c.badge ?? ""}
                        onChange={(e) => update(c.id, { badge: e.target.value })}
                        placeholder="es. Master · 12 mesi"
                      />
                    </div>

                    <div>
                      <label className="text-xs uppercase tracking-wider text-muted-foreground">Badge ore (hero)</label>
                      <input
                        className="border border-input px-3 py-2 text-sm w-full mt-1"
                        value={c.hours_badge ?? ""}
                        onChange={(e) => update(c.id, { hours_badge: e.target.value })}
                        placeholder="es. 350 Ore"
                      />
                    </div>

                    <div>
                      <label className="text-xs uppercase tracking-wider text-muted-foreground">Immagine</label>
                      {(() => {
                        const effective = resolveCourseImage(c);
                        const isFallback = !c.image_url && !!effective;
                        const pos = c.image_position ?? "center";
                        return (
                          <div className="flex gap-3 mt-1 items-start">
                            {effective ? (
                              <DraggableImagePosition
                                src={effective}
                                position={pos}
                                onChange={(next) => update(c.id, { image_position: next } as any)}
                              />
                            ) : (
                              <div className="h-24 w-32 bg-muted flex items-center justify-center text-muted-foreground border border-border">
                                <ImageIcon className="h-6 w-6" />
                              </div>
                            )}
                            <div className="flex flex-col gap-1">
                              {isFallback && (
                                <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                                  Immagine predefinita del sito
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() => setPickerFor(c.id)}
                                className="text-xs px-3 py-1.5 border border-input hover:bg-muted"
                              >
                                {effective ? "Cambia" : "Scegli immagine"}
                              </button>
                              {c.image_url && (
                                <button
                                  type="button"
                                  onClick={() => update(c.id, { image_url: null })}
                                  className="text-xs px-3 py-1.5 text-destructive hover:bg-muted"
                                >
                                  Rimuovi (torna a predefinita)
                                </button>
                              )}
                              {effective && (
                                <>
                                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground mt-2">
                                    Porzione visibile
                                  </span>
                                  <span className="text-[10px] text-muted-foreground max-w-[11rem] leading-tight">
                                    Trascina sull'anteprima per scegliere la parte della foto da mostrare nella card.
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => update(c.id, { image_position: "center" } as any)}
                                    className="text-xs px-3 py-1.5 border border-input hover:bg-muted mt-1"
                                  >
                                    Ripristina centro
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })()}
                    </div>



                    <div>
                      <label className="text-xs uppercase tracking-wider text-muted-foreground">Descrizione breve (card)</label>
                      <textarea
                        className="border border-input px-3 py-2 text-sm w-full min-h-[70px] mt-1"
                        value={c.description ?? ""}
                        onChange={(e) => update(c.id, { description: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="text-xs uppercase tracking-wider text-muted-foreground">
                        {c.category === "certificazioni" ? "Informazioni dettagliate del corso" : "Descrizione estesa (pagina dettaglio)"}
                      </label>
                      <textarea
                        className="border border-input px-3 py-2 text-sm w-full min-h-[140px] mt-1"
                        value={c.long_description ?? ""}
                        onChange={(e) => update(c.id, { long_description: e.target.value })}
                        placeholder={c.category === "certificazioni" ? "Contenuti, obiettivi, modalità, durata, prezzo, requisiti…" : ""}
                      />
                    </div>

                    <div>
                      <label className="text-xs uppercase tracking-wider text-muted-foreground">
                        {c.category === "certificazioni" ? "Voci / certificazioni incluse" : "Contenuti / voci elenco"}
                      </label>
                      <input
                        className="border border-input px-3 py-2 text-sm w-full mt-1"
                        value={(c.items ?? []).join(", ")}
                        onChange={(e) =>
                          update(c.id, {
                            items: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                          })
                        }
                        placeholder="Voci separate da virgola"
                      />
                    </div>

                    {c.category !== "certificazioni" && (
                      <div>
                        <label className="text-xs uppercase tracking-wider text-muted-foreground">Sbocchi professionali</label>
                        <textarea
                          className="border border-input px-3 py-2 text-sm w-full min-h-[90px] mt-1"
                          value={(c.outcomes ?? []).join("\n")}
                          onChange={(e) =>
                            update(c.id, {
                              outcomes: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
                            })
                          }
                          placeholder="Uno per riga"
                        />
                      </div>
                    )}
                  </div>

                  {c.category === "triennale" && (
                    <PlanEditor course={c} onChange={(plan) => updatePlan(c, plan)} />
                  )}

                  {c.category === "master" && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-[1fr_180px] gap-2">
                        <div>
                          <label className="text-xs uppercase tracking-wider text-muted-foreground">Titolo introduzione</label>
                          <input
                            className="border border-input px-3 py-2 text-sm w-full mt-1"
                            value={c.intro_title ?? ""}
                            onChange={(e) => update(c.id, { intro_title: e.target.value } as any)}
                            placeholder="es. Diventa un maestro del doppiaggio."
                          />
                        </div>
                        <div>
                          <label className="text-xs uppercase tracking-wider text-muted-foreground">Icona intro</label>
                          <IconSelect
                            value={c.intro_icon ?? ""}
                            onChange={(v) => update(c.id, { intro_icon: v } as any)}
                          />
                        </div>
                      </div>

                      <ModulesEditor
                        modules={c.modules ?? []}
                        onChange={(modules) => update(c.id, { modules } as any)}
                      />

                      <div>
                        <label className="text-xs uppercase tracking-wider text-muted-foreground">Titolo sezione tirocinio</label>
                        <input
                          className="border border-input px-3 py-2 text-sm w-full mt-1"
                          value={c.tirocinio_title ?? ""}
                          onChange={(e) => update(c.id, { tirocinio_title: e.target.value } as any)}
                          placeholder="es. Sale di doppiaggio reali."
                        />
                      </div>
                      <div>
                        <label className="text-xs uppercase tracking-wider text-muted-foreground">Voci tirocinio (una per riga)</label>
                        <textarea
                          className="border border-input px-3 py-2 text-sm w-full min-h-[110px] mt-1"
                          value={(c.tirocinio_items ?? []).join("\n")}
                          onChange={(e) =>
                            update(c.id, {
                              tirocinio_items: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
                            } as any)
                          }
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
        {(data ?? []).length === 0 && (
          <div className="text-sm text-muted-foreground text-center py-12 border border-dashed">
            Nessun corso. Aggiungi la prima voce per iniziare.
          </div>
        )}
      </div>

      <MediaPicker
        open={!!pickerFor}
        onOpenChange={(v) => !v && setPickerFor(null)}
        onSelect={(url) => {
          if (pickerFor) update(pickerFor, { image_url: url });
          setPickerFor(null);
        }}
      />
    </div>
  );
}

function PlanEditor({ course, onChange }: { course: Course; onChange: (plan: Anno[]) => void }) {
  const plan = Array.isArray(course.plan) ? course.plan : [];

  function addYear() {
    onChange([...plan, { anno: `Anno ${plan.length + 1}`, materie: [] }]);
  }
  function updateYear(idx: number, patch: Partial<Anno>) {
    onChange(plan.map((y, i) => (i === idx ? { ...y, ...patch } : y)));
  }
  function removeYear(idx: number) {
    onChange(plan.filter((_, i) => i !== idx));
  }
  function addMateria(idx: number) {
    updateYear(idx, { materie: [...(plan[idx].materie ?? []), { nome: "", cfu: 6 }] });
  }
  function updateMateria(y: number, m: number, patch: Partial<Materia>) {
    const materie = (plan[y].materie ?? []).map((mm, i) => (i === m ? { ...mm, ...patch } : mm));
    updateYear(y, { materie });
  }
  function removeMateria(y: number, m: number) {
    updateYear(y, { materie: (plan[y].materie ?? []).filter((_, i) => i !== m) });
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <label className="text-xs uppercase tracking-wider text-muted-foreground">Piano di studi</label>
        <button onClick={addYear} className="text-xs px-3 py-1.5 border border-input hover:bg-muted inline-flex items-center gap-1">
          <Plus className="h-3 w-3" /> Anno
        </button>
      </div>
      <div className="space-y-3">
        {plan.map((y, yi) => {
          const tot = (y.materie ?? []).reduce((s, m) => s + (Number(m.cfu) || 0), 0);
          return (
            <div key={yi} className="border border-border bg-background p-3">
              <div className="flex gap-2 items-center mb-2">
                <input
                  className="border border-input px-2 py-1 text-sm flex-1"
                  value={y.anno}
                  onChange={(e) => updateYear(yi, { anno: e.target.value })}
                  placeholder="Nome anno"
                />
                <span className="text-xs text-brand font-semibold">{tot} CFU</span>
                <button onClick={() => removeYear(yi)} className="p-1 text-destructive hover:bg-muted">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="space-y-1.5">
                {(y.materie ?? []).map((m, mi) => (
                  <div key={mi} className="grid grid-cols-[1fr_100px_60px_auto] gap-1.5">
                    <input
                      className="border border-input px-2 py-1 text-xs"
                      value={m.nome}
                      onChange={(e) => updateMateria(yi, mi, { nome: e.target.value })}
                      placeholder="Materia"
                    />
                    <input
                      className="border border-input px-2 py-1 text-xs"
                      value={m.ssd ?? ""}
                      onChange={(e) => updateMateria(yi, mi, { ssd: e.target.value })}
                      placeholder="SSD"
                    />
                    <input
                      type="number"
                      className="border border-input px-2 py-1 text-xs"
                      value={m.cfu}
                      onChange={(e) => updateMateria(yi, mi, { cfu: Number(e.target.value) || 0 })}
                    />
                    <button onClick={() => removeMateria(yi, mi)} className="p-1 text-destructive hover:bg-muted">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                <button onClick={() => addMateria(yi)} className="text-xs text-brand hover:underline inline-flex items-center gap-1 mt-1">
                  <Plus className="h-3 w-3" /> Aggiungi materia
                </button>
              </div>
            </div>
          );
        })}
        {plan.length === 0 && (
          <div className="text-xs text-muted-foreground italic border border-dashed p-4 text-center">
            Nessun anno. Aggiungi il primo anno del piano di studi.
          </div>
        )}
      </div>
    </div>
  );
}

function IconSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex gap-2 mt-1 items-center">
      <div className="border border-input bg-background w-10 h-10 flex items-center justify-center shrink-0">
        <CourseIcon name={value} className="h-5 w-5 text-brand" strokeWidth={1.4} />
      </div>
      <select
        className="border border-input px-2 py-2 text-sm bg-background flex-1"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">— Nessuna —</option>
        {ICONS.map((ic) => (
          <option key={ic} value={ic}>{ic}</option>
        ))}
      </select>
    </div>
  );
}

function ModulesEditor({ modules, onChange }: { modules: Module[]; onChange: (m: Module[]) => void }) {
  function addMod() {
    onChange([...modules, { icon: "BookOpen", title: "Nuovo modulo", description: "" }]);
  }
  function updateMod(idx: number, patch: Partial<Module>) {
    onChange(modules.map((m, i) => (i === idx ? { ...m, ...patch } : m)));
  }
  function removeMod(idx: number) {
    onChange(modules.filter((_, i) => i !== idx));
  }
  function move(idx: number, dir: -1 | 1) {
    const j = idx + dir;
    if (j < 0 || j >= modules.length) return;
    const next = [...modules];
    [next[idx], next[j]] = [next[j], next[idx]];
    onChange(next);
  }
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-xs uppercase tracking-wider text-muted-foreground">Moduli (Cosa imparerai)</label>
        <button onClick={addMod} className="text-xs px-3 py-1.5 border border-input hover:bg-muted inline-flex items-center gap-1">
          <Plus className="h-3 w-3" /> Modulo
        </button>
      </div>
      <div className="space-y-2">
        {modules.map((m, i) => (
          <div key={i} className="border border-border bg-background p-3 space-y-2">
            <div className="grid grid-cols-[180px_1fr_auto] gap-2 items-start">
              <IconSelect value={m.icon ?? ""} onChange={(v) => updateMod(i, { icon: v })} />
              <input
                className="border border-input px-2 py-2 text-sm mt-1"
                value={m.title}
                onChange={(e) => updateMod(i, { title: e.target.value })}
                placeholder="Titolo modulo"
              />
              <div className="flex flex-col gap-1 mt-1">
                <button onClick={() => move(i, -1)} disabled={i === 0} className="p-1 hover:bg-muted disabled:opacity-30">
                  <ArrowUp className="h-3 w-3" />
                </button>
                <button onClick={() => move(i, 1)} disabled={i === modules.length - 1} className="p-1 hover:bg-muted disabled:opacity-30">
                  <ArrowDown className="h-3 w-3" />
                </button>
                <button onClick={() => removeMod(i)} className="p-1 text-destructive hover:bg-muted">
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
            <textarea
              className="border border-input px-2 py-2 text-xs w-full min-h-[60px]"
              value={m.description ?? ""}
              onChange={(e) => updateMod(i, { description: e.target.value })}
              placeholder="Descrizione modulo"
            />
          </div>
        ))}
        {modules.length === 0 && (
          <div className="text-xs text-muted-foreground italic border border-dashed p-4 text-center">
            Nessun modulo. Aggiungi il primo per costruire la sezione "Cosa imparerai".
          </div>
        )}
      </div>
    </div>
  );
}

