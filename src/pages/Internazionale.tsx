import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/Layout";
import { ArrowRight, Globe2, FileText, GraduationCap, Download, Award, Clock, Briefcase, BookOpen, CheckCircle2, User, ExternalLink, Image as ImageIcon, X } from "lucide-react";
import erasmus from "@/assets/erasmus.jpg";
import { Editable, EditableImage, useEditableContent } from "@/hooks/useEditableContent";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { signedUrlForPath } from "@/lib/media";
import { cacheFirstList, snapshotBandi } from "@/lib/cmsFallback";
import { usePartners } from "@/hooks/useCmsData";
import { Button } from "@/components/ui/button";

const SLUG = "internazionale";

const CAT_LABELS: Record<string, string> = {
  bando: "Bandi",
  modulistica: "Modulistica",
  atto: "Atti",
  erasmus_bando: "Bandi Erasmus",
  erasmus_modulistica: "Modulistica Erasmus",
  erasmus_atto: "Atti Erasmus",
};

// Solo i documenti realmente Erasmus compaiono in questa pagina:
// tutto il resto vive nella sezione "Bandi, Modulistica e Atti".
// Un documento è "Erasmus" se ha una categoria erasmus_* (scelta dall'area riservata)
// oppure se titolo/descrizione citano esplicitamente Erasmus/ECHE.
const ERASMUS_KEYWORDS = ["erasmus", "eche"];

export function isErasmusDoc(b: any) {
  const cat = String(b?.category ?? "").toLowerCase();
  if (cat.startsWith("erasmus")) return true;
  const hay = `${b?.title ?? ""} ${b?.description ?? ""}`.toLowerCase();
  return ERASMUS_KEYWORDS.some((k) => hay.includes(k));
}



function ErasmusDocuments() {
  const { data, isLoading } = useQuery({
    queryKey: ["cms", "bandi", "erasmus-public"],
    staleTime: 24 * 60 * 60 * 1000,
    queryFn: (): Promise<any[]> =>
      cacheFirstList<any>(
        "bandi",
        async () => {
          const { data, error } = await supabase
            .from("bandi" as any)
            .select("*")
            .eq("active", true)
            .order("category", { ascending: true })
            .order("sort_order", { ascending: true });
          if (error) throw error;
          return (data ?? []) as any[];
        },
        () => snapshotBandi() as any[],
      ),
  });

  async function openDoc(b: any, e: React.MouseEvent) {
    // Prefer regenerating a fresh signed URL from the stored path (handles expired tokens)
    if (b.pdf_path) {
      e.preventDefault();
      try {
        const url = await signedUrlForPath(b.pdf_path);
        window.open(url, "_blank", "noopener,noreferrer");
      } catch {
        if (b.pdf_url) window.open(b.pdf_url, "_blank", "noopener,noreferrer");
      }
    }
  }

  if (isLoading) {
    return <div className="text-sm text-muted-foreground">Caricamento documenti…</div>;
  }
  const items = (data ?? []).filter(isErasmusDoc);
  if (items.length === 0) {
    return <div className="text-sm text-muted-foreground bg-background p-6 border border-border">Nessun documento Erasmus pubblicato. I file Erasmus caricati dall'area riservata compariranno qui automaticamente.</div>;
  }

  const grouped = items.reduce<Record<string, any[]>>((acc, b) => {
    (acc[b.category] ||= []).push(b);
    return acc;
  }, {});

  return (
    <div className="space-y-8">
      {Object.entries(grouped).map(([cat, list]) => (
        <div key={cat}>
          <h3 className="text-sm uppercase tracking-widest text-brand-deep/70 mb-3">{CAT_LABELS[cat] ?? cat}</h3>
          <div className="grid md:grid-cols-2 gap-px bg-border">
            {list.map((b) => {
              const hasFile = !!b.pdf_url || !!b.pdf_path;
              const Icon = hasFile ? Download : ExternalLink;
              return (
                <a
                  key={b.id}
                  href={b.pdf_url ?? "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => hasFile && openDoc(b, e)}
                  className={`bg-background p-5 flex items-center justify-between gap-4 transition-colors ${hasFile ? "hover:bg-brand-soft" : "opacity-60 cursor-not-allowed"}`}
                  aria-disabled={!hasFile}
                >
                  <div className="min-w-0">
                    <div className="font-medium text-brand-deep truncate">{b.title}</div>
                    <div className="mt-1 text-xs text-muted-foreground truncate">
                      {b.pdf_filename ?? b.description ?? (hasFile ? "PDF" : "In arrivo")}
                    </div>
                  </div>
                  <Icon className="h-5 w-5 text-brand shrink-0" />
                </a>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

const paesiUE = [
  "Belgio", "Bulgaria", "Cechia", "Danimarca", "Germania", "Estonia", "Irlanda",
  "Grecia", "Spagna", "Francia", "Croazia", "Italia", "Cipro", "Lettonia",
  "Lituania", "Lussemburgo", "Ungheria", "Malta", "Paesi Bassi", "Austria",
  "Polonia", "Portogallo", "Romania", "Slovenia", "Slovacchia", "Finlandia", "Svezia",
];
const paesiEFTA = ["Norvegia", "Islanda", "Liechtenstein"];
const paesiCandidati = ["Repubblica della Macedonia del Nord", "Repubblica della Serbia", "Repubblica della Turchia"];

const mobilita = [
  {
    key: "studio",
    icon: GraduationCap,
    titolo: "Mobilità per studio o tesi",
    durata: "Tesi: 3 mesi · Studio: 1–2 semestri",
    desc: "Partecipazione alle lezioni presso l'istituto partner, esami sostenuti in loco e pieno riconoscimento dei CFU acquisiti. Possibilità di svolgere attività di ricerca per la preparazione della tesi.",
  },
  {
    key: "traineeship",
    icon: Briefcase,
    titolo: "Mobilità per traineeship / tirocinio",
    durata: "Da 2 a 12 mesi",
    desc: "Tirocinio presso aziende, società, organizzazioni e associazioni nei Paesi UE. Aperto anche ai neolaureati entro un anno dalla laurea.",
  },
  {
    key: "breve_studio",
    icon: BookOpen,
    titolo: "Mobilità breve per studio",
    durata: "Da 5 a 30 giorni",
    desc: "Esperienza formativa in modalità blended intensiva presso un ateneo partner, ideale per integrare il percorso accademico con un focus tematico internazionale.",
  },
  {
    key: "breve_tirocinio",
    icon: Clock,
    titolo: "Mobilità breve per tirocinio",
    durata: "Da 5 a 30 giorni",
    desc: "Tirocinio in modalità blended di breve durata, con riconoscimento formale dell'esperienza svolta.",
  },
];

const accordi: { paese: string; atenei: { name: string; code: string; schac?: string }[] }[] = [
  { paese: "Romania", atenei: [{ name: "Babeș-Bolyai University", code: "CLUJNAP01", schac: "ubbcluj.ro" }] },
  { paese: "Polonia", atenei: [{ name: "Akademia Nauk Stosowanych w Nowym Sączu", code: "PL NOWY-SA02", schac: "ans-ns.edu.pl" }] },
  { paese: "Lettonia", atenei: [{ name: "Latvijas Mākslas Akadēmija", code: "LV RIGA04", schac: "lma.lv" }] },
  { paese: "Spagna", atenei: [
    { name: "UNED (Madrid)", code: "E MADRID01" },
    { name: "Universidade da Coruña (Turismo / Filologia)", code: "E LA-CORU01" },
    { name: "Universidad Pablo de Olavide", code: "E SEVILLA03" },
  ]},
  { paese: "Cipro", atenei: [{ name: "University of Cyprus", code: "CY NICOSIA01" }] },
  { paese: "Irlanda", atenei: [{ name: "Technological University Dublin", code: "IRLDUBLIN44" }] },
  { paese: "Germania", atenei: [
    { name: "Technische Universität Dresden", code: "D DRESDEN02" },
    { name: "Universität Trier", code: "D TRIER01" },
  ]},
  { paese: "Turchia", atenei: [
    { name: "Necmettin Erbakan University", code: "TR KONYA04" },
    { name: "Ankara Science University", code: "TR ANKARA29" },
  ]},
  { paese: "Croazia", atenei: [
    { name: "University of Split", code: "HR SPLIT01" },
    { name: "Baltazar Zaprešić", code: "HR ZAPRESI01" },
    { name: "University of Rijeka", code: "HR RIJEKA01" },
    { name: "University of Zadar", code: "HR ZADAR01" },
  ]},
  { paese: "Ungheria", atenei: [
    { name: "Gál Ferenc University", code: "HU SZEGED04" },
    { name: "Kodolányi János University", code: "HU SZFVAR01" },
  ]},
  { paese: "Portogallo", atenei: [{ name: "Instituto Politécnico do Porto", code: "P PORTO05" }] },
  { paese: "Austria", atenei: [{ name: "Universität Innsbruck", code: "A INNSBRU01" }] },
  { paese: "Francia", atenei: [
    { name: "Lycée Georges Frêche", code: "F MONTPEL52" },
    { name: "University of Lille", code: "F LILLE103" },
  ]},
  { paese: "Grecia", atenei: [{ name: "University of Thessaly", code: "G VOLOS01" }] },
];

const AGREEMENT_PARTNER_NAMES: Record<string, string> = {
  CLUJNAP01: "Babeș-Bolyai Cluj",
  "E MADRID01": "UNED Madrid",
  "TR KONYA04": "Necmettin Erbakan Konya",
  "HR SPLIT01": "University of Split",
  "HR ZADAR01": "University of Zadar",
  "G VOLOS01": "University of Thessaly",
};

function normalizeInstitutionName(name: string) {
  return name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

function AgreementLogo({ name, code, fallback }: { name: string; code: string; fallback?: string | null }) {
  const { editMode, get, save, openMediaPicker, saving } = useEditableContent();
  const key = `acc_logo_${code}`;
  const stored = get(SLUG, key, fallback ?? "");
  const logo = stored === "__hidden__" ? "" : stored;
  if (!editMode) {
    return logo ? <img src={logo} alt="" loading="lazy" className="h-14 w-14 shrink-0 object-contain" /> : null;
  }
  return (
    <div className="relative shrink-0">
      <Button
        type="button"
        variant="outline"
        disabled={saving}
        className="h-14 w-14 p-1"
        title={logo ? "Cambia logo" : "Aggiungi logo"}
        aria-label={`${logo ? "Cambia" : "Aggiungi"} logo di ${name}`}
        onClick={() => openMediaPicker((url) => void save(SLUG, key, url))}
      >
        {logo ? <img src={logo} alt="" className="h-full w-full object-contain" /> : <ImageIcon className="text-muted-foreground" />}
      </Button>
      {logo && (
        <Button
          type="button"
          variant="outline"
          size="icon"
          disabled={saving}
          className="absolute -right-2 -top-2 h-6 w-6 text-destructive"
          title="Rimuovi logo"
          aria-label={`Rimuovi logo di ${name}`}
          onClick={() => void save(SLUG, key, "__hidden__")}
        ><X /></Button>
      )}
    </div>
  );
}

const benefici = [
  "Consolidano abilità linguistiche e disciplinari",
  "Acquisiscono nuove competenze",
  "Arricchiscono il proprio bagaglio di esperienze in ambienti multiculturali",
  "Migliorano le opportunità di inserimento nel mondo del lavoro",
];

export default function Internazionale() {
  const { data: partners = [] } = usePartners();
  const agreementLogo = (name: string, code: string) => {
    const names = [name, AGREEMENT_PARTNER_NAMES[code]].filter((value): value is string => Boolean(value)).map(normalizeInstitutionName);
    return partners.find((partner) => names.includes(normalizeInstitutionName(partner.name)))?.logo_url;
  };
  return (
    <Layout>
      <Helmet>
        <title>Internazionalizzazione & Erasmus+ — SSML Gregorio VII</title>
        <meta name="description" content="Programma Erasmus+ 2021-2027, ECHE, mobilità studio e tirocinio nei 33 Paesi aderenti. Accordi interistituzionali con oltre 20 atenei." />
      </Helmet>

      <section className="relative bg-brand-deep text-brand-foreground overflow-hidden">
        <div className="absolute inset-0">
          <EditableImage slug={SLUG} k="hero_image" src={erasmus} alt="Erasmus" className="h-full w-full object-cover opacity-25" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-brand-deep/80 to-brand-deep pointer-events-none" />
        <div className="relative container-x py-28">
          <Globe2 className="h-12 w-12 text-gold mb-6" strokeWidth={1.2} />
          <div className="eyebrow text-gold"><span className="gold-rule" /><Editable slug={SLUG} k="hero_eyebrow">Erasmus+ 2021-2027 · ECHE</Editable></div>
          <h1 className="mt-4 font-display text-5xl md:text-6xl text-brand-foreground max-w-4xl">
            <Editable slug={SLUG} k="hero_title">Studia, viaggia, lavora all'estero con la SSML Gregorio VII.</Editable>
          </h1>
          <Editable slug={SLUG} k="hero_sub" as="p" multiline className="mt-6 font-serif text-xl opacity-90 max-w-3xl block">
            Da oltre due decenni partecipiamo attivamente al programma Erasmus+, con una rete capillare di accordi interistituzionali nei 33 Paesi aderenti e pieno riconoscimento dei crediti.
          </Editable>
        </div>
      </section>

      {/* INFO GENERALI */}
      <section className="container-x py-20 grid md:grid-cols-12 gap-12">
        <div className="md:col-span-5">
          <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="info_eyebrow">Il programma</Editable></div>
          <h2 className="mt-4 text-4xl">
            <Editable slug={SLUG} k="info_title">Erasmus+: un'esperienza che apre al mondo.</Editable>
          </h2>
        </div>
        <div className="md:col-span-7 space-y-5 font-serif text-lg text-muted-foreground leading-relaxed">
          <Editable slug={SLUG} k="info_p1" as="p" multiline className="block">
            Il programma Erasmus+ offre agli studenti l'opportunità di vivere un'esperienza all'estero, conoscere nuove culture e arricchire il proprio percorso universitario. Tra i principali obiettivi: la crescita dell'identità europea, il rafforzamento della multiculturalità e del multilinguismo, il miglioramento delle prospettive lavorative dei cittadini europei.
          </Editable>
          <Editable slug={SLUG} k="info_p2" as="p" multiline className="block">
            Nel corso dei decenni di partecipazione al programma Erasmus+, la SSML Gregorio VII ha costruito una rete capillare di collaborazioni e accordi interistituzionali, ampliando costantemente le opportunità di studio e di tirocinio offerte a studenti e staff.
          </Editable>
          <Editable slug={SLUG} k="info_p3" as="p" multiline className="block">
            Ogni studente iscritto può usufruire fin dal primo anno di una Borsa Erasmus+ candidandosi al bando pubblicato ogni anno accademico.
          </Editable>

          <div className="pt-2">
            <div className="text-sm uppercase tracking-[0.18em] text-brand-deep font-semibold mb-3">
              <Editable slug={SLUG} k="benefici_title">Partecipando al Programma Erasmus gli studenti:</Editable>
            </div>
            <ul className="space-y-2 text-base">
              {benefici.map((b, i) => (
                <li key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-gold shrink-0 mt-0.5" strokeWidth={1.5} />
                  <Editable slug={SLUG} k={`beneficio_${i}`} as="span">{b}</Editable>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* PAESI ADERENTI */}
      <section className="bg-brand-soft py-20">
        <div className="container-x">
          <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="paesi_eyebrow">Paesi aderenti al Programma Erasmus+</Editable></div>
          <h2 className="mt-3 text-4xl mb-10"><Editable slug={SLUG} k="paesi_title">33 Paesi, un solo spazio europeo dell'istruzione.</Editable></h2>

          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-xl text-brand-deep mb-3"><Editable slug={SLUG} k="paesi_ue_title">27 Stati membri UE</Editable></h3>
              <div className="flex flex-wrap gap-2">
                {paesiUE.map((p, i) => (
                  <span key={i} className="bg-background border border-border px-3 py-1 text-sm"><Editable slug={SLUG} k={`paese_ue_${i}`} as="span">{p}</Editable></span>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-xl text-brand-deep mb-3"><Editable slug={SLUG} k="paesi_efta_title">Paesi EFTA / SEE</Editable></h3>
              <div className="flex flex-wrap gap-2">
                {paesiEFTA.map((p, i) => (
                  <span key={i} className="bg-background border border-border px-3 py-1 text-sm"><Editable slug={SLUG} k={`paese_efta_${i}`} as="span">{p}</Editable></span>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-xl text-brand-deep mb-3"><Editable slug={SLUG} k="paesi_cand_title">Paesi candidati</Editable></h3>
              <div className="flex flex-wrap gap-2">
                {paesiCandidati.map((p, i) => (
                  <span key={i} className="bg-background border border-border px-3 py-1 text-sm"><Editable slug={SLUG} k={`paese_cand_${i}`} as="span">{p}</Editable></span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ECHE / EPS */}
      <section className="py-20">
        <div className="container-x grid md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <Award className="h-8 w-8 text-brand mb-4" strokeWidth={1.3} />
            <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="eche_eyebrow">ECHE & Erasmus Policy Statement</Editable></div>
            <h2 className="mt-3 text-4xl"><Editable slug={SLUG} k="eche_title">Una visione europea dell'istruzione superiore.</Editable></h2>
          </div>
          <div className="md:col-span-7 space-y-4 font-serif text-lg text-muted-foreground leading-relaxed">
            <Editable slug={SLUG} k="eche_p1" as="p" multiline className="block">
              La SSML Gregorio VII è titolare della ECHE — Erasmus Charter for Higher Education, riconoscimento ufficiale che abilita l'Istituto a partecipare al programma Erasmus+ 2021-2027 in tutte le sue azioni.
            </Editable>
            <Editable slug={SLUG} k="eche_p2" as="p" multiline className="text-sm bg-brand-soft border-l-2 border-gold px-4 py-3 block">
              La versione ufficiale della Carta ECHE e dell'Erasmus Policy Statement è disponibile per il download nella sezione documenti in fondo alla pagina.
            </Editable>
            <Editable slug={SLUG} k="eche_p3" as="p" multiline className="block">
              In linea con la strategia europea Europe 2027, promuoviamo lo sviluppo delle competenze digitali, delle Open Educational Resources e di piattaforme dedicate alla didattica, contribuendo alla costruzione dell'European Education Area e al rafforzamento dell'identità europea attraverso istruzione e cultura.
            </Editable>
          </div>
        </div>
      </section>

      {/* TIPOLOGIE DI MOBILITÀ */}
      <section id="erasmus" className="bg-brand-soft py-20 scroll-mt-24">
        <div className="container-x">
          <div className="grid md:grid-cols-12 gap-10 mb-8">
            <div className="md:col-span-5">
              <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="mob_eyebrow">Tipologie di mobilità</Editable></div>
              <h2 className="mt-4 text-4xl"><Editable slug={SLUG} k="mob_title">Quattro modi per vivere l'Erasmus+.</Editable></h2>
            </div>
            <div className="md:col-span-7 self-end space-y-3 font-serif text-lg text-muted-foreground leading-relaxed">
              <Editable slug={SLUG} k="mob_p1" as="p" multiline className="block">
                Lo studente ha diritto a un massimo di 12 mesi complessivi di mobilità per ciclo di studi, finanziati tramite borsa Erasmus+, scegliendo tra studio, tirocinio o combinando entrambe le esperienze.
              </Editable>
              <Editable slug={SLUG} k="mob_p2" as="p" multiline className="text-sm block">
                Le mobilità sono regolate dalle normative Erasmus+: Learning Agreement, contratto per la Borsa Erasmus e Transcript of Records per il riconoscimento dei CFU/ECTS.
              </Editable>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-px bg-border">
            {mobilita.map((m) => (
              <div key={m.key} className="bg-background p-7 border-t-2 border-gold">
                <div className="flex items-start justify-between gap-4">
                  <m.icon className="h-7 w-7 text-brand" strokeWidth={1.3} />
                  <span className="text-[10px] uppercase tracking-[0.18em] bg-brand text-brand-foreground px-2.5 py-1 font-semibold whitespace-nowrap">
                    <Editable slug={SLUG} k={`mob_${m.key}_durata`}>{m.durata}</Editable>
                  </span>
                </div>
                <h3 className="mt-4 text-2xl"><Editable slug={SLUG} k={`mob_${m.key}_titolo`}>{m.titolo}</Editable></h3>
                <Editable slug={SLUG} k={`mob_${m.key}_desc`} as="p" multiline className="mt-3 text-sm text-muted-foreground leading-relaxed block">{m.desc}</Editable>
              </div>
            ))}
          </div>

          <div className="mt-10 bg-background p-8 border-t-2 border-gold grid md:grid-cols-2 gap-8">
            <div>
              <div className="flex items-center gap-3">
                <User className="h-6 w-6 text-brand" strokeWidth={1.3} />
                <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="resp_eyebrow">Responsabile Erasmus</Editable></div>
              </div>
              <h3 className="mt-3 text-2xl"><Editable slug={SLUG} k="resp_nome">Prof.ssa Cinzia Pierantonelli</Editable></h3>
              <Editable slug={SLUG} k="resp_desc" as="p" multiline className="mt-3 text-sm text-muted-foreground block">
                Per assistenza nella scelta della destinazione, informazioni sui bandi e sulle procedure di candidatura.
              </Editable>
              <a href="mailto:erasmus@gregoriosettimo.eu" className="mt-4 inline-flex items-center gap-2 text-brand-deep font-medium link-underline">
                <Editable slug={SLUG} k="resp_email" as="span">erasmus@gregoriosettimo.eu</Editable>
              </a>
            </div>
            <div className="flex flex-col justify-between">
              <Editable slug={SLUG} k="resp_cta_text" as="p" multiline className="font-serif text-muted-foreground leading-relaxed block">
                Per candidarti al bando o ricevere un colloquio dedicato, contatta la Responsabile Erasmus della Scuola.
              </Editable>
              <Link to="/contatti" className="mt-6 inline-flex items-center gap-2 bg-brand text-brand-foreground px-6 py-3 font-medium hover:bg-brand-deep transition-colors self-start">
                <Editable slug={SLUG} k="resp_cta_btn" as="span">Contatta la Responsabile Erasmus</Editable> <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ACCORDI INTERISTITUZIONALI */}
      <section id="universita" className="py-20 scroll-mt-24">
        <div className="container-x">
          <div className="grid md:grid-cols-12 gap-10 mb-10">
            <div className="md:col-span-5">
              <GraduationCap className="h-8 w-8 text-brand mb-4" strokeWidth={1.3} />
              <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="acc_eyebrow">Accordi interistituzionali</Editable></div>
              <h2 className="mt-3 text-4xl"><Editable slug={SLUG} k="acc_title">Atenei partner nel mondo.</Editable></h2>
            </div>
            <Editable slug={SLUG} k="acc_desc" as="p" multiline className="md:col-span-7 font-serif text-lg text-muted-foreground leading-relaxed self-end block">
              L'elenco ufficiale degli atenei convenzionati con i relativi codici Erasmus. Il numero di posti disponibili è pubblicato annualmente con il bando di mobilità.
            </Editable>
          </div>

          <div className="grid md:grid-cols-2 gap-x-8 gap-y-10">
            {accordi.map((p, pi) => (
              <div key={pi}>
                <h3 className="text-xl text-brand-deep border-b border-border pb-2 mb-3 uppercase tracking-wide">
                  <Editable slug={SLUG} k={`acc_paese_${pi}`} as="span">{p.paese}</Editable>
                </h3>
                <ul className="divide-y divide-border">
                  {p.atenei.map((a, ai) => (
                    <li key={ai} className="py-3 flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <AgreementLogo name={a.name} code={a.code} fallback={agreementLogo(a.name, a.code)} />
                      <div className="min-w-0 break-words">
                        <div className="font-medium text-brand-deep">
                          <Editable slug={SLUG} k={`acc_${pi}_${ai}_name`} as="span">{a.name}</Editable>
                        </div>
                        {a.schac && <div className="text-xs text-muted-foreground mt-0.5">SCHAC: <Editable slug={SLUG} k={`acc_${pi}_${ai}_schac`} as="span">{a.schac}</Editable></div>}
                      </div>
                      </div>
                      <span className="text-xs font-mono bg-brand-soft text-brand-deep px-2 py-1 whitespace-nowrap self-start">
                        <Editable slug={SLUG} k={`acc_${pi}_${ai}_code`} as="span">{a.code}</Editable>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* OLA */}
      <section className="bg-brand-soft py-16">
        <div className="container-x grid md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-7">
            <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="ola_eyebrow">Online Learning Agreement (OLA)</Editable></div>
            <h2 className="mt-3 text-3xl"><Editable slug={SLUG} k="ola_title">Compila l'OLA online con le tue credenziali personali.</Editable></h2>
            <Editable slug={SLUG} k="ola_desc" as="p" multiline className="mt-4 font-serif text-muted-foreground leading-relaxed block">
              Lo studente deve accedere alla piattaforma ufficiale con le proprie credenziali per la compilazione e la sottoscrizione digitale dell'Online Learning Agreement.
            </Editable>
          </div>
          <div className="md:col-span-5">
            <a
              href="https://learning-agreement.eu/user/login"
              target="_blank"
              rel="noopener noreferrer"
              className="block bg-background border-t-2 border-gold p-6 hover:shadow-md transition-shadow"
            >
              <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground font-semibold"><Editable slug={SLUG} k="ola_card_eyebrow">Accedi alla piattaforma</Editable></div>
              <div className="mt-2 text-lg font-medium text-brand-deep"><Editable slug={SLUG} k="ola_card_title">learning-agreement.eu</Editable></div>
              <div className="mt-4 inline-flex items-center gap-2 text-brand font-medium"><Editable slug={SLUG} k="ola_card_cta" as="span">Vai alle istruzioni</Editable> <ArrowRight className="h-4 w-4" /></div>
            </a>
          </div>
        </div>
      </section>

      {/* DOCUMENTI */}
      <section id="documenti" className="container-x py-20 scroll-mt-24">
        <div className="grid md:grid-cols-12 gap-10 mb-10">
          <div className="md:col-span-5">
            <FileText className="h-8 w-8 text-brand mb-4" strokeWidth={1.3} />
            <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="doc_eyebrow">Documentazione ufficiale</Editable></div>
            <h2 className="mt-3 text-4xl"><Editable slug={SLUG} k="doc_title">Bandi, modulistica e atti.</Editable></h2>
          </div>
          <Editable slug={SLUG} k="doc_desc" as="p" multiline className="md:col-span-7 font-serif text-lg text-muted-foreground leading-relaxed self-end block">
            Tutta la documentazione ufficiale Erasmus+: Online Learning Agreement (OLA), Convenzione di mobilità, Certificate of Stay, ECHE ed Erasmus Policy Statement.
          </Editable>
        </div>
        <ErasmusDocuments />
        <Editable slug={SLUG} k="doc_footer" as="p" multiline className="mt-6 text-xs text-muted-foreground block">
          I documenti sono gestiti dall'area riservata (Bandi, Modulistica e Atti) e si aggiornano automaticamente ogni volta che un file viene caricato o sostituito.
        </Editable>
      </section>
    </Layout>
  );
}
