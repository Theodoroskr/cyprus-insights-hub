ALTER TABLE public.cna_articles
  ADD COLUMN IF NOT EXISTS affected_parties text,
  ADD COLUMN IF NOT EXISTS key_date date,
  ADD COLUMN IF NOT EXISTS key_date_label text;
COMMENT ON COLUMN public.cna_articles.key_date IS 'Deadline or effective date stated in the source text; null when none is stated';