import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/Layout";
import { ArrowRight, GraduationCap, Globe2, Award, Languages, Phone, Calendar, Briefcase, BookOpen } from "lucide-react";
import hero from "@/assets/hero-campus.jpg";
import classroom from "@/assets/classroom.jpg";
import students from "@/assets/students.jpg";
import doppiaggio from "@/assets/doppiaggio.jpg";
import erasmus from "@/assets/erasmus.jpg";
import rome from "@/assets/rome.jpg";
import { Editable, EditableImage, EditableLink } from "@/hooks/useEditableContent";
import { PartnersMarquee } from "@/components/PartnersMarquee";
import { NewsStrip } from "@/components/NewsStrip";

const SLUG = "home";

const corsi = [
  { titolo: "Laurea Triennale L-12", codice: "Triennale", desc: "Mediazione Linguistica con 7 indirizzi di specializzazione", img: classroom, icon: GraduationCap, href: "/offerta-formativa/triennale" },
  { titolo: "Laurea Magistrale LM-94", codice: "Magistrale", desc: "Interpretariato e Traduzione per i Contesti Internazionali", img: students, icon: Languages, href: "/offerta-formativa/magistrale" },
  { titolo: "Master e Alta Formazione", codice: "Post-Laurea", desc: "Adattamento e Traduzione per il Doppiaggio Cine-televisivo", img: doppiaggio, icon: Award, href: "/offerta-formativa/master" },
  { titolo: "Certificazioni e altri corsi", codice: "Formazione", desc: "DITALS, italiano per stranieri, certificazioni linguistiche internazionali", img: erasmus, icon: BookOpen, href: "/offerta-formativa/certificazioni" },
];

const stats = [
  { v: "+5.000", l: "Laureati in tutta Italia" },
  { v: "+400", l: "Nuove matricole ogni anno" },
  { v: "10", l: "Lingue insegnate · 7 indirizzi triennali" },
  { v: "1986", l: "Anno di fondazione della Scuola" },
];

export default function Home() {
  return (
    <Layout hideNewsStrip>
      <Helmet>
        <title>SSML Gregorio VII — Mediazione Linguistica e Comunicazione Internazionale</title>
        <meta name="description" content="Istituto Universitario per Mediatori Linguistici a Roma. Lauree, Master e Corsi di Alta Formazione in lingue, traduzione e mediazione linguistica." />
        <meta property="og:image" content={hero} />
      </Helmet>

      <section className="relative bg-brand-deep text-brand-foreground overflow-hidden">
        <div className="absolute inset-0">
          <EditableImage slug={SLUG} k="hero_image" src={hero} alt="Sede SSML Gregorio VII a Roma" className="h-full w-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-deep via-brand-deep/85 to-brand-deep/40 pointer-events-none" />
        </div>
        <div className="relative container-x py-24 md:py-36 max-w-5xl">
          <div className="eyebrow text-gold"><span className="gold-rule" /><Editable slug={SLUG} k="hero_eyebrow">Roma · dal 1986</Editable></div>
          <h1 className="mt-6 font-display text-5xl md:text-7xl leading-[1.05] text-brand-foreground">
            <Editable slug={SLUG} k="hero_title_1" as="span">Formare i professionisti</Editable><br /><em className="not-italic text-gold"><Editable slug={SLUG} k="hero_title_2" as="span">di un mondo connesso.</Editable></em>
          </h1>
          <Editable slug={SLUG} k="hero_subtitle" as="p" multiline className="mt-8 text-lg md:text-xl max-w-2xl opacity-90 leading-relaxed font-serif block">
            L'Istituto Universitario SSML Gregorio VII, nel cuore di Roma, offre piani di studio che associano l'eccellenza linguistica e le tecniche di traduzione ed interpretariato ad una forte competenza settoriale in diverse aree di specializzazione.
          </Editable>
          <div className="mt-10 flex flex-wrap gap-4">
            <EditableLink slug={SLUG} k="cta_primary_href" href="/offerta-formativa/triennale" className="inline-flex items-center gap-2 bg-brand-foreground text-brand px-7 py-3.5 font-medium hover:bg-gold hover:text-brand-deep transition-colors">
              <Editable slug={SLUG} k="cta_primary">Scopri gli indirizzi</Editable> <ArrowRight className="h-4 w-4" />
            </EditableLink>
            <Link to="/orientamento" className="inline-flex items-center gap-2 border border-brand-foreground/40 px-7 py-3.5 font-medium hover:bg-brand-foreground/10 transition-colors">
              <Calendar className="h-4 w-4" /> <Editable slug={SLUG} k="cta_secondary">Richiedi informazioni</Editable>
            </Link>
          </div>
        </div>
      </section>

      <NewsStrip />

      <section className="container-x py-24">
        <div className="grid md:grid-cols-12 gap-12 items-end mb-14">
          <div className="md:col-span-7">
            <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="offerta_eyebrow">Offerta formativa</Editable></div>
            <h2 className="mt-4 text-4xl md:text-5xl"><Editable slug={SLUG} k="offerta_title">Percorsi che ti aprono al mondo.</Editable></h2>
          </div>
          <Editable slug={SLUG} k="offerta_subtitle" as="p" multiline className="md:col-span-5 text-muted-foreground font-serif text-lg leading-relaxed block">
            Corsi di Laurea e Master per formare competenze specialistiche che superano i confini. Le lingue come mezzo, il mondo come destinazione.
          </Editable>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-px bg-border">
          {corsi.map((c, i) => (
            <article key={c.titolo} className="group bg-background p-6 hover:bg-brand-soft transition-colors flex flex-col">
              <div className="relative h-48 -m-6 mb-6 overflow-hidden">
                <EditableImage slug={SLUG} k={`corso_${i}_img`} src={c.img} alt={c.titolo} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute top-3 left-3 bg-brand text-brand-foreground text-[10px] uppercase tracking-[0.18em] px-2.5 py-1 font-semibold">
                  <Editable slug={SLUG} k={`corso_${i}_codice`}>{c.codice}</Editable>
                </div>
              </div>
              <c.icon className="h-7 w-7 text-brand mb-3" strokeWidth={1.4} />
              <h3 className="text-2xl mb-2"><Editable slug={SLUG} k={`corso_${i}_titolo`}>{c.titolo}</Editable></h3>
              <Editable slug={SLUG} k={`corso_${i}_desc`} as="p" multiline className="text-sm text-muted-foreground flex-1 leading-relaxed block">{c.desc}</Editable>
              <Link to={c.href} className="mt-5 text-sm font-medium text-brand inline-flex items-center gap-1 group-hover:gap-2 transition-all">
                Approfondisci <ArrowRight className="h-4 w-4" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-brand text-brand-foreground">
        <div className="container-x py-20 grid grid-cols-2 md:grid-cols-4 gap-10">
          {stats.map((s, i) => (
            <div key={s.l} className="border-l-2 border-gold pl-6">
              <div className="font-display text-5xl md:text-6xl text-brand-foreground"><Editable slug={SLUG} k={`stat_${i}_v`}>{s.v}</Editable></div>
              <div className="mt-3 text-sm opacity-85 leading-snug uppercase tracking-wider"><Editable slug={SLUG} k={`stat_${i}_l`}>{s.l}</Editable></div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x py-24 grid md:grid-cols-2 gap-16 items-center">
        <div className="order-2 md:order-1">
          <Briefcase className="h-10 w-10 text-brand mb-4" strokeWidth={1.3} />
          <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="tirocini_eyebrow">Tirocini</Editable></div>
          <h2 className="mt-4 text-4xl md:text-5xl"><Editable slug={SLUG} k="tirocini_title">I nostri tirocini: una porta verso il mondo del lavoro.</Editable></h2>
          <Editable slug={SLUG} k="tirocini_text" as="p" multiline className="mt-6 text-muted-foreground font-serif text-lg leading-relaxed block">
            Aziende, Enti pubblici e privati, Ministeri e Ambasciate dove far crescere le competenze acquisite in ambiti professionali, prima ancora della laurea.
          </Editable>
          <Link to="/tirocini" className="mt-10 inline-flex items-center gap-2 bg-brand text-brand-foreground px-7 py-3.5 font-medium hover:bg-brand-deep transition-colors">
            Scopri i tirocini <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="order-1 md:order-2 relative">
          <EditableImage slug={SLUG} k="tirocini_img" src={rome} alt="Tirocini" className="w-full aspect-[4/3] object-cover" />
        </div>
      </section>

      <section className="bg-brand-soft">
        <div className="container-x py-24 grid md:grid-cols-2 gap-16 items-center">
          <EditableImage slug={SLUG} k="erasmus_img" src={erasmus} alt="Erasmus" className="w-full aspect-[4/3] object-cover" />
          <div>
            <Globe2 className="h-10 w-10 text-brand mb-4" strokeWidth={1.3} />
            <h2 className="text-4xl md:text-5xl"><Editable slug={SLUG} k="erasmus_title">Studia, viaggia, lavora all'estero.</Editable></h2>
            <Editable slug={SLUG} k="erasmus_text" as="p" multiline className="mt-6 text-muted-foreground font-serif text-lg leading-relaxed block">
              Brasile, Svezia, Giappone, Emirati Arabi, Cina, Stati Uniti, Australia, Francia, Germania, Spagna. Oltre 40 destinazioni Erasmus+ ed extra-UE, borse di studio e tirocini formativi in imprese, organizzazioni e istituzioni internazionali.
            </Editable>
            <Link to="/internazionale" className="mt-8 inline-flex items-center gap-2 text-brand font-medium link-underline">
              Scopri il programma <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <PartnersMarquee />



      <section className="container-x py-16">
        <div className="bg-brand-deep text-brand-foreground p-10 md:p-16 grid md:grid-cols-3 gap-10 items-center">
          <div className="md:col-span-2">
            <div className="eyebrow text-gold"><span className="gold-rule" /><Editable slug={SLUG} k="orient_eyebrow">Orientamento</Editable></div>
            <h2 className="mt-4 text-3xl md:text-4xl text-brand-foreground"><Editable slug={SLUG} k="orient_title">Vieni a conoscerci. La Gregorio VII ti aspetta!</Editable></h2>
            <Editable slug={SLUG} k="orient_text" as="p" multiline className="mt-4 opacity-85 font-serif text-lg leading-relaxed block">
              I nostri tutor per l'orientamento sono a disposizione in sede o online per affiancarti nella scelta del percorso più adatto a te.
            </Editable>
          </div>
          <div className="flex flex-col gap-3">
            <a href="tel:+39066390300" className="inline-flex flex-col items-center justify-center gap-0.5 bg-brand-foreground text-brand px-6 py-3.5 font-medium hover:bg-gold hover:text-brand-deep transition-colors">
              <span className="inline-flex items-center gap-2"><Phone className="h-4 w-4" /> 06 63.90.300</span>
              <span className="text-[11px] opacity-80 normal-case tracking-normal">Anche WhatsApp</span>
            </a>
            <Link to="/orientamento" className="inline-flex items-center justify-center gap-2 border border-brand-foreground/40 px-6 py-3.5 font-medium hover:bg-brand-foreground/10 transition-colors">
              <Calendar className="h-4 w-4" /> Richiedi informazioni
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
