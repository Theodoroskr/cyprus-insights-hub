ALTER TABLE public.linkedin_autopost_settings ADD COLUMN executive_briefs_enabled boolean NOT NULL DEFAULT false;
CREATE TABLE public.linkedin_executive_briefs (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_urn text NOT NULL, local_date date NOT NULL, kind text NOT NULL CHECK (kind IN ('regulatory','procurement')), status text NOT NULL DEFAULT 'processing' CHECK (status IN ('processing','posted','failed')), message text NOT NULL, source_ids text[] NOT NULL, post_id text, error text, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(organization_urn,local_date,kind));
GRANT SELECT ON public.linkedin_executive_briefs TO authenticated;
GRANT ALL ON public.linkedin_executive_briefs TO service_role;
ALTER TABLE public.linkedin_executive_briefs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin briefing history" ON public.linkedin_executive_briefs FOR SELECT TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));