CREATE OR REPLACE FUNCTION public.clipping_claim(p_limit integer DEFAULT 8)
 RETURNS SETOF news_clippings
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
UPDATE public.news_clippings SET assessment_status='processing' WHERE id IN (SELECT c.id FROM public.news_clippings c JOIN public.clipping_lists l ON l.id=c.list_id JOIN public.cna_articles a ON a.id=c.article_id WHERE c.assessment_status='pending' AND l.active AND NOT EXISTS(SELECT 1 FROM public.clipping_job_state WHERE paused) AND EXISTS(SELECT 1 FROM public.profiles p WHERE p.user_id=l.user_id AND (p.tier='premium' OR public.has_role(p.user_id,'admin'))) ORDER BY a.published_at DESC NULLS LAST,c.created_at,c.id LIMIT least(greatest(p_limit,1),8) FOR UPDATE OF c SKIP LOCKED) RETURNING *; $function$;