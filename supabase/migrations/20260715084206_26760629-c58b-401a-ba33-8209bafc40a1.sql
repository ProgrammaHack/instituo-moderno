ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS featured boolean NOT NULL DEFAULT false;
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS sort_order integer;
CREATE INDEX IF NOT EXISTS posts_featured_sort_idx ON public.posts (featured DESC, sort_order NULLS LAST, published_at DESC);