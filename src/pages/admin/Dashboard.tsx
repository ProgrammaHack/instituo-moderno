import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";
import { Newspaper, FileText, Image, Users } from "lucide-react";

export default function AdminDashboard() {
  const { data } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [posts, drafts, media, users] = await Promise.all([
        supabase.from("posts").select("id", { count: "exact", head: true }).eq("status", "published"),
        supabase.from("posts").select("id", { count: "exact", head: true }).eq("status", "draft"),
        supabase.from("media").select("id", { count: "exact", head: true }),
        supabase.from("user_roles").select("user_id", { count: "exact", head: true }).eq("role", "admin"),
      ]);
      return {
        published: posts.count ?? 0,
        drafts: drafts.count ?? 0,
        media: media.count ?? 0,
        admins: users.count ?? 0,
      };
    },
  });

  const cards = [
    { label: "Articoli pubblicati", value: data?.published ?? 0, icon: Newspaper, to: "/admin/posts" },
    { label: "Bozze", value: data?.drafts ?? 0, icon: FileText, to: "/admin/posts" },
    { label: "File media", value: data?.media ?? 0, icon: Image, to: "/admin/media" },
    { label: "Amministratori", value: data?.admins ?? 0, icon: Users, to: "/admin/users" },
  ];

  return (
    <div>
      <h1 className="text-3xl font-display text-brand-deep">Pannello</h1>
      <p className="text-sm text-muted-foreground mt-1">Scegli cosa vuoi aggiornare sul sito.</p>
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <Link key={c.label} to={c.to} className="bg-background border border-border p-5 hover:border-brand transition-colors">
            <c.icon className="h-5 w-5 text-brand" />
            <div className="mt-4 text-3xl font-display text-brand-deep">{c.value}</div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground mt-1">{c.label}</div>
          </Link>
        ))}
      </div>

      <div className="mt-10 bg-background border border-border p-6">
        <h2 className="text-xl font-display text-brand-deep">Inizia da qui</h2>
        <ul className="mt-4 space-y-2 text-sm">
          <li>• <Link to="/admin/iccd" className="text-brand link-underline">Aggiorna l’ICCD</Link> e gestisci il comitato</li>
          <li>• <Link to="/admin/pages" className="text-brand link-underline">Modifica le pagine del sito</Link></li>
          <li>• <Link to="/admin/posts" className="text-brand link-underline">Pubblica un articolo</Link> nel blog</li>
          <li>• <Link to="/admin/appearance" className="text-brand link-underline">Personalizza colori e logo</Link></li>
          <li>• <Link to="/admin/settings" className="text-brand link-underline">Aggiorna contatti e SEO</Link></li>
          <li>• <Link to="/admin/users" className="text-brand link-underline">Invita altri amministratori</Link></li>
        </ul>
      </div>
    </div>
  );
}
