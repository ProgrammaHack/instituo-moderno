import { useEffect, useState } from "react";

/**
 * Mappa Google che rispetta il consenso cookie (iubenda):
 * - consenso dato → iframe della mappa
 * - consenso non dato → segnaposto con link cliccabile ad Google Maps
 */
function hasConsent(): boolean {
  if (typeof document === "undefined") return false;
  // il cookie di consenso vero è _iub_cs-<siteId>; quello -uspr viene creato subito e non indica consenso
  if (document.cookie.includes("_iub_cs-4653973")) return true;
  const iub = (window as unknown as { _iub?: { cs?: { api?: { isConsentGiven?: () => boolean } } } })._iub;
  try {
    return iub?.cs?.api?.isConsentGiven?.() === true;
  } catch {
    return false;
  }
}

export function CookieMap({ address, mapsQuery }: { address: string; mapsQuery: string }) {
  const [consent, setConsent] = useState(hasConsent);

  useEffect(() => {
    if (consent) return;
    // iubenda aggiorna il cookie al consenso; ricontrolla periodicamente e sugli eventi
    const check = () => setConsent(hasConsent());
    const interval = window.setInterval(check, 1500);
    window.addEventListener("iubenda_consent_given", check);
    document.addEventListener("iubenda_preference_updated", check);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("iubenda_consent_given", check);
      document.removeEventListener("iubenda_preference_updated", check);
    };
  }, [consent]);

  const link = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

  return (
    <div className="relative aspect-[16/7] min-h-[280px] w-full overflow-hidden border border-border shadow-sm bg-brand-soft">
      {consent ? (
        <iframe
          title="Mappa SSML Gregorio VII"
          src={`https://www.google.com/maps?q=${mapsQuery}&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="w-full h-full border-0"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-muted-foreground">
          <p className="font-serif text-lg">La mappa si mostra dopo aver accettato i cookie.</p>
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-deep font-semibold underline"
          >
            Apri in Google Maps
          </a>
        </div>
      )}
    </div>
  );
}
