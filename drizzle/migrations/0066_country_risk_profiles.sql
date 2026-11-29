CREATE TABLE public.country_risk_pillars (
  country_iso3 text PRIMARY KEY CHECK (country_iso3 ~ '^[A-Z]{3}$'),
  eu_high_risk boolean,
  eu_source_url text,
  eu_as_of date,
  sanctions_level text CHECK (sanctions_level IN ('none','targeted','comprehensive')),
  sanctions_programmes text[] NOT NULL DEFAULT '{}',
  sanctions_source_url text,
  sanctions_as_of date,
  basel_score numeric CHECK (basel_score >= 0 AND basel_score <= 10),
  basel_rank integer CHECK (basel_rank > 0),
  basel_total integer CHECK (basel_total > 0),
  basel_edition text,
  basel_source_url text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.country_risk_pillars TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.country_risk_pillars TO authenticated;
GRANT ALL ON public.country_risk_pillars TO service_role;
ALTER TABLE public.country_risk_pillars ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads country risk pillars" ON public.country_risk_pillars FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins insert country risk pillars" ON public.country_risk_pillars FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update country risk pillars" ON public.country_risk_pillars FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins delete country risk pillars" ON public.country_risk_pillars FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE TRIGGER country_risk_pillars_updated BEFORE UPDATE ON public.country_risk_pillars FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.country_risk_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL CHECK (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' AND length(email) <= 254),
  country_iso3 text NOT NULL CHECK (country_iso3 ~ '^[A-Z]{3}$'),
  briefing_opt_in boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (email, country_iso3)
);
GRANT INSERT ON public.country_risk_alerts TO anon, authenticated;
GRANT SELECT, DELETE ON public.country_risk_alerts TO authenticated;
GRANT ALL ON public.country_risk_alerts TO service_role;
ALTER TABLE public.country_risk_alerts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone signs up for country alerts" ON public.country_risk_alerts FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Admins read country alerts" ON public.country_risk_alerts FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins delete country alerts" ON public.country_risk_alerts FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX country_risk_alerts_iso_idx ON public.country_risk_alerts (country_iso3);