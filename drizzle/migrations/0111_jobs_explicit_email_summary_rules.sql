CREATE OR REPLACE FUNCTION public.job_clean(_d jsonb) RETURNS jsonb LANGUAGE sql IMMUTABLE SET search_path=public AS $$
 SELECT coalesce(jsonb_object_agg(k,CASE WHEN btrim(coalesce(v,''))='' THEN NULL ELSE btrim(v) END),'{}') FROM jsonb_each_text(_d) x(k,v)
 WHERE k=ANY(ARRAY['language','title','summary','category','location','location_other','work_arrangement','remote_eligibility','employment_type','experience_level','description','responsibilities','requirements','benefits','apply_url','salary_min','salary_max','salary_currency','salary_period','deadline','logo_path']) $$;
CREATE OR REPLACE FUNCTION public.job_write(_id uuid,_d jsonb) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE n job_postings;
BEGIN
 n:=jsonb_populate_record(NULL::job_postings,_d);
 UPDATE job_postings SET language=coalesce(n.language,'en'),title=coalesce(left(n.title,200),''),summary=left(n.summary,500),category=n.category,location=n.location,
 location_other=CASE WHEN n.location='other' THEN left(n.location_other,80) END,work_arrangement=n.work_arrangement,remote_eligibility=CASE WHEN n.work_arrangement='remote' THEN left(n.remote_eligibility,160) END,
 employment_type=n.employment_type,experience_level=n.experience_level,description=coalesce(left(n.description,8000),''),responsibilities=coalesce(left(n.responsibilities,6000),''),requirements=coalesce(left(n.requirements,6000),''),benefits=left(n.benefits,4000),apply_url=left(n.apply_url,1000),salary_min=n.salary_min,salary_max=n.salary_max,salary_currency=n.salary_currency,salary_period=n.salary_period,deadline=n.deadline,logo_path=n.logo_path WHERE id=_id;
END $$;
CREATE OR REPLACE FUNCTION public.job_card(p public.job_postings) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT jsonb_build_object('slug',p.slug,'edition',p.edition,'title',p.title,'summary',p.summary,'language',p.language,'company',e.name,'company_slug',d.slug,'logo_path',p.logo_path,'category',p.category,'location',p.location,'location_other',p.location_other,'work_arrangement',p.work_arrangement,'remote_eligibility',p.remote_eligibility,'employment_type',p.employment_type,'experience_level',p.experience_level,'salary_min',p.salary_min,'salary_max',p.salary_max,'salary_currency',p.salary_currency,'salary_period',p.salary_period,'published_at',p.published_at,'deadline',p.deadline,'featured',p.featured,'is_test',p.is_test)
 FROM job_employers e LEFT JOIN directory_companies d ON d.id=e.directory_company_id WHERE e.id=p.employer_id $$;
CREATE OR REPLACE FUNCTION public.job_problems(_edition text,_employer uuid,_d jsonb) RETURNS text[] LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE r text[]:='{}'; lo numeric:=(_d->>'salary_min')::numeric; hi numeric:=(_d->>'salary_max')::numeric;
BEGIN
 IF char_length(coalesce(_d->>'title','')) NOT BETWEEN 3 AND 120 THEN r:=r||'title'; END IF;
 IF coalesce(_d->>'language','') NOT IN ('en','el') THEN r:=r||'language'; END IF;
 IF NOT EXISTS(SELECT 1 FROM job_categories WHERE slug=_d->>'category' AND active) THEN r:=r||'category'; END IF;
 IF _d->>'location' IS NOT NULL AND (NOT EXISTS(SELECT 1 FROM job_locations WHERE edition=_edition AND slug=_d->>'location' AND active) OR (_d->>'location'='other' AND char_length(coalesce(_d->>'location_other','')) NOT BETWEEN 2 AND 80)) THEN r:=r||'location'; END IF;
 IF _d->>'work_arrangement' IS NOT NULL AND _d->>'work_arrangement' NOT IN ('onsite','hybrid','remote') THEN r:=r||'work_arrangement'; END IF;
 IF _d->>'work_arrangement'='remote' AND char_length(coalesce(_d->>'remote_eligibility','')) NOT BETWEEN 2 AND 160 THEN r:=r||'remote_eligibility'; END IF;
 IF _d->>'employment_type' IS NOT NULL AND _d->>'employment_type' NOT IN ('full_time','part_time','contract','temporary','internship') THEN r:=r||'employment_type'; END IF;
 IF _d->>'experience_level' IS NOT NULL AND _d->>'experience_level' NOT IN ('entry','mid','senior','lead') THEN r:=r||'experience_level'; END IF;
 IF char_length(coalesce(_d->>'description','')) NOT BETWEEN 50 AND 8000 THEN r:=r||'description'; END IF;
 IF char_length(coalesce(_d->>'responsibilities','')) NOT BETWEEN 10 AND 6000 THEN r:=r||'responsibilities'; END IF;
 IF char_length(coalesce(_d->>'requirements','')) NOT BETWEEN 10 AND 6000 THEN r:=r||'requirements'; END IF;
 IF char_length(_d->>'benefits')>4000 THEN r:=r||'benefits'; END IF;
 IF char_length(_d->>'summary')>500 THEN r:=r||'summary'; END IF;
 IF NOT job_application_valid(_d->>'apply_url') THEN r:=r||'apply_url'; END IF;
 IF lo<0 OR hi<0 OR lo>hi OR ((lo IS NOT NULL OR hi IS NOT NULL) AND (coalesce(_d->>'salary_currency','') NOT IN ('EUR','USD','GBP') OR coalesce(_d->>'salary_period','') NOT IN ('hour','day','month','year'))) THEN r:=r||'salary'; END IF;
 IF (_d->>'deadline')::date<(now() AT TIME ZONE 'Europe/Nicosia')::date OR (_d->>'deadline')::date>(now() AT TIME ZONE 'Europe/Nicosia')::date+366 THEN r:=r||'deadline'; END IF;
 IF _d->>'logo_path' IS NOT NULL AND _d->>'logo_path' !~ '^mp/[0-9a-f-]{36}/[0-9a-z-]{1,80}\.(png|jpg|webp)$' THEN r:=r||'logo'; END IF;
 RETURN r;
END $$;
CREATE OR REPLACE FUNCTION public.job_public(_edition text,_slug text) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT job_card(p)||jsonb_build_object('status',job_state(p),'description',p.description,'responsibilities',p.responsibilities,'requirements',p.requirements,'benefits',p.benefits,'expires_at',p.expires_at,'company_website',e.website,'apply_url',CASE WHEN job_state(p)='published' AND p.apply_url LIKE 'mailto:%' AND job_application_valid(p.apply_url) THEN p.apply_url END,'apply_host',substring(p.apply_url from '^https?://([^/?#:]+)'),'public',(NOT p.is_test AND d.public_enabled))
 FROM job_postings p JOIN job_employers e ON e.id=p.employer_id JOIN job_editions d ON d.edition=p.edition
 WHERE p.slug=_slug AND p.edition=_edition AND p.published_at IS NOT NULL AND p.status IN ('published','closed','expired') AND job_visible(p.edition,p.is_test,auth.uid()) $$;
REVOKE ALL ON FUNCTION public.job_clean(jsonb),public.job_write(uuid,jsonb),public.job_card(public.job_postings),public.job_problems(text,uuid,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.job_clean(jsonb),public.job_write(uuid,jsonb),public.job_card(public.job_postings),public.job_problems(text,uuid,jsonb) TO service_role;