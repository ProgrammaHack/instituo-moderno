/**
 * Resilience + cache layer for public CMS content.
 *
 * Goals:
 *  1. Cut backend reads: public pages serve data from the browser cache
 *     (24h TTL) or the build-time snapshot, and only hit the database when
 *     the cache is stale or missing.
 *  2. Survive backend outages: if the live read fails, fall back to the
 *     last cached response, then to the static snapshot.
 *
 * Admins always get live data: the cache is bypassed (and cleared once per
 * session) on /admin routes and while "Modifica sito" is active.
 */
import snapshot from "@/data/cms-snapshot.json";
import { supabase } from "@/integrations/supabase/client";

const PREFIX = "cms-cache:";
const VERSION_KEY = PREFIX + "__version";
const SESSION_VERSION_KEY = "cms-version-checked";
const TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7d — invalidation is driven by the content version


export const cmsSnapshot = snapshot as unknown as {
  generatedAt: string | null;
  courses: any[];
  posts: any[];
  partners?: any[];
  docenti?: any[];
  dipartimenti?: any[];
  tables?: any[];
  eventi?: any[];
  bandi?: any[];
  siteSettings?: { key: string; value: unknown }[];
  pages?: { slug: string; sections: Record<string, string> }[];
};

let forceFresh = false;
let clearedForAdmin = false;

function isAdminArea() {
  return typeof window !== "undefined" && window.location.pathname.startsWith("/admin");
}

function bypassCache() {
  if (forceFresh) return true;
  if (isAdminArea()) {
    if (!clearedForAdmin) {
      clearedForAdmin = true;
      dropCmsCache();
    }
    return true;
  }
  return false;
}

/** Called by the edit-mode provider: admins editing inline always see live data. */
export function setCmsForceFresh(v: boolean) {
  forceFresh = v;
  if (v) dropCmsCache();
}

/** Remove cached CMS entries (one key, or all). */
export function dropCmsCache(key?: string) {
  try {
    if (key) {
      localStorage.removeItem(PREFIX + key);
      return;
    }
    const toRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith(PREFIX)) toRemove.push(k);
    }
    toRemove.forEach((k) => localStorage.removeItem(k));
  } catch {
    /* ignore */
  }
}

type Envelope = { __t: number; __v: unknown };

export function readCache<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && "__v" in parsed) {
      return (parsed as Envelope).__v as T;
    }
    return parsed as T; // legacy raw value
  } catch {
    return null;
  }
}

/** Returns the cached value only if it is younger than the TTL. */
export function readCacheFresh<T>(key: string, ttlMs = TTL_MS): T | null {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && "__v" in parsed) {
      const env = parsed as Envelope;
      if (Date.now() - env.__t < ttlMs) return env.__v as T;
      return null;
    }
    return null; // legacy entries have no timestamp -> treat as stale
  } catch {
    return null;
  }
}

export function writeCache(key: string, value: unknown) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify({ __t: Date.now(), __v: value } satisfies Envelope));
  } catch {
    /* quota / private mode — ignore */
  }
}

/** Runs the loader; on failure or empty result falls back to cache, then snapshot. */
export async function resilientList<T>(
  key: string,
  loader: () => Promise<T[]>,
  snapshotFallback: () => T[],
): Promise<T[]> {
  try {
    const live = await loader();
    if (live && live.length > 0) {
      writeCache(key, live);
      return live;
    }
  } catch {
    /* fall through */
  }
  const cached = readCache<T[]>(key);
  if (cached && cached.length > 0) return cached;
  return snapshotFallback();
}

/** Same as resilientList but for a single record. */
export async function resilientOne<T>(
  key: string,
  loader: () => Promise<T | null>,
  snapshotFallback: () => T | null,
): Promise<T | null> {
  try {
    const live = await loader();
    if (live) {
      writeCache(key, live);
      return live;
    }
  } catch {
    /* fall through */
  }
  const cached = readCache<T>(key);
  if (cached) return cached;
  return snapshotFallback();
}

/**
 * Content version check: one tiny read per browser session.
 * If the site content changed (any admin publish bumps the version via DB
 * triggers), the whole local cache is dropped so visitors see updates
 * immediately. Failures are silent — we keep serving the existing cache.
 */
let versionPromise: Promise<void> | null = null;

export function ensureCmsVersion(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (versionPromise) return versionPromise;
  try {
    if (sessionStorage.getItem(SESSION_VERSION_KEY)) {
      versionPromise = Promise.resolve();
      return versionPromise;
    }
  } catch {
    /* ignore */
  }
  versionPromise = (async () => {
    try {
      const { data, error } = await supabase
        .from("cms_version")
        .select("version")
        .eq("id", 1)
        .maybeSingle();
      if (error || !data) return;
      const remote = String((data as { version: number | string }).version);
      const local = localStorage.getItem(VERSION_KEY);
      if (local !== remote) {
        dropCmsCache();
        localStorage.setItem(VERSION_KEY, remote);
      }
      sessionStorage.setItem(SESSION_VERSION_KEY, remote);
    } catch {
      /* offline / backend down — keep the cache */
    }
  })();
  return versionPromise;
}

/**
 * Cache-first list: serves the browser cache when it matches the current
 * content version, without any further network call; otherwise behaves like
 * resilientList. Admins always go live.
 */
export async function cacheFirstList<T>(
  key: string,
  loader: () => Promise<T[]>,
  snapshotFallback: () => T[],
): Promise<T[]> {
  if (!bypassCache()) {
    await ensureCmsVersion();
    const fresh = readCacheFresh<T[]>(key);
    if (fresh && fresh.length > 0) return fresh;
  }
  return resilientList(key, loader, snapshotFallback);
}

/** Cache-first single record (same rules as cacheFirstList). */
export async function cacheFirstOne<T>(
  key: string,
  loader: () => Promise<T | null>,
  snapshotFallback: () => T | null,
): Promise<T | null> {
  if (!bypassCache()) {
    await ensureCmsVersion();
    const fresh = readCacheFresh<T>(key);
    if (fresh) return fresh;
  }
  return resilientOne(key, loader, snapshotFallback);
}


// ------- Snapshot accessors (build-time static fallbacks) -------

export function snapshotCourses(category: string) {
  return (cmsSnapshot.courses ?? []).filter((c) => c.category === category);
}

export function snapshotCourse(category: string, slug?: string) {
  return (cmsSnapshot.courses ?? []).find((c) => c.category === category && c.slug === slug) ?? null;
}

export function snapshotPosts() {
  return cmsSnapshot.posts ?? [];
}

export function snapshotPartners() {
  return cmsSnapshot.partners ?? [];
}

export function snapshotDocenti() {
  return cmsSnapshot.docenti ?? [];
}

export function snapshotDipartimenti() {
  return cmsSnapshot.dipartimenti ?? [];
}

export function snapshotTable(key: string) {
  return (cmsSnapshot.tables ?? []).find((t) => t.key === key) ?? null;
}

export function snapshotEventi() {
  return cmsSnapshot.eventi ?? [];
}

export function snapshotBandi() {
  return cmsSnapshot.bandi ?? [];
}

export function snapshotSiteSettings(): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const r of cmsSnapshot.siteSettings ?? []) out[r.key] = r.value;
  return out;
}

export function snapshotPages(): Record<string, Record<string, string>> {
  const out: Record<string, Record<string, string>> = {};
  for (const r of cmsSnapshot.pages ?? []) out[r.slug] = r.sections ?? {};
  return out;
}
