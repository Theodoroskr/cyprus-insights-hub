CREATE TABLE public.registrar_addresses (
  address_seq_no text PRIMARY KEY,
  city text,
  seen_run uuid NOT NULL
);
GRANT SELECT ON public.registrar_addresses TO authenticated;
GRANT ALL ON public.registrar_addresses TO service_role;
ALTER TABLE public.registrar_addresses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read registrar addresses" ON public.registrar_addresses FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE TABLE public.registrar_companies (
  registration_no text PRIMARY KEY,
  reg_num bigint NOT NULL,
  company_name text NOT NULL,
  status text NOT NULL,
  status_source text NOT NULL,
  sub_type text,
  registration_date date,
  status_date date,
  address_seq_no text,
  seen_run uuid NOT NULL
);
CREATE INDEX registrar_companies_reg_num_idx ON public.registrar_companies (reg_num);
GRANT SELECT ON public.registrar_companies TO authenticated;
GRANT ALL ON public.registrar_companies TO service_role;
ALTER TABLE public.registrar_companies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read registrar companies" ON public.registrar_companies FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE TABLE public.registrar_import_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  started_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  status text NOT NULL DEFAULT 'running',
  phase text NOT NULL DEFAULT 'addresses',
  byte_offset bigint NOT NULL DEFAULT 0,
  companies_modified text,
  companies_size bigint,
  addresses_modified text,
  addresses_size bigint,
  staged_addresses integer NOT NULL DEFAULT 0,
  staged_companies integer NOT NULL DEFAULT 0,
  skipped_rows integer NOT NULL DEFAULT 0,
  unknown_statuses integer NOT NULL DEFAULT 0,
  apply_cursor bigint NOT NULL DEFAULT 0,
  added integer NOT NULL DEFAULT 0,
  status_changed integer NOT NULL DEFAULT 0,
  cities_filled integer NOT NULL DEFAULT 0,
  error text
);
CREATE INDEX registrar_import_runs_started_idx ON public.registrar_import_runs (started_at DESC);
GRANT SELECT ON public.registrar_import_runs TO authenticated;
GRANT ALL ON public.registrar_import_runs TO service_role;
ALTER TABLE public.registrar_import_runs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read registrar import runs" ON public.registrar_import_runs FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

-- Copies one slice of the staged register (registration numbers above _after) into the directory.
CREATE OR REPLACE FUNCTION public.apply_company_register(_run uuid, _after bigint, _limit integer)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _last bigint;
  _added integer := 0;
  _status integer := 0;
  _cities integer := 0;
BEGIN
  SELECT max(reg_num) INTO _last FROM (
    SELECT reg_num FROM registrar_companies WHERE reg_num > _after AND seen_run = _run ORDER BY reg_num LIMIT greatest(_limit, 1)
  ) s;
  IF _last IS NULL THEN
    RETURN jsonb_build_object('done', true, 'last', _after, 'added', 0, 'status_changed', 0, 'cities_filled', 0);
  END IF;

  UPDATE directory_companies d SET organisation_status = r.status
  FROM registrar_companies r
  WHERE r.reg_num > _after AND r.reg_num <= _last AND r.seen_run = _run
    AND d.registration_no = r.registration_no AND d.organisation_type = 'Company'
    AND d.organisation_status IS DISTINCT FROM r.status;
  GET DIAGNOSTICS _status = ROW_COUNT;

  UPDATE directory_companies d SET city = a.city, city_slug = lower(a.city)
  FROM registrar_companies r JOIN registrar_addresses a ON a.address_seq_no = r.address_seq_no
  WHERE r.reg_num > _after AND r.reg_num <= _last AND r.seen_run = _run
    AND d.registration_no = r.registration_no AND d.organisation_type = 'Company'
    AND d.city IS NULL AND a.city IS NOT NULL;
  GET DIAGNOSTICS _cities = ROW_COUNT;

  INSERT INTO directory_companies (company_name, registration_no, organisation_status, registration_date, organisation_type, organisation_sub_type, city, city_slug)
  SELECT r.company_name, r.registration_no, r.status, r.registration_date, 'Company', r.sub_type, a.city, lower(a.city)
  FROM registrar_companies r LEFT JOIN registrar_addresses a ON a.address_seq_no = r.address_seq_no
  WHERE r.reg_num > _after AND r.reg_num <= _last AND r.seen_run = _run
    AND r.status IN ('Active', 'Reminder Letter Sent')
    AND NOT EXISTS (SELECT 1 FROM directory_companies d WHERE d.registration_no = r.registration_no)
  ORDER BY r.reg_num;
  GET DIAGNOSTICS _added = ROW_COUNT;

  RETURN jsonb_build_object('done', false, 'last', _last, 'added', _added, 'status_changed', _status, 'cities_filled', _cities);
END $$;
REVOKE EXECUTE ON FUNCTION public.apply_company_register(uuid, bigint, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_company_register(uuid, bigint, integer) TO service_role;