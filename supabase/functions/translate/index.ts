import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const LANG_NAMES: Record<string, string> = {
  en: "English",
  it: "Italian",
  fr: "French",
  es: "Spanish",
  de: "German",
};

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

async function translateBatch(texts: string[], lang: string, apiKey: string): Promise<string[]> {
  const target = LANG_NAMES[lang] ?? lang;
  const payload = JSON.stringify(texts);

  const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Lovable-API-Key": apiKey,
    },
    body: JSON.stringify({
      // Modello economico: la traduzione è un compito semplice, così consuma pochissimi crediti
      model: "google/gemini-3.1-flash-lite",
      messages: [
        {
          role: "system",
          content:
            `You are a professional translator for an Italian university website (SSML Gregorio VII, Rome). ` +
            `Translate each string of the given JSON array from Italian into ${target}. ` +
            `Rules: keep the exact same array length and order; keep proper nouns, people's names, brand names, ` +
            `course codes (e.g. L-12, LM-94), email addresses, phone numbers, URLs and numbers unchanged; ` +
            `preserve leading/trailing spaces and punctuation; keep the tone formal and institutional; ` +
            `do not add explanations. Respond ONLY with a JSON object of the form {"t": ["...", "..."]}.`,
        },
        { role: "user", content: payload },
      ],
      response_format: { type: "json_object" },
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    const err = new Error(body || `AI gateway error ${res.status}`);
    // deno-lint-ignore no-explicit-any
    (err as any).status = res.status;
    throw err;
  }

  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content ?? "{}";
  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error("Invalid translation response");
  }
  // deno-lint-ignore no-explicit-any
  const list = (parsed as any)?.t;
  if (!Array.isArray(list) || list.length !== texts.length) {
    throw new Error("Translation length mismatch");
  }
  return list.map((v, i) => (typeof v === "string" && v.trim() ? v : texts[i]));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { texts, lang = "en" } = await req.json();
    if (!Array.isArray(texts) || texts.length === 0) {
      return new Response(JSON.stringify({ translations: {} }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const unique = Array.from(
      new Set(texts.filter((t): t is string => typeof t === "string" && t.trim().length > 0)),
    ).slice(0, 800);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const hashes = await Promise.all(unique.map(sha256));
    const byHash = new Map<string, string>();
    unique.forEach((t, i) => byHash.set(hashes[i], t));

    const translations: Record<string, string> = {};
    const missing: string[] = [];

    for (const group of chunk(hashes, 200)) {
      const { data } = await supabase
        .from("translations")
        .select("source_hash, source_text, translated_text")
        .eq("lang", lang)
        .in("source_hash", group);
      for (const row of data ?? []) translations[row.source_text] = row.translated_text;
    }

    for (const t of unique) if (!(t in translations)) missing.push(t);

    // Tetto per richiesta: evita picchi di consumo; il resto arriva alla chiamata successiva
    const toTranslate = missing.slice(0, 150);

    if (toTranslate.length > 0) {
      const apiKey = Deno.env.get("LOVABLE_API_KEY");
      if (!apiKey) {
        return new Response(JSON.stringify({ error: "Missing LOVABLE_API_KEY" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      for (const group of chunk(toTranslate, 60)) {
        const out = await translateBatch(group, lang, apiKey);
        const rows = await Promise.all(
          group.map(async (src, i) => ({
            lang,
            source_hash: await sha256(src),
            source_text: src,
            translated_text: out[i],
          })),
        );
        for (const r of rows) translations[r.source_text] = r.translated_text;
        await supabase.from("translations").upsert(rows, { onConflict: "lang,source_hash" });
      }
    }

    return new Response(JSON.stringify({ translations }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    // deno-lint-ignore no-explicit-any
    const status = (e as any)?.status ?? 500;
    const message = e instanceof Error ? e.message : "Unexpected error";
    return new Response(JSON.stringify({ error: message }), {
      status: status === 429 || status === 402 || status === 403 ? status : 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
