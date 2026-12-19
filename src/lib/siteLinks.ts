export const studentArea = "https://lms.gregoriosettimo.eu/login.html";

export const legalLinks = [
  { key: "privacy_url", label: "Privacy Policy", href: "https://www.iubenda.com/privacy-policy/20932769" },
  { key: "cookies_url", label: "Cookie Policy", href: "https://www.iubenda.com/privacy-policy/20932769/cookie-policy" },
  { key: "legal_url", label: "Note legali", href: "" },
] as const;

export function webLink(value: string) {
  const clean = value.trim();
  if (/^\/(?![\\/])[^\\\s]*$/.test(clean)) return clean;
  try {
    const url = new URL(clean);
    if (url.protocol === "https:" || url.protocol === "http:") return clean;
  } catch {
    // Relative or malformed addresses need an explicit site path or HTTP(S).
  }
  return "";
}

export function phoneLink(value: string) {
  // Existing editors can append a phrase such as "anche Whatsapp".
  const phone = value.replace(/[^\d+]/g, "");
  return /^\+?\d{6,15}$/.test(phone) ? `tel:${phone}` : "tel:+39066390300";
}
