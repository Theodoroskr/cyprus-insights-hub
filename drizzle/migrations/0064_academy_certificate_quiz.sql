CREATE TABLE public.academy_quiz_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  programme_id uuid NOT NULL REFERENCES public.academy_programmes(id) ON DELETE CASCADE,
  sort_order int NOT NULL,
  question_en text NOT NULL, question_el text NOT NULL,
  options_en jsonb NOT NULL, options_el jsonb NOT NULL,
  correct_index int NOT NULL,
  lesson_id uuid REFERENCES public.academy_lessons(id) ON DELETE SET NULL,
  UNIQUE (programme_id, sort_order)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.academy_quiz_questions TO authenticated;
GRANT ALL ON public.academy_quiz_questions TO service_role;
ALTER TABLE public.academy_quiz_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage quiz questions" ON public.academy_quiz_questions FOR ALL TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX academy_quiz_questions_lesson_idx ON public.academy_quiz_questions(lesson_id);

CREATE TABLE public.academy_quiz_passes (
  user_id uuid NOT NULL,
  programme_id uuid NOT NULL REFERENCES public.academy_programmes(id) ON DELETE CASCADE,
  passed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, programme_id)
);
GRANT SELECT ON public.academy_quiz_passes TO authenticated;
GRANT ALL ON public.academy_quiz_passes TO service_role;
ALTER TABLE public.academy_quiz_passes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Learners read own quiz passes" ON public.academy_quiz_passes FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE INDEX academy_quiz_passes_programme_idx ON public.academy_quiz_passes(programme_id);

CREATE OR REPLACE FUNCTION public.get_programme_quiz(_programme_id uuid)
RETURNS TABLE(sort_order int, question_en text, question_el text, options_en jsonb, options_el jsonb, lesson_slug text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT q.sort_order, q.question_en, q.question_el, q.options_en, q.options_el, l.slug
  FROM academy_quiz_questions q JOIN academy_programmes p ON p.id = q.programme_id
  LEFT JOIN academy_lessons l ON l.id = q.lesson_id
  WHERE q.programme_id = _programme_id AND p.status = 'published' AND public.has_company_access()
  ORDER BY q.sort_order
$$;
REVOKE EXECUTE ON FUNCTION public.get_programme_quiz(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_programme_quiz(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.submit_academy_quiz(_programme_id uuid, _answers int[])
RETURNS int[] LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _wrong int[];
BEGIN
  IF _uid IS NULL OR NOT public.has_company_access() THEN RAISE EXCEPTION 'Company account required'; END IF;
  IF NOT EXISTS (SELECT 1 FROM academy_quiz_questions WHERE programme_id = _programme_id) THEN RAISE EXCEPTION 'No quiz for this programme'; END IF;
  SELECT coalesce(array_agg(s.rn - 1 ORDER BY s.rn), '{}') INTO _wrong FROM (
    SELECT row_number() OVER (ORDER BY q.sort_order)::int AS rn, q.correct_index FROM academy_quiz_questions q WHERE q.programme_id = _programme_id
  ) s WHERE _answers[s.rn] IS DISTINCT FROM s.correct_index;
  IF cardinality(_wrong) = 0 THEN
    INSERT INTO academy_quiz_passes(user_id, programme_id) VALUES (_uid, _programme_id) ON CONFLICT DO NOTHING;
  END IF;
  RETURN _wrong;
END $$;
REVOKE EXECUTE ON FUNCTION public.submit_academy_quiz(uuid, int[]) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.submit_academy_quiz(uuid, int[]) TO authenticated, service_role;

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
  IF EXISTS (SELECT 1 FROM academy_quiz_questions WHERE programme_id = _programme_id)
     AND NOT EXISTS (SELECT 1 FROM academy_quiz_passes WHERE user_id = _uid AND programme_id = _programme_id) THEN
    RAISE EXCEPTION 'Pass the quiz first';
  END IF;
  SELECT coalesce(nullif(trim(raw_user_meta_data->>'full_name'), ''), split_part(email, '@', 1)), nullif(trim(raw_user_meta_data->>'company'), '')
    INTO _name, _company FROM auth.users WHERE id = _uid;
  _code := 'BHA-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
  INSERT INTO academy_certificates(code, user_id, programme_id, display_name, company) VALUES (_code, _uid, _programme_id, left(_name, 120), left(_company, 160));
  RETURN _code;
END $$;