import { Editable } from "@/hooks/useEditableContent";

export function PageHero({ slug, eyebrow, title, subtitle, image, icon: Icon }: {
  slug?: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  image?: string;
  icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}) {
  const s = slug ?? "_unknown";
  return (
    <section className="relative bg-brand-deep text-brand-foreground">
      {image && (
        <>
          <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-b from-brand-deep/80 to-brand-deep" />
        </>
      )}
      <div className="relative container-x py-20 md:py-28">
        {Icon && <Icon className="h-12 w-12 text-gold mb-6" strokeWidth={1.2} />}
        <div className="eyebrow text-gold"><span className="gold-rule" /><Editable slug={s} k="hero_eyebrow">{eyebrow}</Editable></div>
        <h1 className="mt-5 font-display text-5xl md:text-6xl text-brand-foreground max-w-4xl"><Editable slug={s} k="hero_title">{title}</Editable></h1>
        {subtitle && (
          <Editable slug={s} k="hero_subtitle" as="p" multiline className="mt-6 font-serif text-xl opacity-90 max-w-3xl block">
            {subtitle}
          </Editable>
        )}
      </div>
    </section>
  );
}

export function ValuePillars() {
  const valori = [
    { n: "01", t: "Valore dell'essere umano", d: "Rapporto diretto tra docenti e studenti, classi a misura d'aula, formazione che parte dalla persona." },
    { n: "02", t: "Internazionalizzazione", d: "Oltre 40 atenei partner in Europa e nel mondo, Erasmus+, scambi extra-UE e visiting program." },
    { n: "03", t: "Ponte verso il lavoro", d: "Tirocini formativi in imprese, istituzioni e organizzazioni internazionali. 90% di placement entro 12 mesi." },
  ];
  return (
    <section className="container-x py-20 grid md:grid-cols-3 gap-10">
      {valori.map((v, i) => (
        <div key={v.n} className="border-t-2 border-gold pt-6">
          <div className="font-display text-5xl text-brand mb-3">{v.n}</div>
          <h3 className="text-2xl"><Editable slug="_global" k={`pillar_${i}_title`}>{v.t}</Editable></h3>
          <Editable slug="_global" k={`pillar_${i}_desc`} as="p" multiline className="mt-3 font-serif text-muted-foreground leading-relaxed block">
            {v.d}
          </Editable>
        </div>
      ))}
    </section>
  );
}
