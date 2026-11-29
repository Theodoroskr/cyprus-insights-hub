CREATE TABLE public.barometer_surveys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title_en text NOT NULL DEFAULT '', title_el text NOT NULL DEFAULT '',
  summary_en text, summary_el text,
  headline_en text, headline_el text,
  report_en text, report_el text,
  methodology_en text, methodology_el text,
  limitations_en text, limitations_el text,
  fieldwork_start date, fieldwork_end date,
  responses integer,
  recruitment_source text, method_en text, method_el text,
  research_credit text NOT NULL DEFAULT 'Corpro',
  results_verified boolean NOT NULL DEFAULT false,
  report_path text,
  status text NOT NULL DEFAULT 'draft',
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.barometer_surveys TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.barometer_surveys TO authenticated;
GRANT ALL ON public.barometer_surveys TO service_role;
ALTER TABLE public.barometer_surveys ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read published or admin" ON public.barometer_surveys FOR SELECT TO authenticated
  USING (status = 'published' OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins insert" ON public.barometer_surveys FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update" ON public.barometer_surveys FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins delete" ON public.barometer_surveys FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE TABLE public.barometer_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  survey_id uuid NOT NULL REFERENCES public.barometer_surveys(id) ON DELETE CASCADE,
  sort_order integer NOT NULL DEFAULT 0,
  question_en text NOT NULL DEFAULT '', question_el text NOT NULL DEFAULT '',
  answers jsonb NOT NULL DEFAULT '[]'::jsonb,
  base integer,
  is_public_chart boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX barometer_questions_survey_idx ON public.barometer_questions (survey_id, sort_order);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.barometer_questions TO authenticated;
GRANT ALL ON public.barometer_questions TO service_role;
ALTER TABLE public.barometer_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read published or admin" ON public.barometer_questions FOR SELECT TO authenticated
  USING (survey_id IN (SELECT id FROM public.barometer_surveys WHERE status = 'published') OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins insert" ON public.barometer_questions FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update" ON public.barometer_questions FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins delete" ON public.barometer_questions FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE OR REPLACE FUNCTION public.barometer_survey_prepare() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE qn int; pub int;
BEGIN
  IF NEW.status NOT IN ('draft','published') THEN RAISE EXCEPTION 'Invalid status'; END IF;
  NEW.updated_at := now();
  IF NEW.status = 'published' THEN
    SELECT count(*), count(*) FILTER (WHERE is_public_chart) INTO qn, pub FROM barometer_questions
      WHERE survey_id = NEW.id AND question_en <> '' AND question_el <> '' AND jsonb_array_length(answers) > 0;
    IF coalesce(NEW.title_en,'')='' OR coalesce(NEW.title_el,'')='' OR coalesce(NEW.summary_en,'')='' OR coalesce(NEW.summary_el,'')=''
      OR coalesce(NEW.headline_en,'')='' OR coalesce(NEW.headline_el,'')='' OR coalesce(NEW.report_en,'')='' OR coalesce(NEW.report_el,'')=''
      OR coalesce(NEW.methodology_en,'')='' OR coalesce(NEW.methodology_el,'')='' OR coalesce(NEW.limitations_en,'')='' OR coalesce(NEW.limitations_el,'')=''
      OR NEW.fieldwork_start IS NULL OR NEW.fieldwork_end IS NULL OR NEW.responses IS NULL OR coalesce(NEW.recruitment_source,'')=''
      OR coalesce(NEW.method_en,'')='' OR coalesce(NEW.method_el,'')='' OR NOT NEW.results_verified OR qn = 0 OR pub <> 1 THEN
      RAISE EXCEPTION 'Survey is incomplete: bilingual content, methodology, fieldwork, responses, verified results and exactly one public chart are required';
    END IF;
    IF NEW.published_at IS NULL THEN NEW.published_at := now(); END IF;
  ELSE
    NEW.published_at := NULL;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER barometer_survey_prepare BEFORE INSERT OR UPDATE ON public.barometer_surveys FOR EACH ROW EXECUTE FUNCTION public.barometer_survey_prepare();

CREATE OR REPLACE FUNCTION public.get_barometer_public()
RETURNS TABLE(slug text, title_en text, title_el text, summary_en text, summary_el text, headline_en text, headline_el text,
  methodology_en text, methodology_el text, limitations_en text, limitations_el text, fieldwork_start date, fieldwork_end date,
  responses integer, recruitment_source text, method_en text, method_el text, research_credit text, published_at timestamptz, chart jsonb)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT s.slug, s.title_en, s.title_el, s.summary_en, s.summary_el, s.headline_en, s.headline_el, s.methodology_en, s.methodology_el,
    s.limitations_en, s.limitations_el, s.fieldwork_start, s.fieldwork_end, s.responses, s.recruitment_source, s.method_en, s.method_el,
    s.research_credit, s.published_at,
    (SELECT jsonb_build_object('question_en', q.question_en, 'question_el', q.question_el, 'answers', q.answers, 'base', q.base)
       FROM barometer_questions q WHERE q.survey_id = s.id AND q.is_public_chart LIMIT 1)
  FROM barometer_surveys s WHERE s.status = 'published' ORDER BY s.published_at DESC
$$;
GRANT EXECUTE ON FUNCTION public.get_barometer_public() TO anon, authenticated, service_role;

INSERT INTO public.barometer_surveys (slug, title_en, title_el, recruitment_source, research_credit, methodology_en, methodology_el, status)
VALUES ('corpro-access-to-benefits', 'Corpro Exploratory Survey on Access to Benefits', 'Διερευνητική έρευνα της Corpro για την πρόσβαση στα επιδόματα',
 'Facebook group «Βοήθεια για Επιδόματα Κύπρου»', 'Corpro',
 'Participants chose to respond after seeing the survey in the Facebook group “Βοήθεια για Επιδόματα Κύπρου”. The findings describe the experiences of those respondents.',
 'Οι συμμετέχοντες επέλεξαν να απαντήσουν αφού είδαν την έρευνα στην ομάδα Facebook «Βοήθεια για Επιδόματα Κύπρου». Τα ευρήματα περιγράφουν τις εμπειρίες όσων απάντησαν.',
 'draft');