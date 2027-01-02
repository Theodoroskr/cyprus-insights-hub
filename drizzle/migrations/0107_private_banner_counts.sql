CREATE TABLE public.banner_placement_stats (
  banner_id uuid PRIMARY KEY REFERENCES public.banner_placements(id) ON DELETE CASCADE,
  impressions integer NOT NULL DEFAULT 0,
  clicks integer NOT NULL DEFAULT 0
);
REVOKE ALL ON public.banner_placement_stats FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.banner_placement_stats TO authenticated;
GRANT ALL ON public.banner_placement_stats TO service_role;
ALTER TABLE public.banner_placement_stats ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can read banner counts" ON public.banner_placement_stats
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));

LOCK TABLE public.banner_placements IN SHARE ROW EXCLUSIVE MODE;
INSERT INTO public.banner_placement_stats (banner_id, impressions, clicks)
  SELECT id, impressions, clicks FROM public.banner_placements;
UPDATE public.banner_placements SET impressions = 0, clicks = 0 WHERE impressions <> 0 OR clicks <> 0;
ALTER TABLE public.banner_placements ADD CONSTRAINT banner_placements_counts_private CHECK (impressions = 0 AND clicks = 0);
COMMENT ON COLUMN public.banner_placements.impressions IS 'DEPRECATED: always 0; replaced by admin-only banner_placement_stats.impressions';
COMMENT ON COLUMN public.banner_placements.clicks IS 'DEPRECATED: always 0; replaced by admin-only banner_placement_stats.clicks';

CREATE OR REPLACE FUNCTION public.track_banner_visitor(_id uuid, _kind text, _viewer text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE _views int; _clicks int := 0; _bucket timestamptz := date_trunc('hour', now());
BEGIN
  IF _kind IS NULL OR _kind NOT IN ('impression','click') OR _viewer IS NULL OR _viewer !~ '^[a-f0-9]{64}$' THEN RETURN; END IF;
  -- Serialize eligibility and both counters for this banner (including click-before-view).
  PERFORM 1 FROM public.banner_placements WHERE id=_id AND is_active
    AND (starts_at IS NULL OR starts_at <= now()) AND (ends_at IS NULL OR ends_at > now()) FOR UPDATE;
  IF NOT FOUND THEN RETURN; END IF;
  INSERT INTO public.banner_track_events(banner_id,kind,viewer_hash,hour_bucket)
    VALUES (_id,'impression',_viewer,_bucket) ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS _views = ROW_COUNT;
  IF _kind='click' THEN
    INSERT INTO public.banner_track_events(banner_id,kind,viewer_hash,hour_bucket)
      VALUES (_id,'click',_viewer,_bucket) ON CONFLICT DO NOTHING;
    GET DIAGNOSTICS _clicks = ROW_COUNT;
  END IF;
  IF _views + _clicks > 0 THEN
    INSERT INTO public.banner_placement_stats AS s (banner_id, impressions, clicks) VALUES (_id, _views, _clicks)
      ON CONFLICT (banner_id) DO UPDATE SET impressions = s.impressions + EXCLUDED.impressions, clicks = s.clicks + EXCLUDED.clicks;
  END IF;
  DELETE FROM public.banner_track_events WHERE hour_bucket < now()-interval '2 days' AND random()<0.01;
END $function$;
REVOKE ALL ON FUNCTION public.track_banner_visitor(uuid,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.track_banner_visitor(uuid,text,text) TO service_role;