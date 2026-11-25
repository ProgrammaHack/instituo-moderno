import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { uploadMediaFile, deleteMediaFile, isImage } from "@/lib/media";
import { useAuth } from "@/hooks/useAuth";
import { Upload, Trash2, Copy, Check, FileText, ExternalLink } from "lucide-react";

type Filter = "all" | "image" | "pdf" | "other";

export default function AdminMedia() {
  const { user } = useAuth();
  const { data, refetch } = useQuery({
    queryKey: ["media-all"],
    queryFn: async () => (await supabase.from("media").select("*").order("created_at", { ascending: false })).data ?? [],
  });
  const [uploading, setUploading] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  async function onFiles(files: FileList | null) {
    if (!files) return;
    setUploading(true);
    try {
      for (const f of Array.from(files)) await uploadMediaFile(f, user?.id ?? null);
      await refetch();
    } catch (e: any) {
      alert(e.message);
    } finally {
      setUploading(false);
    }
  }

  async function remove(m: any) {
    if (!confirm("Eliminare il file?")) return;
    await deleteMediaFile(m.id, m.path);
    refetch();
  }

  function copy(url: string) {
    navigator.clipboard.writeText(url);
    setCopied(url);
    setTimeout(() => setCopied(null), 1500);
  }

  const items = (data ?? []).filter((m: any) => {
    if (search && !m.filename?.toLowerCase().includes(search.toLowerCase())) return false;
    if (filter === "all") return true;
    if (filter === "image") return isImage(m.mime_type);
    if (filter === "pdf") return m.mime_type === "application/pdf";
    return !isImage(m.mime_type) && m.mime_type !== "application/pdf";
  });

  return (
    <div>
      <h1 className="text-3xl font-display text-brand-deep">Media Library</h1>
      <p className="text-sm text-muted-foreground mt-1">Immagini, PDF, documenti. Carica trascinando o cliccando. I file caricati possono essere riutilizzati in tutte le sezioni del sito.</p>

      <label
        className="mt-6 block border-2 border-dashed border-border bg-background p-10 text-center cursor-pointer hover:border-brand"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); onFiles(e.dataTransfer.files); }}
      >
        <Upload className="h-6 w-6 text-brand mx-auto" />
        <div className="mt-3 text-sm">{uploading ? "Caricamento..." : "Trascina file qui o clicca per caricare (immagini, PDF, documenti)"}</div>
        <input type="file" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
      </label>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {(["all", "image", "pdf", "other"] as Filter[]).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`text-xs px-3 py-1.5 border ${filter === f ? "bg-brand text-brand-foreground border-brand" : "bg-background border-border hover:border-brand"}`}>
            {f === "all" ? "Tutti" : f === "image" ? "Immagini" : f === "pdf" ? "PDF" : "Altri"}
          </button>
        ))}
        <input className="ml-auto border border-input px-3 py-1.5 text-sm" placeholder="Cerca per nome…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {items.map((m: any) => (
          <div key={m.id} className="bg-background border border-border group">
            <div className="aspect-square bg-muted overflow-hidden grid place-items-center">
              {isImage(m.mime_type) ? (
                <img src={m.url} alt={m.filename} className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center gap-1 text-muted-foreground">
                  <FileText className="h-8 w-8" />
                  <span className="text-[10px] uppercase">{(m.mime_type || "file").split("/").pop()}</span>
                </div>
              )}
            </div>
            <div className="p-2">
              <div className="text-xs truncate" title={m.filename}>{m.filename}</div>
              <div className="mt-2 flex justify-between">
                <a href={m.url} target="_blank" rel="noreferrer" className="p-1.5 hover:bg-muted text-foreground/60" title="Apri"><ExternalLink className="h-3.5 w-3.5" /></a>
                <button onClick={() => copy(m.url)} className="p-1.5 hover:bg-muted text-foreground/60" title="Copia URL">
                  {copied === m.url ? <Check className="h-3.5 w-3.5 text-brand" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
                <button onClick={() => remove(m)} className="p-1.5 hover:bg-muted text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
