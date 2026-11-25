/**
 * Builds a static snapshot of the public CMS content (courses, posts,
 * partners, faculty, tables, events, documents, settings, page texts)
 * so the site keeps working — and barely touches the database — even if
 * the backend is unreachable (paused project, outage, network error).
 *
 * Runs automatically before every build. Tables that fail to load keep
 * whatever the previous snapshot on disk had for them.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = resolve(root, "src/data/cms-snapshot.json");

function envFromDotEnv() {
  const out = {};
  const file = resolve(root, ".env");
  if (!existsSync(file)) return out;
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return out;
}

const env = { ...envFromDotEnv(), ...process.env };
const url = env.VITE_SUPABASE_URL;
const key = env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY;

async function rest(path) {
  const res = await fetch(`${url}/rest/v1/${path}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!res.ok) throw new Error(`${path} -> ${res.status}`);
  return res.json();
}

function readPrevious() {
  try {
    return JSON.parse(readFileSync(OUT, "utf8"));
  } catch {
    return {};
  }
}

function writeSnapshot(data) {
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify(data, null, 2) + "\n");
}

const EMPTY = {
  generatedAt: null,
  courses: [],
  posts: [],
  partners: [],
  docenti: [],
  dipartimenti: [],
  tables: [],
  eventi: [],
  bandi: [],
  siteSettings: [],
  pages: [],
};

async function main() {
  if (!url || !key) {
    console.warn("[cms-snapshot] missing Supabase env, keeping existing snapshot");
    if (!existsSync(OUT)) writeSnapshot(EMPTY);
    return;
  }

  const prev = readPrevious();
  // Each table keeps its previous snapshot data if the fetch fails.
  const fetchOr = (path, fallback) => rest(path).catch((e) => {
    console.warn(`[cms-snapshot] ${path.split("?")[0]} failed (${e.message}), keeping previous`);
    return fallback;
  });

  const [courses, posts, partners, docenti, dipartimenti, tables, eventi, bandi, siteSettings, pages] =
    await Promise.all([
      fetchOr("courses?select=*&active=eq.true&order=sort_order.asc", prev.courses ?? []),
      fetchOr(
        "posts?select=slug,title,subtitle,excerpt,content,cover_image,category,published_at,event_date,featured,sort_order&status=eq.published&deleted_at=is.null&order=featured.desc,sort_order.asc,published_at.desc&limit=30",
        prev.posts ?? [],
      ),
      fetchOr("partners?select=*&active=eq.true&order=sort_order.asc", prev.partners ?? []),
      fetchOr("docenti?select=*&active=eq.true&order=sort_order.asc", prev.docenti ?? []),
      fetchOr("docenti_dipartimenti?select=*&active=eq.true&order=sort_order.asc", prev.dipartimenti ?? []),
      fetchOr("tables_data?select=*", prev.tables ?? []),
      fetchOr("eventi?select=*&order=sort_order.asc", prev.eventi ?? []),
      fetchOr("bandi?select=*&active=eq.true&order=published_at.desc", prev.bandi ?? []),
      fetchOr("site_settings?select=key,value", prev.siteSettings ?? []),
      fetchOr("pages?select=slug,sections", prev.pages ?? []),
    ]);

  writeSnapshot({
    generatedAt: new Date().toISOString(),
    courses,
    posts,
    partners,
    docenti,
    dipartimenti,
    tables,
    eventi,
    bandi,
    siteSettings,
    pages,
  });
  console.log(
    `[cms-snapshot] ${courses.length} courses, ${posts.length} posts, ${partners.length} partners, ` +
      `${docenti.length} docenti, ${dipartimenti.length} dipartimenti, ${tables.length} tables, ` +
      `${eventi.length} eventi, ${bandi.length} bandi, ${siteSettings.length} settings, ${pages.length} pages`,
  );
}

main().catch((e) => {
  console.warn("[cms-snapshot] failed, keeping existing snapshot:", e.message);
  if (!existsSync(OUT)) writeSnapshot(EMPTY);
});
