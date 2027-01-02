ALTER POLICY "Admins can read banner counts" ON public.banner_placement_stats
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));