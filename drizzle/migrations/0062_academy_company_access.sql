ALTER TABLE public.academy_lessons ADD COLUMN IF NOT EXISTS preview_en text NOT NULL DEFAULT '';
ALTER TABLE public.academy_lessons ADD COLUMN IF NOT EXISTS preview_el text NOT NULL DEFAULT '';

CREATE OR REPLACE FUNCTION public.is_company_email(_email text)
RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT _email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
    AND lower(split_part(_email, '@', 2)) NOT IN (
      'gmail.com','googlemail.com','yahoo.com','yahoo.co.uk','yahoo.gr','ymail.com','hotmail.com','hotmail.co.uk','hotmail.gr','outlook.com','outlook.com.gr','live.com','msn.com',
      'icloud.com','me.com','mac.com','aol.com','gmx.com','gmx.de','gmx.net','web.de','mail.com','protonmail.com','proton.me','pm.me','zoho.com','yandex.com','yandex.ru','mail.ru',
      'cytanet.com.cy','primehome.com','otenet.gr','windowslive.com','tutanota.com','tuta.io','fastmail.com','hey.com','qq.com','163.com',
      'mailinator.com','guerrillamail.com','10minutemail.com','tempmail.com','temp-mail.org','yopmail.com','trashmail.com','sharklasers.com','getnada.com','dispostable.com','maildrop.cc','throwawaymail.com','emailondeck.com','mohmal.com'
    )
$$;

CREATE OR REPLACE FUNCTION public.has_company_access()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM auth.users u WHERE u.id = auth.uid() AND u.email_confirmed_at IS NOT NULL AND public.is_company_email(u.email))
$$;
REVOKE EXECUTE ON FUNCTION public.has_company_access() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_company_access() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.get_lesson_body(_lesson_id uuid)
RETURNS TABLE(body_en text, body_el text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT l.body_en, l.body_el FROM public.academy_lessons l JOIN public.academy_programmes p ON p.id = l.programme_id
  WHERE l.id = _lesson_id AND (
    public.has_role(auth.uid(), 'admin')
    OR (public.has_company_access()
        AND l.status = 'published' AND (l.publish_at IS NULL OR l.publish_at <= now())
        AND p.status = 'published' AND (p.publish_at IS NULL OR p.publish_at <= now()))
  )
$$;
REVOKE EXECUTE ON FUNCTION public.get_lesson_body(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_lesson_body(uuid) TO authenticated, service_role;

REVOKE SELECT ON public.academy_lessons FROM anon, authenticated;
GRANT SELECT (id, programme_id, slug, title_en, title_el, summary_en, summary_el, preview_en, preview_el, objectives_en, objectives_el, level, minutes, calculator, stat_codes, resource_url, status, publish_at, sort_order, updated_by, created_at, updated_at)
  ON public.academy_lessons TO anon, authenticated;
GRANT ALL ON public.academy_lessons TO service_role;