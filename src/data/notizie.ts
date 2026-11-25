export type Notizia = {
  slug: string;
  data: string;
  categoria: string;
  titolo: string;
  estratto: string;
  contenuto: string[];
  immagine: string;
};

import egitto from "@/assets/rome.jpg";
import ditals from "@/assets/classroom.jpg";
import funari from "@/assets/students.jpg";
import erasmus from "@/assets/erasmus.jpg";
import geo from "@/assets/geopolitica.jpg";

export const notizie: Notizia[] = [
  {
    slug: "tirocinio-egitto-roma",
    data: "03 Febbraio 2026",
    categoria: "Internazionalizzazione",
    titolo: "Visita all'Accademia d'Egitto: arte, internazionalizzazione e nuovi tirocini",
    estratto:
      "Visita culturale all'Accademia d'Egitto di Belle Arti: un'esperienza tra arte, dialogo interculturale e nuove opportunità di tirocinio per gli studenti SSML.",
    contenuto: [
      "Una delegazione di studenti e docenti della SSML Gregorio VII ha visitato l'Accademia d'Egitto di Belle Arti a Roma, dando avvio ad una collaborazione strutturata che porterà a nuove opportunità di tirocinio nel campo della mediazione culturale.",
      "L'iniziativa si inserisce nel programma di internazionalizzazione che vede la nostra Scuola attiva nella costruzione di ponti tra culture diverse, valorizzando il dialogo come strumento di crescita formativa e professionale.",
      "Gli studenti coinvolti avranno l'opportunità di affiancare lo staff dell'Accademia in attività di traduzione, organizzazione eventi e accoglienza del pubblico internazionale.",
    ],
    immagine: egitto,
  },
  {
    slug: "ditals",
    data: "22 Gennaio 2026",
    categoria: "Certificazioni",
    titolo: "DITALS I Livello — Corso di preparazione",
    estratto:
      "Corso di preparazione alla certificazione DITALS di I livello — Febbraio 2026. Aperte le iscrizioni presso la sede di Roma.",
    contenuto: [
      "Nel mese di febbraio prende avvio presso la SSML Gregorio VII il corso di preparazione alla certificazione DITALS di I livello, rilasciata dall'Università per Stranieri di Siena.",
      "Il corso è rivolto a laureati, insegnanti e professionisti che desiderano specializzarsi nell'insegnamento della lingua italiana a stranieri.",
      "La frequenza è prevista in modalità mista, con sessioni in aula e materiali online disponibili sulla piattaforma e-learning della Scuola.",
    ],
    immagine: ditals,
  },
  {
    slug: "evento-comunicazione-funari",
    data: "17 Dicembre 2025",
    categoria: "Eventi",
    titolo: "L'Algoritmo Funari: populismo, infotainment e comunicazione politica",
    estratto:
      "Quando la comunicazione diventa chiave per leggere il presente: un confronto sulla televisione, i social network e la politica contemporanea.",
    contenuto: [
      "La formazione universitaria si arricchisce quando apre le porte al confronto diretto con autori, professionisti e protagonisti del dibattito pubblico.",
      "L'incontro ha visto la partecipazione di docenti, giornalisti e studiosi che hanno analizzato il rapporto tra comunicazione popolare, social network e nuove forme di partecipazione politica.",
      "Un appuntamento che si inserisce nel ciclo di seminari promosso dal corso di Laurea Magistrale LM-94.",
    ],
    immagine: funari,
  },
  {
    slug: "erasmus-2026",
    data: "08 Dicembre 2025",
    categoria: "Erasmus",
    titolo: "Erasmus+ 2026: aperti i nuovi bandi per mobilità studio e tirocinio",
    estratto:
      "Pubblicato il bando per le mobilità Erasmus+ dell'anno accademico 2026/2027. Oltre 40 destinazioni in Europa e nel mondo.",
    contenuto: [
      "Sono ufficialmente aperte le candidature per le mobilità Erasmus+ 2026/2027. Gli studenti SSML Gregorio VII potranno scegliere tra oltre 40 atenei partner in Europa, dagli Stati Baltici alla Penisola Iberica.",
      "Sono inoltre previsti scambi extra-UE con università di Brasile, Giappone, Cina, Emirati Arabi Uniti, Stati Uniti e Australia.",
      "Le candidature dovranno essere presentate entro il 15 marzo 2026 attraverso il portale di Ateneo.",
    ],
    immagine: erasmus,
  },
  {
    slug: "geopolitica-corso",
    data: "20 Novembre 2025",
    categoria: "Alta Formazione",
    titolo: "Geopolitica e competizione tecnologica: al via la seconda edizione",
    estratto:
      "Riapre il Corso di Alta Formazione in Geopolitica, Geoeconomia e Competizione Tecnologica. Docenti dell'intelligence, della diplomazia e dell'industria.",
    contenuto: [
      "Il mondo è in bilico. Il Corso di Alta Formazione in Geopolitica, Geoeconomia e Competizione Tecnologica nasce per formare professionisti capaci di interpretare i nuovi scenari globali.",
      "Tra i temi affrontati: relazioni internazionali, strategie militari, intelligence economica, nuove tecnologie, nucleare e scenari di guerra.",
      "Il corso è coordinato da docenti universitari, analisti e operatori del settore.",
    ],
    immagine: geo,
  },
  {
    slug: "doppiaggio-master",
    data: "05 Novembre 2025",
    categoria: "Master",
    titolo: "Master in Traduzione, Adattamento e Doppiaggio: la voce italiana del cinema",
    estratto:
      "Diventa un maestro del doppiaggio. Iscrizioni aperte al Master in collaborazione con i principali studi della Capitale.",
    contenuto: [
      "Il Master in Traduzione, Adattamento e Doppiaggio Cinetelevisivo offre una formazione tecnica e artistica di alto profilo nel settore dell'audiovisivo.",
      "Le lezioni si svolgono in collaborazione con studi di doppiaggio professionali e docenti di fama nazionale.",
      "Al termine del percorso, gli studenti hanno l'opportunità di svolgere un tirocinio formativo presso le principali società del settore.",
    ],
    immagine: ditals,
  },
];
