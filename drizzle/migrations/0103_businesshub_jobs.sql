-- ========== settings ==========
CREATE TABLE public.job_editions (
  edition text PRIMARY KEY CHECK (edition IN ('cy','gr')),
  public_enabled boolean NOT NULL DEFAULT false,
  latest_block_enabled boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.job_categories (
  slug text PRIMARY KEY CHECK (slug ~ '^[a-z0-9-]{2,60}$'),
  label_en text NOT NULL, label_el text NOT NULL,
  active boolean NOT NULL DEFAULT true, sort_order int NOT NULL DEFAULT 0
);
CREATE TABLE public.job_locations (
  edition text NOT NULL REFERENCES public.job_editions(edition),
  slug text NOT NULL CHECK (slug ~ '^[a-z0-9-]{2,60}$'),
  label_en text NOT NULL, label_el text NOT NULL,
  active boolean NOT NULL DEFAULT true, sort_order int NOT NULL DEFAULT 0,
  PRIMARY KEY (edition, slug)
);
CREATE TABLE public.job_products (
  edition text NOT NULL REFERENCES public.job_editions(edition),
  kind text NOT NULL CHECK (kind IN ('standard','featured','pack5')),
  quantity int NOT NULL CHECK (quantity > 0),
  price_cents int CHECK (price_cents BETWEEN 100 AND 10000000),
  active boolean NOT NULL DEFAULT false,
  PRIMARY KEY (edition, kind),
  CHECK (NOT active OR price_cents IS NOT NULL)
);

-- ========== employers ==========
CREATE TABLE public.job_employers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 2 AND 160),
  website text CHECK (website ~* '^https://[^[:space:]]+$' AND char_length(website) <= 300),
  directory_company_id uuid REFERENCES public.directory_companies(id) ON DELETE SET NULL,
  is_test boolean NOT NULL DEFAULT false,
  created_by uuid, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX job_employers_directory_idx ON public.job_employers(directory_company_id);
CREATE TABLE public.job_employer_users (
  employer_id uuid NOT NULL REFERENCES public.job_employers(id) ON DELETE CASCADE,
  email text NOT NULL CHECK (email = lower(email) AND email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  user_id uuid, created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (employer_id, email)
);
CREATE UNIQUE INDEX job_employer_users_user_idx ON public.job_employer_users(user_id, employer_id) WHERE user_id IS NOT NULL;
CREATE INDEX job_employer_users_email_idx ON public.job_employer_users(email);

CREATE TABLE public.job_credits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employer_id uuid NOT NULL REFERENCES public.job_employers(id) ON DELETE CASCADE,
  edition text NOT NULL REFERENCES public.job_editions(edition),
  source text NOT NULL CHECK (source IN ('pilot','purchase')),
  featured boolean NOT NULL DEFAULT false,
  quantity int NOT NULL CHECK (quantity >= 0), purchased int NOT NULL,
  order_id uuid UNIQUE REFERENCES public.mp_orders(id) ON DELETE SET NULL,
  expires_at timestamptz, created_by uuid, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX job_credits_employer_idx ON public.job_credits(employer_id, edition);
-- One free pilot listing per founding employer, whatever is clicked twice.
CREATE UNIQUE INDEX job_credits_one_pilot ON public.job_credits(employer_id) WHERE source = 'pilot';

-- ========== vacancies ==========
CREATE TABLE public.job_postings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE DEFAULT gen_random_uuid()::text,
  employer_id uuid NOT NULL REFERENCES public.job_employers(id) ON DELETE CASCADE,
  edition text NOT NULL REFERENCES public.job_editions(edition),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','pending_review','changes_requested','approved','published','closed','expired','rejected')),
  language text NOT NULL DEFAULT 'en' CHECK (language IN ('en','el')),
  title text NOT NULL DEFAULT '',
  category text REFERENCES public.job_categories(slug),
  location text, location_other text,
  work_arrangement text CHECK (work_arrangement IN ('onsite','hybrid','remote')),
  remote_eligibility text,
  employment_type text CHECK (employment_type IN ('full_time','part_time','contract','temporary','internship')),
  experience_level text CHECK (experience_level IN ('entry','mid','senior','lead')),
  description text NOT NULL DEFAULT '', responsibilities text NOT NULL DEFAULT '', requirements text NOT NULL DEFAULT '', benefits text,
  apply_url text, salary_min numeric(12,2), salary_max numeric(12,2),
  salary_currency text CHECK (salary_currency IN ('EUR','USD','GBP')), salary_period text CHECK (salary_period IN ('hour','day','month','year')),
  deadline date, logo_path text,
  featured boolean NOT NULL DEFAULT false,
  credit_id uuid REFERENCES public.job_credits(id),
  pending_revision jsonb, revision_status text CHECK (revision_status IN ('draft','pending_review','changes_requested')),
  editor_note text, company_checked boolean NOT NULL DEFAULT false, link_checked boolean NOT NULL DEFAULT false,
  staff_entered boolean NOT NULL DEFAULT false, is_test boolean NOT NULL DEFAULT false,
  submitted_at timestamptz, published_at timestamptz, expires_at timestamptz, closed_at timestamptz,
  created_by uuid, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (edition, location) REFERENCES public.job_locations(edition, slug)
);
CREATE INDEX job_postings_employer_idx ON public.job_postings(employer_id, created_at DESC);
CREATE INDEX job_postings_live_idx ON public.job_postings(edition, published_at DESC) WHERE status = 'published';
CREATE INDEX job_postings_credit_idx ON public.job_postings(credit_id);
CREATE INDEX job_postings_category_idx ON public.job_postings(category);
CREATE INDEX job_postings_location_idx ON public.job_postings(edition, location);
CREATE TRIGGER job_postings_touch BEFORE UPDATE ON public.job_postings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.job_contacts (
  job_id uuid PRIMARY KEY REFERENCES public.job_postings(id) ON DELETE CASCADE,
  email text NOT NULL CHECK (email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' AND char_length(email) <= 200)
);
CREATE TABLE public.job_status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES public.job_postings(id) ON DELETE CASCADE,
  from_status text, to_status text NOT NULL, action text NOT NULL, reason text,
  actor_id uuid, actor_role text NOT NULL CHECK (actor_role IN ('employer','editor','system')),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX job_status_history_job_idx ON public.job_status_history(job_id, created_at DESC);
CREATE TABLE public.job_events (
  job_id uuid NOT NULL REFERENCES public.job_postings(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('view','apply_click')),
  viewer text NOT NULL, day date NOT NULL DEFAULT (now() AT TIME ZONE 'Europe/Nicosia')::date,
  PRIMARY KEY (job_id, kind, day, viewer)
);
CREATE TABLE public.job_notices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES public.job_postings(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('submitted','changes_requested','published','rejected','expiring','expired','revision_published')),
  note text, status text NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting','sending','sent','skipped','failed')),
  error text, created_at timestamptz NOT NULL DEFAULT now(), sent_at timestamptz
);
CREATE INDEX job_notices_job_idx ON public.job_notices(job_id);
CREATE INDEX job_notices_waiting_idx ON public.job_notices(created_at) WHERE status = 'waiting';
CREATE TABLE public.job_article_blocks (
  article_id uuid PRIMARY KEY REFERENCES public.cna_articles(id) ON DELETE CASCADE,
  edition text NOT NULL REFERENCES public.job_editions(edition), created_at timestamptz NOT NULL DEFAULT now()
);

-- ========== access ==========
CREATE FUNCTION public.job_is_admin(_uid uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM user_roles WHERE user_id = _uid AND role = 'admin') $$;
CREATE FUNCTION public.job_my_employers() RETURNS SETOF uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT employer_id FROM job_employer_users WHERE user_id = auth.uid() $$;
REVOKE EXECUTE ON FUNCTION public.job_is_admin(uuid), public.job_my_employers() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.job_my_employers() TO authenticated, service_role;

GRANT SELECT ON public.job_editions, public.job_categories, public.job_locations, public.job_products, public.job_article_blocks TO anon, authenticated;
GRANT INSERT, UPDATE ON public.job_categories, public.job_locations TO authenticated;
GRANT UPDATE ON public.job_editions, public.job_products TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.job_article_blocks TO authenticated;
GRANT SELECT ON public.job_employers, public.job_employer_users, public.job_credits, public.job_postings, public.job_contacts, public.job_status_history TO authenticated;
GRANT INSERT, UPDATE ON public.job_employers TO authenticated;
GRANT INSERT, DELETE ON public.job_employer_users TO authenticated;
GRANT SELECT ON public.job_notices TO authenticated;
GRANT ALL ON public.job_editions, public.job_categories, public.job_locations, public.job_products, public.job_article_blocks, public.job_employers, public.job_employer_users,
  public.job_credits, public.job_postings, public.job_contacts, public.job_status_history, public.job_events, public.job_notices TO service_role;
ALTER TABLE public.job_editions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_article_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_employers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_employer_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_credits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_postings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_notices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "read job editions" ON public.job_editions FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admins switch job editions" ON public.job_editions FOR UPDATE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()),'admin'))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY "read job categories" ON public.job_categories FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admins add job categories" ON public.job_categories FOR INSERT TO authenticated WITH CHECK ((SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY "admins edit job categories" ON public.job_categories FOR UPDATE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY "read job locations" ON public.job_locations FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admins add job locations" ON public.job_locations FOR INSERT TO authenticated WITH CHECK ((SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY "admins edit job locations" ON public.job_locations FOR UPDATE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY "anon reads products on sale" ON public.job_products FOR SELECT TO anon USING (active);
CREATE POLICY "read products on sale or admin" ON public.job_products FOR SELECT TO authenticated USING (active OR (SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY "admins edit job products" ON public.job_products FOR UPDATE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY "read article job blocks" ON public.job_article_blocks FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admins add article job blocks" ON public.job_article_blocks FOR INSERT TO authenticated WITH CHECK ((SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY "admins edit article job blocks" ON public.job_article_blocks FOR UPDATE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY "admins remove article job blocks" ON public.job_article_blocks FOR DELETE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY "own employer or admin" ON public.job_employers FOR SELECT TO authenticated USING (id IN (SELECT public.job_my_employers()) OR (SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY "admins add employers" ON public.job_employers FOR INSERT TO authenticated WITH CHECK ((SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY "admins edit employers" ON public.job_employers FOR UPDATE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY "own colleagues or admin" ON public.job_employer_users FOR SELECT TO authenticated USING (employer_id IN (SELECT public.job_my_employers()) OR (SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY "admins add employer users" ON public.job_employer_users FOR INSERT TO authenticated WITH CHECK (user_id IS NULL AND (SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY "admins remove employer users" ON public.job_employer_users FOR DELETE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY "own credits or admin" ON public.job_credits FOR SELECT TO authenticated USING (employer_id IN (SELECT public.job_my_employers()) OR (SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY "own vacancies or admin" ON public.job_postings FOR SELECT TO authenticated USING (employer_id IN (SELECT public.job_my_employers()) OR (SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY "own contacts or admin" ON public.job_contacts FOR SELECT TO authenticated USING (job_id IN (SELECT id FROM public.job_postings));
CREATE POLICY "own history or admin" ON public.job_status_history FOR SELECT TO authenticated USING (job_id IN (SELECT id FROM public.job_postings));
CREATE POLICY "admins read notices" ON public.job_notices FOR SELECT TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()),'admin')));

-- The test mark is permanent: an employer and its vacancies keep it for good.
CREATE FUNCTION public.job_keep_test_mark() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.is_test IS DISTINCT FROM OLD.is_test THEN RAISE EXCEPTION 'The test mark cannot be changed'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER job_employers_test_mark BEFORE UPDATE ON public.job_employers FOR EACH ROW EXECUTE FUNCTION public.job_keep_test_mark();
CREATE TRIGGER job_postings_test_mark BEFORE UPDATE ON public.job_postings FOR EACH ROW EXECUTE FUNCTION public.job_keep_test_mark();

-- ========== helpers (not callable from outside) ==========
CREATE FUNCTION public.job_role(_employer uuid) RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE WHEN auth.uid() IS NULL THEN NULL
    WHEN EXISTS (SELECT 1 FROM job_employer_users WHERE employer_id = _employer AND user_id = auth.uid()) THEN 'employer'
    WHEN job_is_admin(auth.uid()) THEN 'editor' END $$;

CREATE FUNCTION public.job_log(_id uuid, _from text, _to text, _action text, _reason text, _role text) RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  INSERT INTO job_status_history(job_id, from_status, to_status, action, reason, actor_id, actor_role) VALUES (_id, _from, _to, _action, nullif(btrim(_reason),''), auth.uid(), _role) $$;

/* Who may see a live vacancy: visitors once the country is launched; before that, admins and invited employers. Test vacancies only admins and test employers. */
CREATE FUNCTION public.job_visible(_edition text, _is_test boolean, _uid uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT job_is_admin(_uid)
    OR CASE WHEN _is_test THEN EXISTS (SELECT 1 FROM job_employer_users u JOIN job_employers e ON e.id = u.employer_id WHERE u.user_id = _uid AND e.is_test)
       ELSE (SELECT public_enabled FROM job_editions WHERE edition = _edition) OR EXISTS (SELECT 1 FROM job_employer_users WHERE user_id = _uid) END $$;

CREATE FUNCTION public.job_state(p public.job_postings) RETURNS text LANGUAGE sql STABLE SET search_path = public AS $$
  SELECT CASE WHEN p.status = 'published' AND p.expires_at <= now() THEN 'expired' ELSE p.status END $$;

CREATE FUNCTION public.job_expiry(_published timestamptz, _deadline date) RETURNS timestamptz LANGUAGE sql STABLE SET search_path = public AS $$
  SELECT least(((_published AT TIME ZONE 'Europe/Nicosia') + interval '30 days') AT TIME ZONE 'Europe/Nicosia',
               ((_deadline + 1)::timestamp) AT TIME ZONE 'Europe/Nicosia') $$;

CREATE FUNCTION public.job_clean(_d jsonb) RETURNS jsonb LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT coalesce(jsonb_object_agg(k, CASE WHEN btrim(coalesce(v,'')) = '' THEN NULL ELSE btrim(v) END), '{}')
  FROM jsonb_each_text(_d) AS x(k, v)
  WHERE k = ANY (ARRAY['language','title','category','location','location_other','work_arrangement','remote_eligibility','employment_type','experience_level',
    'description','responsibilities','requirements','benefits','apply_url','salary_min','salary_max','salary_currency','salary_period','deadline','logo_path']) $$;

/* What still stops a vacancy from being submitted. Codes are worded for people in src/lib/jobs.ts, which mirrors these rules. */
CREATE FUNCTION public.job_problems(_edition text, _employer uuid, _d jsonb) RETURNS text[] LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE r text[] := '{}'; lo numeric := (_d->>'salary_min')::numeric; hi numeric := (_d->>'salary_max')::numeric;
BEGIN
  IF char_length(coalesce(_d->>'title','')) NOT BETWEEN 3 AND 120 THEN r := r || 'title'; END IF;
  IF coalesce(_d->>'language','') NOT IN ('en','el') THEN r := r || 'language'; END IF;
  IF NOT EXISTS (SELECT 1 FROM job_categories WHERE slug = _d->>'category' AND active) THEN r := r || 'category'; END IF;
  IF NOT EXISTS (SELECT 1 FROM job_locations WHERE edition = _edition AND slug = _d->>'location' AND active)
     OR (_d->>'location' = 'other' AND char_length(coalesce(_d->>'location_other','')) NOT BETWEEN 2 AND 80) THEN r := r || 'location'; END IF;
  IF coalesce(_d->>'work_arrangement','') NOT IN ('onsite','hybrid','remote') THEN r := r || 'work_arrangement'; END IF;
  IF _d->>'work_arrangement' = 'remote' AND char_length(coalesce(_d->>'remote_eligibility','')) NOT BETWEEN 2 AND 160 THEN r := r || 'remote_eligibility'; END IF;
  IF coalesce(_d->>'employment_type','') NOT IN ('full_time','part_time','contract','temporary','internship') THEN r := r || 'employment_type'; END IF;
  IF coalesce(_d->>'experience_level','') NOT IN ('entry','mid','senior','lead') THEN r := r || 'experience_level'; END IF;
  IF char_length(coalesce(_d->>'description','')) NOT BETWEEN 50 AND 8000 THEN r := r || 'description'; END IF;
  IF char_length(coalesce(_d->>'responsibilities','')) NOT BETWEEN 10 AND 6000 THEN r := r || 'responsibilities'; END IF;
  IF char_length(coalesce(_d->>'requirements','')) NOT BETWEEN 10 AND 6000 THEN r := r || 'requirements'; END IF;
  IF char_length(coalesce(_d->>'benefits','')) > 4000 THEN r := r || 'benefits'; END IF;
  IF coalesce(_d->>'apply_url','') !~* '^https://[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,24}(:443)?([/?#][^[:space:]<>"]*)?$' OR char_length(_d->>'apply_url') > 1000 THEN r := r || 'apply_url'; END IF;
  IF lo < 0 OR hi < 0 OR lo > hi OR ((lo IS NOT NULL OR hi IS NOT NULL) AND (coalesce(_d->>'salary_currency','') NOT IN ('EUR','USD','GBP') OR coalesce(_d->>'salary_period','') NOT IN ('hour','day','month','year'))) THEN r := r || 'salary'; END IF;
  IF (_d->>'deadline')::date < (now() AT TIME ZONE 'Europe/Nicosia')::date OR (_d->>'deadline')::date > (now() AT TIME ZONE 'Europe/Nicosia')::date + 366 THEN r := r || 'deadline'; END IF;
  IF _d->>'logo_path' IS NOT NULL AND _d->>'logo_path' !~ ('^' || _employer || '/[0-9a-f-]{36}\.(png|jpg|webp)$') THEN r := r || 'logo'; END IF;
  RETURN r;
END $$;

CREATE FUNCTION public.job_write(_id uuid, _d jsonb) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n job_postings;
BEGIN
  n := jsonb_populate_record(NULL::job_postings, _d);
  UPDATE job_postings SET language = coalesce(n.language,'en'), title = coalesce(left(n.title,200),''), category = n.category, location = n.location,
    location_other = CASE WHEN n.location = 'other' THEN left(n.location_other,80) END, work_arrangement = n.work_arrangement, remote_eligibility = CASE WHEN n.work_arrangement = 'remote' THEN left(n.remote_eligibility,160) END,
    employment_type = n.employment_type, experience_level = n.experience_level, description = coalesce(left(n.description,8000),''), responsibilities = coalesce(left(n.responsibilities,6000),''),
    requirements = coalesce(left(n.requirements,6000),''), benefits = left(n.benefits,4000), apply_url = left(n.apply_url,1000), salary_min = n.salary_min, salary_max = n.salary_max,
    salary_currency = n.salary_currency, salary_period = n.salary_period, deadline = n.deadline, logo_path = n.logo_path WHERE id = _id;
END $$;

CREATE FUNCTION public.job_notify(_id uuid, _kind text, _note text DEFAULT NULL) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p job_postings; t text;
BEGIN
  SELECT * INTO p FROM job_postings WHERE id = _id;
  t := CASE _kind WHEN 'submitted' THEN 'Vacancy sent for review' WHEN 'changes_requested' THEN 'Changes requested on your vacancy' WHEN 'published' THEN 'Your vacancy is published'
    WHEN 'revision_published' THEN 'Your vacancy edit is live' WHEN 'rejected' THEN 'Your vacancy was not accepted' WHEN 'expiring' THEN 'Your vacancy expires soon' ELSE 'Your vacancy has expired' END;
  INSERT INTO job_notices(job_id, kind, note) VALUES (_id, _kind, _note);
  INSERT INTO notifications(user_id, type, title, body, href)
  SELECT user_id, 'job_' || _kind, t, left(p.title,120), '/jobs/employer' FROM job_employer_users WHERE employer_id = p.employer_id AND user_id IS NOT NULL;
  IF _kind = 'submitted' THEN
    INSERT INTO notifications(user_id, type, title, body, href) SELECT user_id, 'job_review', 'Vacancy waiting for review', left(p.title,120), '/editorial?tab=jobs' FROM user_roles WHERE role = 'admin';
  END IF;
END $$;
REVOKE EXECUTE ON FUNCTION public.job_role(uuid), public.job_log(uuid,text,text,text,text,text), public.job_visible(text,boolean,uuid), public.job_state(public.job_postings), public.job_expiry(timestamptz,date),
  public.job_clean(jsonb), public.job_problems(text,uuid,jsonb), public.job_write(uuid,jsonb), public.job_notify(uuid,text,text), public.job_keep_test_mark() FROM PUBLIC, anon, authenticated;

-- ========== employer actions ==========
/* Turns an admin's invitation into access once the person signs in with that confirmed address. Returns the companies they can act for. */
CREATE FUNCTION public.job_my_access() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _email text;
BEGIN
  IF _uid IS NULL THEN RETURN jsonb_build_object('admin', false, 'employers', '[]'::jsonb); END IF;
  SELECT lower(email) INTO _email FROM auth.users WHERE id = _uid AND email_confirmed_at IS NOT NULL;
  UPDATE job_employer_users SET user_id = _uid WHERE email = _email AND user_id IS NULL;
  RETURN jsonb_build_object('admin', job_is_admin(_uid), 'employers', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', e.id, 'name', e.name, 'is_test', e.is_test) ORDER BY e.name), '[]')
    FROM job_employers e JOIN job_employer_users u ON u.employer_id = e.id WHERE u.user_id = _uid));
END $$;

/* After launch any confirmed account can set up its own company. Before launch only admins create employers. */
CREATE FUNCTION public.job_create_employer(_name text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _email text; _id uuid;
BEGIN
  SELECT lower(email) INTO _email FROM auth.users WHERE id = _uid AND email_confirmed_at IS NOT NULL;
  IF _email IS NULL THEN RAISE EXCEPTION 'Sign in with a confirmed email address first'; END IF;
  IF NOT EXISTS (SELECT 1 FROM job_editions WHERE public_enabled) THEN RAISE EXCEPTION 'Jobs is open to invited employers only for now'; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('job_employer:' || _uid));
  SELECT employer_id INTO _id FROM job_employer_users WHERE user_id = _uid LIMIT 1;
  IF _id IS NOT NULL THEN RETURN _id; END IF;
  INSERT INTO job_employers(name, created_by) VALUES (btrim(_name), _uid) RETURNING id INTO _id;
  INSERT INTO job_employer_users(employer_id, email, user_id) VALUES (_id, _email, _uid);
  RETURN _id;
END $$;

/* Saves a draft, or an edit of a live vacancy that waits for review while the approved version stays public. */
CREATE FUNCTION public.job_save(_id uuid, _employer uuid, _edition text, _data jsonb, _contact text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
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
END $$;

/* Sends a vacancy (or an edit of a live one) for review. The first submission reserves one credit; repeating it changes nothing. */
CREATE FUNCTION public.job_submit(_id uuid, _featured boolean DEFAULT false) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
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
    SELECT l.id INTO c FROM job_credits l WHERE l.employer_id = p.employer_id AND l.edition = p.edition AND l.featured = _featured
      AND (l.expires_at IS NULL OR l.expires_at > now()) AND l.quantity > (SELECT count(*) FROM job_postings x WHERE x.credit_id = l.id)
      ORDER BY l.expires_at NULLS LAST, l.created_at LIMIT 1;
    IF c IS NULL THEN RAISE EXCEPTION 'NO_CREDIT'; END IF;
  END IF;
  UPDATE job_postings SET status = 'pending_review', credit_id = c, featured = (SELECT featured FROM job_credits WHERE id = c), submitted_at = now(), editor_note = NULL, company_checked = false, link_checked = false WHERE id = _id;
  PERFORM job_log(_id, p.status, 'pending_review', 'submit', NULL, _role);
  PERFORM job_notify(_id, 'submitted');
  RETURN 'pending_review';
END $$;

/* Employer takes an unpublished vacancy (credit returned) or a waiting edit back. */
CREATE FUNCTION public.job_withdraw(_id uuid) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p job_postings; _role text;
BEGIN
  SELECT * INTO p FROM job_postings WHERE id = _id FOR UPDATE;
  _role := job_role(p.employer_id);
  IF p.id IS NULL OR _role IS NULL THEN RAISE EXCEPTION 'Not allowed'; END IF;
  IF p.status = 'draft' THEN RETURN 'draft'; END IF;
  IF p.status = 'published' THEN
    IF p.revision_status IS NOT NULL THEN
      UPDATE job_postings SET pending_revision = NULL, revision_status = NULL, editor_note = NULL WHERE id = _id;
      PERFORM job_log(_id, 'published', 'published', 'withdraw_edit', NULL, _role);
    END IF;
    RETURN 'published';
  END IF;
  IF p.status NOT IN ('pending_review','changes_requested','approved') THEN RAISE EXCEPTION 'This vacancy cannot be withdrawn now'; END IF;
  UPDATE job_postings SET status = 'draft', credit_id = NULL, featured = false, editor_note = NULL WHERE id = _id;
  PERFORM job_log(_id, p.status, 'draft', 'withdraw', NULL, _role);
  RETURN 'draft';
END $$;

CREATE FUNCTION public.job_close(_id uuid, _reason text DEFAULT NULL) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p job_postings; _role text;
BEGIN
  SELECT * INTO p FROM job_postings WHERE id = _id FOR UPDATE;
  _role := job_role(p.employer_id);
  IF p.id IS NULL OR _role IS NULL THEN RAISE EXCEPTION 'Not allowed'; END IF;
  IF p.status = 'closed' THEN RETURN 'closed'; END IF;
  IF job_state(p) <> 'published' THEN RAISE EXCEPTION 'Only a live vacancy can be closed'; END IF;
  UPDATE job_postings SET status = 'closed', closed_at = now(), pending_revision = NULL, revision_status = NULL WHERE id = _id;
  PERFORM job_log(_id, 'published', 'closed', 'close', _reason, _role);
  RETURN 'closed';
END $$;

CREATE FUNCTION public.job_duplicate(_id uuid, _edition text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p job_postings; n uuid; same boolean;
BEGIN
  SELECT * INTO p FROM job_postings WHERE id = _id;
  IF p.id IS NULL OR job_role(p.employer_id) IS NULL THEN RAISE EXCEPTION 'Not allowed'; END IF;
  same := p.edition = _edition;
  n := job_save(NULL, p.employer_id, _edition, (to_jsonb(p) - 'deadline') || CASE WHEN same THEN '{}'::jsonb ELSE '{"location":null,"location_other":null,"remote_eligibility":null}'::jsonb END,
    (SELECT email FROM job_contacts WHERE job_id = _id));
  RETURN n;
END $$;

CREATE FUNCTION public.job_delete_draft(_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p job_postings;
BEGIN
  SELECT * INTO p FROM job_postings WHERE id = _id FOR UPDATE;
  IF p.id IS NULL THEN RETURN; END IF;
  IF job_role(p.employer_id) IS NULL THEN RAISE EXCEPTION 'Not allowed'; END IF;
  IF p.status <> 'draft' THEN RAISE EXCEPTION 'Only a draft can be deleted'; END IF;
  DELETE FROM job_postings WHERE id = _id;
END $$;

-- ========== editor actions ==========
CREATE FUNCTION public.job_grant_pilot(_employer uuid, _edition text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c uuid;
BEGIN
  IF NOT coalesce(job_is_admin(auth.uid()), false) THEN RAISE EXCEPTION 'Editors only'; END IF;
  INSERT INTO job_credits(employer_id, edition, source, quantity, purchased, created_by) VALUES (_employer, _edition, 'pilot', 1, 1, auth.uid())
    ON CONFLICT (employer_id) WHERE source = 'pilot' DO NOTHING;
  SELECT id INTO c FROM job_credits WHERE employer_id = _employer AND source = 'pilot';
  IF (SELECT edition FROM job_credits WHERE id = c) <> _edition THEN RAISE EXCEPTION 'This employer already received its free listing in the other country'; END IF;
  RETURN c;
END $$;

CREATE FUNCTION public.job_check(_id uuid, _company boolean, _link boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT coalesce(job_is_admin(auth.uid()), false) THEN RAISE EXCEPTION 'Editors only'; END IF;
  UPDATE job_postings SET company_checked = _company, link_checked = _link WHERE id = _id AND (status IN ('pending_review','approved') OR revision_status = 'pending_review');
END $$;

CREATE FUNCTION public.job_slug(_title text, _id uuid) RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT coalesce(nullif(left(btrim(regexp_replace(translate(replace(replace(replace(replace(clipping_normalize(_title),'θ','th'),'χ','ch'),'ψ','ps'),'ξ','x'),'αβγδεζηικλμνοπρστυφω','avgdeziiklmnoprstyfo'),'[^a-z0-9]+','-','g'),'-'),70),'') || '-', '') || left(_id::text,8) $$;

/* One decision per call; repeating a finished decision returns the same answer without doing it again. */
CREATE FUNCTION public.job_review(_id uuid, _action text, _note text DEFAULT NULL) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p job_postings; note text := nullif(btrim(_note),''); bad text[]; cr job_credits;
BEGIN
  IF NOT coalesce(job_is_admin(auth.uid()), false) THEN RAISE EXCEPTION 'Editors only'; END IF;
  SELECT * INTO p FROM job_postings WHERE id = _id FOR UPDATE;
  IF p.id IS NULL THEN RAISE EXCEPTION 'Not found'; END IF;
  IF _action IN ('request_changes','reject','edit_changes') AND note IS NULL THEN RAISE EXCEPTION 'Add a note for the employer'; END IF;

  IF _action = 'request_changes' THEN
    IF p.status = 'changes_requested' THEN RETURN p.status; END IF;
    IF p.status NOT IN ('pending_review','approved') THEN RAISE EXCEPTION 'Changes cannot be requested now'; END IF;
    UPDATE job_postings SET status = 'changes_requested', editor_note = note WHERE id = _id;
    PERFORM job_log(_id, p.status, 'changes_requested', _action, note, 'editor'); PERFORM job_notify(_id, 'changes_requested', note);
    RETURN 'changes_requested';
  ELSIF _action = 'approve' THEN
    IF p.status = 'approved' THEN RETURN p.status; END IF;
    IF p.status <> 'pending_review' THEN RAISE EXCEPTION 'Only a vacancy in review can be approved'; END IF;
    IF NOT (p.company_checked AND p.link_checked) THEN RAISE EXCEPTION 'Confirm the company and the application link first'; END IF;
    UPDATE job_postings SET status = 'approved' WHERE id = _id;
    PERFORM job_log(_id, p.status, 'approved', _action, note, 'editor');
    RETURN 'approved';
  ELSIF _action = 'reject' THEN
    IF p.status = 'rejected' THEN RETURN p.status; END IF;
    IF p.status NOT IN ('pending_review','changes_requested','approved') THEN RAISE EXCEPTION 'This vacancy cannot be rejected now'; END IF;
    UPDATE job_postings SET status = 'rejected', credit_id = NULL, featured = false, editor_note = note WHERE id = _id;
    PERFORM job_log(_id, p.status, 'rejected', _action, note, 'editor'); PERFORM job_notify(_id, 'rejected', note);
    RETURN 'rejected';
  ELSIF _action = 'publish' THEN
    IF p.status = 'published' THEN RETURN p.status; END IF;
    IF p.status <> 'approved' THEN RAISE EXCEPTION 'Approve the vacancy before publishing it'; END IF;
    SELECT * INTO cr FROM job_credits WHERE id = p.credit_id FOR UPDATE;
    IF cr.id IS NULL OR cr.employer_id <> p.employer_id OR cr.edition <> p.edition THEN RAISE EXCEPTION 'No listing credit is reserved for this vacancy'; END IF;
    bad := job_problems(p.edition, p.employer_id, to_jsonb(p));
    IF bad <> '{}' THEN RAISE EXCEPTION 'PROBLEMS:%', array_to_string(bad, ','); END IF;
    UPDATE job_postings SET status = 'published', slug = job_slug(title, id), published_at = now(), expires_at = job_expiry(now(), deadline), editor_note = NULL WHERE id = _id;
    PERFORM job_log(_id, p.status, 'published', _action, note, 'editor'); PERFORM job_notify(_id, 'published');
    RETURN 'published';
  ELSIF _action IN ('approve_edit','edit_changes') THEN
    IF job_state(p) <> 'published' THEN RAISE EXCEPTION 'This vacancy is no longer live, so the edit no longer applies'; END IF;
    IF p.revision_status IS DISTINCT FROM 'pending_review' THEN RETURN 'published'; END IF;
    IF _action = 'edit_changes' THEN
      UPDATE job_postings SET revision_status = 'changes_requested', editor_note = note WHERE id = _id;
      PERFORM job_log(_id, 'published', 'published', _action, note, 'editor'); PERFORM job_notify(_id, 'changes_requested', note);
      RETURN 'published';
    END IF;
    bad := job_problems(p.edition, p.employer_id, p.pending_revision);
    IF bad <> '{}' THEN RAISE EXCEPTION 'PROBLEMS:%', array_to_string(bad, ','); END IF;
    PERFORM job_write(_id, p.pending_revision);
    UPDATE job_postings SET pending_revision = NULL, revision_status = NULL, editor_note = NULL, expires_at = job_expiry(published_at, deadline) WHERE id = _id;
    PERFORM job_log(_id, 'published', 'published', _action, note, 'editor'); PERFORM job_notify(_id, 'revision_published');
    RETURN 'published';
  END IF;
  RAISE EXCEPTION 'Unknown action';
END $$;

-- ========== reading ==========
CREATE FUNCTION public.job_card(p public.job_postings) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object('slug', p.slug, 'edition', p.edition, 'title', p.title, 'language', p.language, 'company', e.name, 'company_slug', d.slug, 'logo_path', p.logo_path,
    'category', p.category, 'location', p.location, 'location_other', p.location_other, 'work_arrangement', p.work_arrangement, 'remote_eligibility', p.remote_eligibility,
    'employment_type', p.employment_type, 'experience_level', p.experience_level, 'salary_min', p.salary_min, 'salary_max', p.salary_max, 'salary_currency', p.salary_currency, 'salary_period', p.salary_period,
    'published_at', p.published_at, 'deadline', p.deadline, 'featured', p.featured, 'is_test', p.is_test)
  FROM job_employers e LEFT JOIN directory_companies d ON d.id = e.directory_company_id WHERE e.id = p.employer_id $$;

CREATE FUNCTION public.job_search(_edition text, _q text DEFAULT NULL, _location text DEFAULT NULL, _category text DEFAULT NULL, _level text DEFAULT NULL, _type text DEFAULT NULL, _arrangement text DEFAULT NULL,
  _company uuid DEFAULT NULL, _limit int DEFAULT 20, _offset int DEFAULT 0) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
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
      AND NOT EXISTS (SELECT 1 FROM unnest(words) w WHERE w <> '' AND strpos(clipping_normalize(concat_ws(' ', p.title, e.name, p.description, p.responsibilities, p.requirements, c.label_en, c.label_el, l.label_en, l.label_el, p.location_other)), w) = 0)
  ), plain AS (SELECT * FROM hits WHERE NOT featured)
  SELECT jsonb_build_object('total', (SELECT count(*) FROM hits), 'plain_total', (SELECT count(*) FROM plain),
    'featured', (SELECT coalesce(jsonb_agg(job_card(x.j) ORDER BY x.published_at DESC, x.id), '[]') FROM (SELECT * FROM hits WHERE featured ORDER BY published_at DESC, id LIMIT 50) x),
    'jobs', (SELECT coalesce(jsonb_agg(job_card(x.j) ORDER BY x.published_at DESC, x.id), '[]') FROM (SELECT * FROM plain ORDER BY published_at DESC, id LIMIT least(greatest(_limit,1),100) OFFSET greatest(_offset,0)) x)) INTO r;
  RETURN r;
END $$;

/* A published, closed or expired vacancy by its address; null when this reader may not see it. Never includes the private contact or the application address. */
CREATE FUNCTION public.job_public(_edition text, _slug text) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT job_card(p) || jsonb_build_object('status', job_state(p), 'description', p.description, 'responsibilities', p.responsibilities, 'requirements', p.requirements, 'benefits', p.benefits,
    'expires_at', p.expires_at, 'company_website', e.website, 'apply_host', substring(p.apply_url from '^https?://([^/?#:]+)'), 'public', (NOT p.is_test AND d.public_enabled))
  FROM job_postings p JOIN job_employers e ON e.id = p.employer_id JOIN job_editions d ON d.edition = p.edition
  WHERE p.slug = _slug AND p.edition = _edition AND p.published_at IS NOT NULL AND p.status IN ('published','closed','expired') AND job_visible(p.edition, p.is_test, auth.uid()) $$;

CREATE FUNCTION public.job_metrics() RETURNS TABLE(job_id uuid, views bigint, apply_clicks bigint) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p.id, count(*) FILTER (WHERE e.kind = 'view'), count(*) FILTER (WHERE e.kind = 'apply_click')
  FROM job_postings p JOIN job_events e ON e.job_id = p.id
  WHERE p.employer_id IN (SELECT job_my_employers()) OR job_is_admin(auth.uid()) GROUP BY p.id $$;

CREATE FUNCTION public.job_totals(_test boolean DEFAULT false) RETURNS TABLE(edition text, active_jobs bigint, employers bigint, views bigint, apply_clicks bigint, paid_postings bigint, repeat_paid_employers bigint)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT coalesce(job_is_admin(auth.uid()), false) THEN RAISE EXCEPTION 'Editors only'; END IF;
  RETURN QUERY SELECT d.edition,
    (SELECT count(*) FROM job_postings p WHERE p.edition = d.edition AND p.is_test = _test AND p.status = 'published' AND p.expires_at > now()),
    (SELECT count(DISTINCT p.employer_id) FROM job_postings p WHERE p.edition = d.edition AND p.is_test = _test AND p.published_at IS NOT NULL),
    (SELECT count(*) FROM job_events e JOIN job_postings p ON p.id = e.job_id WHERE p.edition = d.edition AND p.is_test = _test AND e.kind = 'view'),
    (SELECT count(*) FROM job_events e JOIN job_postings p ON p.id = e.job_id WHERE p.edition = d.edition AND p.is_test = _test AND e.kind = 'apply_click'),
    (SELECT count(*) FROM job_postings p JOIN job_credits c ON c.id = p.credit_id WHERE p.edition = d.edition AND p.is_test = _test AND p.published_at IS NOT NULL AND c.source = 'purchase'),
    (SELECT count(*) FROM (SELECT p.employer_id FROM job_postings p JOIN job_credits c ON c.id = p.credit_id WHERE p.edition = d.edition AND p.is_test = _test AND p.published_at IS NOT NULL AND c.source = 'purchase' GROUP BY 1 HAVING count(*) > 1) z)
  FROM job_editions d ORDER BY d.edition;
END $$;

-- ========== service only ==========
/* Records a view or outbound Apply click on a live vacancy and hands back where to send the candidate. */
CREATE FUNCTION public.job_track(_edition text, _slug text, _kind text, _viewer text, _uid uuid) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p job_postings;
BEGIN
  SELECT * INTO p FROM job_postings WHERE slug = _slug AND edition = _edition;
  IF p.id IS NULL OR job_state(p) <> 'published' OR NOT coalesce(job_visible(p.edition, p.is_test, _uid), false) THEN RETURN NULL; END IF;
  IF _viewer ~ '^[0-9a-f]{64}$' THEN INSERT INTO job_events(job_id, kind, viewer) VALUES (p.id, _kind, _viewer) ON CONFLICT DO NOTHING; END IF;
  RETURN p.apply_url;
END $$;

/* Daily: records expiry and warns three days ahead. Visibility never waits for this. */
CREATE FUNCTION public.job_daily() RETURNS int LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r record; n int := 0;
BEGIN
  FOR r IN SELECT id FROM job_postings WHERE status = 'published' AND expires_at <= now() FOR UPDATE LOOP
    UPDATE job_postings SET status = 'expired', pending_revision = NULL, revision_status = NULL WHERE id = r.id;
    PERFORM job_log(r.id, 'published', 'expired', 'expire', NULL, 'system'); PERFORM job_notify(r.id, 'expired'); n := n + 1;
  END LOOP;
  FOR r IN SELECT p.id FROM job_postings p WHERE p.status = 'published' AND p.expires_at BETWEEN now() AND now() + interval '3 days' AND p.published_at < now() - interval '1 day'
    AND NOT EXISTS (SELECT 1 FROM job_notices x WHERE x.job_id = p.id AND x.kind = 'expiring') LOOP
    PERFORM job_notify(r.id, 'expiring');
  END LOOP;
  RETURN n;
END $$;

/* Claims waiting emails so two runs never send the same one. */
CREATE FUNCTION public.job_claim_notices(_limit int DEFAULT 20) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r jsonb;
BEGIN
  WITH c AS (UPDATE job_notices SET status = 'sending' WHERE id IN (SELECT id FROM job_notices WHERE status = 'waiting' ORDER BY created_at LIMIT _limit FOR UPDATE SKIP LOCKED) RETURNING *)
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'kind', c.kind, 'note', c.note, 'title', p.title, 'edition', p.edition, 'language', p.language, 'slug', p.slug, 'is_test', p.is_test, 'expires_at', p.expires_at,
    'recipients', coalesce((SELECT jsonb_agg(u.email) FROM job_employer_users m JOIN auth.users u ON u.id = m.user_id WHERE m.employer_id = p.employer_id AND u.email_confirmed_at IS NOT NULL),
      CASE WHEN p.staff_entered THEN (SELECT jsonb_build_array(email) FROM job_contacts WHERE job_id = p.id) END, '[]'::jsonb))), '[]') INTO r
  FROM c JOIN job_postings p ON p.id = c.job_id;
  RETURN r;
END $$;

-- ========== marketplace ==========
ALTER TABLE public.mp_orders DROP CONSTRAINT mp_orders_kind_check;
ALTER TABLE public.mp_orders ADD CONSTRAINT mp_orders_kind_check CHECK (kind IN ('credits','banner','jobs'));
ALTER TABLE public.mp_orders ADD COLUMN job_employer_id uuid REFERENCES public.job_employers(id) ON DELETE SET NULL, ADD COLUMN job_edition text, ADD COLUMN job_kind text, ADD COLUMN job_quantity int;
CREATE INDEX mp_orders_job_employer_idx ON public.mp_orders(job_employer_id);

CREATE OR REPLACE FUNCTION public.mp_fulfill_order(p_order uuid) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
declare o public.mp_orders; pk public.mp_article_packages; b record; taken int; cap int;
begin
  perform pg_advisory_xact_lock(hashtext('mp_banner_inventory'));
  select * into o from public.mp_orders where id = p_order for update;
  if o.id is null then raise exception 'Order not found'; end if;
  -- A late or repeated success event must not revive a reversed order.
  if o.status in ('paid','refunded','disputed') then return 'already'; end if;
  if o.kind = 'credits' then
    select * into pk from public.mp_article_packages where price_id = o.price_id;
    insert into public.mp_credit_lots (user_id, order_id, credits, purchased_credits, expires_at, environment)
    values (o.user_id, o.id, pk.credits, pk.credits, now() + make_interval(days => pk.valid_days), o.environment)
    on conflict (order_id) do nothing;
  elsif o.kind = 'jobs' then
    insert into public.job_credits (employer_id, edition, source, featured, quantity, purchased, order_id, expires_at, created_by)
    values (o.job_employer_id, o.job_edition, 'purchase', o.job_kind = 'featured', o.job_quantity, o.job_quantity, o.id, now() + interval '12 months', o.user_id)
    on conflict (order_id) do nothing;
  else
    for b in select * from public.mp_banner_bookings where order_id = o.id loop
      select capacity into cap from public.mp_banner_placements where id = b.placement_id;
      select count(*) into taken from public.mp_banner_bookings x where x.id <> b.id and x.placement_id=b.placement_id and x.edition=b.edition
        and x.slot_id=b.slot_id and x.month=b.month and (x.status in ('confirmed','flagged') or (x.status='hold' and x.hold_expires_at > now()));
      update public.mp_banner_bookings set status = case when taken >= cap then 'flagged' else 'confirmed' end, hold_expires_at = null where id = b.id;
    end loop;
  end if;
  update public.mp_orders set status='paid', paid_at=now() where id = o.id;
  return 'paid';
end $function$;

/* A refund or dispute takes listing credits back; waiting vacancies beyond what is left return to the employer. Live ones stay for an editor to decide. */
CREATE FUNCTION public.job_sync_credit_reversal(p_orders uuid[], p_charged bigint, p_refunded bigint, p_disputed boolean) RETURNS int LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o mp_orders; l job_credits; total bigint; net numeric; m uuid; share numeric; left_q int; used int; r record; st text; n int := 0;
BEGIN
  IF coalesce(p_charged,0) <= 0 OR p_refunded IS NULL OR p_refunded < 0 OR p_disputed IS NULL THEN RAISE EXCEPTION 'Invalid payment totals'; END IF;
  SELECT sum(amount_cents) INTO total FROM mp_orders WHERE id = ANY(p_orders);
  net := p_refunded::numeric * total / p_charged;
  IF p_refunded > 0 AND p_refunded < p_charged THEN SELECT id INTO m FROM mp_orders WHERE id = ANY(p_orders) AND abs(amount_cents - net) <= 1 ORDER BY created_at, id LIMIT 1; END IF;
  FOR o IN SELECT * FROM mp_orders WHERE id = ANY(p_orders) AND kind = 'jobs' ORDER BY id FOR UPDATE LOOP
    PERFORM pg_advisory_xact_lock(hashtext('job_credits:' || o.job_employer_id));
    SELECT * INTO l FROM job_credits WHERE order_id = o.id FOR UPDATE;
    IF l.id IS NULL THEN CONTINUE; END IF;
    share := CASE WHEN p_disputed OR p_refunded >= p_charged THEN 1 WHEN m IS NOT NULL THEN CASE WHEN m = o.id THEN 1 ELSE 0 END ELSE p_refunded::numeric / p_charged END;
    left_q := greatest(0, l.purchased - round(l.purchased * share)::int);
    st := CASE WHEN p_disputed THEN 'disputed' WHEN share = 1 THEN 'refunded' ELSE 'paid' END;
    IF left_q = l.quantity AND st = o.status THEN CONTINUE; END IF;
    UPDATE job_credits SET quantity = left_q WHERE id = l.id;
    UPDATE mp_orders SET status = st WHERE id = o.id; n := n + 1;
    SELECT count(*) INTO used FROM job_postings WHERE credit_id = l.id;
    FOR r IN SELECT id, status FROM job_postings WHERE credit_id = l.id AND published_at IS NULL ORDER BY submitted_at DESC, id LIMIT greatest(used - left_q, 0) LOOP
      UPDATE job_postings SET status = 'changes_requested', credit_id = NULL, featured = false, editor_note = 'The payment for this listing was refunded or disputed. Submit it again with another listing credit.' WHERE id = r.id;
      PERFORM job_log(r.id, r.status, 'changes_requested', 'refund', 'Payment refunded or disputed', 'system');
    END LOOP;
    INSERT INTO notifications(user_id, type, title, body, href) SELECT user_id, 'job_reversal', 'Job listing credits changed after a refund or dispute', o.description || ': ' || left_q || ' of ' || l.purchased || ' remain', '/editorial?tab=jobs' FROM user_roles WHERE role = 'admin';
  END LOOP;
  RETURN n;
END $$;

REVOKE EXECUTE ON FUNCTION public.job_my_access(), public.job_create_employer(text), public.job_save(uuid,uuid,text,jsonb,text), public.job_submit(uuid,boolean), public.job_withdraw(uuid), public.job_close(uuid,text), public.job_duplicate(uuid,text),
  public.job_delete_draft(uuid), public.job_grant_pilot(uuid,text), public.job_check(uuid,boolean,boolean), public.job_review(uuid,text,text), public.job_metrics(), public.job_totals(boolean), public.job_slug(text,uuid), public.job_card(public.job_postings),
  public.job_track(text,text,text,text,uuid), public.job_daily(), public.job_claim_notices(int), public.job_sync_credit_reversal(uuid[],bigint,bigint,boolean),
  public.job_search(text,text,text,text,text,text,text,uuid,int,int), public.job_public(text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.job_my_access(), public.job_create_employer(text), public.job_save(uuid,uuid,text,jsonb,text), public.job_submit(uuid,boolean), public.job_withdraw(uuid), public.job_close(uuid,text), public.job_duplicate(uuid,text),
  public.job_delete_draft(uuid), public.job_grant_pilot(uuid,text), public.job_check(uuid,boolean,boolean), public.job_review(uuid,text,text), public.job_metrics(), public.job_totals(boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.job_search(text,text,text,text,text,text,text,uuid,int,int), public.job_public(text,text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.job_track(text,text,text,text,uuid), public.job_daily(), public.job_claim_notices(int), public.job_sync_credit_reversal(uuid[],bigint,bigint,boolean) TO service_role;

-- Logos: employers write only inside their own company folder.
CREATE POLICY "employers upload job logos" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'job-logos' AND ((storage.foldername(name))[1] IN (SELECT public.job_my_employers()::text) OR public.has_role(auth.uid(),'admin')));

-- ========== starting rows ==========
INSERT INTO public.job_editions(edition) VALUES ('cy'),('gr');
INSERT INTO public.job_categories(slug,label_en,label_el,sort_order) VALUES
 ('accounting-audit','Accounting & Audit','Λογιστική & Έλεγχος',1),('finance','Finance','Χρηματοοικονομικά',2),('aml-compliance','AML & Compliance','AML & Συμμόρφωση',3),
 ('risk','Risk','Διαχείριση Κινδύνου',4),('fintech-payments','Fintech & Payments','Fintech & Πληρωμές',5),('technology','Technology','Τεχνολογία',6);
INSERT INTO public.job_locations(edition,slug,label_en,label_el,sort_order) VALUES
 ('cy','nicosia','Nicosia','Λευκωσία',1),('cy','limassol','Limassol','Λεμεσός',2),('cy','larnaca','Larnaca','Λάρνακα',3),('cy','paphos','Paphos','Πάφος',4),('cy','famagusta','Famagusta district','Επαρχία Αμμοχώστου',5),('cy','other','Other location','Άλλη τοποθεσία',99),
 ('gr','athens','Athens','Αθήνα',1),('gr','thessaloniki','Thessaloniki','Θεσσαλονίκη',2),('gr','piraeus','Piraeus','Πειραιάς',3),('gr','patras','Patras','Πάτρα',4),('gr','heraklion','Heraklion','Ηράκλειο',5),('gr','larissa','Larissa','Λάρισα',6),('gr','other','Other location','Άλλη τοποθεσία',99);
INSERT INTO public.job_products(edition,kind,quantity) VALUES ('cy','standard',1),('cy','featured',1),('cy','pack5',5),('gr','standard',1),('gr','featured',1),('gr','pack5',5);
