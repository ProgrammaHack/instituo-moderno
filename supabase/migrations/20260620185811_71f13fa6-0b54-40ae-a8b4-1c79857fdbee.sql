
CREATE TABLE public.bandi (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  category text NOT NULL DEFAULT 'bando',
  pdf_url text,
  pdf_path text,
  pdf_filename text,
  published_at date,
  sort_order integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.bandi TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bandi TO authenticated;
GRANT ALL ON public.bandi TO service_role;

ALTER TABLE public.bandi ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view active bandi"
  ON public.bandi FOR SELECT
  USING (active = true OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins manage bandi"
  ON public.bandi FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER bandi_set_updated_at
  BEFORE UPDATE ON public.bandi
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
