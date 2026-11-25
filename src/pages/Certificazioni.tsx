import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/Layout";
import { ArrowRight, Award, BookOpen, Languages, GraduationCap, Globe, Star, FileBadge, Briefcase, type LucideIcon } from "lucide-react";
import { Editable } from "@/hooks/useEditableContent";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { cacheFirstList, snapshotCourses } from "@/lib/cmsFallback";

const SLUG = "certificazioni";

const ICON_MAP: Record<string, LucideIcon> = {
  BookOpen, Languages, Award, GraduationCap, Globe, Star, FileBadge, Briefcase,
};

type Course = {
  id: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  items: string[] | null;
  icon: string;
  sort_order: number;
  active: boolean;
  category: string;
};

const fallback: Course[] = [
  { id: "f1", category: "certificazioni", icon: "BookOpen", sort_order: 10, active: true,
    title: "Corso di Preparazione DITALS 1", subtitle: "Didattica dell'Italiano a Stranieri",
    description: "Il corso è pensato per chi desidera acquisire una preparazione mirata all'esame DITALS I, certificazione che attesta una solida competenza di base nella didattica dell'italiano a stranieri.",
    items: [] },
  { id: "f2", category: "certificazioni", icon: "Languages", sort_order: 20, active: true,
    title: "Corso di Italiano", subtitle: "Per Stranieri · Per Religiosi · Per Corpo Diplomatico",
    description: "I percorsi formativi sono strutturati tenendo conto della specificità del pubblico target.",
    items: ["Italiano per Stranieri", "Italiano per Religiosi", "Italiano per Corpo Diplomatico"] },
  { id: "f3", category: "certificazioni", icon: "Award", sort_order: 30, active: true,
    title: "Certificazioni Linguistiche", subtitle: "I titoli più richiesti per studio e lavoro internazionale",
    description: "Preparazione alle certificazioni linguistiche internazionali più riconosciute.",
    items: ["Cambridge", "DELE", "Goethe-Zertifikat", "DELF", "CILS", "HSK"] },
];

export default function Certificazioni() {
  const { data } = useQuery({
    queryKey: ["cms", "courses", "certificazioni"],
    staleTime: 24 * 60 * 60 * 1000,
    queryFn: (): Promise<Course[]> =>
      cacheFirstList<Course>(
        "courses:certificazioni",
        async () => {
          const { data, error } = await supabase
            .from("courses" as any)
            .select("*")
            .eq("category", "certificazioni")
            .eq("active", true)
            .order("sort_order", { ascending: true });
          if (error) throw error;
          return ((data ?? []) as unknown as Course[]);
        },
        () => snapshotCourses("certificazioni") as unknown as Course[],
      ),
  });


  const sezioni: Course[] = (data && data.length > 0) ? data : fallback;

  return (
    <Layout>
      <Helmet>
        <title>Certificazioni e altri corsi · SSML Gregorio VII</title>
        <meta name="description" content="Corso DITALS 1, corsi di italiano per stranieri, religiosi e corpo diplomatico, certificazioni linguistiche internazionali Cambridge, DELE, Goethe, DELF, CILS, HSK." />
      </Helmet>

      <section className="relative bg-brand-deep text-brand-foreground overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-deep via-brand to-brand-deep" />
        <div className="relative container-x py-24">
          <div className="eyebrow text-gold"><span className="gold-rule" /><Editable slug={SLUG} k="hero_eyebrow">Percorsi complementari</Editable></div>
          <h1 className="mt-5 font-display text-5xl md:text-6xl max-w-4xl text-brand-foreground">
            <Editable slug={SLUG} k="hero_title_1" as="span">Certificazioni e </Editable><em className="not-italic text-gold"><Editable slug={SLUG} k="hero_title_2" as="span">altri corsi</Editable></em>.
          </h1>
          <Editable slug={SLUG} k="hero_sub" as="p" multiline className="mt-7 font-serif text-xl max-w-3xl opacity-90 block">
            Corsi di preparazione, corsi di italiano e certificazioni linguistiche internazionali per ampliare il tuo profilo accademico e professionale.
          </Editable>
        </div>
      </section>

      <section className="bg-brand-deep text-brand-foreground">
        <div className="container-x py-20 space-y-12">
          {sezioni.map((s, idx) => {
            const Icon = ICON_MAP[s.icon] ?? BookOpen;
            const items = s.items ?? [];
            return (
              <article key={s.id} className="grid md:grid-cols-12 gap-10 items-start border-t-2 border-gold pt-8">
                <div className="md:col-span-5">
                  <Icon className="h-9 w-9 text-gold mb-4" strokeWidth={1.3} />
                  <div className="text-xs uppercase tracking-[0.18em] text-gold font-semibold">Sezione {idx + 1}</div>
                  <h2 className="mt-3 text-3xl text-brand-foreground">{s.title}</h2>
                  {s.subtitle && <div className="mt-2 text-sm font-medium opacity-80">{s.subtitle}</div>}
                </div>
                <div className="md:col-span-7">
                  {s.description && <p className="font-serif text-base opacity-90 leading-relaxed whitespace-pre-line">{s.description}</p>}
                  {items.length > 0 && (
                    <ul className="mt-6 flex flex-wrap gap-3">
                      {items.map((it) => (
                        <li key={it} className="bg-brand-foreground/10 border border-brand-foreground/20 px-4 py-2 text-sm">{it}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="bg-brand text-brand-foreground">
        <div className="container-x py-14 flex flex-col md:flex-row items-start md:items-center gap-6 justify-between">
          <h2 className="text-3xl text-brand-foreground"><Editable slug={SLUG} k="cta_title">Vuoi sapere quale corso fa al caso tuo?</Editable></h2>
          <Link to="/info-utili#contatti" className="bg-brand-foreground text-brand px-7 py-3.5 font-medium inline-flex items-center gap-2 hover:bg-gold hover:text-brand-deep transition-colors">
            <Editable slug={SLUG} k="cta_button" as="span">Parla con un tutor</Editable> <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </Layout>
  );
}
