import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/Layout";
import { ArrowRight, GraduationCap, Languages, Mic, Award } from "lucide-react";
import classroom from "@/assets/classroom.jpg";
import triennaleImg from "@/assets/offerta/triennale.jpg";
import magistraleImg from "@/assets/offerta/magistrale.jpg";
import masterImg from "@/assets/offerta/master.jpg";
import certificazioniImg from "@/assets/offerta/certificazioni.jpg";
import { Editable, EditableImage } from "@/hooks/useEditableContent";

const SLUG = "offerta";

const percorsi = [
  {
    key: "triennale",
    href: "/offerta-formativa/triennale",
    codice: "L-12 · 180 CFU",
    titolo: "Laurea Triennale L-12",
    sub: "Scienze della Mediazione Linguistica con 7 indirizzi",
    img: triennaleImg,
    icon: GraduationCap,
    desc: "Tre anni di formazione linguistica unita a una specializzazione professionalizzante in Sport, International Relations, Comunicazione, International Tourism, Criminologia, Fashion o Music.",
  },
  {
    key: "magistrale",
    href: "/offerta-formativa/magistrale",
    codice: "LM-94 · 120 CFU",
    titolo: "Laurea Magistrale LM-94",
    sub: "Interpretariato e Traduzione per i Contesti Internazionali",
    img: magistraleImg,
    icon: Languages,
    desc: "Due anni in cui le lingue diventano strumento di decisione, negoziazione e responsabilità nei contesti diplomatici, istituzionali e d'impresa.",
  },
  {
    key: "master",
    href: "/offerta-formativa/master",
    codice: "Post-Laurea",
    titolo: "Master e Alta Formazione",
    sub: "Percorsi specialistici e di perfezionamento",
    img: masterImg,
    icon: Mic,
    desc: "Master di specializzazione e Corsi di Alta Formazione progettati con i protagonisti dei settori di riferimento. Attualmente attivo il Master in Adattamento e Traduzione per il Doppiaggio Cine-televisivo.",
  },
  {
    key: "certificazioni",
    href: "/offerta-formativa/certificazioni",
    codice: "Percorsi complementari",
    titolo: "Certificazioni e altri corsi",
    sub: "DITALS, italiano per stranieri, certificazioni linguistiche",
    img: certificazioniImg,
    icon: Award,
    desc: "Corsi di preparazione DITALS, corsi di italiano per stranieri, religiosi e corpo diplomatico, certificazioni linguistiche internazionali (Cambridge, DELE, Goethe-Zertifikat, DELF, CILS, HSK).",
  },
];

export default function OffertaFormativa() {
  return (
    <Layout>
      <Helmet>
        <title>Offerta Formativa A.A. 2026/2027 — SSML Gregorio VII</title>
        <meta name="description" content="Laurea Triennale L-12, Laurea Magistrale LM-94, Master e Alta Formazione, Certificazioni e altri corsi presso la SSML Gregorio VII." />
      </Helmet>

      <section className="relative bg-brand-deep text-brand-foreground overflow-hidden">
        <div className="absolute inset-0">
          <img src={classroom} alt="" className="h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-b from-brand-deep/70 to-brand-deep" />
        </div>
        <div className="relative container-x py-24">
          <div className="eyebrow text-gold"><span className="gold-rule" /><Editable slug={SLUG} k="hero_eyebrow">Offerta formativa · A.A. 2026/2027</Editable></div>
          <h1 className="mt-5 font-display text-5xl md:text-6xl max-w-4xl">
            <Editable slug={SLUG} k="hero_title_1" as="span">Tre livelli di formazione. Una stessa esigenza di </Editable><em className="not-italic text-gold"><Editable slug={SLUG} k="hero_title_2" as="span">eccellenza</Editable></em><Editable slug={SLUG} k="hero_title_3" as="span">.</Editable>
          </h1>
          <Editable slug={SLUG} k="hero_sub" as="p" multiline className="mt-7 font-serif text-lg md:text-xl max-w-3xl opacity-90 leading-relaxed block">
            Lauree Triennali, Lauree Magistrali, Master e Corsi di Alta Formazione.
            Un'offerta riconosciuta dal MUR e costruita sulle esigenze reali del mercato del lavoro contemporaneo.
          </Editable>
        </div>
      </section>

      <section className="container-x py-20">
        <div className="grid md:grid-cols-2 gap-px bg-border">
          {percorsi.map((p) => (
            <Link key={p.href} to={p.href} className="group bg-background p-8 hover:bg-brand-soft transition-colors flex flex-col">
              <div className="relative h-48 -m-8 mb-7 overflow-hidden">
                <div className="absolute inset-0 [&>*]:h-full [&>*]:w-full">
                  <EditableImage
                    slug={SLUG}
                    k={`${p.key}_img`}
                    src={p.img}
                    alt={p.titolo}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="absolute top-4 left-4 bg-brand text-brand-foreground text-[10px] uppercase tracking-[0.18em] px-3 py-1.5 font-semibold">
                  <Editable slug={SLUG} k={`${p.key}_codice`}>{p.codice}</Editable>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/40 to-transparent" />
              </div>
              <p.icon className="h-8 w-8 text-brand mb-3" strokeWidth={1.3} />
              <h2 className="text-3xl text-brand-deep group-hover:text-brand transition-colors">
                <Editable slug={SLUG} k={`${p.key}_titolo`}>{p.titolo}</Editable>
              </h2>
              <div className="mt-2 text-sm font-medium text-brand-deep/70">
                <Editable slug={SLUG} k={`${p.key}_sub`}>{p.sub}</Editable>
              </div>
              <Editable slug={SLUG} k={`${p.key}_desc`} as="p" multiline className="mt-4 text-sm text-muted-foreground leading-relaxed flex-1 block">{p.desc}</Editable>
              <span className="mt-6 text-sm font-medium text-brand inline-flex items-center gap-1 group-hover:gap-2 transition-all">
                Approfondisci <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </Layout>
  );
}
