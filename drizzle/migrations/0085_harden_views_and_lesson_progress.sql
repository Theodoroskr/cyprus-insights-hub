CREATE OR REPLACE FUNCTION public.article_views_dedupe() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.viewer_hash IS NULL THEN RETURN NULL; END IF;
  IF EXISTS (SELECT 1 FROM public.article_views v
             WHERE v.article_id = NEW.article_id AND v.viewer_hash = NEW.viewer_hash
               AND v.created_at > now() - interval '24 hours') THEN
    RETURN NULL;
  END IF;
  NEW.created_at := now();
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS article_views_dedupe ON public.article_views;
CREATE TRIGGER article_views_dedupe BEFORE INSERT ON public.article_views
FOR EACH ROW EXECUTE FUNCTION public.article_views_dedupe();
CREATE INDEX IF NOT EXISTS article_views_article_viewer_idx ON public.article_views (article_id, viewer_hash, created_at);

DROP POLICY IF EXISTS "Own progress add" ON public.academy_lesson_progress;
CREATE POLICY "Own progress add" ON public.academy_lesson_progress FOR INSERT TO authenticated
WITH CHECK (
  user_id = (SELECT auth.uid()) AND EXISTS (
    SELECT 1 FROM public.academy_lesson_opens o JOIN public.academy_lessons l ON l.id = o.lesson_id
    WHERE o.user_id = (SELECT auth.uid()) AND o.lesson_id = academy_lesson_progress.lesson_id
      AND o.opened_at <= now() - make_interval(secs => greatest(30, coalesce(l.minutes, 5) * 30))
  )
);