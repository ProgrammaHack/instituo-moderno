import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/Layout";
import { ArrowRight } from "lucide-react";
import doppiaggioImg from "@/assets/doppiaggio.jpg";
import masterFallback from "@/assets/offerta/master.jpg";

function resolveImg(u: string | null): string {
  if (!u || (u.startsWith("/__l5e/") && !u.startsWith("/__l5e/assets-v1/"))) return masterFallback;
  return u;
}
import { Editable } from "@/hooks/useEditableContent";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { CourseIcon } from "@/lib/courseIcons";
import { cacheFirstList, snapshotCourses } from "@/lib/cmsFallback";

const SLUG = "master";

type DbCourse = {
  id: string;
  slug: string | null;
  title: string;
  subtitle: string | null;
  description: string | null;
  image_url: string | null;
  image_position: string | null;
  badge: string | null;
  icon: string | null;
};

export default function Master() {
  const { data } = useQuery({
    queryKey: ["cms", "courses", "master"],
    staleTime: 24 * 60 * 60 * 1000,
    queryFn: (): Promise<DbCourse[]> =>
      cacheFirstList<DbCourse>(
        "courses:master",
        async () => {
          const { data, error } = await supabase
            .from("courses" as any)
            .select("id,slug,title,subtitle,description,image_url,image_position,badge,icon,sort_order,active")
            .eq("category", "master")
            .eq("active", true)
            .order("sort_order", { ascending: true });
          if (error) throw error;
          return ((data ?? []) as unknown as DbCourse[]).filter((c) => c.slug);
        },
        () => snapshotCourses("master").filter((c) => c.slug) as DbCourse[],
      ),
  });

  const courses = data ?? [];

  return (
    <Layout>
      <Helmet>
        <title>Master e Alta Formazione — SSML Gregorio VII</title>
        <meta name="description" content="Master di specializzazione e Corsi di Alta Formazione della SSML Gregorio VII." />
      </Helmet>

      <section className="relative bg-brand-deep text-brand-foreground overflow-hidden">
        <div className="absolute inset-0">
          <img src={doppiaggioImg} alt="" className="h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-b from-brand-deep/70 to-brand-deep" />
        </div>
        <div className="relative container-x py-24">
          <div className="eyebrow text-gold"><span className="gold-rule" /><Editable slug={SLUG} k="hero_eyebrow">Post-Laurea</Editable></div>
          <h1 className="mt-5 font-display text-5xl md:text-6xl max-w-4xl">
            <Editable slug={SLUG} k="hero_title_1" as="span">Master e </Editable><em className="not-italic text-gold"><Editable slug={SLUG} k="hero_title_2" as="span">Alta Formazione</Editable></em>.
          </h1>
          <Editable slug={SLUG} k="hero_sub" as="p" multiline className="mt-7 font-serif text-lg md:text-xl max-w-3xl opacity-90 leading-relaxed block">
            Percorsi di specializzazione e perfezionamento progettati con i protagonisti dei settori di riferimento.
          </Editable>
        </div>
      </section>

      <section className="container-x py-20">
        <div className="grid md:grid-cols-2 gap-px bg-border">
          {courses.map((c) => (
            <Link key={c.id} to={`/offerta-formativa/master/c/${c.slug}`} className="group bg-background p-8 hover:bg-brand-soft transition-colors flex flex-col">
              <div className="relative h-48 -m-8 mb-7 overflow-hidden bg-brand-soft">
                <img src={resolveImg(c.image_url)} alt={c.title} style={{ objectPosition: c.image_position ?? "center" }} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute top-4 left-4 bg-brand text-brand-foreground text-[10px] uppercase tracking-[0.18em] px-3 py-1.5 font-semibold">{c.badge ?? "Master"}</div>
                <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/40 to-transparent" />
              </div>
              <CourseIcon name={c.icon} className="h-8 w-8 text-brand mb-3" strokeWidth={1.3} />
              <h2 className="text-2xl text-brand-deep group-hover:text-brand transition-colors leading-tight">{c.title}</h2>
              {c.subtitle && <div className="mt-2 text-sm font-medium text-brand-deep/70">{c.subtitle}</div>}
              {c.description && <p className="mt-4 text-sm text-muted-foreground leading-relaxed flex-1">{c.description}</p>}
              <span className="mt-6 text-sm font-medium text-brand inline-flex items-center gap-1 group-hover:gap-2 transition-all">
                Approfondisci <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          ))}

          <div className="bg-brand-soft p-8 flex flex-col justify-center items-start border-l-2 border-gold">
            <div className="text-xs uppercase tracking-[0.18em] text-brand font-semibold"><Editable slug={SLUG} k="coming_badge">In arrivo</Editable></div>
            <h3 className="mt-3 text-2xl text-brand-deep"><Editable slug={SLUG} k="coming_title">Nuovi Master in uscita</Editable></h3>
            <Editable slug={SLUG} k="coming_text" as="p" multiline className="mt-3 text-sm text-muted-foreground leading-relaxed block">
              Stiamo progettando nuovi percorsi di Master e Alta Formazione. Le pagine dedicate saranno pubblicate appena disponibili.
            </Editable>
            <Link to="/info-utili#contatti" className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-brand link-underline">
              Resta aggiornato <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

    </Layout>
  );
}


