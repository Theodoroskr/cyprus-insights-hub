CREATE TABLE public.academy_lesson_progress (
  user_id uuid NOT NULL,
  lesson_id uuid NOT NULL REFERENCES public.academy_lessons(id) ON DELETE CASCADE,
  completed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, lesson_id)
);
CREATE INDEX academy_lesson_progress_lesson_idx ON public.academy_lesson_progress(lesson_id);
GRANT SELECT, INSERT, DELETE ON public.academy_lesson_progress TO authenticated;
GRANT ALL ON public.academy_lesson_progress TO service_role;
ALTER TABLE public.academy_lesson_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own progress read" ON public.academy_lesson_progress FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Own progress add" ON public.academy_lesson_progress FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Own progress remove" ON public.academy_lesson_progress FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE TABLE public.academy_certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  user_id uuid NOT NULL,
  programme_id uuid NOT NULL REFERENCES public.academy_programmes(id) ON DELETE CASCADE,
  display_name text NOT NULL,
  company text,
  issued_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, programme_id)
);
CREATE INDEX academy_certificates_programme_idx ON public.academy_certificates(programme_id);
GRANT SELECT ON public.academy_certificates TO authenticated;
GRANT ALL ON public.academy_certificates TO service_role;
ALTER TABLE public.academy_certificates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own certificates read" ON public.academy_certificates FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));

CREATE OR REPLACE FUNCTION public.issue_academy_certificate(_programme_id uuid)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _code text; _missing int; _total int; _name text; _company text;
BEGIN
  IF _uid IS NULL OR NOT public.has_company_access() THEN RAISE EXCEPTION 'Company account required'; END IF;
  SELECT code INTO _code FROM academy_certificates WHERE user_id = _uid AND programme_id = _programme_id;
  IF _code IS NOT NULL THEN RETURN _code; END IF;
  SELECT count(*) INTO _total FROM academy_lessons l JOIN academy_programmes p ON p.id = l.programme_id
    WHERE l.programme_id = _programme_id AND l.status = 'published' AND p.status = 'published';
  IF _total = 0 THEN RAISE EXCEPTION 'Programme not available'; END IF;
  SELECT count(*) INTO _missing FROM academy_lessons l
    WHERE l.programme_id = _programme_id AND l.status = 'published'
      AND NOT EXISTS (SELECT 1 FROM academy_lesson_progress g WHERE g.user_id = _uid AND g.lesson_id = l.id);
  IF _missing > 0 THEN RAISE EXCEPTION 'Finish every lesson first (% left)', _missing; END IF;
  SELECT coalesce(nullif(trim(raw_user_meta_data->>'full_name'), ''), split_part(email, '@', 1)), nullif(trim(raw_user_meta_data->>'company'), '')
    INTO _name, _company FROM auth.users WHERE id = _uid;
  _code := 'BHA-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
  INSERT INTO academy_certificates(code, user_id, programme_id, display_name, company) VALUES (_code, _uid, _programme_id, left(_name, 120), left(_company, 160));
  RETURN _code;
END $$;
REVOKE EXECUTE ON FUNCTION public.issue_academy_certificate(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.issue_academy_certificate(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.get_certificate(_code text)
RETURNS TABLE(code text, display_name text, company text, issued_at timestamptz, programme_slug text, title_en text, title_el text, lessons int, minutes int)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT c.code, c.display_name, c.company, c.issued_at, p.slug, p.title_en, p.title_el,
    (SELECT count(*)::int FROM academy_lessons l WHERE l.programme_id = p.id AND l.status = 'published'),
    (SELECT coalesce(sum(minutes), 0)::int FROM academy_lessons l WHERE l.programme_id = p.id AND l.status = 'published')
  FROM academy_certificates c JOIN academy_programmes p ON p.id = c.programme_id
  WHERE c.code = upper(trim(_code));
$$;
GRANT EXECUTE ON FUNCTION public.get_certificate(text) TO anon, authenticated, service_role;