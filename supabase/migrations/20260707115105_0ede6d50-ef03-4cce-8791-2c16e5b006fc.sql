
CREATE TABLE public.eventi (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  titolo TEXT NOT NULL,
  data_evento TEXT NOT NULL,
  luogo TEXT NOT NULL DEFAULT '',
  image_url TEXT,
  tipo TEXT NOT NULL CHECK (tipo IN ('openday','talk','seminari')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.eventi TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.eventi TO authenticated;
GRANT ALL ON public.eventi TO service_role;

ALTER TABLE public.eventi ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Eventi are viewable by everyone"
  ON public.eventi FOR SELECT
  USING (true);

CREATE POLICY "Admins can insert eventi"
  ON public.eventi FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update eventi"
  ON public.eventi FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete eventi"
  ON public.eventi FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER eventi_set_updated_at
  BEFORE UPDATE ON public.eventi
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
