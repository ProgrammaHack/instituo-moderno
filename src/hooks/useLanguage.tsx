import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useEditableContent } from "@/hooks/useEditableContent";

export type Lang = "it" | "en";

const STORAGE_KEY = "site_lang";
const CACHE_PREFIX = "site_lang_cache_";
// Limiti anti-consumo: massimo testi per chiamata e chiamate per sessione
const MAX_TEXTS_PER_CALL = 150;
const MAX_CALLS_PER_SESSION = 12;

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  translating: boolean;
};

const LangCtx = createContext<Ctx>({ lang: "it", setLang: () => {}, translating: false });

export const useLanguage = () => useContext(LangCtx);

const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "SVG", "TEXTAREA"]);
// Puro numero, email, url, simboli: non serve tradurre
const SKIP_RE = /^[\s\d.,:;/€$%+\-–—()·|@#*'"«»]*$/;

function shouldSkip(node: Text) {
  let el = node.parentElement;
  while (el) {
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (el.hasAttribute("data-no-translate")) return true;
    if (el.isContentEditable) return true;
    el = el.parentElement;
  }
  return false;
}

function collectTextNodes(root: Node): Text[] {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const out: Text[] = [];
  let n = walker.nextNode();
  while (n) {
    const t = n as Text;
    const raw = t.nodeValue ?? "";
    if (raw.trim().length > 1 && !SKIP_RE.test(raw) && !shouldSkip(t)) out.push(t);
    n = walker.nextNode();
  }
  return out;
}

function loadCache(lang: Lang): Record<string, string> {
  try {
    // localStorage: la cache resta anche dopo la chiusura del browser -> zero crediti sulle visite successive
    return JSON.parse(
      localStorage.getItem(CACHE_PREFIX + lang) || sessionStorage.getItem(CACHE_PREFIX + lang) || "{}",
    );
  } catch {
    return {};
  }
}

function saveCache(lang: Lang, cache: Record<string, string>) {
  try {
    localStorage.setItem(CACHE_PREFIX + lang, JSON.stringify(cache));
  } catch {
    /* quota: ignora */
  }
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window === "undefined") return "it";
    return (localStorage.getItem(STORAGE_KEY) as Lang) || "it";
  });
  const [translating, setTranslating] = useState(false);
  const { editMode } = useEditableContent();

  const originals = useRef(new WeakMap<Text, string>());
  const cache = useRef<Record<string, string>>({});
  const pending = useRef(false);
  const failed = useRef(new Set<string>());
  const calls = useRef(0);

  useEffect(() => {
    cache.current = lang === "it" ? {} : loadCache(lang);
  }, [lang]);

  const applyCached = useCallback((nodes: Text[]) => {
    const missing = new Set<string>();
    for (const node of nodes) {
      const raw = node.nodeValue ?? "";
      const key = raw.trim();
      const hit = cache.current[key];
      if (hit) {
        if (!originals.current.has(node)) originals.current.set(node, raw);
        const lead = raw.match(/^\s*/)?.[0] ?? "";
        const trail = raw.match(/\s*$/)?.[0] ?? "";
        if (node.nodeValue !== lead + hit + trail) node.nodeValue = lead + hit + trail;
      } else {
        missing.add(key);
      }
    }
    return Array.from(missing);
  }, []);

  const translatePage = useCallback(
    async (target: Lang) => {
      if (target === "it" || pending.current) return;
      if (calls.current >= MAX_CALLS_PER_SESSION) return;
      const nodes = collectTextNodes(document.body);
      const missing = applyCached(nodes).filter((t) => !failed.current.has(t)).slice(0, MAX_TEXTS_PER_CALL);
      if (missing.length === 0) return;

      pending.current = true;
      calls.current += 1;
      setTranslating(true);
      try {
        const { data, error } = await supabase.functions.invoke("translate", {
          body: { texts: missing, lang: target },
        });
        if (error) throw error;
        const map = (data?.translations ?? {}) as Record<string, string>;
        // Segna come "non tradotte" quelle senza risposta: non verranno richieste di nuovo
        for (const t of missing) if (!map[t]) failed.current.add(t);
        cache.current = { ...cache.current, ...map };
        saveCache(target, cache.current);
        applyCached(collectTextNodes(document.body));
      } catch (e) {
        // In caso di errore (es. crediti esauriti) smette di richiedere per questa sessione
        for (const t of missing) failed.current.add(t);
        calls.current = MAX_CALLS_PER_SESSION;
        console.error("Translation failed", e);
      } finally {
        pending.current = false;
        setTranslating(false);
      }
    },
    [applyCached],
  );

  // Traduci al cambio lingua / navigazione / aggiornamento contenuti
  useEffect(() => {
    if (editMode) return;
    if (lang === "it") return;
    if (window.location.pathname.startsWith("/admin")) return;

    let timer: number | undefined;
    const schedule = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => translatePage(lang), 700);
    };


    schedule();
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [lang, editMode, translatePage]);

  const setLang = useCallback((next: Lang) => {
    localStorage.setItem(STORAGE_KEY, next);
    setLangState(next);
    if (next === "it") window.location.reload();
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return <LangCtx.Provider value={{ lang, setLang, translating }}>{children}</LangCtx.Provider>;
}
