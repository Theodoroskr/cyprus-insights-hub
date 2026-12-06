DROP TRIGGER IF EXISTS on_first_admin_assignment ON public.profiles;
REVOKE EXECUTE ON FUNCTION public.handle_first_admin() FROM public, anon, authenticated;

DROP POLICY IF EXISTS "Anyone can view people" ON public.people;
CREATE POLICY "Anyone can view non-hidden people" ON public.people FOR SELECT
  USING (NOT coalesce(is_whoiswho, false) OR (select public.has_role((select auth.uid()), 'admin')));

CREATE TABLE public.academy_lesson_opens (
  user_id uuid NOT NULL,
  lesson_id uuid NOT NULL REFERENCES public.academy_lessons(id) ON DELETE CASCADE,
  opened_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, lesson_id)
);
GRANT SELECT ON public.academy_lesson_opens TO authenticated;
GRANT ALL ON public.academy_lesson_opens TO service_role;
ALTER TABLE public.academy_lesson_opens ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own opens read" ON public.academy_lesson_opens FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE INDEX academy_lesson_opens_lesson_idx ON public.academy_lesson_opens(lesson_id);

CREATE OR REPLACE FUNCTION public.get_lesson_body(_lesson_id uuid)
 RETURNS TABLE(body_en text, body_el text)
 LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  RETURN QUERY SELECT l.body_en, l.body_el FROM public.academy_lessons l JOIN public.academy_programmes p ON p.id = l.programme_id
  WHERE l.id = _lesson_id AND (
    public.has_role(auth.uid(), 'admin')
    OR (public.has_company_access()
        AND l.status = 'published' AND (l.publish_at IS NULL OR l.publish_at <= now())
        AND p.status = 'published' AND (p.publish_at IS NULL OR p.publish_at <= now())));
  IF FOUND AND auth.uid() IS NOT NULL THEN
    INSERT INTO public.academy_lesson_opens(user_id, lesson_id) VALUES (auth.uid(), _lesson_id) ON CONFLICT DO NOTHING;
  END IF;
END $$;

DROP POLICY IF EXISTS "Own progress add" ON public.academy_lesson_progress;
CREATE POLICY "Own progress add" ON public.academy_lesson_progress FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()) AND EXISTS (
    SELECT 1 FROM public.academy_lesson_opens o WHERE o.user_id = (select auth.uid()) AND o.lesson_id = academy_lesson_progress.lesson_id
      AND o.opened_at <= now() - interval '30 seconds'));

CREATE OR REPLACE FUNCTION public.track_banner(_id uuid, _kind text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  _hdrs json := nullif(current_setting('request.headers', true), '')::json;
  _xff text := coalesce(_hdrs->>'x-forwarded-for', '');
  -- rightmost hop is added by our own proxy; the leftmost is caller-controlled
  _ip text := coalesce(nullif(trim(regexp_replace(_xff, '^.*,', '')), ''), _hdrs->>'x-real-ip', 'unknown');
  _viewer text := md5(_ip || '|' || coalesce(_hdrs->>'user-agent', ''));
  _n int;
BEGIN
  IF _kind NOT IN ('impression','click') THEN RETURN; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.banner_placements WHERE id = _id AND is_active) THEN RETURN; END IF;
  IF _kind = 'click' AND NOT EXISTS (SELECT 1 FROM public.banner_track_events
      WHERE banner_id = _id AND kind = 'impression' AND viewer_hash = _viewer) THEN RETURN; END IF;
  INSERT INTO public.banner_track_events(banner_id, kind, viewer_hash, hour_bucket)
  VALUES (_id, _kind, _viewer, date_trunc('hour', now())) ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS _n = ROW_COUNT;
  IF _n = 0 THEN RETURN; END IF;
  IF _kind = 'impression' THEN
    UPDATE public.banner_placements SET impressions = impressions + 1 WHERE id = _id;
  ELSE
    UPDATE public.banner_placements SET clicks = clicks + 1 WHERE id = _id;
  END IF;
  DELETE FROM public.banner_track_events WHERE hour_bucket < now() - interval '2 days' AND random() < 0.01;
END $function$;

CREATE TABLE public.private_demo_content (
  slug text PRIMARY KEY,
  content jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.private_demo_content TO authenticated;
GRANT ALL ON public.private_demo_content TO service_role;
ALTER TABLE public.private_demo_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage demo content" ON public.private_demo_content FOR ALL TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));