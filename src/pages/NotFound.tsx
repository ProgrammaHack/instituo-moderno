import { Link } from "react-router-dom";
import { Layout } from "@/components/Layout";

export default function NotFound() {
  return (
    <Layout>
      <div className="container-x py-32 text-center">
        <h1 className="font-display text-7xl text-brand-deep">404</h1>
        <p className="mt-4 text-lg text-muted-foreground">Pagina non trovata.</p>
        <Link to="/" className="mt-8 inline-block text-brand link-underline font-medium">← Torna alla home</Link>
      </div>
    </Layout>
  );
}
