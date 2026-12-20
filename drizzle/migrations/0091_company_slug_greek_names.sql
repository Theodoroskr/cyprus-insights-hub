CREATE OR REPLACE FUNCTION public.generate_company_slug(company_name text, city text)
 RETURNS text
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO 'public'
AS $function$
DECLARE
  base_slug text;
BEGIN
  base_slug := lower(trim(COALESCE(company_name, '') || ' ' || COALESCE(city, '')));
  -- Greek names are written in Latin letters so the address stays readable.
  base_slug := replace(replace(replace(replace(base_slug, 'ου', 'ou'), 'θ', 'th'), 'χ', 'ch'), 'ψ', 'ps');
  base_slug := translate(base_slug, 'αάβγδεέζηήιίϊΐκλμνξοόπρσςτυύϋΰφωώ', 'aavgdeeziiiiiiklmnxooprsstyyyyfoo');
  base_slug := regexp_replace(base_slug, '[^a-z0-9]+', '-', 'g');
  base_slug := regexp_replace(base_slug, '^-+|-+$', '', 'g');
  base_slug := left(base_slug, 120);
  RETURN base_slug;
END;
$function$;

CREATE OR REPLACE FUNCTION public.set_directory_company_slug()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
DECLARE
  base_slug text;
  final_slug text;
  counter int := 0;
BEGIN
  IF NEW.slug IS NULL OR NEW.slug = '' THEN
    base_slug := public.generate_company_slug(NEW.company_name, NEW.city);
    IF base_slug IS NULL OR base_slug = '' THEN
      base_slug := 'company-' || COALESCE(NULLIF(regexp_replace(COALESCE(NEW.registration_no, ''), '[^0-9a-zA-Z]+', '', 'g'), ''), substr(md5(COALESCE(NEW.company_name, '')), 1, 8));
    END IF;
    final_slug := base_slug;
    LOOP
      EXIT WHEN NOT EXISTS (SELECT 1 FROM public.directory_companies WHERE slug = final_slug AND id != NEW.id);
      counter := counter + 1;
      final_slug := base_slug || '-' || counter;
    END LOOP;
    NEW.slug := final_slug;
  END IF;
  RETURN NEW;
END;
$function$;