REVOKE SELECT ON public.directory_companies FROM anon, authenticated;
GRANT SELECT (id,company_name,registration_no,organisation_status,organisation_type,organisation_sub_type,nace_code,activity_description,city,city_slug,map_lat,map_lng,created_at,slug,cysec_licensed,cysec_license_type,cysec_license_number,cysec_status,cbc_supervised,icpac_registered,bar_member,cifa_member,regulatory_flags_updated_at,name_key,cbc_license_type,cbc_license_number,cbc_status,nace21_code,nace21_description,cystat_register_date) ON public.directory_companies TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_company_private(_id uuid)
RETURNS TABLE(address text, registration_date date)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT d.address, d.registration_date::date FROM public.directory_companies d
  WHERE d.id = _id AND public.has_premium_access()
$$;
REVOKE EXECUTE ON FUNCTION public.get_company_private(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_company_private(uuid) TO authenticated;