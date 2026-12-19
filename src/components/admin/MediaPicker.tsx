import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Upload, FileText } from "lucide-react";
import { uploadMediaFile, isImage } from "@/lib/media";
import { useAuth } from "@/hooks/useAuth";

export function MediaPicker({
  open,
  onOpenChange,
  onSelect,
  accept = "image/*",
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSelect: (url: string) => void;
  accept?: string;
}) {
  const { user } = useAuth();
  const { data, refetch, isLoading } = useQuery({
    queryKey: ["media-picker"],
    queryFn: async () => {
      const { data } = await supabase.from("media").select("*").order("created_at", { ascending: false }).limit(200);
      return data ?? [];
    },
    enabled: open,
  });
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("");
  const matchesType = (mime?: string | null) => accept === "image/*" ? isImage(mime)
    : accept === "application/pdf" ? mime === "application/pdf" : true;
  const files = (data ?? []).filter((row) =>
    matchesType(row.mime_type) && row.filename.toLowerCase().includes(filter.trim().toLowerCase()));


  return (
    <Dialog open={open} onOpenChange={(value) => { if (!value) { setFilter(""); setError(""); } onOpenChange(value); }}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Seleziona dalla Media Library</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2 mb-3">
          <label className="inline-flex items-center gap-2 cursor-pointer bg-brand text-brand-foreground px-3 py-2 text-sm">
            <Upload className="h-4 w-4" /> Carica nuovo
            <input
              type="file"
              accept={accept}
              disabled={uploading}
              className="hidden"
              onChange={async (e) => {
                const file = e.currentTarget.files?.[0];
                e.currentTarget.value = "";
                if (!file) return;
                setError("");
                const mime = file.type || (/\.pdf$/i.test(file.name) ? "application/pdf" : /\.hei[cf]$/i.test(file.name) ? "image/heic" : "");
                if (!matchesType(mime)) {
                  setError(accept === "image/*" ? "Scegli un’immagine." : "Scegli un documento PDF.");
                  return;
                }
                setUploading(true);
                try {
                  const row = await uploadMediaFile(file, user?.id ?? null);
                  await refetch();
                  onSelect(row.url);
                  setFilter("");
                  onOpenChange(false);
                } catch {
                  setError("Caricamento non riuscito. Riprova.");
                } finally {
                  setUploading(false);
                }
              }}
            />
          </label>
          {uploading && <span className="text-sm text-muted-foreground">Caricamento...</span>}
        </div>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <label className="grid gap-1 text-sm">
          Cerca per nome
          <input value={filter} onChange={(event) => setFilter(event.target.value)} className="border border-input px-3 py-2" />
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-h-[60vh] overflow-y-auto">
          {!isLoading && !files.length && <p className="col-span-full text-sm text-muted-foreground">Nessun file trovato.</p>}
          {isLoading && <div className="col-span-4 text-sm text-muted-foreground">Caricamento...</div>}
          {files.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                onSelect(m.url);
                onOpenChange(false);
              }}
               className="h-24 w-full min-w-0 border border-border hover:border-brand overflow-hidden bg-muted grid place-items-center"
              title={m.filename}
            >
              {isImage(m.mime_type) ? (
                <img src={m.url} alt={m.filename} className="w-full h-full max-h-24 min-h-0 object-contain pointer-events-none" />
              ) : (
                <div className="flex flex-col items-center gap-1 text-muted-foreground p-2">
                  <FileText className="h-8 w-8" />
                  <span className="text-[10px] truncate max-w-full">{m.filename}</span>
                </div>
              )}
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
