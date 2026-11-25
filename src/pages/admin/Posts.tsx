import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Edit3, Trash2, Star, ArrowUp, ArrowDown } from "lucide-react";

export default function AdminPosts() {
  const { data, refetch } = useQuery({
    queryKey: ["admin-posts"],
    queryFn: async () => {
      const { data } = await supabase
        .from("posts")
        .select("id,slug,title,status,published_at,updated_at,featured,sort_order")
        .order("featured", { ascending: false })
        .order("sort_order", { ascending: true, nullsFirst: false })
        .order("published_at", { ascending: false, nullsFirst: false })
        .order("updated_at", { ascending: false });
      return data ?? [];
    },
  });

  async function remove(id: string) {
    if (!confirm("Eliminare l'articolo?")) return;
    await supabase.from("posts").delete().eq("id", id);
    refetch();
  }

  async function toggleFeatured(p: any) {
    await supabase.from("posts").update({ featured: !p.featured }).eq("id", p.id);
    refetch();
  }

  async function normalize() {
    // Assign sort_order 10, 20, 30… based on current visible order so we can move items reliably.
    if (!data) return;
    const updates = data.map((p: any, i: number) => ({ id: p.id, order: (i + 1) * 10 }));
    await Promise.all(updates.map((u) => supabase.from("posts").update({ sort_order: u.order }).eq("id", u.id)));
  }

  async function move(index: number, dir: -1 | 1) {
    if (!data) return;
    const target = index + dir;
    if (target < 0 || target >= data.length) return;
    // Make sure every row has a sort_order first
    const needsNormalize = data.some((p: any) => p.sort_order == null);
    if (needsNormalize) {
      await normalize();
      await refetch();
      return;
    }
    const a = data[index] as any;
    const b = data[target] as any;
    await Promise.all([
      supabase.from("posts").update({ sort_order: b.sort_order }).eq("id", a.id),
      supabase.from("posts").update({ sort_order: a.sort_order }).eq("id", b.id),
    ]);
    refetch();
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display text-brand-deep">Blog</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gestisci articoli, bozze e pubblicazione. Usa la stella per mettere in evidenza, le frecce per riordinare.
          </p>
        </div>
        <Link to="/admin/posts/new" className="inline-flex items-center gap-2 bg-brand text-brand-foreground px-4 py-2.5 text-sm hover:bg-brand-deep">
          <Plus className="h-4 w-4" /> Nuovo articolo
        </Link>
      </div>

      <div className="mt-8 bg-background border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left">
            <tr>
              <th className="px-3 py-3 w-20 font-medium">Ordine</th>
              <th className="px-3 py-3 w-16 font-medium text-center">In evid.</th>
              <th className="px-4 py-3 font-medium">Titolo</th>
              <th className="px-4 py-3 font-medium">Stato</th>
              <th className="px-4 py-3 font-medium">Aggiornato</th>
              <th className="px-4 py-3 w-32"></th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((p: any, i: number) => (
              <tr key={p.id} className="border-t border-border">
                <td className="px-3 py-3">
                  <div className="inline-flex flex-col gap-0.5">
                    <button
                      onClick={() => move(i, -1)}
                      disabled={i === 0}
                      className="p-1 hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed"
                      aria-label="Sposta su"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => move(i, 1)}
                      disabled={i === (data?.length ?? 0) - 1}
                      className="p-1 hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed"
                      aria-label="Sposta giù"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
                <td className="px-3 py-3 text-center">
                  <button
                    onClick={() => toggleFeatured(p)}
                    className={`p-1.5 hover:bg-muted ${p.featured ? "text-gold" : "text-muted-foreground/50"}`}
                    aria-label={p.featured ? "Rimuovi dall'evidenza" : "Metti in evidenza"}
                    title={p.featured ? "In evidenza (clicca per rimuovere)" : "Metti in evidenza"}
                  >
                    <Star className="h-4 w-4" fill={p.featured ? "currentColor" : "none"} />
                  </button>
                </td>
                <td className="px-4 py-3">
                  <Link to={`/admin/posts/${p.id}`} className="font-medium text-brand-deep hover:text-brand">{p.title}</Link>
                  <div className="text-xs text-muted-foreground">/{p.slug}</div>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-block px-2 py-0.5 text-xs ${p.status === "published" ? "bg-brand-soft text-brand" : "bg-muted text-muted-foreground"}`}>
                    {p.status === "published" ? "Pubblicato" : "Bozza"}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{new Date(p.updated_at).toLocaleDateString("it-IT")}</td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-1">
                    <Link to={`/admin/posts/${p.id}`} className="p-2 hover:bg-muted text-foreground/70"><Edit3 className="h-4 w-4" /></Link>
                    <button onClick={() => remove(p.id)} className="p-2 hover:bg-muted text-destructive"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
            {data && data.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">Nessun articolo. Creane uno per iniziare.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
