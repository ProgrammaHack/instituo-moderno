
ALTER TABLE public.courses
  ADD COLUMN IF NOT EXISTS modules jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS tirocinio_title text,
  ADD COLUMN IF NOT EXISTS tirocinio_items text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS intro_title text,
  ADD COLUMN IF NOT EXISTS intro_icon text;

-- Populate Doppiaggio master
UPDATE public.courses SET
  intro_icon = 'Mic',
  intro_title = 'Diventa un maestro del doppiaggio.',
  tirocinio_title = 'Sale di doppiaggio reali.',
  tirocinio_items = ARRAY[
    'Tirocinio obbligatorio negli studi di doppiaggio convenzionati',
    'Workshop con direttori del doppiaggio professionisti',
    'Casting voci con agenzie del settore',
    'Project work su prodotti cinematografici e TV reali'
  ],
  modules = '[
    {"icon":"Film","title":"Traduzione del copione","description":"Tecniche di traduzione audiovisiva applicate al cinema, alla televisione e alle piattaforme streaming."},
    {"icon":"Headphones","title":"Adattamento dei dialoghi","description":"Sincronia ritmica, labiale e di senso. Dialoghi naturali in lingua italiana."},
    {"icon":"Mic","title":"Direzione del doppiaggio","description":"Gestione delle sessioni di sala, casting voci, regia del doppiatore."},
    {"icon":"Headphones","title":"Sound design e post-produzione","description":"Mixaggio, editing, fondamenti di post-produzione audio."}
  ]'::jsonb
WHERE slug = 'doppiaggio';

-- Copy same modules into the existing copia if empty
UPDATE public.courses SET
  intro_icon = COALESCE(intro_icon,'Mic'),
  intro_title = COALESCE(intro_title,'Diventa un maestro del doppiaggio.'),
  tirocinio_title = COALESCE(tirocinio_title,'Sale di doppiaggio reali.'),
  tirocinio_items = CASE WHEN array_length(tirocinio_items,1) IS NULL THEN ARRAY[
    'Tirocinio obbligatorio negli studi di doppiaggio convenzionati',
    'Workshop con direttori del doppiaggio professionisti',
    'Casting voci con agenzie del settore',
    'Project work su prodotti cinematografici e TV reali'
  ] ELSE tirocinio_items END,
  modules = CASE WHEN modules = '[]'::jsonb THEN '[
    {"icon":"Film","title":"Traduzione del copione","description":"Tecniche di traduzione audiovisiva applicate al cinema, alla televisione e alle piattaforme streaming."},
    {"icon":"Headphones","title":"Adattamento dei dialoghi","description":"Sincronia ritmica, labiale e di senso. Dialoghi naturali in lingua italiana."},
    {"icon":"Mic","title":"Direzione del doppiaggio","description":"Gestione delle sessioni di sala, casting voci, regia del doppiatore."},
    {"icon":"Headphones","title":"Sound design e post-produzione","description":"Mixaggio, editing, fondamenti di post-produzione audio."}
  ]'::jsonb ELSE modules END
WHERE slug = 'doppiaggio-copia';

-- Populate Fashion master
UPDATE public.courses SET
  intro_icon = 'Sparkles',
  intro_title = 'Creatività, business e cultura della moda.',
  tirocinio_title = 'Esperienza sul campo.',
  tirocinio_items = ARRAY[
    'Tirocinio in aziende e atelier del settore moda',
    'Workshop con designer e brand manager',
    'Visite guidate a showroom, fiere e maison',
    'Project work reali su collezioni e strategie di marca'
  ],
  modules = '[
    {"icon":"Sparkles","title":"Fashion Design","description":"Metodologia progettuale, illustrazione, sviluppo collezione e prototipazione."},
    {"icon":"Briefcase","title":"Fashion Management","description":"Brand strategy, retail, marketing e comunicazione del sistema moda."},
    {"icon":"Globe","title":"Cultura e storia della moda","description":"Analisi delle tendenze, storia del costume, contesto culturale e sostenibilità."},
    {"icon":"Star","title":"Digital & Comunicazione","description":"Fashion content, digital marketing, storytelling e nuovi media."}
  ]'::jsonb
WHERE slug = 'fashion';
