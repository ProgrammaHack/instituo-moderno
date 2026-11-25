import { Editable } from "@/hooks/useEditableContent";
import { usePartners } from "@/hooks/useCmsData";

const SLUG = "home";

type FallbackPartner = { name: string; country?: string; website_url?: string; logo_url?: string };

const FALLBACK: FallbackPartner[] = [
  { name: "UNED Madrid", country: "Spagna", website_url: "https://www.uned.es" },
  { name: "Babeș-Bolyai Cluj", country: "Romania", website_url: "https://www.ubbcluj.ro" },
  { name: "SNSPA Bucarest", country: "Romania", website_url: "https://www.snspa.ro" },
  { name: "University of Thessaly", country: "Grecia", website_url: "https://www.uth.gr" },
  { name: "IP Guarda", country: "Portogallo", website_url: "https://www.ipg.pt" },
  { name: "University of Zadar", country: "Croazia", website_url: "https://www.unizd.hr" },
  { name: "University of Split", country: "Croazia", website_url: "https://www.unist.hr" },
  { name: "Necmettin Erbakan Konya", country: "Turchia", website_url: "https://www.erbakan.edu.tr" },
  { name: "Pázmány Péter Budapest", country: "Ungheria", website_url: "https://www.ppke.hu" },
  { name: "Sorbonne Nouvelle", country: "Francia", website_url: "https://www.sorbonne-nouvelle.fr" },
  { name: "Universität Heidelberg", country: "Germania", website_url: "https://www.uni-heidelberg.de" },
  { name: "KU Leuven", country: "Belgio", website_url: "https://www.kuleuven.be" },
];

type Tile = { name: string; country?: string; website_url?: string; logo_url?: string; description?: string };

function LogoTile({ p }: { p: Tile }) {
  const inner = (
    <div className="group flex h-24 w-[280px] shrink-0 items-center gap-3 border border-border bg-background px-4 transition-colors hover:border-gold overflow-hidden">
      {p.logo_url ? (
        <img src={p.logo_url} alt="" title={p.description || p.name} className="h-14 w-16 shrink-0 object-contain" loading="lazy" />
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col items-start">
        <span className="font-display text-base leading-tight text-brand-deep break-words">{p.name}</span>
        {(p.country || p.description) && (
          <span className="mt-1 text-xs text-muted-foreground line-clamp-2">{p.country || p.description}</span>
        )}
      </div>
    </div>
  );
  return p.website_url ? (
    <a href={p.website_url} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} — sito ufficiale`}>
      {inner}
    </a>
  ) : (
    inner
  );
}

export function PartnersMarquee() {
  const { data } = usePartners();
  const list: Tile[] = (data && data.length > 0)
    ? data.map((p) => ({ name: p.name, website_url: p.website_url ?? undefined, logo_url: p.logo_url ?? undefined, description: p.description ?? undefined }))
    : FALLBACK;
  const loop = [...list, ...list];
  return (
    <section className="bg-background border-y border-border py-16 overflow-hidden">
      <div className="container-x mb-10 flex flex-col items-center text-center">
        <div className="eyebrow"><span className="gold-rule" /><Editable slug={SLUG} k="partners_eyebrow">Network internazionale</Editable></div>
        <h2 className="mt-3 text-3xl md:text-4xl">
          <Editable slug={SLUG} k="partners_title">I nostri partner accademici nel mondo.</Editable>
        </h2>
        <Editable slug={SLUG} k="partners_sub" as="p" multiline className="mt-3 max-w-2xl text-muted-foreground font-serif leading-relaxed block">
          Oltre 40 atenei convenzionati in Europa ed extra-UE per Erasmus+, scambi e tirocini internazionali.
        </Editable>
      </div>

      <div
        className="relative"
        style={{
          maskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
          WebkitMaskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
        }}
      >
        <div className="flex w-max animate-marquee gap-4 pr-4">
          {loop.map((p, i) => (
            <LogoTile key={`${p.name}-${i}`} p={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
