import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { Layout } from "@/components/Layout";
import { notizie as fallback } from "@/data/notizie";
import { supabase } from "@/integrations/supabase/client";
import { cacheFirstList, dropCmsCache, snapshotPosts } from "@/lib/cmsFallback";
import { useAuth } from "@/hooks/useAuth";

type Item = {
  slug: string;
  titolo: string;
  sottotitolo: string;
  estratto: string;
  categoria: string;
  data: string;
  immagine: string;
};

export default function NotizieIndex() {
  const qc = useQueryClient();
  const { isAdmin } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ["public-posts"],
    staleTime: 24 * 60 * 60 * 1000,
    queryFn: (): Promise<Item[]> => {
      const stripHtml = (s: string) => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      const toItem = (p: any): Item => {
        const raw = (p.excerpt && p.excerpt.length > 0)
          ? p.excerpt
          : (p.subtitle && p.subtitle.length > 0 ? p.subtitle : stripHtml(p.content ?? ""));
        return {
          slug: p.slug,
          titolo: p.title,
          sottotitolo: p.subtitle ?? "",
          estratto: raw.length > 220 ? raw.slice(0, 220).trimEnd() + "…" : raw,
          categoria: p.category || "News",
          data: (p.event_date || p.published_at)
            ? new Date(p.event_date || p.published_at).toLocaleDateString("it-IT", { day: "2-digit", month: "long", year: "numeric" })
            : "",
          immagine: p.cover_image ?? fallback[0].immagine,
        };
      };
      return cacheFirstList<Item>(
        "public-posts",
        async () => {
          const { data, error } = await supabase
            .from("posts")
            .select("slug,title,excerpt,cover_image,published_at,category,event_date,link,subtitle,content,featured,sort_order")
            .eq("status", "published")
            .is("deleted_at", null)
            .order("featured", { ascending: false })
            .order("sort_order", { ascending: true, nullsFirst: false })
            .order("published_at", { ascending: false, nullsFirst: false });
          if (error) throw error;
          return (data ?? []).map(toItem);
        },
        () => snapshotPosts().map(toItem),
      );
    },
  });

  useEffect(() => {
    if (!isAdmin) return;
    const ch = supabase
      .channel("public-posts-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "posts" }, () => {
        dropCmsCache("public-posts");
        qc.invalidateQueries({ queryKey: ["public-posts"] });
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [qc, isAdmin]);

  const items: Item[] = data && data.length > 0 ? data : (fallback as any);

  const [primo, ...resto] = items;
  return (
    <Layout>
      <Helmet>
        <title>Notizie — SSML Gregorio VII</title>
        <meta name="description" content="Eventi, iniziative, bandi e attualità dell'Istituto Universitario Gregorio VII." />
        <meta property="og:image" content={primo.immagine} />
      </Helmet>
      <section className="bg-brand-soft border-b border-border">
        <div className="container-x py-16">
          <div className="eyebrow"><span className="gold-rule" />Sala stampa</div>
          <h1 className="mt-4 text-5xl md:text-6xl">Notizie & Eventi</h1>
          <p className="mt-6 font-serif text-lg text-muted-foreground max-w-2xl">Le iniziative, i bandi, gli eventi e la vita accademica della SSML Gregorio VII.</p>
        </div>
      </section>

      {isLoading ? (
        <div className="container-x py-24 text-center text-muted-foreground">Caricamento...</div>
      ) : (
        <>
          <section className="container-x py-16">
            <div className="eyebrow mb-6"><span className="gold-rule" />In evidenza</div>
            <Link to={`/notizie/${primo.slug}`} className="group grid md:grid-cols-2 gap-12 items-center">
              <div className="aspect-[4/3] overflow-hidden">
                <img src={primo.immagine} loading="lazy" alt={primo.titolo} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700" />
              </div>
              <div>
                <div className="text-xs uppercase tracking-[0.18em] text-brand font-semibold">{primo.categoria} · {primo.data}</div>
                <h2 className="mt-4 text-3xl md:text-4xl leading-tight group-hover:text-brand transition-colors">{primo.titolo}</h2>
                {primo.sottotitolo && (
                  <p className="mt-3 font-serif italic text-lg text-foreground/70 leading-snug line-clamp-2">{primo.sottotitolo}</p>
                )}
                {primo.estratto && (
                  <p className="mt-5 font-serif text-lg text-muted-foreground leading-relaxed line-clamp-4">{primo.estratto}</p>
                )}
                <span className="mt-6 inline-block text-brand font-medium link-underline">Continua a leggere →</span>
              </div>
            </Link>
          </section>

          {resto.length > 0 && (
            <section className="container-x pb-24">
              <div className="border-t border-border pt-12">
                <div className="eyebrow mb-8"><span className="gold-rule" />Archivio</div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-14 items-start">
                  {resto.map((n) => (
                    <Link key={n.slug} to={`/notizie/${n.slug}`} className="group flex flex-col h-full">
                      <div className="aspect-[4/3] overflow-hidden mb-5 bg-muted">
                        <img src={n.immagine} loading="lazy" alt={n.titolo} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700" />
                      </div>
                      <div className="text-[11px] uppercase tracking-[0.18em] text-brand font-semibold line-clamp-1">{n.categoria}{n.data ? ` · ${n.data}` : ""}</div>
                      <h3 className="mt-3 text-xl leading-snug group-hover:text-brand transition-colors line-clamp-3">{n.titolo}</h3>
                      {n.sottotitolo && (
                        <p className="mt-2 font-serif italic text-sm text-foreground/70 line-clamp-2">{n.sottotitolo}</p>
                      )}
                      {n.estratto && (
                        <p className="mt-2 text-sm text-muted-foreground line-clamp-3 leading-relaxed">{n.estratto}</p>
                      )}
                      <span className="mt-4 text-xs text-brand font-medium link-underline self-start">Continua a leggere →</span>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      )}
    </Layout>
  );
}
