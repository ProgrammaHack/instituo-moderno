import { useQuery } from "@tanstack/react-query";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Layout } from "@/components/Layout";
import { PageHero } from "@/components/PageHero";
import { FileText, Download, Calendar } from "lucide-react";
import { cacheFirstList, snapshotBandi } from "@/lib/cmsFallback";

type Bando = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  pdf_url: string | null;
  pdf_filename: string | null;
  published_at: string | null;
  sort_order: number;
};

const SECTIONS: { key: string; label: string; intro: string }[] = [
  {
    key: "bando",
    label: "Bandi",
    intro: "Avvisi e bandi attivi pubblicati dalla SSML Gregorio VII.",
  },
  {
    key: "modulistica",
    label: "Modulistica",
    intro: "Moduli scaricabili per studenti, docenti e personale amministrativo.",
  },
  {
    key: "atto",
    label: "Atti",
    intro: "Atti, delibere e documenti istituzionali pubblicati per trasparenza.",
  },
];

function formatDate(d: string | null) {
  if (!d) return null;
  try {
    return new Date(d).toLocaleDateString("it-IT", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  } catch {
    return d;
  }
}

export default function BandiModulistica() {
  const { data, isLoading } = useQuery({
    queryKey: ["cms", "bandi"],
    staleTime: 24 * 60 * 60 * 1000,
    queryFn: (): Promise<Bando[]> =>
      cacheFirstList<Bando>(
        "bandi",
        async () => {
          const { data, error } = await supabase
            .from("bandi" as any)
            .select("*")
            .eq("active", true)
            .order("published_at", { ascending: false })
            .order("sort_order", { ascending: true });
          if (error) throw error;
          return (data ?? []) as unknown as Bando[];
        },
        () => snapshotBandi() as unknown as Bando[],
      ),
  });

  return (
    <Layout>
      <Helmet>
        <title>Bandi, Modulistica e Atti | SSML Gregorio VII</title>
        <meta
          name="description"
          content="Bandi, modulistica e atti istituzionali della SSML Gregorio VII. Scarica i documenti in formato PDF."
        />
      </Helmet>

      <PageHero
        eyebrow="Area documenti"
        title="Bandi, Modulistica e Atti"
        subtitle="Tutti i documenti ufficiali, scaricabili in PDF."
      />

      <div className="container mx-auto px-4 py-16 space-y-16">
        {SECTIONS.map((sec) => {
          const items = (data ?? []).filter((b) => b.category === sec.key);
          return (
            <section key={sec.key} id={sec.key} className="scroll-mt-24">
              <div className="mb-6">
                <div className="eyebrow">
                  <span className="gold-rule" />
                  {sec.label}
                </div>
                <h2 className="font-display text-3xl text-brand-deep mt-2">{sec.label}</h2>
                <p className="text-muted-foreground mt-1 max-w-2xl">{sec.intro}</p>
              </div>

              {isLoading ? (
                <div className="text-sm text-muted-foreground">Caricamento…</div>
              ) : items.length === 0 ? (
                <div className="text-sm text-muted-foreground border border-dashed border-border py-8 px-4">
                  Nessun documento attualmente pubblicato in questa sezione.
                </div>
              ) : (
                <ul className="divide-y divide-border border border-border bg-background">
                  {items.map((b) => (
                    <li
                      key={b.id}
                      className="p-5 flex flex-col md:flex-row md:items-center gap-4"
                    >
                      <FileText className="h-8 w-8 text-brand shrink-0" />
                      <div className="min-w-0 flex-1">
                        <h3 className="font-medium text-brand-deep">{b.title}</h3>
                        {b.description && (
                          <p className="text-sm text-muted-foreground mt-1">{b.description}</p>
                        )}
                        {b.published_at && (
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-2">
                            <Calendar className="h-3.5 w-3.5" />
                            Pubblicato il {formatDate(b.published_at)}
                          </div>
                        )}
                      </div>
                      {b.pdf_url ? (
                        <a
                          href={b.pdf_url}
                          target="_blank"
                          rel="noreferrer"
                          download={b.pdf_filename ?? undefined}
                          className="inline-flex items-center gap-2 bg-brand text-brand-foreground px-4 py-2 text-sm hover:opacity-90 shrink-0"
                        >
                          <Download className="h-4 w-4" /> Scarica PDF
                        </a>
                      ) : (
                        <span className="text-xs text-muted-foreground italic shrink-0">
                          Documento non ancora disponibile
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </Layout>
  );
}
