import { Link, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/Layout";
import { ArrowLeft } from "lucide-react";
import { notizie } from "@/data/notizie";
import { supabase } from "@/integrations/supabase/client";
import { cacheFirstOne, snapshotPosts } from "@/lib/cmsFallback";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";

export default function NotiziaDetail() {
  const { slug } = useParams<{ slug: string }>();

  const { data: dbPost, isLoading } = useQuery({
    queryKey: ["post", slug],
    staleTime: 24 * 60 * 60 * 1000,
    queryFn: () =>
      cacheFirstOne<any>(
        `post:${slug}`,
        async () => {
          const { data } = await supabase
            .from("posts")
            .select("*")
            .eq("slug", slug!)
            .eq("status", "published")
            .maybeSingle();
          return data;
        },
        () => (snapshotPosts() as any[]).find((p) => p.slug === slug) ?? null,
      ),
    enabled: !!slug,
  });

  const fallback = notizie.find((x) => x.slug === slug);

  if (isLoading) {
    return <Layout><div className="container-x py-32 text-center text-muted-foreground">Caricamento...</div></Layout>;
  }

  const n = dbPost
    ? {
        titolo: dbPost.title,
        sottotitolo: dbPost.subtitle ?? "",
        estratto: dbPost.excerpt ?? "",
        categoria: dbPost.category || "News",
        data: (dbPost.event_date || dbPost.published_at) ? new Date(dbPost.event_date || dbPost.published_at!).toLocaleDateString("it-IT", { day: "2-digit", month: "long", year: "numeric" }) : "",
        immagine: dbPost.cover_image ?? (fallback?.immagine ?? ""),
        gallery: (Array.isArray(dbPost.gallery) ? (dbPost.gallery as string[]) : []).filter(Boolean),
        contentHtml: dbPost.content as string,
        seoTitle: dbPost.seo_title,
        seoDesc: dbPost.seo_description,
      }
    : fallback
    ? {
        titolo: fallback.titolo,
        sottotitolo: "",
        estratto: fallback.estratto,
        categoria: fallback.categoria,
        data: fallback.data,
        immagine: fallback.immagine,
        gallery: [] as string[],
        contentHtml: fallback.contenuto.map((p) => `<p>${p}</p>`).join(""),
        seoTitle: null as string | null,
        seoDesc: null as string | null,
      }
    : null;

  if (!n) {
    return (
      <Layout>
        <div className="container-x py-32 text-center">
          <h1 className="text-4xl">Notizia non trovata</h1>
          <Link to="/notizie" className="mt-6 inline-block text-brand link-underline">← Torna alle notizie</Link>
        </div>
      </Layout>
    );
  }

  const hasContent = !!(n.contentHtml && n.contentHtml.replace(/<[^>]+>/g, "").trim().length > 0);

  return (
    <Layout>
      <Helmet>
        <title>{`${n.seoTitle || n.titolo} — SSML Gregorio VII`}</title>
        <meta name="description" content={n.seoDesc || n.estratto || n.sottotitolo} />
        <meta property="og:image" content={n.immagine} />
      </Helmet>
      <article>
        <header className="bg-brand-soft border-b border-border">
          <div className="container-x py-10 max-w-4xl">
            <Link to="/notizie" className="inline-flex items-center gap-2 text-sm text-brand font-medium mb-6 link-underline">
              <ArrowLeft className="h-4 w-4" /> Tutte le notizie
            </Link>
            <div className="text-xs uppercase tracking-[0.18em] text-brand font-semibold">{n.categoria}{n.data ? ` · ${n.data}` : ""}</div>
            <h1 className="mt-4 text-4xl md:text-5xl leading-tight">{n.titolo}</h1>
            {n.sottotitolo && (
              <p className="mt-4 font-serif italic text-xl md:text-2xl text-foreground/75 leading-snug">{n.sottotitolo}</p>
            )}
          </div>
        </header>

        {n.immagine && (
          <div className="container-x pt-12 max-w-4xl">
            <img src={n.immagine} alt={n.titolo} className="w-full aspect-[16/9] object-cover" />
          </div>
        )}

        <div className="container-x py-12 max-w-4xl">
          {hasContent ? (
            <div
              className="prose prose-lg font-serif max-w-none text-foreground/85 prose-headings:font-display prose-headings:text-brand-deep prose-a:text-brand prose-p:leading-relaxed"
              dangerouslySetInnerHTML={{ __html: n.contentHtml }}
            />
          ) : n.estratto ? (
            <p className="font-serif text-lg text-foreground/85 leading-relaxed whitespace-pre-line">{n.estratto}</p>
          ) : null}

          {n.gallery.length > 0 && (
            <div className="mt-12">
              <div className="eyebrow mb-4"><span className="gold-rule" />Galleria</div>
              <Carousel className="w-full">
                <CarouselContent>
                  {n.gallery.map((url, i) => (
                    <CarouselItem key={i} className="md:basis-4/5">
                      <div className="bg-brand-soft flex items-center justify-center overflow-hidden" style={{ maxHeight: "70vh" }}>
                        <img
                          src={url}
                          alt={`${n.titolo} — foto ${i + 1}`}
                          className="max-h-[70vh] w-auto max-w-full object-contain"
                        />
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious />
                <CarouselNext />
              </Carousel>
              <div className="mt-4 grid grid-cols-4 md:grid-cols-6 gap-2">
                {n.gallery.map((url, i) => (
                  <div key={i} className="aspect-square bg-brand-soft overflow-hidden">
                    <img src={url} alt="" className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity" />
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-muted-foreground">{n.gallery.length} foto</p>
            </div>
          )}
        </div>
      </article>
    </Layout>
  );
}

