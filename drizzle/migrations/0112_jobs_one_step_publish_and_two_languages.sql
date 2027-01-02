-- One vacancy can carry its text in the second language (Greek for an English listing, English for a Greek one).
ALTER TABLE public.job_postings ADD COLUMN title_tr text, ADD COLUMN summary_tr text, ADD COLUMN description_tr text, ADD COLUMN responsibilities_tr text, ADD COLUMN requirements_tr text, ADD COLUMN benefits_tr text;
-- Free listings are counted per country, so an employer can have some in both.
CREATE UNIQUE INDEX job_credits_one_pilot_per_country ON public.job_credits (employer_id, edition) WHERE source = 'pilot';

CREATE FUNCTION public.job_open_credit(_employer uuid, _edition text, _featured boolean) RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $function$
  SELECT l.id FROM job_credits l WHERE l.employer_id = _employer AND l.edition = _edition AND l.featured = _featured
    AND (l.expires_at IS NULL OR l.expires_at > now()) AND l.quantity > (SELECT count(*) FROM job_postings x WHERE x.credit_id = l.id)
    ORDER BY l.expires_at NULLS LAST, l.created_at LIMIT 1 $function$;
REVOKE ALL ON FUNCTION public.job_open_credit(uuid, text, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.job_open_credit(uuid, text, boolean) TO service_role;

CREATE OR REPLACE FUNCTION public.job_grant_pilot(_employer uuid, _edition text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE c uuid;
BEGIN
  IF NOT coalesce(job_is_admin(auth.uid()), false) THEN RAISE EXCEPTION 'Editors only'; END IF;
  -- Same lock as reserving a credit: a repeated click finds the unused credit and adds nothing.
  PERFORM pg_advisory_xact_lock(hashtext('job_credits:' || _employer));
  c := job_open_credit(_employer, _edition, false);
  IF c IS NOT NULL THEN RETURN c; END IF;
  INSERT INTO job_credits(employer_id, edition, source, quantity, purchased, created_by) VALUES (_employer, _edition, 'pilot', 1, 1, auth.uid())
    ON CONFLICT (employer_id, edition) WHERE source = 'pilot' DO UPDATE SET quantity = job_credits.quantity + 1, purchased = job_credits.purchased + 1, expires_at = NULL
    RETURNING id INTO c;
  RETURN c;
END $function$;

CREATE OR REPLACE FUNCTION public.job_submit(_id uuid, _featured boolean DEFAULT false)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE p job_postings; _role text; bad text[]; c uuid;
BEGIN
  SELECT * INTO p FROM job_postings WHERE id = _id FOR UPDATE;
  _role := job_role(p.employer_id);
  IF p.id IS NULL OR _role IS NULL THEN RAISE EXCEPTION 'Not allowed'; END IF;
  IF p.status = 'pending_review' THEN RETURN 'pending_review'; END IF;
  IF job_state(p) = 'published' THEN
    IF p.revision_status = 'pending_review' THEN RETURN 'pending_review'; END IF;
    IF p.pending_revision IS NULL THEN RAISE EXCEPTION 'Nothing to review'; END IF;
    bad := job_problems(p.edition, p.employer_id, p.pending_revision);
    IF bad <> '{}' THEN RAISE EXCEPTION 'PROBLEMS:%', array_to_string(bad, ','); END IF;
    UPDATE job_postings SET revision_status = 'pending_review', submitted_at = now(), editor_note = NULL WHERE id = _id;
    PERFORM job_log(_id, 'published', 'published', 'submit_edit', NULL, _role);
    PERFORM job_notify(_id, 'submitted');
    RETURN 'pending_review';
  END IF;
  IF p.status NOT IN ('draft','changes_requested') THEN RAISE EXCEPTION 'This vacancy cannot be submitted now'; END IF;
  bad := job_problems(p.edition, p.employer_id, to_jsonb(p));
  IF NOT EXISTS (SELECT 1 FROM job_contacts WHERE job_id = _id) THEN bad := bad || 'contact'; END IF;
  IF bad <> '{}' THEN RAISE EXCEPTION 'PROBLEMS:%', array_to_string(bad, ','); END IF;
  c := p.credit_id;
  IF c IS NULL THEN
    PERFORM pg_advisory_xact_lock(hashtext('job_credits:' || p.employer_id));
    c := job_open_credit(p.employer_id, p.edition, _featured);
    IF c IS NULL THEN RAISE EXCEPTION 'NO_CREDIT'; END IF;
  END IF;
  UPDATE job_postings SET status = 'pending_review', credit_id = c, featured = (SELECT featured FROM job_credits WHERE id = c), submitted_at = now(), editor_note = NULL, company_checked = false, link_checked = false WHERE id = _id;
  PERFORM job_log(_id, p.status, 'pending_review', 'submit', NULL, _role);
  PERFORM job_notify(_id, 'submitted');
  RETURN 'pending_review';
END $function$;

CREATE OR REPLACE FUNCTION public.job_clean(_d jsonb)
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'public'
AS $function$
 SELECT coalesce(jsonb_object_agg(k,CASE WHEN btrim(coalesce(v,''))='' THEN NULL ELSE btrim(v) END),'{}') FROM jsonb_each_text(_d) x(k,v)
 WHERE k=ANY(ARRAY['language','title','summary','category','location','location_other','work_arrangement','remote_eligibility','employment_type','experience_level','description','responsibilities','requirements','benefits','apply_url','salary_min','salary_max','salary_currency','salary_period','deadline','logo_path','title_tr','summary_tr','description_tr','responsibilities_tr','requirements_tr','benefits_tr']) $function$;

CREATE OR REPLACE FUNCTION public.job_write(_id uuid, _d jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE n job_postings;
BEGIN
 n:=jsonb_populate_record(NULL::job_postings,_d);
 UPDATE job_postings SET language=coalesce(n.language,'en'),title=coalesce(left(n.title,200),''),summary=left(n.summary,500),category=n.category,location=n.location,
 location_other=CASE WHEN n.location='other' THEN left(n.location_other,80) END,work_arrangement=n.work_arrangement,remote_eligibility=CASE WHEN n.work_arrangement='remote' THEN left(n.remote_eligibility,160) END,
 employment_type=n.employment_type,experience_level=n.experience_level,description=coalesce(left(n.description,8000),''),responsibilities=coalesce(left(n.responsibilities,6000),''),requirements=coalesce(left(n.requirements,6000),''),benefits=left(n.benefits,4000),apply_url=left(n.apply_url,1000),salary_min=n.salary_min,salary_max=n.salary_max,salary_currency=n.salary_currency,salary_period=n.salary_period,deadline=n.deadline,logo_path=n.logo_path,
 title_tr=left(n.title_tr,200),summary_tr=left(n.summary_tr,500),description_tr=left(n.description_tr,8000),responsibilities_tr=left(n.responsibilities_tr,6000),requirements_tr=left(n.requirements_tr,6000),benefits_tr=left(n.benefits_tr,4000) WHERE id=_id;
END $function$;

CREATE OR REPLACE FUNCTION public.job_card(p job_postings)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
 SELECT jsonb_build_object('slug',p.slug,'edition',p.edition,'title',p.title,'summary',p.summary,'title_tr',p.title_tr,'summary_tr',p.summary_tr,'language',p.language,'company',e.name,'company_slug',d.slug,'logo_path',p.logo_path,'category',p.category,'location',p.location,'location_other',p.location_other,'work_arrangement',p.work_arrangement,'remote_eligibility',p.remote_eligibility,'employment_type',p.employment_type,'experience_level',p.experience_level,'salary_min',p.salary_min,'salary_max',p.salary_max,'salary_currency',p.salary_currency,'salary_period',p.salary_period,'published_at',p.published_at,'deadline',p.deadline,'featured',p.featured,'is_test',p.is_test)
 FROM job_employers e LEFT JOIN directory_companies d ON d.id=e.directory_company_id WHERE e.id=p.employer_id $function$;

CREATE OR REPLACE FUNCTION public.job_public(_edition text, _slug text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
 SELECT job_card(p)||jsonb_build_object('status',job_state(p),'description',p.description,'responsibilities',p.responsibilities,'requirements',p.requirements,'benefits',p.benefits,'description_tr',p.description_tr,'responsibilities_tr',p.responsibilities_tr,'requirements_tr',p.requirements_tr,'benefits_tr',p.benefits_tr,'expires_at',p.expires_at,'company_website',e.website,'apply_url',CASE WHEN job_state(p)='published' AND p.apply_url LIKE 'mailto:%' AND job_application_valid(p.apply_url) THEN p.apply_url END,'apply_host',substring(p.apply_url from '^https?://([^/?#:]+)'),'public',(NOT p.is_test AND d.public_enabled))
 FROM job_postings p JOIN job_employers e ON e.id=p.employer_id JOIN job_editions d ON d.edition=p.edition
 WHERE p.slug=_slug AND p.edition=_edition AND p.published_at IS NOT NULL AND p.status IN ('published','closed','expired') AND job_visible(p.edition,p.is_test,auth.uid()) $function$;

CREATE OR REPLACE FUNCTION public.job_search(_edition text, _q text DEFAULT NULL::text, _location text DEFAULT NULL::text, _category text DEFAULT NULL::text, _level text DEFAULT NULL::text, _type text DEFAULT NULL::text, _arrangement text DEFAULT NULL::text, _company uuid DEFAULT NULL::uuid, _limit integer DEFAULT 20, _offset integer DEFAULT 0)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE words text[] := regexp_split_to_array(clipping_normalize(left(_q,100)), ' '); r jsonb; _uid uuid := auth.uid();
  see_real boolean := job_visible(_edition, false, _uid); see_test boolean := job_visible(_edition, true, _uid);
BEGIN
  IF NOT coalesce(see_real, false) AND NOT coalesce(see_test, false) THEN RETURN jsonb_build_object('total', 0, 'featured', '[]'::jsonb, 'jobs', '[]'::jsonb); END IF;
  WITH hits AS MATERIALIZED (
    SELECT p AS j, p.featured, p.published_at, p.id FROM job_postings p JOIN job_employers e ON e.id = p.employer_id
      LEFT JOIN job_categories c ON c.slug = p.category LEFT JOIN job_locations l ON l.edition = p.edition AND l.slug = p.location
    WHERE p.edition = _edition AND p.status = 'published' AND p.expires_at > now() AND CASE WHEN p.is_test THEN see_test ELSE see_real END
      AND (_location IS NULL OR p.location = _location) AND (_category IS NULL OR p.category = _category) AND (_level IS NULL OR p.experience_level = _level)
      AND (_type IS NULL OR p.employment_type = _type) AND (_arrangement IS NULL OR p.work_arrangement = _arrangement) AND (_company IS NULL OR e.directory_company_id = _company)
      AND NOT EXISTS (SELECT 1 FROM unnest(words) w WHERE w <> '' AND strpos(clipping_normalize(concat_ws(' ', p.title, e.name, p.description, p.responsibilities, p.requirements, p.title_tr, p.description_tr, p.responsibilities_tr, p.requirements_tr, c.label_en, c.label_el, l.label_en, l.label_el, p.location_other)), w) = 0)
  ), plain AS (SELECT * FROM hits WHERE NOT featured)
  SELECT jsonb_build_object('total', (SELECT count(*) FROM hits), 'plain_total', (SELECT count(*) FROM plain),
    'featured', (SELECT coalesce(jsonb_agg(job_card(x.j) ORDER BY x.published_at DESC, x.id), '[]') FROM (SELECT * FROM hits WHERE featured ORDER BY published_at DESC, id LIMIT 50) x),
    'jobs', (SELECT coalesce(jsonb_agg(job_card(x.j) ORDER BY x.published_at DESC, x.id), '[]') FROM (SELECT * FROM plain ORDER BY published_at DESC, id LIMIT least(greatest(_limit,1),100) OFFSET greatest(_offset,0)) x)) INTO r;
  RETURN r;
END $function$;

CREATE OR REPLACE FUNCTION public.job_problems(_edition text, _employer uuid, _d jsonb)
 RETURNS text[]
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
 -- A second language is all or nothing: readers must never get half a translation.
 IF coalesce(_d->>'title_tr',_d->>'summary_tr',_d->>'description_tr',_d->>'responsibilities_tr',_d->>'requirements_tr',_d->>'benefits_tr') IS NOT NULL AND (
   char_length(coalesce(_d->>'title_tr','')) NOT BETWEEN 3 AND 120 OR char_length(coalesce(_d->>'description_tr','')) NOT BETWEEN 50 AND 8000
   OR char_length(coalesce(_d->>'responsibilities_tr','')) NOT BETWEEN 10 AND 6000 OR char_length(coalesce(_d->>'requirements_tr','')) NOT BETWEEN 10 AND 6000
   OR (_d->>'summary' IS NULL)<>(_d->>'summary_tr' IS NULL) OR (_d->>'benefits' IS NULL)<>(_d->>'benefits_tr' IS NULL)) THEN r:=r||'translation'; END IF;
 RETURN r;
END $function$;

CREATE OR REPLACE FUNCTION public.job_save(_id uuid, _employer uuid, _edition text, _data jsonb, _contact text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE p job_postings; _role text; d jsonb := job_clean(_data);
BEGIN
  IF _id IS NULL THEN
    _role := job_role(_employer);
    IF _role IS NULL THEN RAISE EXCEPTION 'Not allowed'; END IF;
    IF (SELECT count(*) FROM job_postings WHERE employer_id = _employer AND status = 'draft') >= 50 THEN RAISE EXCEPTION 'Too many drafts'; END IF;
    INSERT INTO job_postings(employer_id, edition, is_test, staff_entered, created_by)
      SELECT _employer, _edition, is_test, _role = 'editor', auth.uid() FROM job_employers WHERE id = _employer RETURNING * INTO p;
    PERFORM job_log(p.id, NULL, 'draft', 'create', NULL, _role);
  ELSE
    SELECT * INTO p FROM job_postings WHERE id = _id FOR UPDATE;
    _role := job_role(p.employer_id);
    IF p.id IS NULL OR _role IS NULL THEN RAISE EXCEPTION 'Not allowed'; END IF;
  END IF;
  -- A form that does not know the second language must not erase it.
  IF _id IS NOT NULL AND NOT (_data ? 'title_tr') THEN
    d := d || (SELECT jsonb_object_agg(k, coalesce(p.pending_revision, to_jsonb(p)) -> k) FROM unnest(ARRAY['title_tr','summary_tr','description_tr','responsibilities_tr','requirements_tr','benefits_tr']) k);
  END IF;
  IF p.status IN ('draft','changes_requested') THEN
    PERFORM job_write(p.id, d);
  ELSIF job_state(p) = 'published' THEN
    IF p.revision_status = 'pending_review' THEN RAISE EXCEPTION 'This edit is already being reviewed'; END IF;
    UPDATE job_postings SET pending_revision = d, revision_status = coalesce(revision_status,'draft') WHERE id = p.id;
  ELSE RAISE EXCEPTION 'This vacancy cannot be edited now'; END IF;
  IF btrim(coalesce(_contact,'')) <> '' THEN
    INSERT INTO job_contacts(job_id, email) VALUES (p.id, lower(btrim(_contact))) ON CONFLICT (job_id) DO UPDATE SET email = excluded.email;
  END IF;
  RETURN p.id;
END $function$;

-- One step for editors: approve and publish a submitted vacancy, or a draft the editors entered themselves.
CREATE FUNCTION public.job_publish_now(_id uuid, _company boolean, _link boolean) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE p job_postings; bad text[]; c uuid;
BEGIN
  IF NOT coalesce(job_is_admin(auth.uid()), false) THEN RAISE EXCEPTION 'Editors only'; END IF;
  SELECT * INTO p FROM job_postings WHERE id = _id FOR UPDATE;
  IF p.id IS NULL THEN RAISE EXCEPTION 'Not found'; END IF;
  IF p.status = 'published' THEN RETURN 'published'; END IF;
  IF NOT (coalesce(_company, false) AND coalesce(_link, false)) THEN RAISE EXCEPTION 'Confirm the company and the application link first'; END IF;
  IF p.status = 'draft' THEN
    IF NOT p.staff_entered THEN RAISE EXCEPTION 'The employer has not submitted this vacancy yet'; END IF;
    bad := job_problems(p.edition, p.employer_id, to_jsonb(p));
    IF NOT EXISTS (SELECT 1 FROM job_contacts WHERE job_id = _id) THEN bad := bad || 'contact'::text; END IF;
    IF bad <> '{}' THEN RAISE EXCEPTION 'PROBLEMS:%', array_to_string(bad, ','); END IF;
    PERFORM pg_advisory_xact_lock(hashtext('job_credits:' || p.employer_id));
    c := job_open_credit(p.employer_id, p.edition, false);
    IF c IS NULL THEN RAISE EXCEPTION 'NO_CREDIT'; END IF;
    UPDATE job_postings SET status = 'pending_review', credit_id = c, featured = false, submitted_at = now(), editor_note = NULL WHERE id = _id;
    PERFORM job_log(_id, 'draft', 'pending_review', 'submit', NULL, 'editor');
  ELSIF p.status NOT IN ('pending_review', 'approved') THEN RAISE EXCEPTION 'This vacancy cannot be published now';
  END IF;
  UPDATE job_postings SET company_checked = true, link_checked = true WHERE id = _id;
  PERFORM job_review(_id, 'approve');
  RETURN job_review(_id, 'publish');
END $function$;
REVOKE ALL ON FUNCTION public.job_publish_now(uuid, boolean, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.job_publish_now(uuid, boolean, boolean) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.job_create_employer(_name text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE _uid uuid := auth.uid(); _email text; _id uuid;
BEGIN
  SELECT lower(email) INTO _email FROM auth.users WHERE id = _uid AND email_confirmed_at IS NOT NULL;
  IF _email IS NULL THEN RAISE EXCEPTION 'Sign in with a confirmed email address first'; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('job_employer:' || _uid));
  UPDATE job_employer_users SET user_id = _uid WHERE email = _email AND user_id IS NULL;
  SELECT employer_id INTO _id FROM job_employer_users WHERE user_id = _uid ORDER BY created_at, employer_id LIMIT 1;
  IF _id IS NOT NULL THEN RETURN _id; END IF;
  IF _name IS NULL OR char_length(btrim(_name)) NOT BETWEEN 2 AND 160 THEN RAISE EXCEPTION 'Enter a company name (2–160 characters)'; END IF;
  INSERT INTO job_employers(name, created_by, invited) VALUES (btrim(_name), _uid, false) RETURNING id INTO _id;
  INSERT INTO job_employer_users(employer_id, email, user_id) VALUES (_id, _email, _uid);
  INSERT INTO job_credits(employer_id, edition, source, quantity, purchased, created_by) VALUES (_id, 'cy', 'pilot', 1, 1, _uid)
    ON CONFLICT (employer_id, edition) WHERE source = 'pilot' DO NOTHING;
  RETURN _id;
END $function$;

DROP INDEX public.job_credits_one_pilot;
