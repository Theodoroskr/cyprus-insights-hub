CREATE INDEX job_article_blocks_edition_idx ON public.job_article_blocks(edition);
CREATE INDEX job_credits_edition_idx ON public.job_credits(edition);
DROP POLICY "employers upload job logos" ON storage.objects;
DO $do$
DECLARE src text := pg_get_functiondef('public.job_problems(text,uuid,jsonb)'::regprocedure); old text := $q$!~ ('^' || _employer || '/[0-9a-f-]{36}\.(png|jpg|webp)$')$q$;
BEGIN
  IF strpos(src, old) = 0 THEN RAISE EXCEPTION 'logo rule not found'; END IF;
  EXECUTE replace(src, old, $q$!~ '^mp/[0-9a-f-]{36}/[0-9a-z-]{1,80}\.(png|jpg|webp)$'$q$);
END $do$;