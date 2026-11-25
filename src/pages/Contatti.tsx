import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/Layout";
import { Phone, Mail, MapPin, Clock, Send, Loader2 } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";


import { Editable, useEditableContent } from "@/hooks/useEditableContent";
import { CookieMap } from "@/components/CookieMap";

const SLUG = "contatti";

const contactSchema = z.object({
  nome: z.string().trim().min(1, "Il nome è obbligatorio").max(80),
  cognome: z.string().trim().min(1, "Il cognome è obbligatorio").max(80),
  email: z.string().trim().email("Email non valida").max(255),
  telefono: z.string().trim().max(30).optional(),
  corso: z.string().max(120).optional(),
  messaggio: z.string().trim().max(2000).optional(),
  consenso: z.literal("on", { message: "Il consenso al trattamento dei dati è obbligatorio" }),
});

export default function Contatti() {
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
    const { consenso: _consenso, ...payload } = res.data;
    const { data: inserted, error } = await supabase
      .from("contact_requests")
      .insert({ ...payload, source: "contatti" })
      .select("id")
      .single();

    if (error || !inserted) {
      setLoading(false);
      toast.error("Invio non riuscito. Riprova o scrivici a info@gregoriosettimo.eu");
      return;
    }

    // Notifica interna al personale di orientamento
    const emailPromise = supabase.functions.invoke("send-transactional-email", {
      body: {
        templateName: "contact-request",
        idempotencyKey: `contact-req-${inserted.id}`,
        templateData: payload,
      },
    });

    // Conferma automatica al visitatore
    const confirmPromise = supabase.functions.invoke("send-transactional-email", {
      body: {
        templateName: "contact-confirmation",
        recipientEmail: res.data.email,
        idempotencyKey: `contact-conf-${inserted.id}`,
        templateData: payload,
      },
    });

    // Non blocchiamo l'utente se le email falliscono: la richiesta è già in database.
    Promise.all([emailPromise, confirmPromise]).catch((err) => {
      console.error("Failed to send contact emails", err);
    });

    form.reset();
    setSent(true);
    setLoading(false);
    toast.success("Richiesta inviata! Ti ricontatteremo entro 24 ore.");
  };


  const blocks = [
    { key: "sede", icon: MapPin, t: "Sede", d: "Via Pasquale Stanislao Mancini, 2\n00196 Roma", isLink: false as const },
    { key: "tel", icon: Phone, t: "Telefono", d: "(+39) 06 63.90.300", isLink: true as const, linkPrefix: "tel:" },
    { key: "email", icon: Mail, t: "Email", d: "info@gregoriosettimo.eu", isLink: true as const, linkPrefix: "mailto:" },
    { key: "orari", icon: Clock, t: "Orari", d: "Lun–Ven · 10:30 — 18:30", isLink: false as const },
  ];

  return (
    <Layout>
      <Helmet>
        <title>Contatti & Orientamento — SSML Gregorio VII</title>
        <meta name="description" content="Prenota un colloquio di orientamento. Via Pasquale Stanislao Mancini 2, Roma. Tel: 06 63.90.300." />
      </Helmet>
      <section className="bg-brand-deep text-brand-foreground">
        <div className="container-x py-20">
          <div className="eyebrow text-gold"><span className="gold-rule" /><Editable slug={SLUG} k="hero_eyebrow">Orientamento</Editable></div>
          <h1 className="mt-4 font-display text-5xl md:text-6xl text-brand-foreground max-w-4xl">
            <Editable slug={SLUG} k="hero_title">Prenota il tuo colloquio. La Gregorio VII ti aspetta.</Editable>
          </h1>
          <Editable slug={SLUG} k="hero_sub" as="p" multiline className="mt-6 font-serif text-xl opacity-90 max-w-2xl block">
            I nostri responsabili sono a disposizione dal lunedì al venerdì, dalle 10:30 alle 18:30.
          </Editable>
        </div>
      </section>

      <section className="container-x py-20 grid lg:grid-cols-5 gap-16">
        <div className="lg:col-span-2 space-y-8">
          {blocks.map((c) => (
            <div key={c.key} className="border-l-2 border-gold pl-6">
              <c.icon className="h-5 w-5 text-brand mb-2" strokeWidth={1.5} />
              <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground font-semibold">
                <Editable slug={SLUG} k={`contact_${c.key}_label`}>{c.t}</Editable>
              </div>
              {c.isLink ? (
                <ContactLink dataKey={c.key} defaultValue={c.d} prefix={c.linkPrefix!} />
              ) : (
                <Editable slug={SLUG} k={`contact_${c.key}_value`} as="div" multiline className="mt-2 text-lg text-brand-deep whitespace-pre-line block">
                  {c.d}
                </Editable>
              )}
            </div>
          ))}
        </div>

        <form
          onSubmit={onSubmit}
          className="lg:col-span-3 bg-brand-soft p-8 md:p-10 space-y-5"
        >
          <h2 className="text-3xl"><Editable slug={SLUG} k="form_title">Richiedi informazioni</Editable></h2>
          <Editable slug={SLUG} k="form_subtitle" as="p" className="text-muted-foreground text-sm block">Compila il modulo e ti ricontatteremo entro 24 ore.</Editable>

          <div className="grid md:grid-cols-2 gap-5">
            <Field label="Nome" name="nome" required error={errors.nome} />
            <Field label="Cognome" name="cognome" required error={errors.cognome} />
            <Field label="Email" name="email" type="email" required error={errors.email} />
            <Field label="Telefono" name="telefono" type="tel" error={errors.telefono} />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.18em] text-brand-deep font-semibold mb-2">
              <Editable slug={SLUG} k="form_course_label">Corso di interesse</Editable>
            </label>
            <select name="corso" className="w-full bg-background border border-border px-4 py-3 text-sm focus:outline-none focus:border-brand">
              <option>Laurea Triennale L-12</option>
              <option>Laurea Magistrale LM-94</option>
              <option>Master in Doppiaggio</option>
              <option>Alta Formazione in Geopolitica</option>
              <option>Certificazioni Linguistiche</option>
            </select>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.18em] text-brand-deep font-semibold mb-2">
              <Editable slug={SLUG} k="form_message_label">Messaggio</Editable>
            </label>
            <textarea name="messaggio" rows={5} maxLength={2000} className="w-full bg-background border border-border px-4 py-3 text-sm focus:outline-none focus:border-brand resize-none" />
          </div>

          <div>
            <label htmlFor="consenso" className="flex items-start gap-3 cursor-pointer text-sm text-brand-deep">
              <input
                id="consenso"
                name="consenso"
                type="checkbox"
                className="mt-0.5 h-4 w-4 shrink-0"
              />
              <span>
                <Editable slug={SLUG} k="form_privacy_label">Acconsento al trattamento dei dati secondo l'informativa privacy</Editable>
                <span className="text-gold"> *</span>
              </span>
            </label>
            {errors.consenso && <div className="mt-1 text-xs text-destructive">{errors.consenso}</div>}
          </div>

          <button type="submit" disabled={loading} className="inline-flex items-center gap-2 bg-brand text-brand-foreground px-7 py-3.5 font-medium hover:bg-brand-deep transition-colors disabled:opacity-60">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {sent ? (
              <Editable slug={SLUG} k="form_submit_sent">Inviato — Grazie!</Editable>
            ) : (
              <Editable slug={SLUG} k="form_submit">Invia richiesta</Editable>
            )}
          </button>
        </form>
      </section>

      <section className="bg-brand-soft">
        <div className="container-x py-16">
          <div className="eyebrow text-brand"><span className="gold-rule" /><Editable slug={SLUG} k="map_eyebrow">Dove siamo</Editable></div>
          <h2 className="mt-3 text-4xl mb-8"><Editable slug={SLUG} k="map_title">Nel cuore di Roma, quartiere Flaminio</Editable></h2>
          <CookieMap address="Via Pasquale Stanislao Mancini 2, Roma" mapsQuery="Via+Pasquale+Stanislao+Mancini+2,+Roma" />
        </div>
      </section>
    </Layout>
  );
}

function ContactLink({ dataKey, defaultValue, prefix }: { dataKey: string; defaultValue: string; prefix: string }) {
  const { editMode, get } = useEditableContent();
  const display = get(SLUG, `contact_${dataKey}_value`, defaultValue);
  const href = prefix + display.replace(/\s+/g, "");
  if (editMode) {
    return (
      <Editable slug={SLUG} k={`contact_${dataKey}_value`} as="div" className="mt-2 text-lg text-brand-deep block">
        {defaultValue}
      </Editable>
    );
  }
  return <a href={href} className="mt-2 block text-lg text-brand-deep link-underline">{display}</a>;
}

function Field({ label, name, type = "text", required, error }: { label: string; name: string; type?: string; required?: boolean; error?: string }) {
  return (
    <div>
      <label htmlFor={name} className="block text-xs uppercase tracking-[0.18em] text-brand-deep font-semibold mb-2">
        <Editable slug={SLUG} k={`form_field_${name}_label`}>{label}</Editable>{required && <span className="text-gold"> *</span>}
      </label>
      <input id={name} name={name} type={type} required={required} className={`w-full bg-background border ${error ? "border-destructive" : "border-border"} px-4 py-3 text-sm focus:outline-none focus:border-brand`} />
      {error && <div className="mt-1 text-xs text-destructive">{error}</div>}
    </div>
  );
}
