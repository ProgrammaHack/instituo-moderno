import { supabase } from "@/integrations/supabase/client";

// Workspace policy blocks public buckets, so we use long-lived signed URLs
// (10 years). Signed URLs include the token in the URL and work for
// anonymous visitors without further auth.
const TEN_YEARS = 60 * 60 * 24 * 365 * 10;

export async function signedUrlForPath(path: string, expiresIn = TEN_YEARS) {
  const { data, error } = await supabase.storage.from("media").createSignedUrl(path, expiresIn);
  if (error) throw error;
  return data.signedUrl;
}

// Backwards-compatible alias used in older call sites.
export function publicUrlForPath(path: string) {
  return supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
}

function isHeic(file: File) {
  const name = file.name.toLowerCase();
  const type = (file.type || "").toLowerCase();
  return (
    type === "image/heic" ||
    type === "image/heif" ||
    name.endsWith(".heic") ||
    name.endsWith(".heif")
  );
}

async function convertHeicToJpeg(file: File): Promise<File> {
  // Dynamic import: heic2any is browser-only and pulls in a big wasm blob
  const { default: heic2any } = await import("heic2any");
  const blob = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.9 });
  const out = Array.isArray(blob) ? blob[0] : blob;
  const newName = file.name.replace(/\.(heic|heif)$/i, "") + ".jpg";
  return new File([out], newName, { type: "image/jpeg", lastModified: Date.now() });
}

export async function uploadMediaFile(file: File, uploaderId: string | null) {
  // Browsers can't render HEIC/HEIF — convert to JPEG before uploading
  if (isHeic(file)) {
    try {
      file = await convertHeicToJpeg(file);
    } catch (e: any) {
      throw new Error(`Impossibile convertire ${file.name} da HEIC. Riprova salvando la foto come JPG/PNG. (${e?.message ?? e})`);
    }
  }
  const ext = file.name.split(".").pop() || "bin";
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error: upErr } = await supabase.storage.from("media").upload(path, file, {
    cacheControl: "31536000",
    upsert: false,
    contentType: file.type,
  });
  if (upErr) throw upErr;
  const url = await signedUrlForPath(path);
  const { data: row, error: insErr } = await supabase
    .from("media")
    .insert({
      path,
      url,
      filename: file.name,
      mime_type: file.type,
      size_bytes: file.size,
      uploaded_by: uploaderId,
    })
    .select()
    .single();
  if (insErr) throw insErr;
  return row;
}

export async function deleteMediaFile(id: string, path: string) {
  await supabase.storage.from("media").remove([path]);
  await supabase.from("media").delete().eq("id", id);
}

export function isImage(mime?: string | null) {
  return !!mime && mime.startsWith("image/");
}
