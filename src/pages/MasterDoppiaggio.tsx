import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/Layout";
import { ArrowRight, ArrowLeft, Mic, Film, Headphones, CheckCircle2 } from "lucide-react";
import doppiaggio from "@/assets/doppiaggio.jpg";
import { Editable } from "@/hooks/useEditableContent";

const SLUG = "master_doppiaggio";

const moduli = [
  { t: "Traduzione del copione", d: "Tecniche di traduzione audiovisiva applicate al cinema, alla televisione e alle piattaforme streaming." },
  { t: "Adattamento dei dialoghi", d: "Sincronia ritmica, labiale e di senso. Dialoghi naturali in lingua italiana." },
  { t: "Direzione del doppiaggio", d: "Gestione delle sessioni di sala, casting voci, regia del doppiatore." },
  { t: "Sound design e post-produzione", d: "Mixaggio, editing, fondamenti di post-produzione audio." },
];

export default function MasterDoppiaggio() {
  return (
    <Layout>
      <Helmet>
        <title>Master in Adattamento e Traduzione per il Doppiaggio Cine-televisivo · SSML Gregorio VII</title>
        <meta name="description" content="Master in Adattamento e Traduzione per il Doppiaggio Cine-televisivo: 12 mesi, con tirocinio nei principali studi di doppiaggio di Roma." />
      </Helmet>

      <section className="relative bg-brand-deep text-brand-foreground overflow-hidden">
        <div className="absolute inset-0">
          <img src={doppiaggio} alt="" className="h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-b from-brand-deep/70 to-brand-deep" />
        </div>
        <div className="relative container-x py-24">
          <Link to="/offerta-formativa/master" className="inline-flex items-center gap-2 text-sm text-gold link-underline">
            <ArrowLeft className="h-4 w-4" /> Master e Alta Formazione
          </Link>
          <div className="mt-6 eyebrow text-gold"><span className="gold-rule" />Master</div>
          <h1 className="mt-5 font-display text-5xl md:text-6xl max-w-4xl">
            <Editable slug={SLUG} k="hero_title_1" as="span">Adattamento e Traduzione per il </Editable><em className="not-italic text-gold"><Editable slug={SLUG} k="hero_title_2" as="span">Doppiaggio Cine-televisivo</Editable></em>.
          </h1>
          <Editable slug={SLUG} k="hero_sub" as="p" multiline className="mt-7 font-serif text-xl max-w-3xl opacity-90 block">
            12 mesi · in collaborazione con i principali studi di doppiaggio della Capitale.
          </Editable>
        </div>
      </section>

      <section className="container-x py-20 grid md:grid-cols-2 gap-14 items-center">
        <img src={doppiaggio} alt="Studio di doppiaggio" className="w-full aspect-[4/3] object-cover" />
        <div>
          <Mic className="h-10 w-10 text-brand mb-4" strokeWidth={1.3} />
          <h2 className="text-4xl"><Editable slug={SLUG} k="intro_title">Diventa un maestro del doppiaggio.</Editable></h2>
          <Editable slug={SLUG} k="intro_text" as="p" multiline className="mt-6 font-serif text-lg text-muted-foreground leading-relaxed block">
            Un percorso unico in Italia che integra traduzione audiovisiva, adattamento dei dialoghi, sincronizzazione
            labiale e direzione del doppiaggio. Lezioni teoriche e laboratori pratici in sale di registrazione
            professionali con docenti che lavorano quotidianamente per cinema e TV.
          </Editable>
        </div>
      </section>

      <section className="bg-brand-soft py-20">
        <div className="container-x">
          <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="moduli_eyebrow">I moduli</Editable></div>
          <h2 className="mt-3 text-4xl"><Editable slug={SLUG} k="moduli_title">Cosa imparerai.</Editable></h2>
          <div className="mt-10 grid md:grid-cols-2 gap-px bg-border">
            {moduli.map((m, i) => {
              const Ic = [Film, Headphones, Mic, Headphones][i];
              return (
                <div key={m.t} className="bg-background p-7 border-t-2 border-gold">
                  <Ic className="h-7 w-7 text-brand mb-3" strokeWidth={1.3} />
                  <h3 className="text-xl">{m.t}</h3>
                  <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{m.d}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="container-x py-20 grid md:grid-cols-12 gap-12">
        <div className="md:col-span-5">
          <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="stage_eyebrow">Tirocinio</Editable></div>
          <h2 className="mt-3 text-3xl"><Editable slug={SLUG} k="stage_title">Sale di doppiaggio reali.</Editable></h2>
        </div>
        <ul className="md:col-span-7 space-y-3">
          {[
            "Tirocinio obbligatorio negli studi di doppiaggio convenzionati",
            "Workshop con direttori del doppiaggio professionisti",
            "Casting voci con agenzie del settore",
            "Project work su prodotti cinematografici e TV reali",
          ].map((t) => (
            <li key={t} className="flex items-start gap-3 text-base">
              <CheckCircle2 className="h-5 w-5 text-gold shrink-0 mt-1" />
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
