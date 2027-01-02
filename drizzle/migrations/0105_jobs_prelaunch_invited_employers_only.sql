ALTER TABLE public.job_employers ADD COLUMN invited boolean NOT NULL DEFAULT true;
COMMENT ON COLUMN public.job_employers.invited IS 'Set up by an admin: may see a country before its launch. False for companies that registered themselves.';

CREATE OR REPLACE FUNCTION public.job_visible(_edition text, _is_test boolean, _uid uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT job_is_admin(_uid)
    OR CASE WHEN _is_test THEN EXISTS (SELECT 1 FROM job_employer_users u JOIN job_employers e ON e.id = u.employer_id WHERE u.user_id = _uid AND e.is_test)
       ELSE (SELECT public_enabled FROM job_editions WHERE edition = _edition)
         OR EXISTS (SELECT 1 FROM job_employer_users u JOIN job_employers e ON e.id = u.employer_id WHERE u.user_id = _uid AND e.invited) END $$;

CREATE OR REPLACE FUNCTION public.job_my_access() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _email text;
BEGIN
  IF _uid IS NULL THEN RETURN jsonb_build_object('admin', false, 'employers', '[]'::jsonb); END IF;
  SELECT lower(email) INTO _email FROM auth.users WHERE id = _uid AND email_confirmed_at IS NOT NULL;
  UPDATE job_employer_users SET user_id = _uid WHERE email = _email AND user_id IS NULL;
  RETURN jsonb_build_object('admin', job_is_admin(_uid), 'employers', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', e.id, 'name', e.name, 'is_test', e.is_test, 'invited', e.invited) ORDER BY e.name), '[]')
    FROM job_employers e JOIN job_employer_users u ON u.employer_id = e.id WHERE u.user_id = _uid));
END $$;

CREATE OR REPLACE FUNCTION public.job_create_employer(_name text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _email text; _id uuid;
BEGIN
  SELECT lower(email) INTO _email FROM auth.users WHERE id = _uid AND email_confirmed_at IS NOT NULL;
  IF _email IS NULL THEN RAISE EXCEPTION 'Sign in with a confirmed email address first'; END IF;
  IF NOT EXISTS (SELECT 1 FROM job_editions WHERE public_enabled) THEN RAISE EXCEPTION 'Jobs is open to invited employers only for now'; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('job_employer:' || _uid));
  SELECT employer_id INTO _id FROM job_employer_users WHERE user_id = _uid LIMIT 1;
  IF _id IS NOT NULL THEN RETURN _id; END IF;
  INSERT INTO job_employers(name, created_by, invited) VALUES (btrim(_name), _uid, false) RETURNING id INTO _id;
  INSERT INTO job_employer_users(employer_id, email, user_id) VALUES (_id, _email, _uid);
  RETURN _id;
END $$;