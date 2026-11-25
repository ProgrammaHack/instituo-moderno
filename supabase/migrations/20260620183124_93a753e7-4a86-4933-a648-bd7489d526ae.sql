
-- Fix permission denied for function has_role on storage uploads
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, anon;

-- Drop duplicate / unqualified storage policies (keep the ones using private.has_role which already work)
DROP POLICY IF EXISTS "media admin delete" ON storage.objects;
DROP POLICY IF EXISTS "media admin insert" ON storage.objects;
DROP POLICY IF EXISTS "media admin update" ON storage.objects;
DROP POLICY IF EXISTS "media public read" ON storage.objects;

-- Add missing docenti fields requested by CMS spec
ALTER TABLE public.docenti
  ADD COLUMN IF NOT EXISTS telefono text,
  ADD COLUMN IF NOT EXISTS social jsonb NOT NULL DEFAULT '{}'::jsonb;
