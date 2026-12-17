CREATE TABLE public.blog_draft_state (id boolean PRIMARY KEY DEFAULT true CHECK (id), paused boolean NOT NULL DEFAULT false, pause_reason text, lease_token uuid, lease_until timestamptz);
CREATE TABLE public.blog_draft_runs (week date PRIMARY KEY, topic text NOT NULL, status text NOT NULL DEFAULT 'running', article_id uuid REFERENCES public.cna_articles(id) ON DELETE SET NULL, error text, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX blog_draft_runs_article_idx ON public.blog_draft_runs(article_id);
GRANT SELECT ON public.blog_draft_state, public.blog_draft_runs TO authenticated;
GRANT ALL ON public.blog_draft_state, public.blog_draft_runs TO service_role;
ALTER TABLE public.blog_draft_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_draft_runs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Editors read blog state" ON public.blog_draft_state FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Editors read blog runs" ON public.blog_draft_runs FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
INSERT INTO public.blog_draft_state(id) VALUES(true);
CREATE FUNCTION public.claim_blog_draft(p_week date, p_topic text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE token uuid := gen_random_uuid(); BEGIN
UPDATE blog_draft_state SET lease_token=token, lease_until=now()+interval '20 minutes' WHERE id AND NOT paused AND (lease_until IS NULL OR lease_until<now());
IF NOT FOUND THEN RETURN NULL; END IF;
INSERT INTO blog_draft_runs(week,topic) VALUES(p_week,p_topic) ON CONFLICT DO NOTHING;
IF NOT FOUND THEN UPDATE blog_draft_state SET lease_token=NULL,lease_until=NULL WHERE lease_token=token; RETURN NULL; END IF;
RETURN token; END $$;
CREATE FUNCTION public.finish_blog_draft(p_week date,p_token uuid,p_title text,p_summary text,p_body text,p_topic text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE article uuid; BEGIN
PERFORM 1 FROM blog_draft_state WHERE id AND lease_token=p_token AND lease_until>now() AND NOT paused FOR UPDATE;
IF NOT FOUND THEN RAISE EXCEPTION 'Draft lease expired or paused'; END IF;
PERFORM 1 FROM blog_draft_runs WHERE week=p_week AND status='running' AND topic=p_topic FOR UPDATE;
IF NOT FOUND THEN RAISE EXCEPTION 'Draft already finished'; END IF;
INSERT INTO cna_articles(title,seo_title,summary,body_markdown,tags,edition,vertical,status,event_type,original_language) VALUES(p_title,left(p_title,65),p_summary,p_body,ARRAY['Cyprus business blog',p_topic,'AI-assisted'],ARRAY['cy'],'general','draft','editorial','en') RETURNING id INTO article;
UPDATE blog_draft_runs SET status='done',article_id=article WHERE week=p_week;
UPDATE blog_draft_state SET lease_token=NULL,lease_until=NULL WHERE lease_token=p_token;
RETURN article; END $$;
REVOKE ALL ON FUNCTION public.claim_blog_draft(date,text),public.finish_blog_draft(date,uuid,text,text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_blog_draft(date,text),public.finish_blog_draft(date,uuid,text,text,text,text) TO service_role;