import { Globe, Loader2 } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";

export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { lang, setLang, translating } = useLanguage();

  return (
    <div data-no-translate className={`inline-flex items-center gap-1.5 ${className}`}>
      {translating ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Globe className="h-3.5 w-3.5" />
      )}
      <button
        type="button"
        onClick={() => setLang("it")}
        aria-label="Italiano"
        className={`px-1 text-xs font-medium transition-opacity ${lang === "it" ? "underline underline-offset-4" : "opacity-60 hover:opacity-100"}`}
      >
        IT
      </button>
      <span className="opacity-40">/</span>
      <button
        type="button"
        onClick={() => setLang("en")}
        aria-label="English"
        className={`px-1 text-xs font-medium transition-opacity ${lang === "en" ? "underline underline-offset-4" : "opacity-60 hover:opacity-100"}`}
      >
        EN
      </button>
    </div>
  );
}
