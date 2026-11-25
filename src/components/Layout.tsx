import { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { NewsStrip } from "./NewsStrip";

export function Layout({ children, hideNewsStrip = false }: { children: ReactNode; hideNewsStrip?: boolean }) {
  const { pathname } = useLocation();
  const isNewsPage = pathname.startsWith("/notizie");
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      {!hideNewsStrip && !isNewsPage && <NewsStrip />}
      <SiteFooter />
    </div>
  );
}
