import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/Layout";
import { ArrowRight, ArrowLeft, Scissors, Sparkles, Palette, Briefcase, CheckCircle2 } from "lucide-react";
import fashion from "@/assets/master_fashion.jpg";
import { Editable } from "@/hooks/useEditableContent";

const SLUG = "master_fashion";

const moduli = [
  { t: "Ricerca creativa e concept", d: "Sviluppo di visione progettuale, moodboard e narrazione del brand." },
  { t: "Strumenti digitali per la moda", d: "Software di illustrazione, pattern digitale e workflow contemporanei." },
  { t: "Innovazione e sostenibilità tessile", d: "Sperimentazione dei materiali, processi responsabili e nuove tecnologie." },
  { t: "Luxury Branding & Communication", d: "Strategie di brand, storytelling digitale e posizionamento nel lusso." },
];

const obiettivi = [
  "Ricerca creativa e sviluppo del concept",
  "Strumenti digitali per la moda",
  "Innovazione nei processi di progettazione",
  "Sperimentazione tessile e sostenibilità",
  "Sviluppo di collezioni e prodotti",
  "Comunicazione visiva e portfolio",
  "Sistemi globali della moda",
  "Luxury Branding",
  "Strategie di comunicazione digitale",
  "Innovazione di prodotto",
  "Imprenditorialità",
  "Leadership e collaborazione",
];

const carriere = [
  "Fashion Designer",
  "Product Developer",
  "Production Manager",
  "Creative Director",
  "Digital Fashion Illustrator",
  "Digital Pattern Maker",
  "Fashion Consultant",
  "Trend Researcher",
  "Brand Manager",
  "Fashion Marketing Manager",
  "Communication & Content Strategist",
  "Fashion Buyer",
  "Fashion Merchandiser",
  "Business Development Manager",
  "Imprenditore",
  "Fondatore di una startup nel settore della moda",
];

export default function MasterFashion() {
  return (
    <Layout>
      <Helmet>
        <title>Master in Fashion Design, Creativity & Management · SSML Gregorio VII</title>
        <meta name="description" content="Master in Fashion Design, Creativity & Management: percorso in presenza con specializzazione in Fashion Design & Management oppure Fashion Business, Branding & Communication Strategy." />
      </Helmet>

      <section className="relative bg-brand-deep text-brand-foreground overflow-hidden">
        <div className="absolute inset-0">
          <img src={fashion} alt="" className="h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-b from-brand-deep/70 to-brand-deep" />
        </div>
        <div className="relative container-x py-24">
          <Link to="/offerta-formativa/master" className="inline-flex items-center gap-2 text-sm text-gold link-underline">
            <ArrowLeft className="h-4 w-4" /> Master e Alta Formazione
          </Link>
          <div className="mt-6 eyebrow text-gold"><span className="gold-rule" />Master</div>
          <h1 className="mt-5 font-display text-5xl md:text-6xl max-w-4xl">
            <Editable slug={SLUG} k="hero_title_1" as="span">Fashion Design, </Editable><em className="not-italic text-gold"><Editable slug={SLUG} k="hero_title_2" as="span">Creativity & Management</Editable></em>.
          </h1>
          <Editable slug={SLUG} k="hero_sub" as="p" multiline className="mt-7 font-serif text-xl max-w-3xl opacity-90 block">
            Percorso di specializzazione in Fashion Design & Management oppure Fashion Business, Branding & Communication Strategy.
          </Editable>
        </div>
      </section>

      <section className="container-x py-20 grid md:grid-cols-2 gap-14 items-center">
        <img src={fashion} alt="Atelier di moda" loading="lazy" width={1280} height={960} className="w-full aspect-[4/3] object-cover" />
        <div>
          <Sparkles className="h-10 w-10 text-brand mb-4" strokeWidth={1.3} />
          <h2 className="text-4xl"><Editable slug={SLUG} k="intro_title">Creatività, visione e strategia nel sistema moda.</Editable></h2>
          <Editable slug={SLUG} k="intro_text" as="p" multiline className="mt-6 font-serif text-lg text-muted-foreground leading-relaxed block">
            Il Master in Fashion Design, Creativity & Management è un corso post-laurea interamente in presenza che
            prepara professionisti in grado di operare nel sistema contemporaneo della moda e del lusso, combinando
            ricerca, innovazione, creatività e visione strategica. Gli studenti possono scegliere tra due percorsi di
            specializzazione: Fashion Design & Management oppure Fashion Business, Branding & Communication Strategy.
          </Editable>
        </div>
      </section>

      <section className="bg-brand-soft py-20">
        <div className="container-x">
          <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="tracks_eyebrow">I due percorsi</Editable></div>
          <h2 className="mt-3 text-4xl"><Editable slug={SLUG} k="tracks_title">Scegli la tua specializzazione.</Editable></h2>
          <div className="mt-10 grid md:grid-cols-2 gap-px bg-border">
            <div className="bg-background p-8 border-t-2 border-gold">
              <Scissors className="h-8 w-8 text-brand mb-3" strokeWidth={1.3} />
              <h3 className="text-2xl">Fashion Design & Management</h3>
              <p className="mt-4 font-serif text-base text-muted-foreground leading-relaxed">
                Supporta gli studenti nello sviluppo di una solida identità progettuale, trasformando la ricerca
                creativa in risultati professionali attraverso lo studio della moda digitale, dell'innovazione
                tessile, dello sviluppo del design, della sostenibilità e della comunicazione visiva.
              </p>
            </div>
            <div className="bg-background p-8 border-t-2 border-gold">
              <Briefcase className="h-8 w-8 text-brand mb-3" strokeWidth={1.3} />
              <h3 className="text-2xl">Fashion Business, Branding & Communication Strategy</h3>
              <p className="mt-4 font-serif text-base text-muted-foreground leading-relaxed">
                Rivolto a chi desidera operare negli ambiti strategici e manageriali della moda di lusso,
                approfondendo branding, marketing, comunicazione digitale, sviluppo del prodotto e strategie
                di mercato.
              </p>
            </div>
          </div>
          <p className="mt-10 font-serif text-lg text-muted-foreground leading-relaxed max-w-4xl">
            Il Master integra teoria, pratica e contatto diretto con il settore attraverso tutoraggio, project work
            e un progetto finale professionale che prepara gli studenti all'ingresso nel mercato internazionale della moda.
          </p>
        </div>
      </section>

      <section className="container-x py-20">
        <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="moduli_eyebrow">Aree di studio</Editable></div>
        <h2 className="mt-3 text-4xl"><Editable slug={SLUG} k="moduli_title">Cosa imparerai.</Editable></h2>
        <div className="mt-10 grid md:grid-cols-2 gap-px bg-border">
          {moduli.map((m, i) => {
            const Ic = [Sparkles, Palette, Scissors, Briefcase][i];
            return (
              <div key={m.t} className="bg-background p-7 border-t-2 border-gold">
                <Ic className="h-7 w-7 text-brand mb-3" strokeWidth={1.3} />
                <h3 className="text-xl">{m.t}</h3>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{m.d}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-brand-soft py-20">
        <div className="container-x grid md:grid-cols-12 gap-12">
          <div className="md:col-span-5">
            <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="obiettivi_eyebrow">Obiettivi di apprendimento</Editable></div>
            <h2 className="mt-3 text-3xl"><Editable slug={SLUG} k="obiettivi_title">Competenze che svilupperai.</Editable></h2>
          </div>
          <ul className="md:col-span-7 grid sm:grid-cols-2 gap-x-6 gap-y-3">
            {obiettivi.map((t) => (
              <li key={t} className="flex items-start gap-3 text-base">
                <CheckCircle2 className="h-5 w-5 text-gold shrink-0 mt-1" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-x py-20 grid md:grid-cols-12 gap-12">
        <div className="md:col-span-5">
          <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="carriere_eyebrow">Sbocchi professionali</Editable></div>
          <h2 className="mt-3 text-3xl"><Editable slug={SLUG} k="carriere_title">Possibili percorsi di carriera.</Editable></h2>
        </div>
        <ul className="md:col-span-7 grid sm:grid-cols-2 gap-x-6 gap-y-3">
          {carriere.map((t) => (
            <li key={t} className="flex items-start gap-3 text-base">
              <ArrowRight className="h-4 w-4 text-brand shrink-0 mt-1.5" />
              <span>{t}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-brand text-brand-foreground">
        <div className="container-x py-14 flex flex-col md:flex-row items-start md:items-center gap-6 justify-between">
          <h2 className="text-3xl text-brand-foreground"><Editable slug={SLUG} k="cta_title">Richiedi la brochure completa</Editable></h2>
          <Link to="/info-utili#contatti" className="bg-brand-foreground text-brand px-7 py-3.5 font-medium inline-flex items-center gap-2 hover:bg-gold hover:text-brand-deep transition-colors">
            Contattaci <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </Layout>
  );
}
