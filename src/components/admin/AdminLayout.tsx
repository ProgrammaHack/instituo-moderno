import { useState } from "react";
import { useEditableContent } from "@/hooks/useEditableContent";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import {
  LayoutDashboard,
  FileText,
  Menu,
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
  { to: "/admin", icon: LayoutDashboard, label: "Pannello", end: true },
  { to: "/admin/pages", icon: FileText, label: "Pagine" },
  { to: "/admin/iccd", icon: FileText, label: "ICCD" },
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
  { to: "/admin/media", icon: Image, label: "Foto e documenti" },
  { to: "/admin/appearance", icon: Palette, label: "Aspetto" },
  { to: "/admin/settings", icon: Settings, label: "Impostazioni" },
  { to: "/admin/users", icon: Users, label: "Utenti" },
];

export default function AdminLayout() {
  const { signOut, user } = useAuth();
  const nav = useNavigate();
  const { setEditMode } = useEditableContent();
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="min-h-screen flex flex-col bg-muted/30 md:flex-row">
      <aside className="shrink-0 bg-brand-deep text-brand-foreground flex flex-col md:w-56 lg:w-64">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="font-display text-lg">Area Riservata</div>
          <button type="button" onClick={() => setMenuOpen(!menuOpen)} aria-controls="admin-menu" aria-expanded={menuOpen}
            className="inline-flex items-center gap-2 border border-white/30 p-2 text-sm md:hidden"><Menu className="size-4" /> Menu</button>
        </div>
        <nav id="admin-menu" className={`${menuOpen ? "block" : "hidden"} flex-1 space-y-0.5 px-2 py-4 md:block`}>
          {items.map((i) => (
            <NavLink
              key={i.to}
              to={i.to}
              end={i.end}
              onClick={() => setMenuOpen(false)}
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
          <div className="mt-3 border-t border-white/10 pt-2">
            {[
              { to: "/chi-siamo#organigramma", label: "Modifica Organigramma" },
            ].map(({ to, label }) => (
              <NavLink key={to} to={to} onClick={() => setEditMode(true)} className="flex items-center gap-3 px-3 py-2.5 text-sm text-white/80 hover:bg-white/10">
                <FileText className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </div>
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
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}
