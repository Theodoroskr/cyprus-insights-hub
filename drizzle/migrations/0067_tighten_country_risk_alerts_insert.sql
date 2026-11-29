DROP POLICY IF EXISTS "Anyone signs up for country alerts" ON public.country_risk_alerts;
CREATE POLICY "Anyone signs up for country alerts" ON public.country_risk_alerts FOR INSERT TO anon, authenticated
WITH CHECK (
  length(email) BETWEEN 6 AND 254
  AND email = lower(email)
  AND created_at > now() - interval '5 minutes'
  AND EXISTS (SELECT 1 FROM public.cpi_results c WHERE c.country_iso3 = country_risk_alerts.country_iso3 AND c.status = 'published')
);