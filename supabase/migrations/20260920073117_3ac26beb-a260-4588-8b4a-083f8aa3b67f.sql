CREATE TABLE IF NOT EXISTS public.cms_version (
  id integer PRIMARY KEY DEFAULT 1,
  version bigint NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT cms_version_single_row CHECK (id = 1)
);

GRANT SELECT ON public.cms_version TO anon;
GRANT SELECT ON public.cms_version TO authenticated;
GRANT ALL ON public.cms_version TO service_role;

ALTER TABLE public.cms_version ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read cms version" ON public.cms_version;
CREATE POLICY "Anyone can read cms version" ON public.cms_version FOR SELECT USING (true);

INSERT INTO public.cms_version (id, version) VALUES (1, 1) ON CONFLICT (id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.bump_cms_version()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.cms_version
     SET version = version + 1, updated_at = now()
   WHERE id = 1;
  RETURN NULL;
END;
$$;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['courses','posts','eventi','bandi','partners','docenti','docenti_dipartimenti','tables_data','pages','site_settings']
  LOOP
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='public' AND table_name=t) THEN
      EXECUTE format('DROP TRIGGER IF EXISTS bump_cms_version_trg ON public.%I', t);
      EXECUTE format('CREATE TRIGGER bump_cms_version_trg AFTER INSERT OR UPDATE OR DELETE ON public.%I FOR EACH STATEMENT EXECUTE FUNCTION public.bump_cms_version()', t);
    END IF;
  END LOOP;
END $$;