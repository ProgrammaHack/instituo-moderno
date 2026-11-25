ALTER TABLE public.courses
  ADD COLUMN IF NOT EXISTS hero_badge_left text,
  ADD COLUMN IF NOT EXISTS hero_badge_modules_label text,
  ADD COLUMN IF NOT EXISTS hero_badge_tirocinio text;