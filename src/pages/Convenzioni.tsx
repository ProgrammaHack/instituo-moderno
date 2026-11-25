import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/Layout";
import { PageHero } from "@/components/PageHero";
import { Building2, Landmark, GraduationCap, ExternalLink } from "lucide-react";
import rome from "@/assets/rome.jpg";
import { Editable } from "@/hooks/useEditableContent";

const SLUG = "convenzioni";

type Partner = { nome: string; descrizione: string; vantaggio: string };

const istituzioni: Partner[] = [
  { nome: "Ministero degli Affari Esteri", descrizione: "Convenzione per stage formativi presso ambasciate e consolati.", vantaggio: "Tirocini" },
  { nome: "MUR — Ministero dell'Università", descrizione: "Riconoscimento ufficiale dei titoli L-12 e LM-94.", vantaggio: "Titoli riconosciuti" },
  { nome: "DiSCo Lazio", descrizione: "Bando regionale per borse di studio e contributi.", vantaggio: "Borse di studio" },
  { nome: "Accademia d'Egitto", descrizione: "Collaborazione culturale e tirocini in mediazione.", vantaggio: "Tirocini culturali" },
  { nome: "Comune di Roma — Turismo", descrizione: "Convenzioni per stage in eventi internazionali.", vantaggio: "Stage istituzionali" },
];

const aziende: Partner[] = [
  { nome: "Habacus", descrizione: "Prestito d'onore studentesco a condizioni agevolate.", vantaggio: "Finanziamento studi" },
  { nome: "Studi di doppiaggio Capitolini", descrizione: "Network di studi di doppiaggio convenzionati per il Master.", vantaggio: "Tirocini Master" },
  { nome: "Hotel Quirinale & Partner Hospitality", descrizione: "Convenzioni per stage in ospitalità di lusso.", vantaggio: "Sconto + stage" },
  { nome: "Mondadori Education", descrizione: "Materiali didattici a prezzo agevolato per gli studenti.", vantaggio: "Sconto libri" },
  { nome: "Cambridge Assessment English", descrizione: "Sessioni di certificazione presso la sede della Scuola.", vantaggio: "Esami in sede" },
  { nome: "Edenred Ticket Restaurant", descrizione: "Convenzione mensa per studenti e personale.", vantaggio: "Sconto pasti" },
];

const atenei = [
  "Université Sorbonne Nouvelle (Parigi)",
  "Universität Heidelberg",
  "Universidad Complutense de Madrid",
  "Stockholms universitet",
  "Universidade de Lisboa",
  "KU Leuven (Belgio)",
  "Universidade de São Paulo (Brasile)",
  "Tokyo University of Foreign Studies",
  "Beijing Foreign Studies University",
];

function PartnerCard({ p, icon: Icon }: { p: Partner; icon: any }) {
  return (
    <div className="bg-background p-6 border-t-2 border-gold">
      <div className="flex items-start justify-between gap-4">
        <Icon className="h-6 w-6 text-brand" strokeWidth={1.3} />
        <span className="text-[10px] uppercase tracking-[0.18em] bg-brand text-brand-foreground px-2.5 py-1 font-semibold whitespace-nowrap">{p.vantaggio}</span>
      </div>
      <h3 className="mt-4 text-xl">{p.nome}</h3>
      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{p.descrizione}</p>
    </div>
  );
}

export default function Convenzioni() {
  return (
    <Layout>
      <Helmet>
        <title>Convenzioni e Partner — SSML Gregorio VII</title>
        <meta name="description" content="Istituzioni ministeriali, aziende e atenei convenzionati con la SSML Gregorio VII." />
      </Helmet>
      <PageHero slug="convenzioni"
        eyebrow="Convenzioni & Partner"
        title="Una rete istituzionale, accademica e produttiva."
        subtitle="Ministeri, aziende, atenei internazionali: le realtà con cui costruiamo opportunità per i nostri studenti."
        image={rome}
      />

      <section className="container-x py-20">
        <div className="grid md:grid-cols-12 gap-10 mb-12">
          <div className="md:col-span-5">
            <Landmark className="h-8 w-8 text-brand mb-4" strokeWidth={1.3} />
            <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="ist_eyebrow">Realtà ministeriali e istituzionali</Editable></div>
            <h2 className="mt-3 text-4xl"><Editable slug={SLUG} k="ist_title">Le istituzioni con cui collaboriamo.</Editable></h2>
          </div>
          <Editable slug={SLUG} k="ist_text" as="p" multiline className="md:col-span-7 font-serif text-lg text-muted-foreground leading-relaxed self-end block">
            Riconoscimenti ministeriali, convenzioni con enti pubblici e istituzioni culturali che garantiscono qualità accademica e opportunità formative.
          </Editable>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-border">
          {istituzioni.map((p) => <PartnerCard key={p.nome} p={p} icon={Landmark} />)}
        </div>
      </section>

      <section className="bg-brand-soft py-20">
        <div className="container-x">
          <div className="grid md:grid-cols-12 gap-10 mb-12">
            <div className="md:col-span-5">
              <Building2 className="h-8 w-8 text-brand mb-4" strokeWidth={1.3} />
              <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="azi_eyebrow">Aziende e partner commerciali</Editable></div>
              <h2 className="mt-3 text-4xl"><Editable slug={SLUG} k="azi_title">Convenzioni attive per gli studenti.</Editable></h2>
            </div>
            <Editable slug={SLUG} k="azi_text" as="p" multiline className="md:col-span-7 font-serif text-lg text-muted-foreground leading-relaxed self-end block">
              Sconti sulla retta universitaria, prestiti d'onore, agevolazioni su libri, esami di certificazione e servizi alla persona.
            </Editable>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-border">
            {aziende.map((p) => <PartnerCard key={p.nome} p={p} icon={Building2} />)}
          </div>
        </div>
      </section>

      <section className="container-x py-20">
        <div className="grid md:grid-cols-12 gap-10 mb-12">
          <div className="md:col-span-5">
            <GraduationCap className="h-8 w-8 text-brand mb-4" strokeWidth={1.3} />
            <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="ate_eyebrow">Atenei partner</Editable></div>
            <h2 className="mt-3 text-4xl"><Editable slug={SLUG} k="ate_title">Le università convenzionate.</Editable></h2>
          </div>
          <Editable slug={SLUG} k="ate_text" as="p" multiline className="md:col-span-7 font-serif text-lg text-muted-foreground leading-relaxed self-end block">
            Una selezione dei principali atenei partner per il programma Erasmus+ e gli scambi extra-UE. L'elenco completo è disponibile nella sezione Internazionalizzazione.
          </Editable>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border">
          {atenei.map((a) => (
            <div key={a} className="bg-background px-6 py-5 flex items-center justify-between gap-3 hover:bg-brand-soft transition-colors">
              <span className="text-sm font-medium text-brand-deep">{a}</span>
              <ExternalLink className="h-4 w-4 text-muted-foreground shrink-0" />
            </div>
          ))}
        </div>
      </section>
    </Layout>
  );
}
