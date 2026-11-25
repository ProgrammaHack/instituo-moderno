CREATE TABLE public.docenti_dipartimenti (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  descrizione TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.docenti_dipartimenti TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.docenti_dipartimenti TO authenticated;
GRANT ALL ON public.docenti_dipartimenti TO service_role;

ALTER TABLE public.docenti_dipartimenti ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read active departments"
  ON public.docenti_dipartimenti FOR SELECT
  USING (active = true OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert departments"
  ON public.docenti_dipartimenti FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update departments"
  ON public.docenti_dipartimenti FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete departments"
  ON public.docenti_dipartimenti FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER trg_docenti_dipartimenti_updated_at
  BEFORE UPDATE ON public.docenti_dipartimenti
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Seed with 7 indirizzi + existing 3 slugs kept for compatibility
INSERT INTO public.docenti_dipartimenti (slug, label, sort_order) VALUES
  ('linguistici', 'Dipartimenti linguistici', 10),
  ('sport', 'Sport Management', 20),
  ('international', 'International Relations and Mediation Studies', 30),
  ('interpretariato', 'Interpretariato e Traduzione', 40),
  ('digital', 'Digital Communication e Marketing', 50),
  ('turismo', 'Turismo e Ospitalità', 60),
  ('mediazione', 'Mediazione Linguistica Aziendale', 70)
ON CONFLICT (slug) DO NOTHING;
