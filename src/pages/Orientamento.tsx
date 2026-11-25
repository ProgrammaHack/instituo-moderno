import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { PageHero } from "@/components/PageHero";
import { Calendar, Users, BookOpen, ArrowRight, Phone, MapPin } from "lucide-react";
import rome from "@/assets/rome.jpg";
import { Editable, EditableLink } from "@/hooks/useEditableContent";

const SLUG = "orientamento";

const openDaysDefault = [
  { data: "14 Marzo 2026", ora: "10:00 — 13:00", luogo: "Sede di Via Mancini, Roma" },
  { data: "11 Aprile 2026", ora: "10:00 — 13:00", luogo: "Sede di Via Mancini, Roma" },
  { data: "09 Maggio 2026", ora: "15:00 — 18:00", luogo: "Online + in presenza" },
  { data: "13 Giugno 2026", ora: "10:00 — 13:00", luogo: "Sede di Via Mancini, Roma" },
];

const checklistDefault = [
  "Differenze tra Triennale L-12 e Magistrale LM-94",
  "Test di ammissione e date delle selezioni",
  "Borse di studio, agevolazioni e Bando DiSCo",
  "Programma Erasmus+ e destinazioni extra-UE",
  "Tirocini, sbocchi professionali, placement",
  "Visita guidata della Gregorio VII",
];

export default function Orientamento() {
  return (
    <Layout>
      <Helmet>
        <title>Orientamento — SSML Gregorio VII</title>
        <meta name="description" content="Open Day, orientamento individuale e lezioni aperte. Scopri se la SSML Gregorio VII fa per te." />
      </Helmet>
      <PageHero slug="orientamento"
        eyebrow="Orientamento"
        title="Scegli con consapevolezza. Tre modi per conoscerci."
        subtitle="Open Day, colloqui individuali, lezioni aperte: vieni a vivere la Gregorio VII prima di iscriverti."
        image={rome}
      />

      <section id="open-day" className="container-x py-20 scroll-mt-24">
        <div className="grid md:grid-cols-12 gap-12 mb-12">
          <div className="md:col-span-5">
            <Calendar className="h-8 w-8 text-brand mb-4" strokeWidth={1.3} />
            <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="s1_eyebrow">01 — Open Day</Editable></div>
            <h2 className="mt-3 text-4xl"><Editable slug={SLUG} k="s1_title">Giornate aperte presso la Gregorio VII.</Editable></h2>
          </div>
          <Editable slug={SLUG} k="s1_text" as="p" multiline className="md:col-span-7 font-serif text-lg text-muted-foreground leading-relaxed self-end block">
            Una mattinata insieme ai docenti, ai responsabili di corso e agli studenti per scoprire l'offerta formativa, visitare aule e laboratori e parlare di carriera, tirocini e mobilità internazionale.
          </Editable>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-border">
          {openDaysDefault.map((o, i) => (
            <div key={i} className="bg-background p-6 border-t-2 border-gold">
              <div className="font-display text-3xl text-brand-deep">
                <Editable slug={SLUG} k={`openday_${i}_data`}>{o.data}</Editable>
              </div>
              <div className="mt-3 text-sm text-muted-foreground">
                <Editable slug={SLUG} k={`openday_${i}_ora`}>{o.ora}</Editable>
              </div>
              <div className="mt-1 text-sm text-muted-foreground inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                <Editable slug={SLUG} k={`openday_${i}_luogo`}>{o.luogo}</Editable>
              </div>
              <EditableLink slug={SLUG} k={`openday_${i}_link`} href="/contatti" className="mt-5 inline-flex items-center gap-2 text-brand font-medium link-underline text-sm">
                <Editable slug={SLUG} k={`openday_${i}_cta`}>Prenota posto</Editable> <ArrowRight className="h-3.5 w-3.5" />
              </EditableLink>
            </div>
          ))}
        </div>
      </section>

      <section id="individuale" className="bg-brand-soft py-20 scroll-mt-24">
        <div className="container-x grid md:grid-cols-2 gap-16 items-center">
          <div>
            <Users className="h-8 w-8 text-brand mb-4" strokeWidth={1.3} />
            <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="s2_eyebrow">02 — Colloquio individuale</Editable></div>
            <h2 className="mt-3 text-4xl"><Editable slug={SLUG} k="s2_title">Un'ora dedicata solo a te.</Editable></h2>
            <Editable slug={SLUG} k="s2_text" as="p" multiline className="mt-6 font-serif text-lg text-muted-foreground leading-relaxed block">
              I nostri responsabili di orientamento sono a disposizione tutti i giorni, dal lunedì al venerdì dalle 10:30 alle 18:30, per un incontro personalizzato — in presenza o online — durante il quale potrai approfondire i percorsi accademici, i criteri di ammissione, le tasse e i servizi.
            </Editable>
            <div className="mt-8 flex flex-wrap gap-3">
              <EditableLink slug={SLUG} k="s2_cta1_link" href="tel:+39066390300" className="inline-flex items-center gap-2 bg-brand text-brand-foreground px-6 py-3 font-medium hover:bg-brand-deep transition-colors">
                <Phone className="h-4 w-4" /> <Editable slug={SLUG} k="s2_cta1_label">06 63.90.300</Editable>
              </EditableLink>
              <EditableLink slug={SLUG} k="s2_cta2_link" href="/contatti" className="inline-flex items-center gap-2 border border-brand text-brand px-6 py-3 font-medium hover:bg-brand hover:text-brand-foreground transition-colors">
                <Editable slug={SLUG} k="s2_cta2_label">Prenota online</Editable> <ArrowRight className="h-4 w-4" />
              </EditableLink>
            </div>
          </div>
          <div className="bg-background border-t-2 border-gold p-8">
            <h3 className="text-2xl"><Editable slug={SLUG} k="s2_box_title">Cosa puoi chiedere</Editable></h3>
            <ul className="mt-5 space-y-3 text-sm">
              {checklistDefault.map((t, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="mt-2 h-1.5 w-1.5 bg-gold shrink-0" />
                  <Editable slug={SLUG} k={`s2_item_${i}`}>{t}</Editable>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="lezioni-aperte" className="container-x py-20 scroll-mt-24">
        <div className="grid md:grid-cols-12 gap-12">
          <div className="md:col-span-5">
            <BookOpen className="h-8 w-8 text-brand mb-4" strokeWidth={1.3} />
            <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="s3_eyebrow">03 — Lezioni aperte</Editable></div>
            <h2 className="mt-3 text-4xl"><Editable slug={SLUG} k="s3_title">Siediti in aula con noi.</Editable></h2>
          </div>
          <div className="md:col-span-7">
            <Editable slug={SLUG} k="s3_text" as="p" multiline className="font-serif text-lg text-muted-foreground leading-relaxed block">
              Partecipa gratuitamente a una lezione reale del corso che ti interessa. È il modo più diretto per capire metodo didattico, ritmo di studio e atmosfera dell'aula. Le lezioni aperte sono attive durante l'intero anno accademico, su prenotazione.
            </Editable>
            <EditableLink slug={SLUG} k="s3_cta_link" href="/contatti" className="mt-7 inline-flex items-center gap-2 bg-brand text-brand-foreground px-6 py-3 font-medium hover:bg-brand-deep transition-colors">
              <Editable slug={SLUG} k="s3_cta_label">Prenota una lezione aperta</Editable> <ArrowRight className="h-4 w-4" />
            </EditableLink>
          </div>
        </div>
      </section>
    </Layout>
  );
}
