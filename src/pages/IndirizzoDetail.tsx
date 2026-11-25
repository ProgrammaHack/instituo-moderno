import { Link, useParams, Navigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/Layout";
import { ArrowRight, ArrowLeft, BookOpen, Briefcase, CheckCircle2, Plane } from "lucide-react";
import { indirizziTriennale } from "@/data/programmi";

export default function IndirizzoDetail() {
  const { slug } = useParams();
  const i = indirizziTriennale.find((x) => x.slug === slug);
  if (!i) return <Navigate to="/offerta-formativa/triennale" replace />;

  return (
    <Layout>
      <Helmet>
        <title>{i.titolo} — Laurea Triennale L-12 · SSML Gregorio VII</title>
        <meta name="description" content={`${i.titolo}: ${i.sottotitolo}. Piano di studi, sbocchi professionali, requisiti di accesso, tirocini e mobilità internazionale.`} />
      </Helmet>

      <section className="relative bg-brand-deep text-brand-foreground overflow-hidden">
        <div className="absolute inset-0">
          <img src={i.img} alt="" className="h-full w-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-deep via-brand-deep/85 to-brand-deep/40" />
        </div>
        <div className="relative container-x py-20">
          <Link to="/offerta-formativa/triennale" className="inline-flex items-center gap-2 text-sm text-gold link-underline">
            <ArrowLeft className="h-4 w-4" /> Tutti gli indirizzi triennali
          </Link>
          <div className="mt-6 eyebrow text-gold"><span className="gold-rule" />Laurea Triennale · L-12 · 180 CFU</div>
          <h1 className="mt-4 font-display text-5xl md:text-6xl max-w-4xl">{i.titolo}</h1>
          <p className="mt-5 font-serif text-xl opacity-90 max-w-3xl">{i.sottotitolo}</p>
        </div>
      </section>

      <section className="container-x py-16 grid md:grid-cols-12 gap-12">
        <div className="md:col-span-5">
          <div className="eyebrow"><span className="gold-rule" />Il percorso</div>
          <h2 className="mt-3 text-3xl">Cosa imparerai</h2>
        </div>
        <p className="md:col-span-7 font-serif text-lg text-foreground/85 leading-relaxed">{i.descrizione}</p>
      </section>

      <section className="bg-brand-soft py-20">
        <div className="container-x">
          <div className="flex items-center gap-3 mb-10">
            <BookOpen className="h-7 w-7 text-brand" strokeWidth={1.3} />
            <h2 className="text-3xl">Piano di studi — 60 CFU per anno</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-px bg-border">
            {i.pianoStudi.map((a) => {
              const tot = a.materie.reduce((s, m) => s + m.cfu, 0);
              return (
                <div key={a.anno} className="bg-background p-7 border-t-2 border-gold">
                  <div className="text-xs uppercase tracking-[0.18em] text-brand font-semibold">{a.anno}</div>
                  <div className="mt-2 font-display text-2xl text-brand-deep">{tot} CFU</div>
                  <ul className="mt-5 space-y-3 text-sm">
                    {a.materie.map((m) => (
                      <li key={m.nome} className="flex justify-between gap-4 border-b border-border/60 pb-2">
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

      <section className="container-x py-20 grid md:grid-cols-12 gap-12">
        <div className="md:col-span-5">
          <Briefcase className="h-8 w-8 text-brand mb-4" strokeWidth={1.3} />
          <div className="eyebrow"><span className="gold-rule" />Dopo la laurea</div>
          <h2 className="mt-3 text-3xl">Sbocchi professionali</h2>
        </div>
        <ul className="md:col-span-7 space-y-3">
          {i.sbocchi.map((s) => (
            <li key={s} className="flex items-start gap-3 text-base">
              <CheckCircle2 className="h-5 w-5 text-gold shrink-0 mt-1" />
              <span>{s}</span>
            </li>
          ))}
        </ul>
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
              Erasmus+ ed Erasmus Traineeship con oltre 40 destinazioni, mobilità extra-UE e short-term mobility.
            </p>
            <Link to="/internazionale" className="mt-3 inline-flex items-center gap-1 text-sm text-brand font-medium link-underline">
              Programma Erasmus <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-brand text-brand-foreground">
        <div className="container-x py-14 flex flex-col md:flex-row items-start md:items-center gap-6 justify-between">
          <div>
            <h2 className="text-2xl md:text-3xl text-brand-foreground">Interessato a {i.titolo}?</h2>
            <p className="mt-2 opacity-90 font-serif">Prenota un colloquio con l'Ufficio Orientamento o vieni a un Open Day.</p>
          </div>
          <div className="flex gap-3 flex-wrap">
            <Link to="/info-utili#contatti" className="bg-brand-foreground text-brand px-6 py-3 font-medium inline-flex items-center gap-2 hover:bg-gold hover:text-brand-deep transition-colors">
              Richiedi info <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/orientamento" className="border border-brand-foreground/40 px-6 py-3 font-medium inline-flex items-center gap-2 hover:bg-brand-foreground/10 transition-colors">
              Prenota Open Day
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
