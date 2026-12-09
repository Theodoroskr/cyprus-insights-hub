DROP POLICY IF EXISTS "Anyone can view active country risk scores" ON public.country_risk_scores;
CREATE POLICY "Signed-in users can view active country risk scores" ON public.country_risk_scores FOR SELECT TO authenticated USING (is_active = true);
REVOKE SELECT ON public.country_risk_scores FROM anon;

CREATE OR REPLACE FUNCTION public.get_country_risk_preview()
RETURNS TABLE(id uuid, country_name text, country_code text, risk_score numeric, risk_level text, fatf_status text, key_concerns text[], region text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT s.id, s.country_name::text, s.country_code::text, s.risk_score::numeric, s.risk_level::text, s.fatf_status::text, s.key_concerns::text[], s.region::text
  FROM public.country_risk_scores s WHERE s.is_active ORDER BY s.risk_score DESC LIMIT 5
$$;
CREATE OR REPLACE FUNCTION public.get_country_risk_count()
RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT count(*)::int FROM public.country_risk_scores WHERE is_active
$$;
GRANT EXECUTE ON FUNCTION public.get_country_risk_preview() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_country_risk_count() TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.venue_claim_email_check()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE _email text;
BEGIN
  IF NEW.request_type = 'claim' AND auth.uid() IS NOT NULL AND NOT public.has_role(auth.uid(), 'admin') THEN
    SELECT email INTO _email FROM auth.users WHERE id = auth.uid() AND email_confirmed_at IS NOT NULL;
    IF _email IS NULL OR lower(trim(NEW.business_email)) <> lower(_email) THEN
      RAISE EXCEPTION 'A venue claim must use the confirmed email of your account';
    END IF;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS venue_claim_email_check ON public.venue_claims;
CREATE TRIGGER venue_claim_email_check BEFORE INSERT OR UPDATE OF business_email ON public.venue_claims
FOR EACH ROW EXECUTE FUNCTION public.venue_claim_email_check();