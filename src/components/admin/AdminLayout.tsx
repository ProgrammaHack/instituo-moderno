import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import {
  LayoutDashboard,
  FileText,
  FolderTree,
  Image,
  Palette,
  Settings,
  Users,
  LogOut,
  Newspaper,
  ExternalLink,
  Handshake,
  GraduationCap,
  Table as TableIcon,
  FileBadge,
  Calendar,
  Inbox,
} from "lucide-react";

const items = [
  { to: "/admin", icon: LayoutDashboard, label: "Dashboard", end: true },
  { to: "/admin/notizie", icon: Newspaper, label: "Notizie" },
  { to: "/admin/eventi", icon: Calendar, label: "Eventi" },
  { to: "/admin/richieste", icon: Inbox, label: "Richieste contatto" },
  { to: "/admin/partners", icon: Handshake, label: "Partner" },
  { to: "/admin/docenti", icon: GraduationCap, label: "Corpo docente" },
  { to: "/admin/tables", icon: TableIcon, label: "Tabelle" },
  { to: "/admin/bandi", icon: FileBadge, label: "Bandi & Atti" },
  { to: "/admin/courses", icon: GraduationCap, label: "Corsi & Certificazioni" },
  { to: "/admin/posts", icon: FileText, label: "Articoli blog" },
  { to: "/admin/categories", icon: FolderTree, label: "Categorie & Tag" },
  { to: "/admin/pages", icon: FileText, label: "Pagine" },
  { to: "/admin/media", icon: Image, label: "Media Library" },
  { to: "/admin/appearance", icon: Palette, label: "Aspetto" },
  { to: "/admin/settings", icon: Settings, label: "Impostazioni" },
  { to: "/admin/users", icon: Users, label: "Utenti" },
];

export default function AdminLayout() {
  const { signOut, user } = useAuth();
  const nav = useNavigate();
  return (
    <div className="min-h-screen flex bg-muted/30">
      <aside className="w-64 shrink-0 bg-brand-deep text-brand-foreground flex flex-col">
        <div className="px-5 py-5 border-b border-white/10">
          <div className="font-display text-lg">Area Riservata</div>
          <div className="text-[11px] uppercase tracking-[0.18em] opacity-70">Amministratore</div>
        </div>
        <nav className="flex-1 px-2 py-4 space-y-0.5">
          {items.map((i) => (
            <NavLink
              key={i.to}
              to={i.to}
              end={i.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm transition-colors ${
                  isActive ? "bg-white/15 text-white" : "text-white/80 hover:bg-white/10"
                }`
              }
            >
              <i.icon className="h-4 w-4" />
              {i.label}
            </NavLink>
          ))}
        </nav>
        <div className="px-3 py-3 border-t border-white/10 text-xs space-y-2">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 opacity-80 hover:opacity-100"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Vedi sito pubblico
          </a>
          <div className="opacity-70 truncate" title={user?.email ?? ""}>
            {user?.email}
          </div>
          <button
            onClick={async () => {
              await signOut();
              nav("/admin/login");
            }}
            className="flex items-center gap-2 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" /> Esci
          </button>
        </div>
      </aside>
      <main className="flex-1 min-w-0 p-8">
        <Outlet />
      </main>
    </div>
  );
}
