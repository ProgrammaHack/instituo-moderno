import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/Layout";
import { ArrowRight, GraduationCap, Languages, Globe2, CheckCircle2, Briefcase, Plane } from "lucide-react";
import classroom from "@/assets/classroom.jpg";
import { indirizziTriennale, lingueDisponibili } from "@/data/programmi";
import { Editable, useEditableContent } from "@/hooks/useEditableContent";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { cacheFirstList, dropCmsCache, snapshotCourses } from "@/lib/cmsFallback";

const SLUG = "triennale";

type DbCourse = { id: string; slug: string | null; title: string; subtitle: string | null; image_url: string | null };

export default function Triennale() {
  const qc = useQueryClient();
  const { editMode, openMediaPicker } = useEditableContent();
  const { data: extra } = useQuery({
    queryKey: ["cms", "courses", "triennale"],
    staleTime: 24 * 60 * 60 * 1000,
    queryFn: (): Promise<DbCourse[]> =>
      cacheFirstList<DbCourse>(
        "courses:triennale",
        async () => {
          const { data, error } = await supabase
            .from("courses" as any)
            .select("id,slug,title,subtitle,image_url,sort_order,active")
            .eq("category", "triennale")
            .eq("active", true)
            .order("sort_order", { ascending: true });
          if (error) throw error;
          return ((data ?? []) as unknown as DbCourse[]).filter((c) => c.slug);
        },
        () => snapshotCourses("triennale").filter((c) => c.slug) as DbCourse[],
      ),
  });
  const hardcodedSlugs = new Set(indirizziTriennale.map((i) => i.slug));
  const overrideBySlug = new Map((extra ?? []).filter((c) => hardcodedSlugs.has(c.slug!)).map((c) => [c.slug!, c]));
  const customExtra = (extra ?? []).filter((c) => !hardcodedSlugs.has(c.slug!));

  async function saveCourseImage(course: DbCourse | undefined, fallback: (typeof indirizziTriennale)[number], imageUrl: string) {
    if (course?.id) {
      await supabase.from("courses" as any).update({ image_url: imageUrl } as any).eq("id", course.id);
    } else {
      await supabase.from("courses" as any).insert({
        category: "triennale",
        slug: fallback.slug,
        title: fallback.titolo,
        subtitle: fallback.sottotitolo,
        description: fallback.sottotitolo,
        long_description: fallback.descrizione,
        image_url: imageUrl,
        active: true,
        sort_order: indirizziTriennale.findIndex((item) => item.slug === fallback.slug) * 10,
      } as any);
    }
    dropCmsCache();
    await qc.invalidateQueries({ queryKey: ["cms", "courses", "triennale"] });
  }

  return (
    <Layout>
      <Helmet>
        <title>Laurea Triennale L-12 — Scienze della Mediazione Linguistica · SSML Gregorio VII</title>
        <meta
          name="description"
          content="Laurea Triennale L-12 in Scienze della Mediazione Linguistica con 7 indirizzi: Sport, International Relations, Comunicazione, International Tourism, Criminologia, Fashion, Music."
        />
      </Helmet>

      <section className="relative bg-brand-deep text-brand-foreground overflow-hidden">
        <div className="absolute inset-0">
          <img src={classroom} alt="" className="h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-b from-brand-deep/70 to-brand-deep" />
        </div>
        <div className="relative container-x py-24">
          <div className="eyebrow text-gold">
            <span className="gold-rule" />
            <Editable slug={SLUG} k="hero_eyebrow">Laurea Triennale · Classe L-12 · 180 CFU</Editable>
          </div>
          <h1 className="mt-5 font-display text-5xl md:text-6xl max-w-4xl">
            <Editable slug={SLUG} k="hero_title_1" as="span">Scienze della Mediazione Linguistica con </Editable><em className="not-italic text-gold"><Editable slug={SLUG} k="hero_title_2" as="span">7 indirizzi</Editable></em><Editable slug={SLUG} k="hero_title_3" as="span"> di specializzazione.</Editable>
          </h1>
          <Editable slug={SLUG} k="hero_sub" as="p" multiline className="mt-7 font-serif text-lg md:text-xl max-w-3xl opacity-90 leading-relaxed block">
            Una formazione linguistica completa in più lingue unita a un'area di specializzazione professionalizzante,
            scelta tra i percorsi più richiesti dal mercato del lavoro contemporaneo.
          </Editable>
        </div>
      </section>

      <section className="bg-brand-soft border-b border-border">
        <div className="container-x py-12 grid md:grid-cols-3 gap-8">
          <div>
            <Languages className="h-7 w-7 text-brand mb-3" strokeWidth={1.3} />
            <div className="text-xs uppercase tracking-[0.18em] text-brand font-semibold">Prima lingua (obbligatoria)</div>
            <div className="mt-2 text-brand-deep font-medium text-lg">{lingueDisponibili.prima}</div>
          </div>
          <div>
            <Globe2 className="h-7 w-7 text-brand mb-3" strokeWidth={1.3} />
            <div className="text-xs uppercase tracking-[0.18em] text-brand font-semibold">Seconda lingua (obbligatoria)</div>
            <div className="mt-2 text-sm text-foreground/85 leading-relaxed">A scelta tra: {lingueDisponibili.seconda.join(" · ")}</div>
          </div>
          <div>
            <GraduationCap className="h-7 w-7 text-brand mb-3" strokeWidth={1.3} />
            <div className="text-xs uppercase tracking-[0.18em] text-brand font-semibold">Terza lingua (facoltativa)</div>
            <div className="mt-2 text-sm text-foreground/85 leading-relaxed">A scelta tra le seconde lingue disponibili</div>
          </div>
          <p className="md:col-span-3 text-xs italic text-muted-foreground border-t border-border pt-4">
            * I corsi di lingua partono al raggiungimento di 5 iscritti.
          </p>
        </div>
      </section>

      <section className="container-x py-20">
        <div className="grid md:grid-cols-12 gap-10 mb-12">
          <div className="md:col-span-5">
            <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="indirizzi_eyebrow">I sette indirizzi</Editable></div>
            <h2 className="mt-3 text-4xl"><Editable slug={SLUG} k="indirizzi_title">Scegli il tuo percorso.</Editable></h2>
          </div>
          <Editable slug={SLUG} k="indirizzi_text" as="p" multiline className="md:col-span-7 font-serif text-lg text-muted-foreground leading-relaxed self-end block">
            Ogni indirizzo unisce la formazione linguistica L-12 a una specializzazione settoriale con piano di studi dedicato,
            tirocinio professionalizzante e sbocchi occupazionali specifici. 60 CFU per anno.
          </Editable>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-border">
          {indirizziTriennale.map((i) => {
            const ov = overrideBySlug.get(i.slug);
            const titolo = ov?.title ?? i.titolo;
            const sottotitolo = ov?.subtitle ?? i.sottotitolo;
            const img = ov?.image_url ?? i.img;
            return (
            <Link
              key={i.slug}
              to={`/offerta-formativa/triennale/${i.slug}`}
              className="group bg-background p-7 hover:bg-brand-soft transition-colors flex flex-col"
            >
              <div className="relative h-44 -m-7 mb-6 overflow-hidden">
                <img src={img} alt={titolo} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/60 to-transparent pointer-events-none" />
                {editMode && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      openMediaPicker((url) => void saveCourseImage(ov, i, url));
                    }}
                    onMouseDown={(e) => e.stopPropagation()}
                    className="absolute inset-0 z-20 grid place-items-center bg-brand-deep/35 hover:bg-brand-deep/60 transition-colors"
                  >
                    <span className="inline-flex items-center gap-2 bg-background text-brand-deep px-4 py-2 text-sm font-medium shadow-lg">
                      Cambia immagine
                    </span>
                  </button>
                )}
              </div>
              <h3 className="text-xl leading-snug text-brand-deep group-hover:text-brand transition-colors">{titolo}</h3>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed flex-1">{sottotitolo}</p>
              <span className="mt-5 text-sm font-medium text-brand inline-flex items-center gap-1 group-hover:gap-2 transition-all">
                Piano di studi <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          );})}
          {customExtra.map((c) => (
            <Link
              key={c.id}
              to={`/offerta-formativa/triennale/c/${c.slug}`}
              className="group bg-background p-7 hover:bg-brand-soft transition-colors flex flex-col"
            >
              <div className="relative h-44 -m-7 mb-6 overflow-hidden bg-brand-soft">
                <img src={c.image_url && !c.image_url.startsWith("/__l5e/") ? c.image_url : (indirizziTriennale.find((x) => x.slug === c.slug)?.img as unknown as string)} alt={c.title} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/60 to-transparent pointer-events-none" />
                {editMode && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      openMediaPicker((url) => void saveCourseImage(c, indirizziTriennale.find((x) => x.slug === c.slug) ?? indirizziTriennale[0], url));
                    }}
                    onMouseDown={(e) => e.stopPropagation()}
                    className="absolute inset-0 z-20 grid place-items-center bg-brand-deep/35 hover:bg-brand-deep/60 transition-colors"
                  >
                    <span className="inline-flex items-center gap-2 bg-background text-brand-deep px-4 py-2 text-sm font-medium shadow-lg">
                      Cambia immagine
                    </span>
                  </button>
                )}
              </div>
              <h3 className="text-xl leading-snug text-brand-deep group-hover:text-brand transition-colors">{c.title}</h3>
              {c.subtitle && <p className="mt-3 text-sm text-muted-foreground leading-relaxed flex-1">{c.subtitle}</p>}
              <span className="mt-5 text-sm font-medium text-brand inline-flex items-center gap-1 group-hover:gap-2 transition-all">
                Piano di studi <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          ))}

        </div>
      </section>

      <section className="bg-brand-soft py-20">
        <div className="container-x grid md:grid-cols-3 gap-10">
          <div>
            <CheckCircle2 className="h-8 w-8 text-brand mb-4" strokeWidth={1.3} />
            <h3 className="text-2xl">Requisiti di accesso</h3>
            <ul className="mt-4 space-y-2 text-sm text-foreground/85">
              <li>· Diploma di scuola secondaria di II grado</li>
              <li>· Titolo di studio estero riconosciuto idoneo</li>
              <li>· Test di orientamento non selettivo</li>
            </ul>
          </div>
          <div>
            <Briefcase className="h-8 w-8 text-brand mb-4" strokeWidth={1.3} />
            <h3 className="text-2xl">Tirocini professionali</h3>
            <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
              Tirocini curricolari riconosciuti in CFU presso aziende, istituzioni, ministeri, ambasciate e federazioni convenzionate.
            </p>
            <Link to="/tirocini" className="mt-3 inline-flex items-center gap-1 text-sm text-brand font-medium link-underline">
              Scopri di più <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div>
            <Plane className="h-8 w-8 text-brand mb-4" strokeWidth={1.3} />
            <h3 className="text-2xl">Mobilità internazionale</h3>
            <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
              Erasmus+ ed Erasmus Traineeship con oltre 40 destinazioni in Europa, mobilità extra-UE e short-term mobility.
            </p>
            <Link to="/internazionale" className="mt-3 inline-flex items-center gap-1 text-sm text-brand font-medium link-underline">
              Programma Erasmus <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-brand text-brand-foreground">
        <div className="container-x py-16 grid md:grid-cols-3 gap-10 items-center">
          <div className="md:col-span-2">
            <h2 className="text-3xl md:text-4xl text-brand-foreground"><Editable slug={SLUG} k="cta_title">Pronto a iscriverti?</Editable></h2>
            <Editable slug={SLUG} k="cta_text" as="p" multiline className="mt-4 opacity-90 font-serif text-lg block">
              Il nostro Ufficio Orientamento ti accompagna nella scelta dell'indirizzo, della seconda lingua e dell'iter di iscrizione.
            </Editable>
          </div>
          <Link
            to="/info-utili#contatti"
            className="inline-flex items-center justify-center gap-2 bg-brand-foreground text-brand px-7 py-3.5 font-medium hover:bg-gold hover:text-brand-deep transition-colors"
          >
            Richiedi informazioni <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </Layout>
  );
}
