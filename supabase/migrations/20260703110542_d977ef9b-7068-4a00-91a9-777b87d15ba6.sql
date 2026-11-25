
CREATE TABLE public.courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL DEFAULT 'certificazioni',
  title text NOT NULL,
  subtitle text,
  description text,
  items text[] NOT NULL DEFAULT '{}',
  icon text NOT NULL DEFAULT 'BookOpen',
  sort_order int NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.courses TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.courses TO authenticated;
GRANT ALL ON public.courses TO service_role;

ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Courses are viewable by everyone"
  ON public.courses FOR SELECT
  USING (true);

CREATE POLICY "Admins can insert courses"
  ON public.courses FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update courses"
  ON public.courses FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete courses"
  ON public.courses FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER courses_set_updated_at
  BEFORE UPDATE ON public.courses
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.courses (category, title, subtitle, description, items, icon, sort_order) VALUES
('certificazioni', 'Corso di Preparazione DITALS 1', 'Didattica dell''Italiano a Stranieri',
 'Il corso è pensato per chi desidera acquisire una preparazione mirata all''esame DITALS I, certificazione che attesta una solida competenza di base nella didattica dell''italiano a stranieri, con specializzazione per diversi profili di apprendenti (bambini, adulti, immigrati, studenti universitari, operatori turistici, ecc.).',
 '{}', 'BookOpen', 10),
('certificazioni', 'Corso di Italiano', 'Per Stranieri · Per Religiosi · Per Corpo Diplomatico',
 'I percorsi formativi sono strutturati tenendo conto della specificità del pubblico target: adulti con elevata scolarità, motivazione strumentale e integrativa, esigenze comunicative sia ordinarie che legate al contesto di riferimento — ecclesiastico e liturgico, aziendale, internazionale.',
 ARRAY['Italiano per Stranieri','Italiano per Religiosi','Italiano per Corpo Diplomatico'], 'Languages', 20),
('certificazioni', 'Certificazioni Linguistiche', 'I titoli più richiesti per studio e lavoro internazionale',
 'Preparazione alle certificazioni linguistiche internazionali più riconosciute, per arricchire il proprio profilo accademico e professionale.',
 ARRAY['Cambridge','DELE','Goethe-Zertifikat','DELF','CILS','HSK'], 'Award', 30);
