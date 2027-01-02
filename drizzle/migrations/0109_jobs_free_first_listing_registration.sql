CREATE OR REPLACE FUNCTION public.job_create_employer(_name text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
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
    ON CONFLICT (employer_id) WHERE source = 'pilot' DO NOTHING;
  RETURN _id;
END $$;
REVOKE ALL ON FUNCTION public.job_create_employer(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.job_create_employer(text) TO authenticated;