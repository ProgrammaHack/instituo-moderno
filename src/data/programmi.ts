import sportImg from "@/assets/triennale/sport.jpg";
import irImg from "@/assets/triennale/international-relations.jpg";
import comunicazioneImg from "@/assets/triennale/comunicazione.jpg";
import tourismImg from "@/assets/triennale/tourism.jpg";
import criminologiaImg from "@/assets/triennale/criminologia.jpg";
import fashionImg from "@/assets/triennale/fashion.jpg";
import musicImg from "@/assets/triennale/music.jpg";

export type Indirizzo = {
  slug: string;
  titolo: string;
  sottotitolo: string;
  descrizione: string;
  img: string;
  pianoStudi: {
    anno: string;
    materie: { nome: string; ssd?: string; cfu: number }[];
  }[];
  sbocchi: string[];
};

// Helper: aggiunge crediti a scelta libera per portare l'anno a 60 CFU
const fillTo60 = (materie: { nome: string; ssd?: string; cfu: number }[]) => {
  const tot = materie.reduce((s, m) => s + m.cfu, 0);
  if (tot >= 60) return materie;
  return [...materie, { nome: "Crediti a scelta dello studente / attività integrative", cfu: 60 - tot }];
};

const make = (raw: Indirizzo): Indirizzo => ({
  ...raw,
  pianoStudi: raw.pianoStudi.map((a) => ({ ...a, materie: fillTo60(a.materie) })),
});

export const indirizziTriennale: Indirizzo[] = [
  make({
    slug: "sport-management",
    titolo: "Sport",
    sottotitolo: "Sport Management — gestione e comunicazione dell'industria sportiva",
    descrizione:
      "La specializzazione in Sport Management è progettata per chi desidera coniugare la passione per le lingue con un profondo interesse per il mondo sportivo. Il programma offre una panoramica esaustiva delle dinamiche sportive a livello internazionale, esplorando la competizione, l'economia, la comunicazione, la cultura e l'emozione nel contesto sportivo. L'area si distingue per l'approccio interdisciplinare e innovativo: gli studenti affrontano tematiche cruciali come la gestione dei diritti delle società e degli atleti, le tecniche comunicative nel settore sportivo, il supporto alla progettazione di eventi e la promozione di brand a livello internazionale.",
    img: sportImg,
    pianoStudi: [
      {
        anno: "Primo anno",
        materie: [
          { nome: "Lingua e Letteratura Italiana", ssd: "ITA-01/A", cfu: 6 },
          { nome: "Linguistica Applicata", ssd: "GLOT-01/A", cfu: 6 },
          { nome: "Mediazione Linguistica Inglese 1", ssd: "ANGL-01/C", cfu: 15 },
          { nome: "Mediazione Linguistica Seconda Lingua 1", cfu: 15 },
          { nome: "Diritto Sportivo, Contrattualistica e Compliance", ssd: "GIUR-04/A", cfu: 6 },
          { nome: "Strategie e Politiche di Marketing Sportivo", ssd: "ECON-07/A", cfu: 6 },
          { nome: "Sport Digital Transformation and Fan Engagement", ssd: "INFO-01/C", cfu: 6 },
        ],
      },
      {
        anno: "Secondo anno",
        materie: [
          { nome: "Cultura Inglese", ssd: "ANGL-01/A", cfu: 6 },
          { nome: "Cultura Seconda Lingua", cfu: 6 },
          { nome: "Mediazione Linguistica Inglese 2", ssd: "ANGL-01/C", cfu: 12 },
          { nome: "Mediazione Linguistica Seconda Lingua 2", cfu: 12 },
          { nome: "Laboratorio di Teorie e Tecniche di Conduzione Sportiva Radio-Televisiva", cfu: 6 },
          { nome: "Management dell'Atleta e dell'Industria Sportiva", ssd: "ECON-07/A", cfu: 6 },
          { nome: "Eventi Sportivi, Turismo e Sostenibilità", ssd: "ECON-07/A", cfu: 6 },
          { nome: "Psicologia dello Sport e della Salute", ssd: "PSIC-01/A", cfu: 6 },
        ],
      },
      {
        anno: "Terzo anno",
        materie: [
          { nome: "Mediazione Linguistica Inglese 3", ssd: "ANGL-01/C", cfu: 15 },
          { nome: "Mediazione Linguistica Seconda Lingua 3", cfu: 15 },
          { nome: "Attività formative a scelta dello studente", cfu: 12 },
          { nome: "Laboratorio di Sport Communication and Brand Reputation", cfu: 6 },
          { nome: "Tirocinio curriculare", cfu: 6 },
          { nome: "Elaborato finale", cfu: 6 },
        ],
      },
    ],
    sbocchi: [
      "Assistente contrattualistica",
      "Sport Event Manager",
      "Marketing e comunicazione sportiva",
      "Telecronista / Giornalista",
      "Gestione impianti sportivi",
      "Consulenza sportiva",
      "Conferenze stampa",
      "Academy e E-sports",
      "Mediatore linguistico",
    ],
  }),
  make({
    slug: "international-relations",
    titolo: "International Relations and Mediation Studies",
    sottotitolo: "Relazioni internazionali, diplomazia e mediazione interculturale",
    descrizione:
      "La specializzazione in International Relations and Mediation Studies è dedicata a chi desidera combinare la passione per le lingue con lo studio delle relazioni internazionali. Gli studenti acquisiscono competenze avanzate in mediazione linguistica e culturale insieme a una profonda comprensione delle dinamiche politiche, economiche e sociali che influenzano le relazioni internazionali. Il percorso permette una forte personalizzazione del piano di studi e prepara a operare in contesti globali complessi, con competenze in negoziazione, mediazione e diplomazia.",
    img: irImg,
    pianoStudi: [
      {
        anno: "Primo anno",
        materie: [
          { nome: "Lingua e Letteratura Italiana", ssd: "ITA-01/A", cfu: 6 },
          { nome: "Linguistica Applicata", ssd: "GLOT-01/A", cfu: 6 },
          { nome: "Mediazione Linguistica Inglese 1", ssd: "ANGL-01/C", cfu: 15 },
          { nome: "Mediazione Linguistica Seconda Lingua 1", cfu: 15 },
          { nome: "Diritto Internazionale", ssd: "GIUR-09/A", cfu: 6 },
          { nome: "Storia delle Relazioni Internazionali", ssd: "GSPS-04/B", cfu: 6 },
          { nome: "Informatica", ssd: "INFO-01/A", cfu: 6 },
        ],
      },
      {
        anno: "Secondo anno",
        materie: [
          { nome: "Cultura Inglese", ssd: "ANGL-01/A", cfu: 6 },
          { nome: "Cultura Seconda Lingua", cfu: 6 },
          { nome: "Mediazione Linguistica Inglese 2", ssd: "ANGL-01/C", cfu: 12 },
          { nome: "Mediazione Linguistica Seconda Lingua 2", cfu: 12 },
          { nome: "Negoziazione Internazionale e Risoluzione dei Conflitti", ssd: "GIUR-09/A", cfu: 6 },
          { nome: "Geopolitica e Governance Globale", ssd: "GSPS-04/B", cfu: 6 },
          { nome: "Attività/laboratori a scelta", cfu: 6 },
        ],
      },
      {
        anno: "Terzo anno",
        materie: [
          { nome: "Mediazione Linguistica Inglese 3", ssd: "ANGL-01/C", cfu: 15 },
          { nome: "Mediazione Linguistica Seconda Lingua 3", cfu: 15 },
          { nome: "Attività formative a scelta dello studente", cfu: 12 },
          { nome: "Workshop di indirizzo", cfu: 6 },
          { nome: "Tirocinio curriculare", cfu: 6 },
          { nome: "Elaborato finale", cfu: 6 },
        ],
      },
    ],
    sbocchi: [
      "Traduttore",
      "Mediatore linguistico e culturale",
      "Creatore di percorsi interlinguistici",
      "Analista di politica estera",
      "Interprete di conferenza istituzionale",
      "International Relation Manager",
      "Web Producer",
    ],
  }),
  make({
    slug: "comunicazione",
    titolo: "Comunicazione, Relazioni Pubbliche e Nuovi Media",
    sottotitolo: "Comunicazione d'impresa, PR e nuovi media",
    descrizione:
      "L'area di Comunicazione, Relazioni Pubbliche e Nuovi Media è pensata per chi desidera combinare la passione per le lingue con un interesse profondo per la trasformazione digitale e il suo impatto sociale. Questo programma prepara gli studenti a diventare promotori di cambiamenti sostenibili, capaci di interagire tra il mondo reale e l'ecosistema digitale. Gli studenti impareranno a sviluppare soluzioni innovative di marketing e comunicazione per le necessità emergenti delle comunità globali, comprendendo il ruolo cruciale della tecnologia e della comunicazione per un impatto positivo sulla società. Saranno formati per governare l'evoluzione digitale e sociale, individuare nuove opportunità di mercato e rispondere alle sfide della società in costante cambiamento.",
    img: comunicazioneImg,
    pianoStudi: [
      {
        anno: "Primo anno",
        materie: [
          { nome: "Lingua e Letteratura Italiana", ssd: "ITA-01/A", cfu: 6 },
          { nome: "Linguistica Applicata", ssd: "GLOT-01/A", cfu: 6 },
          { nome: "Mediazione Linguistica Inglese 1", ssd: "ANGL-01/C", cfu: 15 },
          { nome: "Mediazione Linguistica Seconda Lingua 1", cfu: 15 },
          { nome: "Tecnologie e Piattaforme Digitali per il Content Management", ssd: "INFO-01/A", cfu: 6 },
          { nome: "Comunicazione d'Impresa", ssd: "ECON-07/A", cfu: 6 },
          { nome: "Economia Aziendale", ssd: "ECON-06/A", cfu: 6 },
        ],
      },
      {
        anno: "Secondo anno",
        materie: [
          { nome: "Cultura Inglese", ssd: "ANGL-01/A", cfu: 6 },
          { nome: "Cultura Seconda Lingua", cfu: 6 },
          { nome: "Mediazione Linguistica Inglese 2", ssd: "ANGL-01/C", cfu: 12 },
          { nome: "Mediazione Linguistica Seconda Lingua 2", cfu: 12 },
          { nome: "Relazioni Pubbliche e Brand Communication", ssd: "GSPS-06/A", cfu: 6 },
          { nome: "Teorie e Tecniche dei Linguaggi Pubblicitari", ssd: "PEMM-01/B", cfu: 6 },
          { nome: "Laboratorio di Strategie di Marketing Digitale", cfu: 6 },
          { nome: "Diritto dell'Informazione e della Comunicazione", ssd: "GIUR-01/A", cfu: 6 },
        ],
      },
      {
        anno: "Terzo anno",
        materie: [
          { nome: "Mediazione Linguistica Inglese 3", ssd: "ANGL-01/C", cfu: 15 },
          { nome: "Mediazione Linguistica Seconda Lingua 3", cfu: 15 },
          { nome: "Attività formative a scelta dello studente", cfu: 12 },
          { nome: "Laboratorio di Creatività e Contenuti per i Social Media", cfu: 6 },
          { nome: "Tirocinio curriculare", cfu: 6 },
          { nome: "Elaborato finale", cfu: 6 },
        ],
      },
    ],
    sbocchi: [
      "Digital Transformation Manager",
      "Innovation Consultant",
      "Social Impact Strategist",
      "Digital Entrepreneur",
      "Data Analyst per il sociale",
      "Social Media Specialist",
      "Content Strategist",
      "Policy Advisor",
      "Mediatore linguistico",
    ],
  }),
  make({
    slug: "international-tourism",
    titolo: "International Tourism and Hospitality Management",
    sottotitolo: "Hospitality, Ho.Re.Ca. e turismo sostenibile",
    descrizione:
      "La specializzazione in International Tourism and Hospitality Management è dedicata a chi desidera unire le lingue alla gestione del turismo e dell'hospitality in contesti locali e internazionali. Il percorso forma professionisti del settore Ho.Re.Ca., con competenze nella progettazione di itinerari turistici, gestione alberghiera, marketing del patrimonio culturale e turismo sostenibile. Il programma integra teoria e pratica attraverso collaborazioni con aziende del settore e PA, formando esperti nella gestione delle interconnessioni tra turismo, cultura, lusso ed eventi.",
    img: tourismImg,
    pianoStudi: [
      {
        anno: "Primo anno",
        materie: [
          { nome: "Lingua e Letteratura Italiana", ssd: "ITA-01/A", cfu: 6 },
          { nome: "Linguistica Applicata", ssd: "GLOT-01/A", cfu: 6 },
          { nome: "Mediazione Linguistica Inglese 1", ssd: "ANGL-01/C", cfu: 15 },
          { nome: "Mediazione Linguistica Seconda Lingua 1", cfu: 15 },
          { nome: "Progettazione dei circuiti turistici nazionali e internazionali", cfu: 6 },
          { nome: "Risvolti pratici di editoria", ssd: "HIST-04/C", cfu: 6 },
          { nome: "Marketing per le eccellenze del patrimonio artistico e culturale", ssd: "GSPS-06/A", cfu: 6 },
        ],
      },
      {
        anno: "Secondo anno",
        materie: [
          { nome: "Cultura Inglese", ssd: "ANGL-01/A", cfu: 6 },
          { nome: "Cultura Seconda Lingua", cfu: 6 },
          { nome: "Mediazione Linguistica Inglese 2", ssd: "ANGL-01/C", cfu: 12 },
          { nome: "Mediazione Linguistica Seconda Lingua 2", cfu: 12 },
          { nome: "Diritto del turismo", ssd: "GIUR-02/A", cfu: 6 },
          { nome: "Business planning e Ho.Re.Ca.", ssd: "ECON-07/A", cfu: 6 },
          { nome: "Green management e turismo sostenibile", ssd: "SDEA-01/A", cfu: 6 },
          { nome: "Antropologia delle arti", cfu: 6 },
        ],
      },
      {
        anno: "Terzo anno",
        materie: [
          { nome: "Mediazione Linguistica Inglese 3", ssd: "ANGL-01/C", cfu: 15 },
          { nome: "Mediazione Linguistica Seconda Lingua 3", cfu: 15 },
          { nome: "Laboratorio di turismo esperienziale", cfu: 6 },
          { nome: "Attività a scelta dello studente", cfu: 12 },
          { nome: "Tirocinio curriculare", cfu: 6 },
          { nome: "Elaborato finale", cfu: 6 },
        ],
      },
    ],
    sbocchi: [
      "Gestione alberghiera",
      "Restaurant Manager",
      "Tour Operator",
      "Guida turistica",
      "Event Manager turistico",
      "Green Tourism Manager",
      "Consulente turistico",
      "Hospitality Manager",
    ],
  }),
  make({
    slug: "criminologia",
    titolo: "Criminologia",
    sottotitolo: "Criminological Studies and Cybersecurity — prevenzione, investigazione e sicurezza",
    descrizione:
      "La specializzazione in Criminological Studies and Cybersecurity è rivolta a studenti con una forte passione per le lingue e un interesse per la criminologia e la sicurezza. Il percorso forma professionisti multilingue con una visione globale, capaci di operare nella prevenzione, nell'indagine, nell'analisi e nell'accertamento della criminalità sia in Italia che all'estero. Il corso prevede lo studio approfondito del sostegno alle vittime, dei responsabili di reato, delle autorità pubbliche e dei media, fornendo una solida base teorica e pratica che unisce lingue, criminologia, sociologia della devianza, psicologia criminale, vittimologia e cybersecurity.",
    img: criminologiaImg,
    pianoStudi: [
      {
        anno: "Primo anno",
        materie: [
          { nome: "Lingua e Letteratura Italiana", ssd: "ITA-01/A", cfu: 6 },
          { nome: "Linguistica Applicata", ssd: "GLOT-01/A", cfu: 6 },
          { nome: "Mediazione Linguistica Inglese 1", ssd: "ANGL-01/C", cfu: 15 },
          { nome: "Mediazione Linguistica Seconda Lingua 1", cfu: 15 },
          { nome: "Cybercrime and Web Security", ssd: "INFO-01/A", cfu: 6 },
          { nome: "Criminologia e Vittimologia", ssd: "GSPS-07/B", cfu: 6 },
          { nome: "Psicologia Criminale e Analisi Comportamentale", ssd: "PSIC-03/A", cfu: 6 },
        ],
      },
      {
        anno: "Secondo anno",
        materie: [
          { nome: "Cultura Inglese", ssd: "ANGL-01/A", cfu: 6 },
          { nome: "Cultura Seconda Lingua", cfu: 6 },
          { nome: "Mediazione Linguistica Inglese 2", ssd: "ANGL-01/C", cfu: 12 },
          { nome: "Mediazione Linguistica Seconda Lingua 2", cfu: 12 },
          { nome: "Fondamenti di Diritto Penale e Penitenziario", ssd: "GIUR-14/A", cfu: 6 },
          { nome: "Sociologia della Devianza e della Violenza", ssd: "GSPS-07/B", cfu: 6 },
          { nome: "Laboratorio di Scienze Forensi e Analisi della Scena del Crimine", cfu: 6 },
          { nome: "Criminalità Economica e Finanziaria", ssd: "ECON-03/A", cfu: 6 },
        ],
      },
      {
        anno: "Terzo anno",
        materie: [
          { nome: "Mediazione Linguistica Inglese 3", ssd: "ANGL-01/C", cfu: 15 },
          { nome: "Mediazione Linguistica Seconda Lingua 3", cfu: 15 },
          { nome: "Attività formative a scelta dello studente (si consiglia per omogeneità di percorso)", cfu: 12 },
          { nome: "Sicurezza Globale con modulo di Terrorismo Internazionale", ssd: "GIUR-09/A", cfu: 6 },
          { nome: "Workshop di indirizzo", cfu: 6 },
          { nome: "Tirocinio curriculare", cfu: 6 },
          { nome: "Elaborato finale", cfu: 6 },
        ],
      },
    ],
    sbocchi: [
      "Gestione delle emergenze",
      "Sicurezza aziendale",
      "Assistenza case circondariali",
      "Perito forense",
      "Prevenzione del crimine",
      "Sicurezza informatica",
      "Studi legali",
      "Centri di ascolto",
      "Mediatore linguistico",
    ],
  }),
  make({
    slug: "fashion",
    titolo: "Fashion and Luxury Management",
    sottotitolo: "Marketing, retail e tutela del Made in Italy",
    descrizione:
      "La specializzazione in Fashion and Luxury Management è rivolta a coloro che desiderano coniugare la passione per le lingue con l'interesse per il settore della moda e del lusso. Il corso è strutturato per fornire competenze essenziali in marketing, vendite ed esportazione di prodotti di lusso. Gli studenti esploreranno la creazione di lessici specifici per una comunicazione efficace, sia cartacea che digitale, e approfondiranno la promozione e la tutela del Made in Italy. Il percorso è pensato per affrontare le sfide del settore, con un'attenzione particolare alla sostenibilità ecologica e alla continua evoluzione dei mercati globali. Attraverso un approccio multidisciplinare, il corso prepara gli studenti a comprendere e gestire tutte le fasi della filiera del lusso, dalla produzione alla commercializzazione.",
    img: fashionImg,
    pianoStudi: [
      {
        anno: "Primo anno",
        materie: [
          { nome: "Lingua e Letteratura Italiana", ssd: "ITA-01/A", cfu: 6 },
          { nome: "Linguistica Applicata", ssd: "GLOT-01/A", cfu: 6 },
          { nome: "Mediazione Linguistica Inglese 1", ssd: "ANGL-01/C", cfu: 15 },
          { nome: "Mediazione Linguistica Seconda Lingua 1", cfu: 15 },
          { nome: "Fashion and Luxury Business", ssd: "ECON-06/A", cfu: 6 },
          { nome: "Brand Marketing and Strategy", ssd: "ECON-07/A", cfu: 6 },
          { nome: "Web Marketing and E-commerce Management", ssd: "INFO-01/A", cfu: 6 },
        ],
      },
      {
        anno: "Secondo anno",
        materie: [
          { nome: "Cultura Inglese", ssd: "ANGL-01/A", cfu: 6 },
          { nome: "Cultura Seconda Lingua", cfu: 6 },
          { nome: "Mediazione Linguistica Inglese 2", ssd: "ANGL-01/C", cfu: 12 },
          { nome: "Mediazione Linguistica Seconda Lingua 2", cfu: 12 },
          { nome: "Proprietà Intellettuale e Tutela del Brand", ssd: "GIUR-04/A", cfu: 6 },
          { nome: "Laboratorio di Strategie di Corporate e Internazionalizzazione del Prodotto", cfu: 6 },
          { nome: "Organizzazione, Gestione e Valutazione di Eventi e Manifestazioni", ssd: "ECON-06/A", cfu: 6 },
          { nome: "Editoria e Cultura della Comunicazione per la Moda e il Lusso", ssd: "HIST-04/C", cfu: 6 },
        ],
      },
      {
        anno: "Terzo anno",
        materie: [
          { nome: "Mediazione Linguistica Inglese 3", ssd: "ANGL-01/C", cfu: 15 },
          { nome: "Mediazione Linguistica Seconda Lingua 3", cfu: 15 },
          { nome: "Attività formative a scelta dello studente", cfu: 12 },
          { nome: "Laboratorio di Moda, Lusso e Media", cfu: 6 },
          { nome: "Tirocinio curriculare", cfu: 6 },
          { nome: "Elaborato finale", cfu: 6 },
        ],
      },
    ],
    sbocchi: [
      "Risorse Umane",
      "Brand Manager",
      "Retail Manager",
      "Public Relations Specialist",
      "Analista dei Mercati del Lusso",
      "Giornalista ed Editore",
      "Fashion Buyer",
      "Mediatore linguistico",
    ],
  }),
  make({
    slug: "music",
    titolo: "Music Management and Entertainment",
    sottotitolo: "Industria musicale, artist management e innovazione",
    descrizione:
      "La specializzazione in Music Management and Entertainment è dedicata a chi desidera unire le lingue alla gestione del settore musicale e dell'intrattenimento. Il percorso forma professionisti capaci di operare nell'industria musicale e negli eventi, con competenze in marketing, produzione, diritto musicale, gestione artistica e innovazione tecnologica. Gli studenti sviluppano capacità per lavorare in contesti globali tra musica, spettacolo, eventi e business dell'entertainment.",
    img: musicImg,
    pianoStudi: [
      {
        anno: "Primo anno",
        materie: [
          { nome: "Lingua e Letteratura Italiana", ssd: "ITA-01/A", cfu: 6 },
          { nome: "Linguistica Applicata", ssd: "GLOT-01/A", cfu: 6 },
          { nome: "Mediazione Linguistica Inglese 1", ssd: "ANGL-01/C", cfu: 15 },
          { nome: "Mediazione Linguistica Seconda Lingua 1", cfu: 15 },
          { nome: "Management dell'industria musicale", ssd: "ECON-07/A", cfu: 6 },
          { nome: "Gestione artistica e relazioni con gli artisti", ssd: "GSPS-06/A", cfu: 6 },
          { nome: "Media digitali e marketing digitale", ssd: "INFO-01/A", cfu: 6 },
        ],
      },
      {
        anno: "Secondo anno",
        materie: [
          { nome: "Cultura Inglese", ssd: "ANGL-01/A", cfu: 6 },
          { nome: "Cultura Seconda Lingua", cfu: 6 },
          { nome: "Mediazione Linguistica Inglese 2", ssd: "ANGL-01/C", cfu: 12 },
          { nome: "Mediazione Linguistica Seconda Lingua 2", cfu: 12 },
          { nome: "Analisi del mercato musicale e strategie di business", ssd: "ECON-07/A", cfu: 6 },
          { nome: "Diritto della musica e proprietà intellettuale", ssd: "GIUR-04/A", cfu: 6 },
          { nome: "Finanza musicale e pianificazione", ssd: "ECON-09/A", cfu: 6 },
          { nome: "Laboratorio di innovazione e tecnologia musicale", cfu: 6 },
        ],
      },
      {
        anno: "Terzo anno",
        materie: [
          { nome: "Mediazione Linguistica Inglese 3", ssd: "ANGL-01/C", cfu: 15 },
          { nome: "Mediazione Linguistica Seconda Lingua 3", cfu: 15 },
          { nome: "Attività formative a scelta dello studente", cfu: 12 },
          { nome: "Laboratorio di eventi musicali", cfu: 6 },
          { nome: "Tirocinio curriculare", cfu: 6 },
          { nome: "Elaborato finale", cfu: 6 },
        ],
      },
    ],
    sbocchi: [
      "Music Manager",
      "Music Event Manager",
      "Music Marketing Manager",
      "Creative Director",
      "Consulente diritti d'autore",
      "Consulente licenze musicali",
      "Music Producer Coordinator",
    ],
  }),
];

export const lingueDisponibili = {
  prima: "Inglese",
  seconda: ["Spagnolo", "Francese", "Tedesco", "Portoghese", "Russo", "Cinese", "Giapponese", "Coreano", "Arabo"],
};
