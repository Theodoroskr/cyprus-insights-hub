CREATE FUNCTION public.clipping_sync(p_list uuid DEFAULT NULL,p_article uuid DEFAULT NULL) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
WITH matches AS MATERIALIZED (
 SELECT l.id list_id,a.id article_id,m.words,CASE WHEN EXISTS(SELECT 1 FROM unnest(m.words) k WHERE public.clipping_phrase(concat_ws(' ',a.title,a.title_el),k)) THEN 'headline' ELSE 'mention' END prominence
 FROM public.clipping_lists l JOIN public.cna_articles a ON a.status='published' AND a.published_at<=now() AND a.quality_flag IS NULL
 CROSS JOIN LATERAL(SELECT array_agg(DISTINCT k) words FROM unnest(l.keywords) k WHERE public.clipping_phrase(concat_ws(' ',a.title,a.title_el,a.summary,a.summary_el,a.body_markdown,a.body_el),k)) m
 WHERE (p_list IS NULL OR l.id=p_list) AND (p_article IS NULL OR a.id=p_article) AND m.words IS NOT NULL AND (l.market='both' AND a.edition&&ARRAY['cy','gr'] OR l.market=ANY(a.edition)) AND (l.source_language='both' OR a.original_language=l.source_language) AND NOT EXISTS(SELECT 1 FROM unnest(l.excluded_keywords) k WHERE public.clipping_phrase(concat_ws(' ',a.title,a.title_el,a.summary,a.summary_el,a.body_markdown,a.body_el),k))
), removed AS (DELETE FROM public.news_clippings c WHERE (p_list IS NULL OR c.list_id=p_list) AND (p_article IS NULL OR c.article_id=p_article) AND NOT EXISTS(SELECT 1 FROM matches m WHERE m.list_id=c.list_id AND m.article_id=c.article_id) RETURNING id)
INSERT INTO public.news_clippings(list_id,article_id,matched_keywords,prominence) SELECT list_id,article_id,words,prominence FROM matches
ON CONFLICT(list_id,article_id) DO UPDATE SET matched_keywords=EXCLUDED.matched_keywords,prominence=EXCLUDED.prominence;
END; $$;
REVOKE ALL ON FUNCTION public.clipping_sync(uuid,uuid) FROM PUBLIC,anon,authenticated; GRANT EXECUTE ON FUNCTION public.clipping_sync(uuid,uuid) TO service_role;
CREATE OR REPLACE FUNCTION public.clipping_match_list(p_list uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN PERFORM public.clipping_sync(p_list,NULL); END; $$;
CREATE OR REPLACE FUNCTION public.clipping_article_refresh() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
IF TG_OP='UPDATE' AND (OLD.title,OLD.title_el,OLD.summary,OLD.summary_el,OLD.body_markdown,OLD.body_el,OLD.status,OLD.published_at,OLD.quality_flag,OLD.edition,OLD.original_language) IS NOT DISTINCT FROM (NEW.title,NEW.title_el,NEW.summary,NEW.summary_el,NEW.body_markdown,NEW.body_el,NEW.status,NEW.published_at,NEW.quality_flag,NEW.edition,NEW.original_language) THEN RETURN NEW; END IF;
PERFORM public.clipping_sync(NULL,NEW.id); RETURN NEW; END; $$;
