CREATE OR REPLACE FUNCTION public.track_banner_visitor(_id uuid, _kind text, _viewer text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _n int; _bucket timestamptz := date_trunc('hour', now());
BEGIN
  IF _kind IS NULL OR _kind NOT IN ('impression','click') OR _viewer IS NULL OR _viewer !~ '^[a-f0-9]{64}$' THEN RETURN; END IF;
  -- Serialize eligibility and both counters for this banner (including click-before-view).
  PERFORM 1 FROM public.banner_placements WHERE id=_id AND is_active
    AND (starts_at IS NULL OR starts_at <= now()) AND (ends_at IS NULL OR ends_at > now()) FOR UPDATE;
  IF NOT FOUND THEN RETURN; END IF;
  INSERT INTO public.banner_track_events(banner_id,kind,viewer_hash,hour_bucket)
    VALUES (_id,'impression',_viewer,_bucket) ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS _n = ROW_COUNT;
  IF _n > 0 THEN UPDATE public.banner_placements SET impressions=impressions+1 WHERE id=_id; END IF;
  IF _kind='click' THEN
    INSERT INTO public.banner_track_events(banner_id,kind,viewer_hash,hour_bucket)
      VALUES (_id,'click',_viewer,_bucket) ON CONFLICT DO NOTHING;
    GET DIAGNOSTICS _n = ROW_COUNT;
    IF _n > 0 THEN UPDATE public.banner_placements SET clicks=clicks+1 WHERE id=_id; END IF;
  END IF;
  DELETE FROM public.banner_track_events WHERE hour_bucket < now()-interval '2 days' AND random()<0.01;
END $$;
REVOKE ALL ON FUNCTION public.track_banner_visitor(uuid,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.track_banner_visitor(uuid,text,text) TO service_role;
-- Retain the old signature for pre-publish clients, but never count a proxy as a visitor.
CREATE OR REPLACE FUNCTION public.track_banner(_id uuid,_kind text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN RETURN; END $$;
COMMENT ON FUNCTION public.track_banner(uuid,text) IS 'Deprecated: old browser clients cannot distinguish visitors; publish the banner-track client.';