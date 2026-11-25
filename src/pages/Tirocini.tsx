import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { PageHero } from "@/components/PageHero";
import { Briefcase, Globe2, ArrowRight, CheckCircle2, Handshake } from "lucide-react";
import students from "@/assets/students.jpg";
import { Editable } from "@/hooks/useEditableContent";
import { ConvenzioniEditableList } from "@/components/ConvenzioniEditableList";

const SLUG = "tirocini";



const tipologie = [
  "Tirocini curricolari (riconosciuti in crediti formativi)",
  "Tirocini post-laurea extracurricolari — work in progress",
  "Stage Erasmus+ in Europa",
  "Programmi di Mobilità extra-UE",
];

const convenzioni = [
  "ACSI — Ente di Promozione Sportiva",
  "Accademia d'Egitto",
  "Ambasciata dell'Ecuador",
  "British School International S.r.l.",
  "Centro Studi Americani",
  "CPIA 1 Roma",
  "CPIA 3 Roma",
  "Confassociazioni",
  "Federazione Italiana Nuoto",
  "Federazione Italiana Pentathlon",
  "Federazione Italiana Rugby",
  "Federterme",
  "Globart S.r.l.",
  "Italia Asean",
  "KIM ETS",
  "Language Academy",
  "Ministero dell'Interno — Polizia di Stato",
  "Ministero del Turismo",
  "Roma Capitale",
  "Rome Business School",
  "Temple University",
];

export default function Tirocini() {
  return (
    <Layout>
      <Helmet>
        <title>Tirocini — SSML Gregorio VII</title>
        <meta name="description" content="Tirocini curricolari ed extracurricolari, Erasmus+ e mobilità extra-UE in imprese, istituzioni e organizzazioni internazionali convenzionate con la SSML Gregorio VII." />
      </Helmet>
      <PageHero slug="tirocini"
        eyebrow="Ponte verso il lavoro"
        title="Dall'aula al mondo del lavoro, accorciando le distanze tra formazione e professione."
        subtitle="Tirocini curricolari ed extracurricolari per costruire competenze, relazioni e prospettive."
        image={students}
        icon={Briefcase}
      />

      <section className="container-x py-20 grid md:grid-cols-2 gap-16 items-center">
        <img src={students} loading="lazy" alt="Tirocini" className="w-full aspect-[4/3] object-cover" />
        <div>
          <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="s1_eyebrow">Cosa offriamo</Editable></div>
          <h2 className="mt-4 text-4xl"><Editable slug={SLUG} k="s1_title">Esperienze sul campo, riconosciute in carriera.</Editable></h2>
          <Editable slug={SLUG} k="s1_text" as="p" multiline className="mt-6 font-serif text-lg text-muted-foreground leading-relaxed block">
            La SSML Gregorio VII attiva ogni anno numerose convenzioni con Istituzioni, aziende, Enti e Organizzazioni in Italia e all'estero. I tirocini sono parte integrante del percorso formativo e contribuiscono in modo decisivo all'inserimento dei nostri laureati nel mondo del lavoro.
          </Editable>
          <ul className="mt-6 space-y-3">
            {tipologie.map((t) => (
              <li key={t} className="flex items-start gap-3 text-sm"><CheckCircle2 className="h-5 w-5 text-gold shrink-0 mt-0.5" />{t}</li>
            ))}
          </ul>
          <Link to="/info-utili#contatti" className="mt-8 inline-flex items-center gap-2 bg-brand text-brand-foreground px-6 py-3 font-medium hover:bg-brand-deep transition-colors">
            Contatta l'Ufficio Tirocini <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="bg-brand-soft py-20">
        <div className="container-x">
          <div className="grid md:grid-cols-12 gap-10 mb-12">
            <div className="md:col-span-5">
              <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="s2_eyebrow">Convenzioni attive</Editable></div>
              <h2 className="mt-3 text-4xl"><Editable slug={SLUG} k="s2_title">Dove vanno i nostri studenti.</Editable></h2>
            </div>
            <Editable slug={SLUG} k="s2_text" as="p" multiline className="md:col-span-7 font-serif text-lg text-muted-foreground leading-relaxed self-end block">
              Una rete consolidata di Istituzioni, Ministeri, Enti pubblici e privati, federazioni sportive, università e organizzazioni internazionali con cui collaboriamo stabilmente.
            </Editable>
          </div>
          <ConvenzioniEditableList defaults={convenzioni} slug={SLUG} />

        </div>
      </section>

      <section className="container-x py-20">
        <div className="bg-brand-deep text-brand-foreground p-10 md:p-14 grid md:grid-cols-3 gap-8 items-center border-l-4 border-gold">
          <div className="md:col-span-2">
            <Handshake className="h-10 w-10 text-gold mb-4" strokeWidth={1.3} />
            <div className="eyebrow text-gold"><span className="gold-rule" /><Editable slug={SLUG} k="s3_eyebrow">Collaborazione internazionale</Editable></div>
            <h2 className="mt-3 text-3xl md:text-4xl text-brand-foreground"><Editable slug={SLUG} k="s3_title">Lega del Mondo Islamico.</Editable></h2>
            <Editable slug={SLUG} k="s3_text" as="p" multiline className="mt-4 opacity-90 font-serif text-lg leading-relaxed block">
              Una cooperazione fondata sullo scambio di best practice, eventi a favore degli studenti della Gregorio VII e iniziative specifiche di studio, nata dalla collaborazione tra la Gregorio VII e il Presidente della Lega del Mondo Islamico.
            </Editable>
          </div>
        </div>
      </section>

      <section className="bg-brand-soft py-20">
        <div className="container-x">
          <div className="bg-brand text-brand-foreground p-10 md:p-16 grid md:grid-cols-3 gap-10 items-center">
            <div className="md:col-span-2">
              <Globe2 className="h-10 w-10 text-gold mb-4" strokeWidth={1.3} />
              <h2 className="text-3xl md:text-4xl text-brand-foreground"><Editable slug={SLUG} k="s4_title">Sei un'azienda? Attiva una convenzione.</Editable></h2>
              <Editable slug={SLUG} k="s4_text" as="p" multiline className="mt-4 opacity-90 font-serif text-lg block">
                Costruiamo insieme percorsi di tirocinio su misura per le esigenze della tua impresa o organizzazione. Selezioniamo i nostri studenti migliori e li affianchiamo durante tutto il percorso.
              </Editable>
            </div>
            <Link to="/info-utili#contatti" className="inline-flex items-center justify-center gap-2 bg-brand-foreground text-brand px-6 py-3.5 font-medium hover:bg-gold hover:text-brand-deep transition-colors">
              Attiva convenzione <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}

