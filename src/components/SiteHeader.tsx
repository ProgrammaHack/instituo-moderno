import { Link, useLocation } from "react-router-dom";
import { useState } from "react";
import { Menu, X, Phone, Mail, MapPin, ChevronDown, User, GraduationCap } from "lucide-react";
import defaultLogo from "@/assets/logo.jpg";
import { Editable } from "@/hooks/useEditableContent";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

import { useLanguage } from "@/hooks/useLanguage";

const SLUG = "_header";

type NavItem = {
  to: string;
  label: string;
  highlight?: boolean;
  children?: { to: string; label: string; desc?: string; en?: string }[];
};

export const navigation: NavItem[] = [
  {
    to: "/chi-siamo",
    label: "Chi siamo",
    children: [
      { to: "/chi-siamo", label: "L'Istituto" },
      { to: "/chi-siamo#storia", label: "Storia" },
      { to: "/chi-siamo#logos", label: "Network Logos" },
      { to: "/chi-siamo#organigramma", label: "Organigramma" },
      { to: "/docenti", label: "Docenti" },
    ],
  },
  {
    to: "/offerta-formativa",
    label: "Offerta formativa",
    children: [
      { to: "/offerta-formativa/triennale", label: "Triennale L-12" },
      { to: "/offerta-formativa/magistrale", label: "Magistrale LM-94" },
      { to: "/offerta-formativa/master", label: "Master e Alta Formazione" },
      { to: "/offerta-formativa/certificazioni", label: "Certificazioni e altri corsi" },
    ],
  },
  {
    to: "/iccd",
    label: "ICCD",
    children: [
      { to: "/iccd#chi-siamo", label: "Chi siamo", en: "Who we are" },
      { to: "/iccd#progetto", label: "Progetto", en: "Project" },
      { to: "/iccd#mission", label: "Mission", en: "Mission" },
      { to: "/iccd#comitato-scientifico", label: "Comitato Scientifico", en: "Scientific Committee" },
    ],
  },
  { to: "/tirocini", label: "Tirocini" },
  { to: "/internazionale", label: "Erasmus+" },
  {
    to: "/notizie",
    label: "News ed Eventi",
    children: [
      { to: "/notizie", label: "News" },
      { to: "/eventi", label: "Eventi" },
    ],
  },
  {
    to: "/info-utili",
    label: "Info",
    children: [
      { to: "/info-utili#contatti", label: "Contatti" },
      { to: "/info-utili#dove-siamo", label: "Dove siamo" },
      { to: "/info-utili#costi", label: "Costi" },
      { to: "/info-utili#agevolazioni", label: "Agevolazioni" },
      { to: "/info-utili#convenzioni", label: "Convenzioni" },
      { to: "/bandi-modulistica-atti", label: "Bandi, Modulistica e Atti" },
    ],
  },
  {
    to: "/orientamento",
    label: "Orientamento",
    highlight: true,
    children: [
      { to: "/orientamento#open-day", label: "Open Day" },
      { to: "/orientamento#individuale", label: "Colloqui individuali" },
      { to: "/orientamento#lezioni-aperte", label: "Lezioni Aperte" },
    ],
  },
];

export function SiteHeader() {
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [mobileSub, setMobileSub] = useState<string | null>(null);
  const { pathname } = useLocation();
  const { data: settings } = useSiteSettings();
  const logo = settings?.logo_url || defaultLogo;



  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border">
      <div className="hidden md:block bg-brand-deep text-brand-foreground">
        <div className="container-x flex items-center justify-between py-2 text-xs">
          <div className="flex items-center gap-6 opacity-90">
            <span className="inline-flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> <Editable slug={SLUG} k="topbar_address" as="span">Via Stanislao Mancini, 2 — Quartiere Flaminio, Roma</Editable></span>
            <a href="tel:+39066390300" className="inline-flex items-center gap-2 link-underline"><Phone className="h-3.5 w-3.5" /> <Editable slug={SLUG} k="topbar_phone" as="span">(+39) 06 63.90.300</Editable></a>
            <a href="mailto:segreteriadidattica@gregoriosettimo.eu" className="inline-flex items-center gap-2 link-underline"><Mail className="h-3.5 w-3.5" /> <Editable slug={SLUG} k="topbar_email" as="span">segreteriadidattica@gregoriosettimo.eu</Editable></a>
          </div>
          <div className="flex items-center gap-5">
            <a href="https://lms.gregoriosettimo.eu/login.html" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 link-underline">
              <GraduationCap className="h-3.5 w-3.5" /> Area Studenti
            </a>
            <Link to="/admin/login" className="inline-flex items-center gap-1.5 link-underline">
              <User className="h-3.5 w-3.5" /> Area Riservata
            </Link>
            <LanguageSwitcher />
          </div>
        </div>
      </div>

      <div className="container-x flex items-center justify-between py-4">
        <Link to="/" className="flex items-center gap-3 group">
          <img src={logo} alt="SSML Gregorio VII" className="h-12 w-12 rounded-sm object-cover shadow-sm" />
          <div className="leading-tight">
            <div className="font-display text-xl text-brand-deep">SSML Gregorio VII</div>
            <div className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Istituto Universitario</div>
            <div className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Roma · dal 1986</div>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-0 xl:gap-1">
          {navigation.map((n) => {
            const active = pathname === n.to || (n.to !== "/" && pathname.startsWith(n.to));
            return (
              <div key={n.to} className="relative group">
                <Link
                  to={n.to}
                  className={`inline-flex items-center gap-1 px-2 xl:px-3 py-2 text-sm whitespace-nowrap font-medium tracking-wide transition-colors ${
                    n.highlight
                      ? "bg-brand text-brand-foreground hover:bg-brand-deep"
                      : `border-b-2 ${active ? "text-brand border-gold" : "text-foreground/80 border-transparent group-hover:text-brand group-hover:border-brand/30"}`
                  }`}
                >
                  {n.label}
                  {n.children && <ChevronDown className="h-3 w-3 opacity-60" />}
                </Link>
                {n.children && (
                  <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-all absolute left-0 top-full pt-1 min-w-[260px] z-50">
                    <div className="bg-background border border-border shadow-lg py-2">
                      {n.children.map((c) => (
                        <Link
                          key={c.to + c.label}
                          to={c.to}
                          className="block px-4 py-2.5 text-sm hover:bg-brand-soft transition-colors border-l-2 border-transparent hover:border-gold"
                        >
                          <div className="font-medium text-brand-deep" data-no-translate={c.en ? true : undefined}>{lang === "en" && c.en ? c.en : c.label}</div>
                          {c.desc && <div className="text-xs text-muted-foreground mt-0.5">{c.desc}</div>}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 lg:hidden">
          <LanguageSwitcher className="text-foreground/80" />
          <button className="p-2" onClick={() => setOpen((v) => !v)} aria-label="Menu">
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-border bg-background max-h-[80vh] overflow-y-auto">
          <div className="container-x py-4 flex flex-col">
            {navigation.map((n) => (
              <div key={n.to} className="border-b border-border">
                <div className="flex items-center justify-between">
                  <Link
                    to={n.to}
                    onClick={() => setOpen(false)}
                    className={`py-3 flex-1 font-medium ${n.highlight ? "text-brand" : "text-foreground/90 hover:text-brand"}`}
                  >
                    {n.label}
                  </Link>
                  {n.children && (
                    <button
                      onClick={() => setMobileSub(mobileSub === n.to ? null : n.to)}
                      className="p-3"
                      aria-label={`Sottomenu ${n.label}`}
                      aria-expanded={mobileSub === n.to}
                    >
                      <ChevronDown className={`h-4 w-4 transition-transform ${mobileSub === n.to ? "rotate-180" : ""}`} />
                    </button>
                  )}
                </div>
                {n.children && mobileSub === n.to && (
                  <div className="pb-3 pl-4 flex flex-col">
                    {n.children.map((c) => (
                      <Link
                        key={c.to + c.label}
                        to={c.to}
                        onClick={() => setOpen(false)}
                        className="py-2 text-sm text-foreground/70 hover:text-brand border-l-2 border-gold/40 pl-3"
                      >
                        <span data-no-translate={c.en ? true : undefined}>{lang === "en" && c.en ? c.en : c.label}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <a href="https://lms.gregoriosettimo.eu/login.html" target="_blank" rel="noreferrer" onClick={() => setOpen(false)} className="inline-flex items-center justify-center gap-2 border border-brand text-brand px-5 py-3 text-sm font-medium">
              <GraduationCap className="h-4 w-4" /> Area Studenti
            </a>
            <Link to="/admin/login" onClick={() => setOpen(false)} className="inline-flex items-center justify-center gap-2 border border-brand text-brand px-5 py-3 text-sm font-medium">
              <User className="h-4 w-4" /> Area Riservata
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
