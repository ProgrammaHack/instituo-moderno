import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/Layout";
import { ArrowRight, Languages, Headphones, Cpu, Scale, Building2, Globe2, GraduationCap, CheckCircle2, Plane } from "lucide-react";
import students from "@/assets/students.jpg";
import { Editable } from "@/hooks/useEditableContent";

const SLUG = "magistrale";

const knowHow = [
  "Perfezionamento linguistico avanzato",
  "Tecniche professionali di interpretariato",
  "Traduzione specialistica avanzata",
  "Approfondimenti giuridici, geopolitici ed economici",
  "Terminologia e linguaggi settoriali",
];

const lingue = ["Inglese", "Spagnolo", "Francese", "Tedesco", "Portoghese", "Russo", "Cinese", "Giapponese", "Coreano", "Arabo"];

type Row = { ssd: string; nome: string; sub?: string; cfu: number };

// Primo anno — tronco comune
const annoUno: Row[] = [
  { ssd: "—", nome: "Lingua A (a scelta)", cfu: 8 },
  { ssd: "—", nome: "Lingua B (a scelta)", cfu: 8 },
  { ssd: "L-FIL-LETT/12", nome: "Linguistica Applicata", cfu: 6 },
  { ssd: "ING-INF/05", nome: "Metodi e Strumenti Digitali per la Comunicazione", sub: "CAT Tools · Intelligenza Artificiale", cfu: 6 },
  { ssd: "—", nome: "Tirocinio", cfu: 8 },
  { ssd: "SPS/06", nome: "Storia delle Relazioni Internazionali — ENG", cfu: 6 },
  { ssd: "SECS-P/08", nome: "Economia e Gestione delle Imprese — ENG", cfu: 6 },
];

const annoUnoCanale1: Row[] = [
  { ssd: "—", nome: "Lingua A — Lab. di Interpretariato e Traduzione", cfu: 6 },
  { ssd: "—", nome: "Lingua B — Lab. di Interpretariato e Traduzione", cfu: 6 },
];
const annoUnoCanale2: Row[] = [
  { ssd: "SPS/08", nome: "Sociologia della Comunicazione", cfu: 6 },
  { ssd: "SECS-P/08", nome: "Marketing e Management Internazionale", cfu: 6 },
];

// Secondo anno — tronco comune
const annoDue: Row[] = [
  { ssd: "—", nome: "Lingua A", cfu: 9 },
  { ssd: "—", nome: "Lingua B", cfu: 9 },
  { ssd: "SPS/04", nome: "Scienze Politiche e Relazioni Internazionali — ENG", cfu: 6 },
  { ssd: "IUS/13", nome: "Diritto Internazionale", cfu: 6 },
  { ssd: "—", nome: "Tirocinio", cfu: 12 },
  { ssd: "—", nome: "Tesi", cfu: 12 },
];

const annoDueCanale1: Row[] = [
  { ssd: "L-LIN/02", nome: "Lingua A — Lab. di Interpretariato e Traduzione · Linguaggi Settoriali", cfu: 6 },
];
const annoDueCanale2: Row[] = [
  { ssd: "L-LIN/01", nome: "Fondamenti dei Linguaggi e dei Media Digitali", cfu: 6 },
];

export default function Magistrale() {
  return (
    <Layout>
      <Helmet>
        <title>Laurea Magistrale LM-94 — Interpretariato e Traduzione · SSML Gregorio VII</title>
        <meta
          name="description"
          content="Laurea Magistrale LM-94 in Interpretariato e Traduzione per i Contesti Internazionali. Piani di studio, tirocini, mobilità Erasmus e requisiti di accesso."
        />
      </Helmet>

      <section className="relative bg-brand-deep text-brand-foreground overflow-hidden">
        <div className="absolute inset-0">
          <img src={students} alt="" className="h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-b from-brand-deep/70 to-brand-deep" />
        </div>
        <div className="relative container-x py-24">
          <div className="eyebrow text-gold"><span className="gold-rule" /><Editable slug={SLUG} k="hero_eyebrow">Laurea Magistrale · LM-94 · 120 CFU</Editable></div>
          <h1 className="mt-5 font-display text-5xl md:text-6xl max-w-4xl">
            <Editable slug={SLUG} k="hero_title_1" as="span">Interpretariato e Traduzione per i </Editable>
            <em className="not-italic text-gold"><Editable slug={SLUG} k="hero_title_2" as="span">Contesti Internazionali</Editable></em>
            <Editable slug={SLUG} k="hero_title_3" as="span">.</Editable>
          </h1>
          <Editable slug={SLUG} k="hero_sub" as="p" multiline className="mt-7 font-serif text-xl max-w-3xl opacity-90 leading-relaxed block">
            Tra ministeri, ambasciate e istituzioni internazionali a Roma. Una formazione avanzata per chi
            opera laddove la lingua diventa strumento di decisione, negoziazione e responsabilità.
          </Editable>
        </div>
      </section>

      <section className="container-x py-20 grid md:grid-cols-12 gap-12">
        <div className="md:col-span-5">
          <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="obj_eyebrow">Obiettivi</Editable></div>
          <h2 className="mt-3 text-4xl"><Editable slug={SLUG} k="obj_title">Precisione. Responsabilità. Settorialità.</Editable></h2>
        </div>
        <div className="md:col-span-7 space-y-5 font-serif text-lg text-foreground/85 leading-relaxed">
          <Editable slug={SLUG} k="obj_p1" as="p" multiline className="block">
            Il corso forma una figura professionale altamente qualificata, con competenze avanzate in due lingue straniere e una preparazione specialistica nei settori economico-aziendale, giuridico e diplomatico.
          </Editable>
          <Editable slug={SLUG} k="obj_p2" as="p" multiline className="block">
            Il percorso forma specialisti della mediazione linguistica, dell'interpretariato e della traduzione, capaci di applicare tecniche professionali come memorizzazione, presa di note, consecutiva e simultanea.
          </Editable>
        </div>
      </section>

      <section className="bg-brand-soft py-20">
        <div className="container-x">
          <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="kh_eyebrow">Know · How · Tech</Editable></div>
          <h2 className="mt-4 text-4xl"><Editable slug={SLUG} k="kh_title">Cosa apprenderai.</Editable></h2>
          <div className="mt-10 grid md:grid-cols-2 lg:grid-cols-5 gap-px bg-border">
            {knowHow.map((k, idx) => {
              const Ic = [Languages, Headphones, Scale, Globe2, Cpu][idx % 5];
              return (
                <div key={k} className="bg-background p-6 border-t-2 border-gold">
                  <Ic className="h-7 w-7 text-brand mb-3" strokeWidth={1.3} />
                  <div className="text-sm font-medium text-brand-deep leading-snug">
                    <Editable slug={SLUG} k={`kh_item_${idx}`}>{k}</Editable>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-12 bg-background p-7 border-l-2 border-gold">
            <div className="text-xs uppercase tracking-[0.18em] text-brand font-semibold"><Editable slug={SLUG} k="lingue_eyebrow">Due lingue a scelta</Editable></div>
            <div className="mt-3 text-foreground/85"><Editable slug={SLUG} k="lingue_list">{lingue.join(" · ")}</Editable></div>
            <Editable slug={SLUG} k="lingue_note" as="p" multiline className="mt-4 text-xs text-muted-foreground italic block">
              * I corsi di lingua partono al raggiungimento di 5 iscritti.
            </Editable>
          </div>
        </div>
      </section>

      <section className="bg-brand-deep text-brand-foreground py-20">
        <div className="container-x">
          <div className="eyebrow text-gold"><span className="gold-rule" /><Editable slug={SLUG} k="piano_eyebrow">Piano di studi</Editable></div>
          <h2 className="mt-3 text-4xl text-brand-foreground"><Editable slug={SLUG} k="piano_title">Due anni, 120 CFU.</Editable></h2>
          <Editable slug={SLUG} k="piano_sub" as="p" multiline className="mt-4 max-w-2xl text-brand-foreground/80 font-serif block">
            Un percorso strutturato in due anni — costruzione della competenza e responsabilità operativa. In ciascun anno lo studente sceglie tra Canale 1 (interpretariato/traduzione) e Canale 2 (comunicazione/media). I canali sono alternativi.
          </Editable>

          <div className="mt-12 grid lg:grid-cols-2 gap-8">
            <YearTable
              year="I"
              title="La costruzione della competenza"
              rows={annoUno}
              canale1={annoUnoCanale1}
              canale2={annoUnoCanale2}
              tot={60}
            />
            <YearTable
              year="II"
              title="Responsabilità operativa · Autonomia"
              rows={annoDue}
              canale1={annoDueCanale1}
              canale2={annoDueCanale2}
              tot={60}
            />
          </div>
        </div>
      </section>


      <section className="bg-brand-soft py-20">
        <div className="container-x grid md:grid-cols-3 gap-10">
          <div>
            <GraduationCap className="h-8 w-8 text-brand mb-4" strokeWidth={1.3} />
            <h3 className="text-2xl"><Editable slug={SLUG} k="req_title">Requisiti di accesso</Editable></h3>
            <ul className="mt-4 space-y-3 text-sm text-foreground/85">
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-gold shrink-0 mt-0.5" /><Editable slug={SLUG} k="req_1" as="span">Laurea Triennale L-12 (Mediazione Linguistica)</Editable></li>
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-gold shrink-0 mt-0.5" /><Editable slug={SLUG} k="req_2" as="span">Laurea Triennale L-11 (Lingue e Culture Moderne)</Editable></li>
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-gold shrink-0 mt-0.5" /><Editable slug={SLUG} k="req_3" as="span">Diploma di Mediatore Linguistico rilasciato da una SSML autorizzata</Editable></li>
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-gold shrink-0 mt-0.5" /><Editable slug={SLUG} k="req_4" as="span">Titolo estero riconosciuto idoneo</Editable></li>
              <li className="flex items-start gap-2 pt-3 border-t border-border/60">
                <CheckCircle2 className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                <Editable slug={SLUG} k="req_5" as="span" multiline>Laurea triennale da facoltà non linguistica: ammissione a seguito di un test di valutazione linguistica o previa presentazione di adeguata Certificazione Linguistica.</Editable>
              </li>
            </ul>
          </div>
          <div>
            <Building2 className="h-8 w-8 text-brand mb-4" strokeWidth={1.3} />
            <h3 className="text-2xl"><Editable slug={SLUG} k="tir_title">Tirocini professionali</Editable></h3>
            <Editable slug={SLUG} k="tir_text" as="p" multiline className="mt-4 text-sm text-muted-foreground leading-relaxed block">
              Inserimento in istituzioni pubbliche e private, ministeri, ambasciate, consolati, forze dell'ordine e imprese. Qui non si simula: si opera.
            </Editable>
            <Link to="/tirocini" className="mt-3 inline-flex items-center gap-1 text-sm text-brand font-medium link-underline">
              <Editable slug={SLUG} k="tir_link" as="span">Scopri di più</Editable> <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div>
            <Plane className="h-8 w-8 text-brand mb-4" strokeWidth={1.3} />
            <h3 className="text-2xl"><Editable slug={SLUG} k="mob_title">Mobilità internazionale</Editable></h3>
            <Editable slug={SLUG} k="mob_text" as="p" multiline className="mt-4 text-sm text-muted-foreground leading-relaxed block">
              Erasmus+ ed Erasmus Traineeship con atenei europei convenzionati. Mobilità di 3, 6 o 12 mesi con riconoscimento pieno dei crediti.
            </Editable>
            <Link to="/internazionale" className="mt-3 inline-flex items-center gap-1 text-sm text-brand font-medium link-underline">
              <Editable slug={SLUG} k="mob_link" as="span">Programma Erasmus</Editable> <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-brand text-brand-foreground">
        <div className="container-x py-16 flex flex-col md:flex-row items-start md:items-center gap-6 justify-between">
          <div>
            <h2 className="text-3xl text-brand-foreground"><Editable slug={SLUG} k="cta_title">Join us @Gregorio VII</Editable></h2>
            <Editable slug={SLUG} k="cta_text" as="p" multiline className="mt-3 opacity-90 font-serif block">Contatta un tutor per l'orientamento e prenota il tuo colloquio.</Editable>
          </div>
          <Link to="/info-utili#contatti" className="bg-brand-foreground text-brand px-7 py-3.5 font-medium inline-flex items-center gap-2 hover:bg-gold hover:text-brand-deep transition-colors">
            <Editable slug={SLUG} k="cta_btn" as="span">Parla con un tutor</Editable> <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </Layout>
  );
}

function YearTable({
  year,
  title,
  rows,
  canale1,
  canale2,
  tot,
}: {
  year: string;
  title: string;
  rows: Row[];
  canale1: Row[];
  canale2: Row[];
  tot: number;
}) {
  const yslug = `magistrale_year_${year}`;
  return (
    <div className="bg-brand-deep/40 ring-1 ring-gold/30 backdrop-blur-sm">
      <div className="flex items-center justify-between px-6 py-5 border-b border-gold/30">
        <div>
          <div className="text-[11px] uppercase tracking-[0.22em] text-gold/80"><Editable slug={yslug} k="label">Piano di studi</Editable></div>
          <div className="mt-1 text-brand-foreground/90 text-sm font-medium"><Editable slug={yslug} k="title">{title}</Editable></div>
        </div>
        <div className="font-display text-5xl text-gold leading-none">
          {year}
          <span className="text-base align-top ml-1 opacity-70">ANNO</span>
        </div>
      </div>

      <div className="grid grid-cols-[110px_1fr_60px] gap-3 px-6 py-3 bg-gold/10 text-[11px] uppercase tracking-[0.18em] text-gold font-semibold">
        <div>SSD</div>
        <div>Insegnamento</div>
        <div className="text-right">CFU</div>
      </div>

      <ul className="divide-y divide-brand-foreground/10">
        {rows.map((r, i) => (
          <li
            key={r.nome}
            className="grid grid-cols-[110px_1fr_60px] gap-3 px-6 py-3 items-center text-sm hover:bg-brand-foreground/5 transition-colors"
          >
            <span className="text-gold/70 text-[11px] font-mono"><Editable slug={yslug} k={`row_${i}_ssd`} as="span">{r.ssd}</Editable></span>
            <span className="text-brand-foreground/90">
              <Editable slug={yslug} k={`row_${i}_nome`} as="span">{r.nome}</Editable>
              {r.sub && <span className="block text-xs text-brand-foreground/60 mt-0.5"><Editable slug={yslug} k={`row_${i}_sub`} as="span">{r.sub}</Editable></span>}
            </span>
            <span className="text-right text-gold font-semibold">{r.cfu}</span>
          </li>
        ))}
      </ul>

      <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-gold/30">
        <div className="p-5 sm:border-r border-gold/30">
          <div className="text-[11px] uppercase tracking-[0.2em] text-gold font-bold mb-3"><Editable slug={yslug} k="canale1_label">Canale 1</Editable></div>
          <ul className="space-y-2.5">
            {canale1.map((r, i) => (
              <li key={r.nome} className="text-sm">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-brand-foreground/90 leading-snug"><Editable slug={yslug} k={`c1_${i}_nome`} as="span">{r.nome}</Editable></span>
                  <span className="text-gold font-semibold shrink-0">{r.cfu}</span>
                </div>
                <div className="text-[10px] font-mono text-gold/60 mt-0.5"><Editable slug={yslug} k={`c1_${i}_ssd`} as="span">{r.ssd}</Editable></div>
              </li>
            ))}
          </ul>
        </div>
        <div className="p-5 border-t sm:border-t-0 border-gold/30">
          <div className="text-[11px] uppercase tracking-[0.2em] text-gold font-bold mb-3"><Editable slug={yslug} k="canale2_label">Canale 2</Editable></div>
          <ul className="space-y-2.5">
            {canale2.map((r, i) => (
              <li key={r.nome} className="text-sm">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-brand-foreground/90 leading-snug"><Editable slug={yslug} k={`c2_${i}_nome`} as="span">{r.nome}</Editable></span>
                  <span className="text-gold font-semibold shrink-0">{r.cfu}</span>
                </div>
                <div className="text-[10px] font-mono text-gold/60 mt-0.5"><Editable slug={yslug} k={`c2_${i}_ssd`} as="span">{r.ssd}</Editable></div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex items-center justify-between px-6 py-4 bg-gold text-brand-deep">
        <span className="text-[11px] uppercase tracking-[0.22em] font-bold"><Editable slug={yslug} k="totale_label">Totale</Editable></span>
        <span className="font-display text-2xl">{tot} CFU</span>
      </div>
    </div>
  );
}
