import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/Layout";
import { PageHero } from "@/components/PageHero";
import { Calendar, Mic2, BookOpen, Play, MapPin, ArrowRight } from "lucide-react";
import classroom from "@/assets/classroom.jpg";
import students from "@/assets/students.jpg";
import doppiaggio from "@/assets/doppiaggio.jpg";
import geo from "@/assets/geopolitica.jpg";
import erasmus from "@/assets/erasmus.jpg";
import rome from "@/assets/rome.jpg";
import { Editable } from "@/hooks/useEditableContent";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { cacheFirstList, snapshotEventi } from "@/lib/cmsFallback";

const SLUG = "eventi";

type Tipo = "openday" | "talk" | "seminari";
type Evento = { id: string; titolo: string; data_evento: string; luogo: string; image_url: string | null; tipo: Tipo; sort_order: number; iscrizione_url: string | null; iscrizione_label: string | null };

const fallbackImages: Record<Tipo, string> = {
  openday: classroom,
  talk: doppiaggio,
  seminari: geo,
};

function pickFallback(tipo: Tipo, idx: number) {
  const pool: Record<Tipo, string[]> = {
    openday: [classroom, students, doppiaggio],
    talk: [students, rome, doppiaggio],
    seminari: [geo, geo, erasmus],
  };
  return pool[tipo][idx % pool[tipo].length] ?? fallbackImages[tipo];
}

function Sezione({
  id, icona: Icon, titolo, desc, lista, kPrefix, tipo,
}: {
  id: string; icona: any; titolo: string; desc: string; lista: Evento[]; kPrefix: string; tipo: Tipo;
}) {
  return (
    <section id={id} className="container-x py-16 scroll-mt-24">
      <div className="grid md:grid-cols-12 gap-10 mb-10">
        <div className="md:col-span-5">
          <Icon className="h-8 w-8 text-brand mb-4" strokeWidth={1.3} />
          <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k={`${kPrefix}_eyebrow`}>Eventi</Editable></div>
          <h2 className="mt-3 text-4xl"><Editable slug={SLUG} k={`${kPrefix}_title`}>{titolo}</Editable></h2>
        </div>
        <Editable slug={SLUG} k={`${kPrefix}_desc`} as="p" multiline className="md:col-span-7 font-serif text-lg text-muted-foreground leading-relaxed self-end block">{desc}</Editable>
      </div>
      {lista.length === 0 ? (
        <div className="text-sm text-muted-foreground text-center py-12 border border-dashed border-border">
          Nessun evento in programma al momento.
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-px bg-border">
          {lista.map((e, idx) => (
            <article key={e.id} className="bg-background group">
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={e.image_url || pickFallback(tipo, idx)}
                  loading="lazy"
                  alt={e.titolo}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <button className="absolute inset-0 grid place-items-center bg-brand-deep/0 group-hover:bg-brand-deep/40 transition-colors" aria-label="Riproduci">
                  <Play className="h-12 w-12 text-brand-foreground opacity-0 group-hover:opacity-100 transition-opacity" strokeWidth={1.3} />
                </button>
              </div>
              <div className="p-5 border-t-2 border-gold">
                <div className="text-xs uppercase tracking-[0.18em] text-brand font-semibold">{e.data_evento}</div>
                <h3 className="mt-2 text-xl leading-snug">{e.titolo}</h3>
                {e.luogo && (
                  <div className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin className="h-3.5 w-3.5" />{e.luogo}</div>
                )}
                {e.iscrizione_url && (
                  <a
                    href={e.iscrizione_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-2 bg-brand text-brand-foreground px-4 py-2 text-xs uppercase tracking-[0.18em] font-semibold hover:bg-brand-deep transition-colors"
                  >
                    {e.iscrizione_label || "Iscriviti"} <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default function Eventi() {
  const { data } = useQuery({
    queryKey: ["public", "eventi"],
    staleTime: 24 * 60 * 60 * 1000,
    queryFn: (): Promise<Evento[]> =>
      cacheFirstList<Evento>(
        "eventi",
        async () => {
          const { data, error } = await supabase
            .from("eventi")
            .select("*")
            .order("sort_order", { ascending: true });
          if (error) throw error;
          return (data ?? []) as Evento[];
        },
        () => snapshotEventi() as Evento[],
      ),
  });

  const eventi = data ?? [];
  const byTipo = (t: Tipo) => eventi.filter((e) => e.tipo === t);

  return (
    <Layout>
      <Helmet>
        <title>Eventi — SSML Gregorio VII</title>
        <meta name="description" content="Open Day, talk e seminari della SSML Gregorio VII. Foto, video e racconto degli eventi della Gregorio VII." />
      </Helmet>
      <PageHero slug="eventi"
        eyebrow="Foto & video"
        title="La Gregorio VII che vive. Eventi, talk e seminari."
        subtitle="Una rassegna di incontri, dibattiti e giornate aperte che raccontano la vita accademica della Scuola."
        image={students}
      />
      <Sezione kPrefix="openday" tipo="openday" id="open-day" icona={Calendar} titolo="Open Day" desc="Giornate aperte presso la Gregorio VII, in presenza e online. Conosci i docenti, visita le aule, parla con gli studenti." lista={byTipo("openday")} />
      <div className="bg-brand-soft">
        <Sezione kPrefix="talk" tipo="talk" id="talk" icona={Mic2} titolo="Talk" desc="Incontri con autori, professionisti e protagonisti della scena culturale, politica e dell'industria audiovisiva." lista={byTipo("talk")} />
      </div>
      <Sezione kPrefix="seminari" tipo="seminari" id="seminari" icona={BookOpen} titolo="Seminari" desc="Approfondimenti accademici a cura dei nostri docenti e dei visiting professor delle università partner." lista={byTipo("seminari")} />
    </Layout>
  );
}
