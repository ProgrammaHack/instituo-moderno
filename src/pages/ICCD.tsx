import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/Layout";
import { useLanguage } from "@/hooks/useLanguage";

const title = "International Centre for Cultural Diplomacy";

const sections = [
  {
    id: "chi-siamo",
    it: {
      title: "Chi siamo",
      paragraphs: [
        "L'International Centre for Cultural Diplomacy (ICCD Rome) è un centro studi fondato presso l'SSML Gregorio VII di Roma, dedicato all'analisi, alla ricerca e alla promozione della diplomazia culturale come strumento di politica estera e di relazioni internazionali.",
        "Il Centro riunisce competenze giuridiche, accademiche e istituzionali nel campo del diritto sportivo internazionale, delle relazioni internazionali e della comunicazione interculturale. Il progetto è diretto da Carlo Rombolà, avvocato e Professore di Politica e Diplomazia Sportiva, con la collaborazione di Valerio Mancini, Vice Direttore, EdD presso la Westcliff University e Professore di Geopolitica Sportiva, sotto il patrocinio e con il sostegno della Direttrice della SSML Gregorio VII, Silvia D'Annibale",
      ],
    },
    en: {
      title: "Who we are",
      paragraphs: [
        "The International Centre for Cultural Diplomacy (ICCD Rome) is a research centre founded at the SSML Gregorio VII in Rome, dedicated to the analysis, study and promotion of cultural diplomacy as an instrument of foreign policy and international relations.",
        "The Centre brings together legal, academic and institutional expertise in international sports law, international relations and intercultural communication. The project is led by Carlo Rombolà, lawyer and Professor of Sport Policy and Diplomacy, in collaboration with Valerio Mancini, Deputy Director, EdD from Westcliff University and Professor of Sport Geopolitics, under the patronage and with the support of the Director of SSML Gregorio VII, Silvia D'Annibale.",
      ],
    },
  },
  {
    id: "progetto",
    it: {
      title: "Progetto",
      paragraphs: [
        "L'ICCD sviluppa la propria attività su tre assi complementari.",
        "Il primo è la ricerca scientifica, condotta attraverso l'International Review of Cultural Diplomacy, rivista accademica internazionale dedicata ai temi della diplomazia culturale, del soft power e delle relazioni tra sport e politica estera.",
        "Il secondo è la formazione di alto livello, con programmi rivolti a professionisti, funzionari pubblici e operatori del settore.",
        "Il terzo è il dialogo istituzionale, attraverso un comitato scientifico internazionale e relazioni consolidate con istituzioni nazionali e organismi internazionali, nella convinzione che la ricerca abbia senso solo se entra nei luoghi dove le decisioni vengono prese.",
      ],
    },
    en: {
      title: "Project",
      paragraphs: [
        "ICCD develops its work along three complementary lines.",
        "The first is scientific research, conducted through the International Review of Cultural Diplomacy, an international academic journal dedicated to cultural diplomacy, soft power and the relationship between sport and foreign policy.",
        "The second is advanced training, with programmes designed for professionals, public officials and practitioners.",
        "The third is institutional dialogue, fostered through an international scientific committee and established relationships with national institutions and international organisations, in the conviction that research is meaningful only when it reaches the places where decisions are made.",
      ],
    },
  },
  {
    id: "mission",
    it: {
      title: "Mission",
      paragraphs: [
        "La mission dell'ICCD è colmare il divario tra il pensiero accademico e la pratica diplomatica nel campo della cultura e dello sport.",
        "In un'epoca in cui il soft power è diventato una delle leve principali della politica estera e in cui lo sport, la cultura e la comunicazione sono strumenti di influenza al pari delle alleanze militari ed economiche, il Centro intende offrire un punto di riferimento autorevole e indipendente per chi lavora, studia o decide all'intersezione tra questi mondi.",
        "ICCD Rome è nato a Roma non per caso: in una città con una vocazione diplomatica millenaria, il Centro vuole contribuire a costruire il lessico, gli strumenti e la cultura necessari per fare dell'Italia un protagonista consapevole della diplomazia del XXI secolo.",
      ],
    },
    en: {
      title: "Mission",
      paragraphs: [
        "The mission of ICCD is to bridge the gap between academic thinking and diplomatic practice in the fields of culture and sport.",
        "At a time when soft power has become one of the central levers of foreign policy and sport, culture and communication serve as instruments of influence no less than military or economic alliances, the Centre aims to provide an authoritative and independent point of reference for those who work, study or decide at the intersection of these worlds.",
        "ICCD Rome was founded in Rome by design: in a city with a millennia-old diplomatic vocation, the Centre seeks to help build the language, the tools and the culture needed to make Italy a conscious protagonist of twenty-first century diplomacy.",
      ],
    },
  },
  {
    id: "comitato-scientifico",
    it: {
      title: "Comitato Scientifico",
      paragraphs: [
        "I profili dei componenti del Comitato Scientifico saranno disponibili a breve.",
      ],
    },
    en: {
      title: "Scientific Committee",
      paragraphs: ["The profiles of the Scientific Committee members will be available soon."],
    },
  },
];

export default function ICCD() {
  const { lang } = useLanguage();
  return (
    <Layout>
      <Helmet>
        <title>{title} — SSML Gregorio VII</title>
        <meta name="description" content={sections[0][lang].paragraphs[0]} />
      </Helmet>

      <div data-no-translate>
        <section className="bg-brand-deep text-brand-foreground">
          <div className="container-x py-16 md:py-24">
            <div className="eyebrow text-gold">
              <span className="gold-rule" />
              ICCD Rome
            </div>
            <h1 className="mt-5 max-w-4xl font-display text-4xl sm:text-5xl md:text-6xl">
              International Centre for <span className="text-gold">Cultural Diplomacy</span>
            </h1>
          </div>
        </section>

        <div className="container-x divide-y divide-border">
          {sections.map(({ id, [lang]: content }) => (
            <section
              key={id}
              id={id}
              aria-labelledby={id + "-title"}
              className="scroll-mt-40 py-10 md:py-14"
            >
              <h2 id={id + "-title"} className="mb-5 text-3xl text-brand-deep md:text-4xl">
                {content.title}
              </h2>
              <div className="max-w-3xl space-y-4 font-serif text-lg leading-relaxed">
                {content.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </Layout>
  );
}
