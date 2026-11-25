import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, CheckCircle, AlertCircle, MailX } from "lucide-react";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export default function Unsubscribe() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [status, setStatus] = useState<"loading" | "valid" | "invalid" | "confirmed" | "already" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token) {
      setStatus("invalid");
      return;
    }

    const validate = async () => {
      try {
        const response = await fetch(
          `${SUPABASE_URL}/functions/v1/handle-email-unsubscribe?token=${encodeURIComponent(token)}`,
          { headers: { apikey: SUPABASE_ANON_KEY } }
        );
        const data = await response.json().catch(() => ({}));
        setStatus(data.valid ? "valid" : "invalid");
      } catch {
        setStatus("invalid");
      }
    };

    validate();
  }, [token]);

  const confirm = async () => {
    if (!token) return;
    setBusy(true);
    try {
      const { data, error: invokeError } = await supabase.functions.invoke("handle-email-unsubscribe", {
        body: { token },
      });
      if (invokeError || data?.reason === "already_unsubscribed") {
        setStatus(data?.reason === "already_unsubscribed" ? "already" : "error");
        if (invokeError) setError(invokeError.message);
      } else if (data?.success) {
        setStatus("confirmed");
      } else {
        setStatus("error");
      }
    } catch (e) {
      setStatus("error");
      setError(e instanceof Error ? e.message : "Errore sconosciuto");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Layout>
      <section className="bg-brand-deep text-brand-foreground min-h-[60vh]">
        <div className="container-x py-24 flex flex-col items-center text-center">
          <div className="bg-white/10 p-5 rounded-full mb-6">
            {status === "loading" ? (
              <Loader2 className="h-8 w-8 animate-spin" />
            ) : status === "confirmed" ? (
              <CheckCircle className="h-8 w-8" />
            ) : status === "already" ? (
              <MailX className="h-8 w-8" />
            ) : (
              <AlertCircle className="h-8 w-8" />
            )}
          </div>

          <h1 className="font-display text-4xl md:text-5xl mb-4">
            {status === "loading" && "Caricamento…"}
            {status === "valid" && "Gestione preferenze email"}
            {status === "confirmed" && "Disiscrizione completata"}
            {status === "already" && "Già disiscritto"}
            {status === "invalid" && "Link non valido"}
            {status === "error" && "Si è verificato un errore"}
          </h1>

          <p className="font-serif text-lg opacity-90 max-w-lg mb-8">
            {status === "loading" && "Stiamo verificando il tuo link."}
            {status === "valid" && "Confermi di voler annullare la ricezione di queste comunicazioni?"}
            {status === "confirmed" && "Non riceverai più queste email. La disiscrizione è stata registrata correttamente."}
            {status === "already" && "Questo indirizzo risulta già disiscritto."}
            {status === "invalid" && "Il link che hai usato non è valido o è scaduto."}
            {status === "error" && (error || "Non è stato possibile completare la disiscrizione. Riprova più tardi.")}
          </p>

          {status === "valid" && (
            <button
              onClick={confirm}
              disabled={busy}
              className="inline-flex items-center gap-2 bg-brand text-brand-foreground px-8 py-3.5 font-medium hover:bg-brand-deep transition-colors disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <MailX className="h-4 w-4" />}
              Conferma disiscrizione
            </button>
          )}

          {(status === "confirmed" || status === "already") && (
            <a href="/" className="inline-flex items-center gap-2 border border-brand-foreground/30 px-8 py-3.5 font-medium hover:bg-white/10 transition-colors">
              Torna alla home
            </a>
          )}
        </div>
      </section>
    </Layout>
  );
}
