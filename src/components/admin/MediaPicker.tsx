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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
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
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                setUploading(true);
                try {
                  await uploadMediaFile(f, user?.id ?? null);
                  await refetch();
                } finally {
                  setUploading(false);
                }
              }}
            />
          </label>
          {uploading && <span className="text-sm text-muted-foreground">Caricamento...</span>}
        </div>
        <div className="grid grid-cols-4 gap-3 max-h-[60vh] overflow-y-auto">
          {isLoading && <div className="col-span-4 text-sm text-muted-foreground">Caricamento...</div>}
          {(data ?? []).map((m: any) => (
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
