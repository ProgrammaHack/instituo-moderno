import { Link, useParams, Navigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/Layout";
import { ArrowRight, ArrowLeft, BookOpen, Briefcase, CheckCircle2, Sparkles, Plus, X, FileDown, User } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { CourseIcon } from "@/lib/courseIcons";
import { cacheFirstList, cacheFirstOne, dropCmsCache, snapshotCourse, snapshotDipartimenti, snapshotDocenti } from "@/lib/cmsFallback";
import masterFallback from "@/assets/offerta/master.jpg";
import { indirizziTriennale } from "@/data/programmi";
import { useEditableContent } from "@/hooks/useEditableContent";
import React, { useRef, useEffect } from "react";

/* ----- Inline editable helpers bound to a course row ----- */
function useCourseSave(courseId: string) {
  const qc = useQueryClient();
  return async (patch: Record<string, any>) => {
    await supabase.from("courses" as any).update(patch as any).eq("id", courseId);
    dropCmsCache();
    qc.invalidateQueries({ queryKey: ["custom-course"] });
    qc.invalidateQueries({ queryKey: ["cms", "courses"] });
  };
}

function CourseField({
  courseId, field, value, as: Tag = "span", multiline = false, className, placeholder,
}: {
  courseId: string; field: string; value: string; as?: any;
  multiline?: boolean; className?: string; placeholder?: string;
}) {
  const { editMode } = useEditableContent();
  const save = useCourseSave(courseId);
  const ref = useRef<HTMLElement>(null);
  const last = useRef(value);
  useEffect(() => {
    if (!ref.current) return;
    if (document.activeElement === ref.current) return;
    if (ref.current.innerText !== value) ref.current.innerText = value;
    last.current = value;
  }, [value]);
  if (!editMode) return <Tag className={className}>{value || placeholder || ""}</Tag>;
  return (
    <Tag
      ref={ref as any}
      contentEditable
      suppressContentEditableWarning
      data-placeholder={placeholder}
      className={`${className ?? ""} outline-none ring-1 ring-dashed ring-brand/50 hover:ring-brand focus:ring-2 focus:ring-brand rounded-sm px-1 -mx-1 cursor-text`}
      onBlur={(e: any) => {
        const next = e.currentTarget.innerText.replace(/^\n+|\n+$/g, "");
        if (next !== last.current) { last.current = next; void save({ [field]: next || null }); }
      }}
      onKeyDown={(e: any) => {
        if (!multiline && e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); }
        if (e.key === "Escape") { e.currentTarget.innerText = last.current; e.currentTarget.blur(); }
      }}
    >
      {value || ""}
    </Tag>
  );
}

function EditableStringList({
  courseId, field, items, renderItem, addLabel = "Aggiungi voce",
}: {
  courseId: string; field: string; items: string[];
  renderItem: (val: string, i: number, editableNode: React.ReactNode, deleteBtn: React.ReactNode) => React.ReactNode;
  addLabel?: string;
}) {
  const { editMode } = useEditableContent();
  const save = useCourseSave(courseId);
  const update = (next: string[]) => save({ [field]: next });
  return (
    <>
      {items.map((val, i) => {
        const editable = (
          <InlineEditableSpan
            value={val}
            onSave={(v) => update(items.map((x, idx) => (idx === i ? v : x)).filter(Boolean))}
          />
        );
        const del = editMode ? (
          <button
            type="button"
            onClick={() => update(items.filter((_, idx) => idx !== i))}
            className="opacity-70 hover:opacity-100 text-destructive p-1"
            title="Elimina"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null;
        return <React.Fragment key={i}>{renderItem(val, i, editable, del)}</React.Fragment>;
      })}
      {editMode && (
        <li className="list-none">
          <button
            type="button"
            onClick={() => update([...items, "Nuova voce"])}
            className="inline-flex items-center gap-2 text-sm text-brand border border-dashed border-brand/60 hover:bg-brand-soft px-4 py-2"
          >
            <Plus className="h-4 w-4" /> {addLabel}
          </button>
        </li>
      )}
    </>
  );
}

function InlineEditableSpan({ value, onSave }: { value: string; onSave: (v: string) => void }) {
  const { editMode } = useEditableContent();
  const ref = useRef<HTMLSpanElement>(null);
  const last = useRef(value);
  useEffect(() => {
    if (!ref.current) return;
    if (document.activeElement === ref.current) return;
    if (ref.current.innerText !== value) ref.current.innerText = value;
    last.current = value;
  }, [value]);
  if (!editMode) return <>{value}</>;
  return (
    <span
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      className="outline-none ring-1 ring-dashed ring-brand/50 hover:ring-brand focus:ring-2 focus:ring-brand rounded-sm px-1 -mx-1 cursor-text"
      onBlur={(e) => {
        const next = e.currentTarget.innerText.replace(/^\n+|\n+$/g, "");
        if (next !== last.current) { last.current = next; onSave(next); }
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") { e.preventDefault(); (e.currentTarget as HTMLElement).blur(); }
        if (e.key === "Escape") { e.currentTarget.innerText = last.current; (e.currentTarget as HTMLElement).blur(); }
      }}
    >
      {value}
    </span>
  );
}



function resolveMasterImg(u: string | null): string {
  if (!u || (u.startsWith("/__l5e/") && !u.startsWith("/__l5e/assets-v1/"))) return masterFallback;
  return u;
}
function resolveTriennaleImg(u: string | null, slug: string | null): string | null {
  if (u && !(u.startsWith("/__l5e/") && !u.startsWith("/__l5e/assets-v1/"))) return u;
  const src = slug ? indirizziTriennale.find((i) => i.slug === slug) : null;
  return (src?.img as unknown as string) ?? null;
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
  badge: string | null;
  hours_badge: string | null;
  hero_badge_left: string | null;
  hero_badge_modules_label: string | null;
  hero_badge_tirocinio: string | null;
  items: string[] | null;
  outcomes: string[] | null;
  plan: Anno[] | null;
  modules: Module[] | null;
  tirocinio_title: string | null;
  tirocinio_items: string[] | null;
  intro_title: string | null;
  intro_icon: string | null;
  icon: string | null;
  active: boolean;
};

export default function CustomCourse({ category }: { category: "triennale" | "master" }) {
  const { slug } = useParams();
  const backHref = category === "triennale" ? "/offerta-formativa/triennale" : "/offerta-formativa/master";
  const backLabel = category === "triennale" ? "Tutti gli indirizzi triennali" : "Tutti i Master";

  const { data, isLoading } = useQuery({
    queryKey: ["custom-course", category, slug],
    staleTime: 24 * 60 * 60 * 1000,
    queryFn: (): Promise<Course | null> =>
      cacheFirstOne<Course>(
        `course:${category}:${slug}`,
        async () => {
          const { data, error } = await supabase
            .from("courses" as any)
            .select("*")
            .eq("category", category)
            .eq("slug", slug!)
            .eq("active", true)
            .maybeSingle();
          if (error) throw error;
          return (data as unknown as Course) ?? null;
        },
        () => snapshotCourse(category, slug) as Course | null,
      ),
  });

  if (isLoading) return <Layout><div className="container-x py-24 text-muted-foreground">Caricamento…</div></Layout>;
  if (!data) return <Navigate to={backHref} replace />;

  if (category === "master") return <MasterView data={data} backHref={backHref} backLabel={backLabel} />;
  return <TriennaleView data={data} backHref={backHref} backLabel={backLabel} />;
}

/* ============================ MASTER — Editorial layout ============================ */

function MasterView({ data, backHref, backLabel }: { data: Course; backHref: string; backLabel: string }) {
  const { editMode } = useEditableContent();
  const modules = Array.isArray(data.modules) ? data.modules : [];
  const tirocinioItems = data.tirocinio_items ?? [];
  const outcomes = data.outcomes ?? [];
  const items = data.items ?? [];


  return (
    <Layout>
      <Helmet>
        <title>{data.title} — SSML Gregorio VII</title>
        <meta name="description" content={data.subtitle ?? data.description ?? data.title} />
      </Helmet>

      {/* HERO — asymmetric split */}
      <section className="relative bg-brand-deep text-brand-foreground overflow-hidden">
        <div className="container-x pt-10 pb-4 relative z-10">
          <Link to={backHref} className="inline-flex items-center gap-2 text-sm text-gold link-underline">
            <ArrowLeft className="h-4 w-4" /> {backLabel}
          </Link>
        </div>
        <div className="container-x grid md:grid-cols-12 gap-10 items-end pb-20 pt-6 relative z-10">
          <div className="md:col-span-7">
            <div className="eyebrow text-gold"><span className="gold-rule" />
              <CourseField courseId={data.id} field="badge" value={data.badge ?? "Master · Post-Laurea"} />
            </div>
            <h1 className="mt-6 font-display text-5xl md:text-7xl leading-[1.02] tracking-tight">
              <CourseField courseId={data.id} field="title" value={data.title} className="block" />
            </h1>
            <p className="mt-7 font-serif text-lg md:text-xl opacity-90 max-w-2xl leading-relaxed">
              <CourseField courseId={data.id} field="subtitle" value={data.subtitle ?? ""} multiline placeholder="Sottotitolo del master" />
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-xs uppercase tracking-[0.2em] opacity-80">
              <span className="flex items-center gap-2">
                <span className="h-px w-6 bg-gold" />
                <CourseField courseId={data.id} field="hero_badge_left" value={data.hero_badge_left ?? "Post-Laurea"} className="inline" />
              </span>
              {(modules.length > 0 || editMode) && (
                <span className="flex items-center gap-1">
                  {modules.length > 0 && <span>{modules.length}</span>}
                  <CourseField courseId={data.id} field="hero_badge_modules_label" value={data.hero_badge_modules_label ?? "Moduli"} className="inline" />
                </span>
              )}
              {(data.hours_badge || editMode) && (
                <span>
                  <CourseField courseId={data.id} field="hours_badge" value={data.hours_badge ?? "350 Ore"} className="inline" />
                </span>
              )}
              {(tirocinioItems.length > 0 || editMode) && (
                <span>
                  <CourseField courseId={data.id} field="hero_badge_tirocinio" value={data.hero_badge_tirocinio ?? "Tirocinio incluso"} className="inline" />
                </span>
              )}
            </div>
          </div>
          <div className="md:col-span-5 relative">
            <div className="relative aspect-[4/5] overflow-hidden">
              <img src={resolveMasterImg(data.image_url)} alt={data.title} className="h-full w-full object-cover" />
              <div className="absolute inset-0 ring-1 ring-inset ring-gold/40" />
              <div className="absolute -bottom-3 -left-3 h-16 w-16 border-l-2 border-b-2 border-gold" />
              <div className="absolute -top-3 -right-3 h-16 w-16 border-t-2 border-r-2 border-gold" />
            </div>
          </div>

        </div>
        <div className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{ backgroundImage: "radial-gradient(circle at 20% 20%, hsl(var(--gold)) 0, transparent 50%), radial-gradient(circle at 80% 80%, hsl(var(--gold)) 0, transparent 50%)" }} />
      </section>

      {/* INTRO */}
      <section className="container-x py-24 grid md:grid-cols-12 gap-14 items-start">
        <div className="md:col-span-5 md:sticky md:top-28">
          {data.intro_icon && (
            <div className="inline-flex items-center justify-center h-14 w-14 border-2 border-gold mb-6">
              <CourseIcon name={data.intro_icon} className="h-7 w-7 text-brand" strokeWidth={1.3} />
            </div>
          )}
          <div className="eyebrow"><span className="gold-rule" />Il percorso</div>
          <h2 className="mt-4 font-display text-4xl md:text-5xl leading-[1.05] text-brand-deep">
            <CourseField courseId={data.id} field="intro_title" value={data.intro_title ?? "Un percorso su misura."} />
          </h2>
        </div>
        <div className="md:col-span-7">
          <div className="font-serif text-xl text-foreground/85 leading-[1.7] whitespace-pre-line">
            <CourseField
              courseId={data.id}
              field="long_description"
              value={data.long_description ?? data.description ?? ""}
              as="p"
              multiline
              placeholder="Descrizione estesa del master…"
            />
          </div>
        </div>
      </section>


      {/* MODULES — numbered editorial cards */}
      {modules.length > 0 && (
        <section className="bg-brand-deep text-brand-foreground py-24 relative overflow-hidden">
          <div className="container-x relative">
            <div className="flex items-end justify-between mb-14 flex-wrap gap-6">
              <div>
                <div className="eyebrow text-gold"><span className="gold-rule" />I moduli</div>
                <h2 className="mt-4 font-display text-4xl md:text-5xl">Cosa <em className="not-italic text-gold">imparerai</em>.</h2>
              </div>
              <div className="text-xs uppercase tracking-[0.25em] opacity-70">{String(modules.length).padStart(2, "0")} moduli</div>
            </div>
            <div className="grid md:grid-cols-2 gap-x-10 gap-y-14">
              {modules.map((m, i) => (
                <article key={i} className="group relative pt-8 border-t border-white/15">
                  <div className="absolute -top-5 left-0 font-display text-6xl text-gold/60 leading-none">
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <div className="flex items-start gap-5 pl-16">
                    <CourseIcon name={m.icon} className="h-9 w-9 text-gold shrink-0" strokeWidth={1.2} />
                    <div>
                      <h3 className="font-display text-2xl leading-tight">{m.title}</h3>
                      {m.description && (
                        <p className="mt-3 font-serif text-base leading-relaxed opacity-80">{m.description}</p>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CONTENTS chips */}
      {items.length > 0 && (
        <section className="container-x py-20">
          <div className="grid md:grid-cols-12 gap-10 items-start">
            <div className="md:col-span-4">
              <Sparkles className="h-8 w-8 text-gold mb-4" strokeWidth={1.3} />
              <div className="eyebrow"><span className="gold-rule" />Contenuti</div>
              <h2 className="mt-3 font-display text-3xl md:text-4xl leading-tight text-brand-deep">Aree di studio</h2>
            </div>
            <ul className="md:col-span-8 flex flex-wrap gap-2">
              {items.map((it) => (
                <li key={it} className="bg-brand-soft border-l-2 border-gold px-5 py-3 text-sm font-medium text-brand-deep">
                  {it}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* TIROCINIO — split with image */}
      {(tirocinioItems.length > 0 || editMode) && (
      <section className="bg-brand-soft py-24">

        <div className="container-x grid md:grid-cols-12 gap-14 items-center">
          <div className="md:col-span-5 order-2 md:order-1">
            <div className="relative aspect-[4/5]">
              <img src={resolveMasterImg(data.image_url)} alt="" className="h-full w-full object-cover" />
              <div className="absolute -bottom-4 right-2 md:-bottom-6 md:-right-6 bg-brand-deep text-brand-foreground p-4 md:p-6 max-w-[70%]">
                <CourseField
                  courseId={data.id}
                  field="tirocinio_eyebrow"
                  value={(data as any).tirocinio_eyebrow ?? "Sul campo"}
                  className="text-xs uppercase tracking-[0.2em] text-gold block"
                />
                <CourseField
                  courseId={data.id}
                  field="tirocinio_badge"
                  value={(data as any).tirocinio_badge ?? `${tirocinioItems.length} esperienze reali`}
                  className="mt-2 font-display text-xl block"
                />
              </div>
            </div>
          </div>
          <div className="md:col-span-7 order-1 md:order-2">
            <div className="eyebrow"><span className="gold-rule" />Tirocinio</div>
            <h2 className="mt-4 font-display text-4xl md:text-5xl text-brand-deep leading-tight">
              <CourseField courseId={data.id} field="tirocinio_title" value={data.tirocinio_title ?? "Esperienza sul campo."} />
            </h2>
            <ul className="mt-10 space-y-5">
              <EditableStringList
                courseId={data.id}
                field="tirocinio_items"
                items={tirocinioItems}
                addLabel="Aggiungi esperienza"
                renderItem={(_val, i, editable, del) => (
                  <li key={i} className="flex items-start gap-5 border-b border-border pb-5">
                    <span className="font-display text-2xl text-gold shrink-0 w-8">{String(i + 1).padStart(2, "0")}</span>
                    <span className="font-serif text-lg text-foreground/90 leading-snug flex-1">{editable}</span>
                    {del}
                  </li>
                )}
              />
            </ul>
          </div>
        </div>
      </section>
      )}



      {/* OUTCOMES */}
      {outcomes.length > 0 && (
        <section className="container-x py-24 grid md:grid-cols-12 gap-14">
          <div className="md:col-span-5">
            <Briefcase className="h-10 w-10 text-brand mb-5" strokeWidth={1.2} />
            <div className="eyebrow"><span className="gold-rule" />Dopo il master</div>
            <h2 className="mt-4 font-display text-4xl md:text-5xl text-brand-deep leading-tight">
              Sbocchi <em className="not-italic text-gold">professionali</em>.
            </h2>
          </div>
          <ul className="md:col-span-7 grid sm:grid-cols-2 gap-px bg-border">
            {outcomes.map((s) => (
              <li key={s} className="bg-background p-6 flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-gold shrink-0 mt-0.5" />
                <span className="text-sm font-medium text-brand-deep leading-snug">{s}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* DOCENTI del master */}
      {data.slug && <CourseDocenti courseSlug={data.slug} />}

      {/* CTA */}
      <section className="relative bg-brand-deep text-brand-foreground overflow-hidden">
        <div className="absolute inset-0 opacity-15">
          <img src={resolveMasterImg(data.image_url)} alt="" className="h-full w-full object-cover" />
        </div>
        <div className="relative container-x py-20 grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-8">
            <h2 className="mt-4 font-display text-4xl md:text-5xl leading-tight text-brand-foreground">
              <CourseField
                courseId={data.id}
                field="cta_title"
                value={(data as any).cta_title ?? `Pronto a iniziare ${data.title}?`}
              />
            </h2>
            <p className="mt-5 font-serif text-lg opacity-85 max-w-2xl">
              <CourseField
                courseId={data.id}
                field="cta_text"
                value={(data as any).cta_text ?? "Contatta l'Ufficio Orientamento per la brochure completa, colloqui e modalità di iscrizione."}
                multiline
              />
            </p>
          </div>

          <div className="md:col-span-4 flex md:justify-end">
            <Link
              to="/info-utili#contatti"
              className="bg-gold text-brand-deep px-8 py-4 font-semibold inline-flex items-center gap-3 hover:bg-brand-foreground transition-colors uppercase tracking-[0.15em] text-sm"
            >
              Richiedi info <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}

/* ============================ Docenti per singolo Master ============================ */

function CourseDocenti({ courseSlug }: { courseSlug: string }) {
  const dipSlug = `master-${courseSlug}`;
  type Dip = { id: string; slug: string; label: string; descrizione: string | null; active?: boolean };
  type Doc = { id: string; nome: string; ruolo: string | null; materia: string | null; foto_url: string | null; cv_url: string | null; bio: string | null; dipartimento?: string; active?: boolean; sort_order?: number };

  const { data: dipartimenti = [] } = useQuery({
    queryKey: ["cms", "dipartimenti", "all"],
    staleTime: 24 * 60 * 60 * 1000,
    queryFn: () =>
      cacheFirstList<Dip>(
        "dipartimenti",
        async () => {
          const { data, error } = await supabase
            .from("docenti_dipartimenti")
            .select("*")
            .order("sort_order", { ascending: true });
          if (error) throw error;
          return (data ?? []) as unknown as Dip[];
        },
        () => snapshotDipartimenti() as unknown as Dip[],
      ),
  });
  const { data: allDocenti = [] } = useQuery({
    queryKey: ["cms", "docenti", "all"],
    staleTime: 24 * 60 * 60 * 1000,
    queryFn: () =>
      cacheFirstList<Doc>(
        "docenti",
        async () => {
          const { data, error } = await supabase
            .from("docenti")
            .select("*")
            .eq("active", true)
            .order("sort_order", { ascending: true });
          if (error) throw error;
          return (data ?? []) as unknown as Doc[];
        },
        () => snapshotDocenti() as unknown as Doc[],
      ),
  });

  const dip = dipartimenti.find((d) => d.slug === dipSlug && d.active !== false) ?? null;
  const docenti = allDocenti.filter((d) => d.dipartimento === dipSlug && d.active !== false);

  if (!dip) return null;

  return (
    <section className="container-x py-20">
      <div className="eyebrow text-brand mb-4"><span className="gold-rule" />Corpo docente</div>
      <h2 className="font-display text-3xl md:text-4xl text-brand-deep mb-2">{dip.label}</h2>
      {dip.descrizione && <p className="font-serif text-muted-foreground mb-8 max-w-3xl">{dip.descrizione}</p>}
      {docenti.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {docenti.map((d) => (
            <div key={d.id} className="bg-background border-t-2 border-gold flex gap-4 p-4">
              <div className="h-20 w-20 shrink-0 bg-brand-soft border border-border grid place-items-center text-muted-foreground overflow-hidden">
                {d.foto_url ? <img src={d.foto_url} alt={d.nome} className="h-full w-full object-cover" /> : <User className="h-7 w-7 opacity-50" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[11px] uppercase tracking-[0.14em] text-brand font-semibold leading-tight">{d.materia ?? d.ruolo}</div>
                <div className="mt-1 font-display text-lg text-brand-deep leading-tight">{d.nome}</div>
                {d.bio && <p className="mt-2 text-xs text-muted-foreground leading-snug line-clamp-3">{d.bio}</p>}
                {d.cv_url && (
                  <div className="mt-2 text-[11px] uppercase tracking-[0.14em] text-brand font-semibold">
                    <a href={d.cv_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 link-underline">
                      <FileDown className="h-3 w-3" /> Scarica il CV
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-sm text-muted-foreground italic">Corpo docente in via di definizione.</div>
      )}
    </section>
  );
}

/* ============================ TRIENNALE — Original layout ============================ */

function TriennaleView({ data, backHref, backLabel }: { data: Course; backHref: string; backLabel: string }) {
  const plan = Array.isArray(data.plan) ? data.plan : [];
  const outcomes = data.outcomes ?? [];
  const items = data.items ?? [];

  return (
    <Layout>
      <Helmet>
        <title>{data.title} — SSML Gregorio VII</title>
        <meta name="description" content={data.subtitle ?? data.description ?? data.title} />
      </Helmet>

      <section className="relative bg-brand-deep text-brand-foreground overflow-hidden">
        <div className="absolute inset-0">
          {(() => { const img = resolveTriennaleImg(data.image_url, data.slug); return img && <img src={img} alt="" className="h-full w-full object-cover opacity-30" />; })()}
          <div className="absolute inset-0 bg-gradient-to-r from-brand-deep via-brand-deep/85 to-brand-deep/40" />
        </div>
        <div className="relative container-x py-20">
          <Link to={backHref} className="inline-flex items-center gap-2 text-sm text-gold link-underline">
            <ArrowLeft className="h-4 w-4" /> {backLabel}
          </Link>
          <div className="mt-6 eyebrow text-gold"><span className="gold-rule" />{data.badge ?? "Laurea Triennale · L-12"}</div>
          <h1 className="mt-4 font-display text-5xl md:text-6xl max-w-4xl">{data.title}</h1>
          {data.subtitle && <p className="mt-5 font-serif text-xl opacity-90 max-w-3xl">{data.subtitle}</p>}
        </div>
      </section>

      {(data.description || data.long_description || data.intro_title) && (
        <section className="container-x py-16 grid md:grid-cols-12 gap-12 items-start">
          <div className="md:col-span-5">
            {data.intro_icon && <CourseIcon name={data.intro_icon} className="h-10 w-10 text-brand mb-4" strokeWidth={1.3} />}
            <div className="eyebrow"><span className="gold-rule" />Il percorso</div>
            <h2 className="mt-3 text-3xl md:text-4xl">{data.intro_title ?? "Descrizione"}</h2>
          </div>
          <p className="md:col-span-7 font-serif text-lg text-foreground/85 leading-relaxed whitespace-pre-line">
            {data.long_description || data.description}
          </p>
        </section>
      )}

      {plan.length > 0 && (
        <section className="bg-brand-soft py-20">
          <div className="container-x">
            <div className="flex items-center gap-3 mb-10">
              <BookOpen className="h-7 w-7 text-brand" strokeWidth={1.3} />
              <h2 className="text-3xl">Piano di studi</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-px bg-border">
              {plan.map((a, idx) => {
                const materie = a.materie ?? [];
                const tot = materie.reduce((s, m) => s + (Number(m.cfu) || 0), 0);
                return (
                  <div key={idx} className="bg-background p-7 border-t-2 border-gold">
                    <div className="text-xs uppercase tracking-[0.18em] text-brand font-semibold">{a.anno}</div>
                    <div className="mt-2 font-display text-2xl text-brand-deep">{tot} CFU</div>
                    <ul className="mt-5 space-y-3 text-sm">
                      {materie.map((m, k) => (
                        <li key={k} className="flex justify-between gap-4 border-b border-border/60 pb-2">
                          <span className="text-foreground/85">
                            {m.nome}
                            {m.ssd && <span className="block text-[11px] uppercase tracking-wider text-muted-foreground mt-0.5">{m.ssd}</span>}
                          </span>
                          <span className="text-brand font-semibold shrink-0">{m.cfu}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {items.length > 0 && (
        <section className="container-x py-16">
          <div className="eyebrow"><span className="gold-rule" />Contenuti del corso</div>
          <h2 className="mt-3 text-3xl mb-8">Cosa affronterai</h2>
          <ul className="flex flex-wrap gap-3">
            {items.map((it) => (
              <li key={it} className="bg-brand-soft border border-border px-4 py-2 text-sm">{it}</li>
            ))}
          </ul>
        </section>
      )}

      {outcomes.length > 0 && (
        <section className="container-x py-16 grid md:grid-cols-12 gap-12">
          <div className="md:col-span-5">
            <Briefcase className="h-8 w-8 text-brand mb-4" strokeWidth={1.3} />
            <div className="eyebrow"><span className="gold-rule" />Dopo il corso</div>
            <h2 className="mt-3 text-3xl">Sbocchi professionali</h2>
          </div>
          <ul className="md:col-span-7 space-y-3">
            {outcomes.map((s) => (
              <li key={s} className="flex items-start gap-3 text-base">
                <CheckCircle2 className="h-5 w-5 text-gold shrink-0 mt-1" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="bg-brand text-brand-foreground">
        <div className="container-x py-14 flex flex-col md:flex-row items-start md:items-center gap-6 justify-between">
          <div>
            <h2 className="text-2xl md:text-3xl text-brand-foreground">Interessato a {data.title}?</h2>
            <p className="mt-2 opacity-90 font-serif">Contatta l'Ufficio Orientamento per informazioni e iscrizione.</p>
          </div>
          <Link to="/info-utili#contatti" className="bg-brand-foreground text-brand px-6 py-3 font-medium inline-flex items-center gap-2 hover:bg-gold hover:text-brand-deep transition-colors">
            Richiedi info <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </Layout>
  );
}
