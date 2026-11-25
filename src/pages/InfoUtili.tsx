import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/Layout";
import { PageHero } from "@/components/PageHero";
import { Euro, Award, HandCoins, MapPin, ArrowRight, Mail, Phone, Clock, Send, Handshake, Download, Loader2 } from "lucide-react";
import rome from "@/assets/rome.jpg";
const volantinoHabacus = { url: "/volantino_habacus.pdf" };
import { z } from "zod";
import { Editable } from "@/hooks/useEditableContent";
import { ConvenzioniEditableList } from "@/components/ConvenzioniEditableList";
import { CookieMap } from "@/components/CookieMap";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const SLUG = "info_utili";

const contactSchema = z.object({
  nome: z.string().trim().min(1, "Il nome è obbligatorio").max(80),
  cognome: z.string().trim().min(1, "Il cognome è obbligatorio").max(80),
  email: z.string().trim().email("Email non valida").max(255),
  telefono: z.string().trim().min(5, "Il telefono è obbligatorio").max(30),
  area: z.string(),
  messaggio: z.string().trim().max(2000).optional(),
  consenso: z.literal("on", { message: "Il consenso al trattamento dei dati è obbligatorio" }),
});

const convenzioniEnti = [
  "Ministero degli Affari Esteri",
  "Confassociazioni",
  "Assitalia 24",
  "FitSport Academy",
  "ACSI — Ente di Promozione Sportiva",
];

export default function InfoUtili() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const res = contactSchema.safeParse(data);
    if (!res.success) {
      const errs: Record<string, string> = {};
      res.error.issues.forEach((i) => { errs[i.path[0] as string] = i.message; });
      setErrors(errs);
      toast.error("Controlla i campi evidenziati.");
      return;
    }
    setErrors({});
    setLoading(true);
    const { consenso: _consenso, area, ...rest } = res.data;
    const payload = { ...rest, corso: area, source: "info_utili" };
    const { data: inserted, error } = await supabase
      .from("contact_requests")
      .insert(payload)
      .select("id")
      .single();

    if (error || !inserted) {
      setLoading(false);
      toast.error("Invio non riuscito. Riprova o scrivici a info@gregoriosettimo.eu");
      return;
    }

    const emailPromise = supabase.functions.invoke("send-transactional-email", {
      body: { templateName: "contact-request", idempotencyKey: `contact-req-${inserted.id}`, templateData: payload },
    });
    const confirmPromise = supabase.functions.invoke("send-transactional-email", {
      body: { templateName: "contact-confirmation", recipientEmail: res.data.email, idempotencyKey: `contact-conf-${inserted.id}`, templateData: payload },
    });
    Promise.all([emailPromise, confirmPromise]).catch((err) => console.error("Failed to send info contact emails", err));

    form.reset();
    setSent(true);
    setLoading(false);
    toast.success("Richiesta inviata! Ti ricontatteremo entro 24 ore.");
  };

  return (
    <Layout>
      <Helmet>
        <title>Info utili — SSML Gregorio VII</title>
        <meta name="description" content="Costi, agevolazioni economiche, convenzioni, contatti diretti degli uffici e indicazioni per raggiungere la SSML Gregorio VII." />
      </Helmet>
      <PageHero slug="info-utili"
        eyebrow="Info utili"
        title="Tutto quello che ti serve per iscriverti."
        subtitle="Costi, agevolazioni economiche, convenzioni, come arrivare, contatti diretti degli uffici."
      />

      {/* COSTI */}
      <section id="costi" className="container-x py-20 scroll-mt-24">
        <div className="grid md:grid-cols-12 gap-10 mb-10">
          <div className="md:col-span-5">
            <Euro className="h-8 w-8 text-brand mb-4" strokeWidth={1.3} />
            <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="costi_eyebrow">Costi e rette</Editable></div>
            <h2 className="mt-3 text-4xl"><Editable slug={SLUG} k="costi_title">Investi nel tuo futuro.</Editable></h2>
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-px bg-border">
          {[
            { t: "Triennale L-12", p: "€ 5.180", n: "per anno accademico — rateizzabile" },
            { t: "Magistrale LM-94", p: "€ 5.180", n: "per anno accademico — rateizzabile" },
            { t: "Master & Alta Formazione", p: "Su preventivo", n: "Variabile in base al percorso e alla durata" },
          ].map((c) => (
            <div key={c.t} className="bg-background p-7 border-t-2 border-gold">
              <div className="text-xs uppercase tracking-[0.18em] text-brand font-semibold">{c.t}</div>
              <div className="mt-3 font-display text-4xl text-brand-deep">{c.p}</div>
              <p className="mt-3 text-sm text-muted-foreground">{c.n}</p>
            </div>
          ))}
        </div>
      </section>

      {/* AGEVOLAZIONI */}
      <section id="agevolazioni" className="bg-brand-soft py-20 scroll-mt-24">
        <div className="container-x">
          <div className="mb-12">
            <Award className="h-8 w-8 text-brand mb-4" strokeWidth={1.3} />
            <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="agev_eyebrow">Agevolazioni</Editable></div>
            <h2 className="mt-3 text-4xl"><Editable slug={SLUG} k="agev_title">Borse di studio e fondi per lo studio.</Editable></h2>
          </div>

          <div className="grid md:grid-cols-2 gap-px bg-border">
            <div className="bg-background p-10 border-t-2 border-gold">
              <div className="text-xs uppercase tracking-[0.18em] text-brand font-semibold">Borse di studio regionali</div>
              <h3 className="mt-3 text-3xl text-brand-deep">Bando Lazio DiSCo</h3>
              <p className="mt-5 font-serif text-base text-muted-foreground leading-relaxed">
                DiSCo Lazio (Ente Regionale per il Diritto allo Studio) eroga ogni anno borse di studio, a copertura della retta universitaria e delle spese di studio, per gli studenti in possesso dei requisiti di reddito e merito. La domanda si presenta online, all'uscita del Bando, solitamente nei mesi estivi.
              </p>


              <a href="https://www.laziodisco.it" target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 bg-brand text-brand-foreground px-6 py-3 font-medium hover:bg-brand-deep transition-colors">
                Vai al portale DiSCo Lazio <ArrowRight className="h-4 w-4" />
              </a>
            </div>

            <div className="bg-background p-10 border-t-2 border-gold">
              <HandCoins className="h-7 w-7 text-brand mb-3" strokeWidth={1.3} />
              <div className="text-xs uppercase tracking-[0.18em] text-brand font-semibold">Fondo per lo studio</div>
              <h3 className="mt-3 text-3xl text-brand-deep">Finanziamento studi – Prestito garantito dallo Stato con Habacus.</h3>
              <p className="mt-5 font-serif text-base text-muted-foreground leading-relaxed">
                Molti corsi della SSML Gregorio VII sono finanziabili attraverso un prestito studentesco con garanzia dello Stato.
              </p>
              <p className="mt-4 font-serif text-base text-muted-foreground leading-relaxed">
                Si tratta di un prestito accessibile con i seguenti requisiti minimi:
              </p>
              <ul className="mt-3 space-y-1.5 text-sm text-foreground/85 font-serif">
                <li>· voto di diploma minimo 75/100 per corsi triennali</li>
                <li>· voto di laurea minimo 100/110 per magistrali e master</li>
              </ul>
              <p className="mt-4 font-serif text-base text-muted-foreground leading-relaxed">
                Non è richiesta la presentazione di una busta paga a garanzia. Il rimborso del prestito decorre a partire da 30 mesi dall’erogazione dell’ultima rata, consentendo di studiare senza pressione economica immediata e iniziare a restituire l’importo con maggiore serenità.
              </p>
              <p className="mt-4 font-serif text-base text-muted-foreground leading-relaxed">
                È possibile richiedere un importo compreso tra 3.000 € e 15.000 € all’anno per corsi pluriennali, utilizzabile in modo flessibile e non esclusivamente per la copertura della retta di iscrizione.
              </p>
              <p className="mt-4 font-serif text-base text-muted-foreground leading-relaxed">
                SSML Gregorio VII è partner di Habacus, società specializzata nel supporto e nell’assistenza agli studenti nella richiesta del prestito. Cliccando sul link è possibile consultare le soluzioni disponibili e ricevere assistenza nella procedura di domanda.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href="https://comparatore.habacus.com/it/gregoriosettimo" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 bg-brand text-brand-foreground px-6 py-3 font-medium hover:bg-brand-deep transition-colors">
                  SSML Gregorio VII su Habacus <ArrowRight className="h-4 w-4" />
                </a>
                <a href={volantinoHabacus.url} download="volantino_habacus.pdf" className="inline-flex items-center gap-2 border border-brand text-brand px-6 py-3 font-medium hover:bg-brand/5 transition-colors">
                  <Download className="h-4 w-4" /> Scarica volantino
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONVENZIONI */}
      <section id="convenzioni" className="container-x py-20 scroll-mt-24">
        <div className="grid md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <Handshake className="h-8 w-8 text-brand mb-4" strokeWidth={1.3} />
            <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="conv_eyebrow">Convenzioni</Editable></div>
            <h2 className="mt-3 text-4xl"><Editable slug={SLUG} k="conv_title">Accordi con Enti e Associazioni.</Editable></h2>
          </div>
          <div className="md:col-span-7">
            <Editable slug={SLUG} k="conv_text" as="p" multiline className="font-serif text-lg text-muted-foreground leading-relaxed block">
              La Convenzione è un accordo che favorisce i dipendenti o associati degli Enti convenzionati, fino al secondo grado di parentela, prevedendo una scontistica sulla retta universitaria e sul costo dei singoli Master.
            </Editable>
            <ConvenzioniEditableList
              defaults={convenzioniEnti}
              slug={SLUG}
              className="mt-8 grid sm:grid-cols-2 gap-3"
              itemClassName="bg-brand-soft"
              alphabetical={false}
            />
          </div>
        </div>
      </section>

      {/* CONTATTI */}
      <section id="contatti" className="bg-brand-soft py-20 scroll-mt-24">
        <div className="container-x">
          <div className="grid md:grid-cols-12 gap-10 mb-12">
            <div className="md:col-span-5">
              <Phone className="h-8 w-8 text-brand mb-4" strokeWidth={1.3} />
              <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="cont_eyebrow">Contatti</Editable></div>
              <h2 className="mt-3 text-4xl"><Editable slug={SLUG} k="cont_title">Prenota il tuo colloquio o richiedi informazioni.</Editable></h2>
              <Editable slug={SLUG} k="cont_sub" as="p" multiline className="mt-5 font-serif text-lg text-muted-foreground block">La Gregorio VII ti aspetta.</Editable>
            </div>
            <Editable slug={SLUG} k="cont_hours" as="div" multiline className="md:col-span-7 font-serif text-lg text-muted-foreground leading-relaxed self-end block">
              I nostri responsabili e tutor sono a disposizione dal lunedì al venerdì, dalle 08:30 alle 13:00 e dalle 14:00 alle 18:30.
            </Editable>
          </div>

          <div className="grid lg:grid-cols-5 gap-10">
            <div className="lg:col-span-2 space-y-6">
              {[
                { icon: Phone, key: "tel", label: "Telefono", def: "(+39) 06 63.90.300", hrefPrefix: "tel:", hrefTransform: (v: string) => `tel:${v.replace(/[^+0-9]/g, "")}` },
                { icon: Mail, key: "email", label: "Email", def: "info@gregoriosettimo.eu", hrefPrefix: "mailto:", hrefTransform: (v: string) => `mailto:${v.trim()}` },
                { icon: Clock, key: "orari", label: "Orari", def: "Lun–Ven · 08:30–13:00 · 14:00–18:30" },
                { icon: MapPin, key: "sede", label: "Sede", def: "Via Stanislao Mancini, 2 — Quartiere Flaminio, Roma" },
              ].map((c) => (
                <div key={c.key} className="border-l-2 border-gold pl-5 bg-background py-4 pr-4">
                  <c.icon className="h-5 w-5 text-brand mb-2" strokeWidth={1.5} />
                  <Editable slug={SLUG} k={`cont_${c.key}_label`} as="div" className="text-xs uppercase tracking-[0.18em] text-muted-foreground font-semibold">
                    {c.label}
                  </Editable>
                  <Editable
                    slug={SLUG}
                    k={`cont_${c.key}_value`}
                    as="div"
                    className={`mt-1 ${c.hrefPrefix ? "text-lg" : "text-base"} text-brand-deep ${c.hrefPrefix ? "link-underline" : ""}`}
                  >
                    {c.def}
                  </Editable>
                </div>
              ))}
            </div>


            <form onSubmit={onSubmit} className="lg:col-span-3 bg-background p-8 md:p-10 border-t-2 border-gold space-y-5">
              <h3 className="text-2xl">Richiedi informazioni</h3>
              <p className="text-muted-foreground text-sm">Compila il modulo e ti ricontatteremo entro 24 ore.</p>

              <div className="grid md:grid-cols-2 gap-5">
                <Field label="Nome" name="nome" required error={errors.nome} />
                <Field label="Cognome" name="cognome" required error={errors.cognome} />
                <Field label="Email" name="email" type="email" required error={errors.email} />
                <Field label="Telefono" name="telefono" type="tel" required error={errors.telefono} />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.18em] text-brand-deep font-semibold mb-2">Area di interesse</label>
                <select name="area" className="w-full bg-background border border-border px-4 py-3 text-sm focus:outline-none focus:border-brand">
                  <option>Laurea Triennale L-12</option>
                  <option>Laurea Magistrale LM-94</option>
                  <option>Master e Alta Formazione</option>
                  <option>Certificazioni e altri corsi</option>
                  <option>Info su eventi</option>
                  <option>Altro</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.18em] text-brand-deep font-semibold mb-2">Messaggio</label>
                <textarea name="messaggio" rows={5} maxLength={2000} className="w-full bg-background border border-border px-4 py-3 text-sm focus:outline-none focus:border-brand resize-none" />
              </div>

              <div>
                <label htmlFor="consenso" className="flex items-start gap-3 cursor-pointer text-sm text-brand-deep">
                  <input id="consenso" name="consenso" type="checkbox" className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    <Editable slug={SLUG} k="form_privacy_label">Acconsento al trattamento dei dati secondo l'informativa privacy</Editable>
                    <span className="text-gold"> *</span>
                  </span>
                </label>
                {errors.consenso && <div className="mt-1 text-xs text-destructive">{errors.consenso}</div>}
              </div>

              <button type="submit" disabled={loading} className="inline-flex items-center gap-2 bg-brand text-brand-foreground px-7 py-3.5 font-medium hover:bg-brand-deep transition-colors disabled:opacity-60">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {sent ? "Inviato — Grazie!" : "Invia richiesta"}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* DOVE SIAMO */}
      <section id="dove-siamo" className="container-x py-20 scroll-mt-24">
        <div className="grid md:grid-cols-12 gap-10 mb-10">
          <div className="md:col-span-5">
            <MapPin className="h-8 w-8 text-brand mb-4" strokeWidth={1.3} />
            <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="dove_eyebrow">Come raggiungerci</Editable></div>
            <h2 className="mt-3 text-4xl"><Editable slug={SLUG} k="dove_title">Via Stanislao Mancini, 2 — Quartiere Flaminio.</Editable></h2>
          </div>
          <div className="md:col-span-7 space-y-4 font-serif text-lg text-muted-foreground leading-relaxed">
            <p><strong className="text-brand-deep">Metro A:</strong> fermata Flaminio (10 min a piedi) o Lepanto (8 min).</p>
            <p><strong className="text-brand-deep">Tram 2:</strong> capolinea Piazza Mancini, a 50 metri dall'Università.</p>
            <p><strong className="text-brand-deep">Autobus:</strong> linee 224, 280, 982, 32 (fermata Lepanto/Mancini).</p>
          </div>
        </div>
        <CookieMap address="Via Stanislao Mancini 2, Roma" mapsQuery="Via+Stanislao+Mancini+2,+Roma" />
      </section>
    </Layout>
  );
}

function Field({ label, name, type = "text", required, error }: { label: string; name: string; type?: string; required?: boolean; error?: string }) {
  return (
    <div>
      <label htmlFor={name} className="block text-xs uppercase tracking-[0.18em] text-brand-deep font-semibold mb-2">
        {label}{required && <span className="text-gold"> *</span>}
      </label>
      <input id={name} name={name} type={type} required={required} className={`w-full bg-background border ${error ? "border-destructive" : "border-border"} px-4 py-3 text-sm focus:outline-none focus:border-brand`} />
      {error && <div className="mt-1 text-xs text-destructive">{error}</div>}
    </div>
  );
}
