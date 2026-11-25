import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/Layout";
import { PageHero } from "@/components/PageHero";
import { BookOpen, FileDown, User } from "lucide-react";
import classroom from "@/assets/classroom.jpg";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { cacheFirstList, snapshotDocenti } from "@/lib/cmsFallback";
import { useDipartimenti, type Docente as DbDocente, type Dipartimento } from "@/hooks/useCmsData";
import { Editable } from "@/hooks/useEditableContent";

const SLUG = "docenti";

type Docente = { nome: string; materia?: string | null; foto_url?: string | null; cv_url?: string | null; ruolo?: string | null; bio?: string | null };

function fromDb(d: DbDocente): Docente {
  return { nome: d.nome, materia: d.materia, foto_url: d.foto_url, cv_url: d.cv_url, ruolo: d.ruolo, bio: d.bio };
}

function DocenteCard({ d }: { d: Docente }) {
  return (
    <div className="bg-background border-t-2 border-gold flex gap-4 p-4">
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
  );
}

function useAllDocenti() {
  return useQuery({
    queryKey: ["cms", "docenti", "all"],
    staleTime: 24 * 60 * 60 * 1000,
    queryFn: () =>
      cacheFirstList<DbDocente>(
        "docenti",
        async () => {
          const { data, error } = await supabase
            .from("docenti")
            .select("*")
            .eq("active", true)
            .order("sort_order", { ascending: true });
          if (error) throw error;
          return (data ?? []) as DbDocente[];
        },
        () => snapshotDocenti() as DbDocente[],
      ),
  });
}

function DipartimentoSection({ dip, docenti }: { dip: Dipartimento; docenti: Docente[] }) {
  return (
    <div>
      <h3 className="text-xl text-brand-deep uppercase tracking-wide mb-5">{dip.label}</h3>
      {dip.descrizione && (
        <p className="font-serif text-muted-foreground mb-6 max-w-3xl">{dip.descrizione}</p>
      )}
      {docenti.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
          {docenti.map((d, i) => <DocenteCard key={i} d={d} />)}
        </div>
      ) : (
        <div className="text-sm text-muted-foreground italic mb-12">Corpo docente in via di definizione.</div>
      )}
    </div>
  );
}

export default function Docenti() {
  const { data: dips } = useDipartimenti();
  const { data: allDocenti } = useAllDocenti();

  // I dipartimenti dei master non compaiono qui: i loro docenti sono mostrati
  // solo nella pagina del singolo master.
  const dipList = (dips ?? []).filter((d) => !d.slug.startsWith("master-"));
  const bySlug = (slug: string) => (allDocenti ?? []).filter((d) => d.dipartimento === slug).map(fromDb);

  return (
    <Layout>
      <Helmet>
        <title>Docenti — SSML Gregorio VII</title>
        <meta name="description" content="Il corpo docente della SSML Gregorio VII: dipartimenti linguistici e dipartimenti settoriali." />
      </Helmet>
      <PageHero slug="docenti"
        eyebrow="Corpo docente"
        title="Studiosi, professionisti, protagonisti del proprio settore."
        subtitle="Docenti universitari, ricercatori e professionisti che ogni giorno trasformano l'aula in un laboratorio del sapere."
        image={classroom}
      />

      <section className="container-x py-16">
        <div className="grid md:grid-cols-12 gap-10 mb-12">
          <div className="md:col-span-5">
            <BookOpen className="h-8 w-8 text-brand mb-4" strokeWidth={1.3} />
            <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="intro_eyebrow">Corpo docente</Editable></div>
            <h2 className="mt-3 text-4xl"><Editable slug={SLUG} k="intro_title">I nostri dipartimenti</Editable></h2>
          </div>
          <Editable slug={SLUG} k="intro_text" as="p" multiline className="md:col-span-7 font-serif text-lg text-muted-foreground leading-relaxed self-end block">
            Linguisti, traduttori, interpreti e professionisti dei settori applicati: ogni indirizzo è affidato a un dipartimento dedicato di docenti universitari e specialisti.
          </Editable>
        </div>

        <div className="space-y-4">
          {dipList.map((d) => (
            <DipartimentoSection key={d.id} dip={d} docenti={bySlug(d.slug)} />
          ))}
          {dipList.length === 0 && (
            <div className="text-sm text-muted-foreground italic">Nessun dipartimento configurato.</div>
          )}
        </div>
      </section>
    </Layout>
  );
}
