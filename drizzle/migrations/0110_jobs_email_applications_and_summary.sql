ALTER TABLE public.job_postings ADD COLUMN summary text;
CREATE FUNCTION public.job_application_valid(_url text) RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path=public AS $$
 SELECT coalesce(char_length(_url) <= 1000 AND (_url ~* '^https://[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,24}(:443)?([/?#][^[:space:]<>"]*)?$' OR (_url ~* '^mailto:[a-z0-9._+%-]+@[a-z0-9-]+(\.[a-z0-9-]+)+\?subject=([a-z0-9._~-]|%[0-9a-f]{2})+$' AND _url !~* '%(0a|0d|00)')),false)
$$;
REVOKE ALL ON FUNCTION public.job_application_valid(text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.job_application_valid(text) TO service_role;
DO $migration$
DECLARE f text;
BEGIN
 f:=pg_get_functiondef('public.job_clean(jsonb)'::regprocedure);
 f:=replace(f,'''description'',''responsibilities''','''summary'',''description'',''responsibilities'''); EXECUTE f;
 f:=pg_get_functiondef('public.job_write(uuid,jsonb)'::regprocedure);
 f:=replace(f,'description = coalesce(left(n.description,8000)','summary = left(n.summary,500), description = coalesce(left(n.description,8000)'); EXECUTE f;
 f:=pg_get_functiondef('public.job_card(public.job_postings)'::regprocedure);
 f:=replace(f,'''title'', p.title','''title'', p.title, ''summary'', p.summary'); EXECUTE f;
 f:=pg_get_functiondef('public.job_problems(text,uuid,jsonb)'::regprocedure);
 f:=replace(f,'IF NOT EXISTS (SELECT 1 FROM job_locations','IF _d->>''location'' IS NOT NULL AND (NOT EXISTS (SELECT 1 FROM job_locations');
 f:=replace(f,'NOT BETWEEN 2 AND 80) THEN','NOT BETWEEN 2 AND 80)) THEN');
 f:=replace(f,'IF coalesce(_d->>''work_arrangement'','''') NOT IN','IF _d->>''work_arrangement'' IS NOT NULL AND _d->>''work_arrangement'' NOT IN');
 f:=replace(f,'IF coalesce(_d->>''employment_type'','''') NOT IN','IF _d->>''employment_type'' IS NOT NULL AND _d->>''employment_type'' NOT IN');
 f:=replace(f,'IF coalesce(_d->>''experience_level'','''') NOT IN','IF _d->>''experience_level'' IS NOT NULL AND _d->>''experience_level'' NOT IN');
 f:=regexp_replace(f,'IF coalesce\(_d->>''apply_url'',''''\).*?THEN r := r \|\| ''apply_url''; END IF;','IF NOT job_application_valid(_d->>''apply_url'') THEN r := r || ''apply_url''; END IF;');
 f:=replace(f,'  RETURN r;','  IF char_length(_d->>''summary'') > 500 THEN r := r || ''summary''; END IF;'||chr(10)||'  RETURN r;'); EXECUTE f;
 f:=pg_get_functiondef('public.job_public(text,text)'::regprocedure);
 f:=replace(f,'''apply_host'', substring','''apply_url'', CASE WHEN job_state(p) = ''published'' AND p.apply_url LIKE ''mailto:%'' AND job_application_valid(p.apply_url) THEN p.apply_url END, ''apply_host'', substring'); EXECUTE f;
END $migration$;