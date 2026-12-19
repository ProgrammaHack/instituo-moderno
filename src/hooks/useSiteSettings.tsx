import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { cacheFirstOne, snapshotSiteSettings } from "@/lib/cmsFallback";

export type ThemeColors = {
  brand?: string;
  brandDeep?: string;
  brandSoft?: string;
  gold?: string;
  background?: string;
  foreground?: string;
};

export type SiteSettings = {
  site_title?: string;
  site_description?: string;
  logo_url?: string;
  favicon_url?: string;
  contacts?: {
    address?: string;
    phone?: string;
    email?: string;
    map_embed?: string;
    student_url?: string;
    privacy_url?: string;
    cookies_url?: string;
    legal_url?: string;
    social?: { facebook?: string; instagram?: string; linkedin?: string; youtube?: string; twitter?: string };
  };
  theme?: ThemeColors;
};

export function useSiteSettings() {
  return useQuery({
    queryKey: ["site_settings"],
    queryFn: async (): Promise<SiteSettings> =>
      (await cacheFirstOne<SiteSettings>(
        "site-settings",
        async () => {
          const { data, error } = await supabase.from("site_settings").select("key,value");
          if (error) throw error;
          const out: any = {};
          (data ?? []).forEach((r) => {
            out[r.key] = r.value;
          });
          return out as SiteSettings;
        },
        () => snapshotSiteSettings() as SiteSettings,
      )) ?? {},
    staleTime: 24 * 60 * 60 * 1000,
  });
}

export function useApplyTheme() {
  const { data } = useSiteSettings();
  const qc = useQueryClient();
  const { isAdmin } = useAuth();

  // Realtime sync only for admins: public visitors get the cached settings
  // (24h TTL), so the site doesn't keep a websocket open for everyone.
  useEffect(() => {
    if (!isAdmin) return;
    const ch = supabase
      .channel("site-settings-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "site_settings" }, () => {
        qc.invalidateQueries({ queryKey: ["site_settings"] });
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [qc, isAdmin]);

  useEffect(() => {
    if (!data?.theme) return;
    const map: Record<string, string> = {
      brand: "--brand",
      brandDeep: "--brand-deep",
      brandSoft: "--brand-soft",
      gold: "--gold",
      background: "--background",
      foreground: "--foreground",
    };
    Object.entries(data.theme).forEach(([k, v]) => {
      if (!v) return;
      const cssVar = map[k as keyof typeof map];
      if (cssVar) document.documentElement.style.setProperty(cssVar, v as string);
    });
    if (data.theme.brand) document.documentElement.style.setProperty("--primary", data.theme.brand);
  }, [data]);
  useEffect(() => {
    if (data?.favicon_url) {
      let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
      if (!link) {
        link = document.createElement("link");
        link.rel = "icon";
        document.head.appendChild(link);
      }
      link.href = data.favicon_url;
    }
    if (data?.site_title) document.title = data.site_title;
  }, [data?.favicon_url, data?.site_title]);
}
