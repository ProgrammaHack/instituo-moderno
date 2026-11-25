import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { HexColorPicker } from "react-colorful";
import { supabase } from "@/integrations/supabase/client";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { Save } from "lucide-react";

// hex -> oklch is complex; we accept hex and store as is, but theme expects css color values
// Easier: store as hex and CSS custom properties accept hex too. We'll use them as raw color.

const FIELDS: { key: keyof Required<NonNullable<any>>; label: string; defaultHex: string }[] = [
  { key: "brand" as any, label: "Colore principale", defaultHex: "#1e3a8a" },
  { key: "brandDeep" as any, label: "Blu scuro", defaultHex: "#0f1b3d" },
  { key: "brandSoft" as any, label: "Sfondo soft", defaultHex: "#eef2fb" },
  { key: "gold" as any, label: "Accento oro", defaultHex: "#c9a84c" },
  { key: "background" as any, label: "Sfondo pagina", defaultHex: "#ffffff" },
  { key: "foreground" as any, label: "Testo", defaultHex: "#0f172a" },
];

export default function AdminAppearance() {
  const { data, refetch } = useSiteSettings();
  const qc = useQueryClient();
  const [theme, setTheme] = useState<Record<string, string>>({});
  const [logo, setLogo] = useState<string | null>(null);
  const [favicon, setFavicon] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<"logo" | "favicon">("logo");
  const [active, setActive] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setTheme(data?.theme as any ?? {});
    setLogo(data?.logo_url ?? null);
    setFavicon(data?.favicon_url ?? null);
  }, [data]);

  async function save() {
    setSaving(true);
    const rows = [
      { key: "theme", value: theme ?? {} },
      { key: "logo_url", value: logo ?? "" },
      { key: "favicon_url", value: favicon ?? "" },
    ];
    const { error } = await supabase.from("site_settings").upsert(rows, { onConflict: "key" });
    setSaving(false);
    if (error) {
      alert("Errore salvataggio: " + error.message);
      return;
    }
    qc.invalidateQueries({ queryKey: ["site_settings"] });
    refetch();
    alert("Salvato con successo");
  }

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display text-brand-deep">Aspetto</h1>
          <p className="text-sm text-muted-foreground mt-1">Personalizza colori, logo e favicon del sito.</p>
        </div>
        <button onClick={save} disabled={saving} className="inline-flex items-center gap-2 bg-brand text-brand-foreground px-5 py-2.5 hover:bg-brand-deep">
          <Save className="h-4 w-4" /> {saving ? "Salvataggio..." : "Salva e pubblica"}
        </button>
      </div>

      <div className="mt-8 bg-background border border-border p-6">
        <h2 className="text-xl font-display text-brand-deep">Palette colori</h2>
        <div className="mt-5 grid grid-cols-2 md:grid-cols-3 gap-4">
          {FIELDS.map((f) => {
            const value = theme[f.key as string] || f.defaultHex;
            const open = active === (f.key as string);
            return (
              <div key={f.key as string} className="relative">
                <label className="text-xs uppercase tracking-wider text-muted-foreground">{f.label}</label>
                <button
                  type="button"
                  onClick={() => setActive(open ? null : (f.key as string))}
                  className="mt-1 w-full flex items-center gap-3 border border-input p-2 hover:border-brand"
                >
                  <span className="h-8 w-8 border border-border" style={{ background: value }} />
                  <span className="text-sm font-mono">{value}</span>
                </button>
                {open && (
                  <div className="absolute z-20 mt-2 bg-background border border-border p-3 shadow-lg">
                    <HexColorPicker color={value} onChange={(c) => setTheme((t) => ({ ...t, [f.key as string]: c }))} />
                    <input
                      value={value}
                      onChange={(e) => setTheme((t) => ({ ...t, [f.key as string]: e.target.value }))}
                      className="mt-2 w-full border border-input px-2 py-1 text-sm font-mono"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid md:grid-cols-2 gap-6">
        <div className="bg-background border border-border p-6">
          <h2 className="text-xl font-display text-brand-deep">Logo</h2>
          {logo ? <img src={logo} alt="logo" className="mt-3 h-20 object-contain" /> : <div className="mt-3 text-sm text-muted-foreground">Nessun logo impostato.</div>}
          <button onClick={() => { setPickerTarget("logo"); setPickerOpen(true); }} className="mt-4 border border-input px-4 py-2 text-sm hover:bg-muted">Scegli logo</button>
          {logo && <button onClick={() => setLogo(null)} className="ml-2 text-sm text-destructive">Rimuovi</button>}
        </div>
        <div className="bg-background border border-border p-6">
          <h2 className="text-xl font-display text-brand-deep">Favicon</h2>
          {favicon ? <img src={favicon} alt="favicon" className="mt-3 h-12 w-12 object-contain border border-border" /> : <div className="mt-3 text-sm text-muted-foreground">Nessuna favicon.</div>}
          <button onClick={() => { setPickerTarget("favicon"); setPickerOpen(true); }} className="mt-4 border border-input px-4 py-2 text-sm hover:bg-muted">Scegli favicon</button>
          {favicon && <button onClick={() => setFavicon(null)} className="ml-2 text-sm text-destructive">Rimuovi</button>}
        </div>
      </div>

      <MediaPicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        onSelect={(url) => (pickerTarget === "logo" ? setLogo(url) : setFavicon(url))}
      />
    </div>
  );
}
