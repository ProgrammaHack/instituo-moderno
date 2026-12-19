import { Link } from "react-router-dom";
import { Facebook, Instagram, Youtube, Linkedin, Twitter, GraduationCap } from "lucide-react";
import defaultLogo from "@/assets/logo.jpg";
import { Editable, usePageContent } from "@/hooks/useEditableContent";
import { useSiteSettings } from "@/hooks/useSiteSettings";

import { legalLinks, phoneLink, studentArea, webLink } from "@/lib/siteLinks";

const SLUG = "_footer";

const networks = [
  ["facebook", "Facebook", Facebook], ["instagram", "Instagram", Instagram], ["youtube", "YouTube", Youtube],
  ["twitter", "X", Twitter], ["linkedin", "LinkedIn", Linkedin],
] as const;

export function SiteFooter() {
  const { data: settings } = useSiteSettings();
  const logo = settings?.logo_url || defaultLogo;
  const { t } = usePageContent(SLUG);
  const contacts = settings?.contacts;
  const studentUrl = webLink(contacts?.student_url ?? "") || studentArea;
  return (
    <footer className="bg-brand-deep text-brand-foreground">
      <div className="container-x py-16 grid gap-12 md:grid-cols-4">
        <div className="md:col-span-1">
          <div className="flex items-center gap-3">
            <img src={logo} alt="SSML Gregorio VII" className="h-12 w-12 rounded-sm object-cover bg-brand-foreground" />
            <div className="font-display text-xl">Gregorio VII</div>
          </div>
          <Editable slug={SLUG} k="intro" as="p" multiline className="mt-5 text-sm opacity-80 leading-relaxed block">
            Istituto Universitario per Mediatori Linguistici riconosciuto dal MUR. Formazione universitaria di eccellenza nel cuore di Roma.
          </Editable>
          <div className="flex flex-wrap gap-3 mt-6">
            {networks.map(([key, label, Icon]) => {
              const href = webLink(contacts?.social?.[key] ?? "");
              return href && (
                <a key={key} href={href} target="_blank" rel="noreferrer" aria-label={label} className="h-9 w-9 grid place-items-center border border-brand-foreground/30 hover:bg-brand-foreground hover:text-brand transition-colors">
                  <Icon className="h-4 w-4" />
                </a>
              );
            })}
          </div>
        </div>

        <div>
          <h4 className="text-brand-foreground text-sm uppercase tracking-[0.18em] font-semibold mb-5">Studia</h4>
          <ul className="space-y-2.5 text-sm opacity-90">
            <li><Link to="/offerta-formativa/triennale" className="link-underline">Triennale L-12 · 7 indirizzi</Link></li>
            <li><Link to="/offerta-formativa/magistrale" className="link-underline">Magistrale LM-94</Link></li>
            <li><Link to="/offerta-formativa/master" className="link-underline">Master e Alta Formazione</Link></li>
            <li><Link to="/offerta-formativa/certificazioni" className="link-underline">Certificazioni e altri corsi</Link></li>
            <li><Link to="/docenti" className="link-underline">Docenti</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-brand-foreground text-sm uppercase tracking-[0.18em] font-semibold mb-5">Istituzione</h4>
          <ul className="space-y-2.5 text-sm opacity-90">
            <li><Link to="/chi-siamo" className="link-underline">Chi siamo</Link></li>
            <li><Link to="/chi-siamo#logos" className="link-underline">Network Logos</Link></li>
            <li><Link to="/internazionale" className="link-underline">Erasmus & Internazionale</Link></li>
            <li><Link to="/tirocini" className="link-underline">Tirocini</Link></li>
            <li><Link to="/orientamento" className="link-underline">Orientamento & Open Day</Link></li>
            <li><Link to="/eventi" className="link-underline">Eventi</Link></li>
            <li><Link to="/info-utili" className="link-underline">Info utili</Link></li>
            <li><Link to="/notizie" className="link-underline">News</Link></li>
            <li><Link to="/admin/login" className="link-underline">Area Riservata</Link></li>
            <li><a href={studentUrl} target="_blank" rel="noreferrer" className="link-underline inline-flex items-center gap-1.5"><GraduationCap className="h-3.5 w-3.5" /> Area Studenti</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-brand-foreground text-sm uppercase tracking-[0.18em] font-semibold mb-5">Contatti</h4>
          <address className="not-italic text-sm opacity-90 space-y-2 leading-relaxed">
            <Editable slug={SLUG} k="address_line1" as="span">Via Stanislao Mancini, 2</Editable><br /><Editable slug={SLUG} k="address_line2" as="span">Quartiere Flaminio — 00196 Roma</Editable><br />
            <a href={phoneLink(t("phone", contacts?.phone || "(+39) 06 63.90.300"))} className="link-underline"><Editable slug={SLUG} k="phone" as="span">{contacts?.phone || "(+39) 06 63.90.300"}</Editable></a><br />
            <a href={`mailto:${t("email", contacts?.email || "segreteriadidattica@gregoriosettimo.eu").trim()}`} className="link-underline"><Editable slug={SLUG} k="email" as="span">{contacts?.email || "segreteriadidattica@gregoriosettimo.eu"}</Editable></a>
          </address>
        </div>
      </div>

      <div className="border-t border-brand-foreground/15">
        <div className="container-x py-5 flex flex-col md:flex-row justify-between gap-3 text-xs opacity-70">
          <div>© {new Date().getFullYear()} <Editable slug={SLUG} k="copyright" as="span">SSML Gregorio VII — Logos New Educational. Tutti i diritti riservati.</Editable></div>
          <div className="flex gap-5">
            {legalLinks.map(({ key, label, href: fallback }) => {
              const href = webLink(contacts?.[key] ?? "") || fallback;
              return href && <a key={key} href={href} target="_blank" rel="noreferrer" className="hover:opacity-100">{label}</a>;
            })}
          </div>
        </div>
      </div>
    </footer>
  );
}
