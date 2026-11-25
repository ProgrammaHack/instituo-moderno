import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { Save } from "lucide-react";

export default function AdminSettings() {
  const { data, refetch } = useSiteSettings();
  const qc = useQueryClient();
  const [siteTitle, setSiteTitle] = useState("");
  const [siteDesc, setSiteDesc] = useState("");
  const [contacts, setContacts] = useState<any>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSiteTitle((data?.site_title as any) ?? "");
    setSiteDesc((data?.site_description as any) ?? "");
    setContacts((data?.contacts as any) ?? {});
  }, [data]);

  async function save() {
    setSaving(true);
    await supabase.from("site_settings").upsert([
      { key: "site_title", value: siteTitle },
      { key: "site_description", value: siteDesc },
      { key: "contacts", value: contacts },
    ], { onConflict: "key" });
    setSaving(false);
    qc.invalidateQueries({ queryKey: ["site_settings"] });
    refetch();
  }

  function set(k: string, v: any) {
    setContacts((c: any) => ({ ...c, [k]: v }));
  }
  function setSocial(k: string, v: string) {
    setContacts((c: any) => ({ ...c, social: { ...(c.social ?? {}), [k]: v } }));
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display text-brand-deep">Impostazioni</h1>
          <p className="text-sm text-muted-foreground mt-1">Contatti, SEO globale, social.</p>
        </div>
        <button onClick={save} disabled={saving} className="inline-flex items-center gap-2 bg-brand text-brand-foreground px-5 py-2.5">
          <Save className="h-4 w-4" /> Salva
        </button>
      </div>

      <div className="bg-background border border-border p-6">
        <h2 className="text-xl font-display text-brand-deep">SEO globale</h2>
        <div className="mt-4 space-y-3">
          <div>
            <label className="text-xs uppercase tracking-wider text-muted-foreground">Titolo sito (browser)</label>
            <input value={siteTitle} onChange={(e) => setSiteTitle(e.target.value)} className="mt-1 w-full border border-input px-3 py-2 text-sm focus:outline-none focus:border-brand" />
          </div>
          <div>
            <label className="text-xs uppercase tracking-wider text-muted-foreground">Meta description</label>
            <textarea value={siteDesc} onChange={(e) => setSiteDesc(e.target.value)} rows={3} className="mt-1 w-full border border-input px-3 py-2 text-sm focus:outline-none focus:border-brand" />
          </div>
        </div>
      </div>

      <div className="bg-background border border-border p-6">
        <h2 className="text-xl font-display text-brand-deep">Contatti</h2>
        <div className="mt-4 grid sm:grid-cols-2 gap-3">
          <Field label="Indirizzo" value={contacts.address ?? ""} onChange={(v) => set("address", v)} />
          <Field label="Telefono" value={contacts.phone ?? ""} onChange={(v) => set("phone", v)} />
          <Field label="Email" value={contacts.email ?? ""} onChange={(v) => set("email", v)} />
          <Field label="Embed mappa (iframe URL)" value={contacts.map_embed ?? ""} onChange={(v) => set("map_embed", v)} />
        </div>
        <h3 className="mt-6 font-display text-brand-deep">Social</h3>
        <div className="mt-3 grid sm:grid-cols-2 gap-3">
          {["facebook", "instagram", "linkedin", "youtube", "twitter"].map((k) => (
            <Field key={k} label={k} value={contacts.social?.[k] ?? ""} onChange={(v) => setSocial(k, v)} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="text-xs uppercase tracking-wider text-muted-foreground">{label}</label>
      <input value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full border border-input px-3 py-2 text-sm focus:outline-none focus:border-brand" />
    </div>
  );
}
