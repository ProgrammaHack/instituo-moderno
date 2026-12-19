import { Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Home from "./pages/Home";
import ICCD from "./pages/ICCD";
import ChiSiamo from "./pages/ChiSiamo";
import Docenti from "./pages/Docenti";
import OffertaFormativa from "./pages/OffertaFormativa";
import Triennale from "./pages/Triennale";
import IndirizzoDetail from "./pages/IndirizzoDetail";
import Magistrale from "./pages/Magistrale";
import Master from "./pages/Master";
import { Navigate } from "react-router-dom";
import Certificazioni from "./pages/Certificazioni";
import Internazionale from "./pages/Internazionale";
import Tirocini from "./pages/Tirocini";
import Orientamento from "./pages/Orientamento";
import Eventi from "./pages/Eventi";
import InfoUtili from "./pages/InfoUtili";
import Contatti from "./pages/Contatti";
import Unsubscribe from "./pages/Unsubscribe";
import NotizieIndex from "./pages/NotizieIndex";
import NotiziaDetail from "./pages/NotiziaDetail";
import BandiModulistica from "./pages/BandiModulistica";
import NotFound from "./pages/NotFound";
import CustomCourse from "./pages/CustomCourse";

import AdminLogin from "./pages/admin/Login";
import AdminLayout from "./components/admin/AdminLayout";
import { ProtectedAdmin } from "./components/admin/ProtectedAdmin";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminPosts from "./pages/admin/Posts";
import PostEditor from "./pages/admin/PostEditor";
import AdminCategories from "./pages/admin/Categories";
import AdminMedia from "./pages/admin/Media";
import AdminAppearance from "./pages/admin/Appearance";
import AdminSettings from "./pages/admin/Settings";
import AdminUsers from "./pages/admin/Users";
import AdminPages from "./pages/admin/Pages";
import AdminICCD from "./pages/admin/ICCD";
import AdminNotizie from "./pages/admin/Notizie";
import AdminPartners from "./pages/admin/Partners";
import AdminDocenti from "./pages/admin/DocentiAdmin";
import AdminTables from "./pages/admin/Tables";
import AdminBandi from "./pages/admin/Bandi";
import AdminCourses from "./pages/admin/Courses";
import AdminEventi from "./pages/admin/Eventi";
import AdminRichieste from "./pages/admin/Richieste";

import { useApplyTheme } from "./hooks/useSiteSettings";

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const id = hash.replace("#", "");
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        else window.scrollTo(0, 0);
      }, 60);
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  return null;
}

function ThemeApplier() {
  useApplyTheme();
  return null;
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <ThemeApplier />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/chi-siamo" element={<ChiSiamo />} />
        <Route path="/iccd" element={<ICCD />} />
        <Route path="/docenti" element={<Docenti />} />
        <Route path="/offerta-formativa" element={<OffertaFormativa />} />
        <Route path="/offerta-formativa/triennale" element={<Triennale />} />
        <Route path="/offerta-formativa/triennale/:slug" element={<IndirizzoDetail />} />
        <Route path="/offerta-formativa/magistrale" element={<Magistrale />} />
        <Route path="/offerta-formativa/master" element={<Master />} />
        <Route path="/offerta-formativa/master/doppiaggio" element={<Navigate to="/offerta-formativa/master/c/doppiaggio" replace />} />
        <Route path="/offerta-formativa/master/fashion" element={<Navigate to="/offerta-formativa/master/c/fashion" replace />} />
        <Route path="/offerta-formativa/triennale/c/:slug" element={<CustomCourse category="triennale" />} />
        <Route path="/offerta-formativa/master/c/:slug" element={<CustomCourse category="master" />} />
        <Route path="/offerta-formativa/certificazioni" element={<Certificazioni />} />
        <Route path="/internazionale" element={<Internazionale />} />
        <Route path="/tirocini" element={<Tirocini />} />
        <Route path="/orientamento" element={<Orientamento />} />
        <Route path="/eventi" element={<Eventi />} />
        <Route path="/info-utili" element={<InfoUtili />} />
        <Route path="/contatti" element={<Contatti />} />
        <Route path="/unsubscribe" element={<Unsubscribe />} />
        <Route path="/notizie" element={<NotizieIndex />} />
        <Route path="/notizie/:slug" element={<NotiziaDetail />} />
        <Route path="/bandi-modulistica-atti" element={<BandiModulistica />} />

        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<ProtectedAdmin><AdminLayout /></ProtectedAdmin>}>
          <Route index element={<AdminDashboard />} />
          <Route path="notizie" element={<AdminNotizie />} />
          <Route path="posts" element={<AdminPosts />} />
          <Route path="posts/:id" element={<PostEditor />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="pages" element={<AdminPages />} />
          <Route path="iccd" element={<AdminICCD />} />
          <Route path="partners" element={<AdminPartners />} />
          <Route path="docenti" element={<AdminDocenti />} />
          <Route path="tables" element={<AdminTables />} />
          <Route path="bandi" element={<AdminBandi />} />
          <Route path="courses" element={<AdminCourses />} />
          <Route path="eventi" element={<AdminEventi />} />
          <Route path="richieste" element={<AdminRichieste />} />
          <Route path="media" element={<AdminMedia />} />
          <Route path="appearance" element={<AdminAppearance />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="users" element={<AdminUsers />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
