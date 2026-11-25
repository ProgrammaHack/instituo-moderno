import { Link } from "react-router-dom";
import { ArrowRight, Newspaper } from "lucide-react";
import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { notizie as fallback } from "@/data/notizie";
import { cacheFirstList, dropCmsCache, snapshotPosts } from "@/lib/cmsFallback";
import { useAuth } from "@/hooks/useAuth";

type Item = { slug: string; titolo: string; categoria: string; data: string };

export function NewsStrip() {
  const qc = useQueryClient();
  const { isAdmin } = useAuth();
  const { data } = useQuery({
    queryKey: ["news-strip"],
    queryFn: (): Promise<Item[]> => {
      const toItem = (p: any): Item => ({
        slug: p.slug,
        titolo: p.title,
        categoria: p.category || "News",
        data: (p.event_date || p.published_at)
          ? new Date(p.event_date || p.published_at).toLocaleDateString("it-IT", { day: "2-digit", month: "long", year: "numeric" })
          : "",
      });
      return cacheFirstList<Item>(
        "news-strip",
        async () => {
          const { data, error } = await supabase
            .from("posts")
            .select("slug,title,category,event_date,published_at,featured,sort_order")
            .eq("status", "published")
            .is("deleted_at", null)
            .order("featured", { ascending: false })
            .order("sort_order", { ascending: true, nullsFirst: false })
            .order("published_at", { ascending: false, nullsFirst: false })
            .order("event_date", { ascending: false, nullsFirst: false })
            .limit(3);
          if (error) throw error;
          return (data ?? []).map(toItem);
        },
        () => snapshotPosts().slice(0, 3).map(toItem),
      );
    },
    staleTime: 24 * 60 * 60 * 1000,
  });

  useEffect(() => {
    if (!isAdmin) return;
    const ch = supabase
      .channel("news-strip-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "posts" }, () => {
        dropCmsCache("news-strip");
        qc.invalidateQueries({ queryKey: ["news-strip"] });
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [qc, isAdmin]);

  const ultime: Item[] = data && data.length > 0
    ? data
    : (fallback.slice(0, 3).map((n) => ({ slug: n.slug, titolo: n.titolo, categoria: n.categoria, data: n.data })));

  return (
    <section className="border-t border-border bg-brand-soft">
      <div className="container-x py-10">
        <div className="flex items-end justify-between mb-6 gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <Newspaper className="h-5 w-5 text-brand" />
            <div className="eyebrow text-brand">Ultime News</div>
          </div>
          <Link to="/notizie" className="text-sm text-brand font-medium link-underline inline-flex items-center gap-1">
            Tutte le notizie <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid md:grid-cols-3 gap-6 items-stretch">
          {ultime.map((n) => (
            <Link key={n.slug} to={`/notizie/${n.slug}`} className="group flex flex-col h-full bg-background p-5 border-t-2 border-gold hover:shadow-md transition-shadow min-h-[140px]">
              <div className="text-[11px] uppercase tracking-[0.18em] text-brand font-semibold line-clamp-1">{n.categoria}{n.data ? ` · ${n.data}` : ""}</div>
              <h3 className="mt-2 text-lg leading-snug group-hover:text-brand transition-colors line-clamp-3 flex-1">{n.titolo}</h3>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
