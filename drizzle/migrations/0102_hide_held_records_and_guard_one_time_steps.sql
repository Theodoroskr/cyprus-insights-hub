-- Held stories are not public
ALTER POLICY "Anyone can view published articles" ON public.cna_articles
  USING (status = 'published'::public.article_status AND (published_at IS NULL OR published_at <= now()) AND quality_flag IS NULL);

-- An editor publishing a held draft is the release decision
CREATE OR REPLACE FUNCTION public.release_held_article() RETURNS trigger
LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF public.has_role(auth.uid(), 'admin') THEN NEW.quality_flag := NULL; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER release_held_article BEFORE UPDATE OF status ON public.cna_articles
  FOR EACH ROW WHEN (OLD.status <> 'published' AND NEW.status = 'published' AND OLD.quality_flag IS NOT NULL)
  EXECUTE FUNCTION public.release_held_article();

CREATE OR REPLACE FUNCTION public.get_most_read_articles(_limit integer DEFAULT 5)
 RETURNS TABLE(article_id uuid, title text, vertical text, image_url text, view_count bigint)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  WITH fresh AS (
    SELECT a.id, a.title, a.vertical::text AS vertical, a.image_url, a.published_at,
           split_part(coalesce(a.source_id, a.id::text), ':', 1) AS publisher
    FROM cna_articles a
    WHERE a.status = 'published' AND a.published_at >= now() - interval '7 days' AND a.published_at <= now()
      AND a.quality_flag IS NULL AND a.edition @> '{cy}'
  ), scored AS (
    SELECT f.*, coalesce(sum(power(0.5, extract(epoch FROM now() - v.created_at) / 21600.0)), 0) AS score,
           count(v.id) AS views
    FROM fresh f LEFT JOIN article_views v ON v.article_id = f.id AND v.created_at >= now() - interval '48 hours'
    GROUP BY f.id, f.title, f.vertical, f.image_url, f.published_at, f.publisher
  ), ranked AS (
    SELECT s.*, row_number() OVER (PARTITION BY s.publisher ORDER BY s.score DESC, s.published_at DESC) AS pub_rank
    FROM scored s
  )
  SELECT id, title, vertical, image_url, views
  FROM ranked WHERE pub_rank <= 2
  ORDER BY (score > 0) DESC, score DESC, published_at DESC
  LIMIT _limit;
$function$;

-- Approved venue media follows its venue's own visibility
ALTER POLICY "public sees approved media" ON public.venue_media
  USING (
    user_id = auth.uid()
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
    OR (status = 'approved' AND EXISTS (
      SELECT 1 FROM public.tour_listings l
      WHERE l.id = venue_media.listing_id AND l.status = 'published' AND l.last_verified_at IS NOT NULL
        AND (l.source_url IS NOT NULL OR l.official_url IS NOT NULL)))
  );

-- Compliance merges happen once; history is written only by the database and the importer
DROP POLICY "Admins add compliance history" ON public.compliance_item_history;
CREATE OR REPLACE FUNCTION public.merge_compliance_items(_dup uuid, _keep uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE d compliance_items; k compliance_items;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Admins only'; END IF;
  IF _dup = _keep THEN RAISE EXCEPTION 'Same item'; END IF;
  PERFORM 1 FROM compliance_items WHERE id IN (_dup, _keep) ORDER BY id FOR UPDATE;
  SELECT * INTO d FROM compliance_items WHERE id = _dup;
  SELECT * INTO k FROM compliance_items WHERE id = _keep;
  IF d.id IS NULL OR k.id IS NULL THEN RAISE EXCEPTION 'Item not found'; END IF;
  IF d.status = 'merged' THEN RAISE EXCEPTION 'This record has already been merged'; END IF;
  IF k.status = 'merged' THEN RAISE EXCEPTION 'The record to keep has itself been merged into another one'; END IF;
  UPDATE compliance_item_refs SET item_id = _keep, role = 'related' WHERE item_id = _dup;
  UPDATE compliance_items t SET
    sections = (SELECT array_agg(DISTINCT s) FROM unnest(t.sections || d.sections) s),
    topics = (SELECT coalesce(array_agg(DISTINCT s), '{}') FROM unnest(t.topics || d.topics) s),
    sectors = (SELECT coalesce(array_agg(DISTINCT s), '{}') FROM unnest(t.sectors || d.sectors) s),
    related_acts = (SELECT coalesce(array_agg(DISTINCT s), '{}') FROM unnest(t.related_acts || d.related_acts) s)
  WHERE t.id = _keep;
  UPDATE compliance_items SET status = 'merged', merged_into = _keep WHERE id = _dup;
  INSERT INTO compliance_item_history(item_id, change_kind, details, changed_by)
  VALUES (_keep, 'merge', jsonb_build_object('merged_item', _dup, 'title', d.official_title, 'url', d.canonical_url), auth.uid());
END $$;
REVOKE EXECUTE ON FUNCTION public.merge_compliance_items(uuid, uuid) FROM PUBLIC, anon;

-- Each proposed funding change is decided once, in one transaction. Called only by the funding importer.
CREATE OR REPLACE FUNCTION public.review_funding_change(_id uuid, _accept boolean, _reviewer uuid)
RETURNS text LANGUAGE plpgsql SET search_path TO 'public' AS $$
DECLARE ch funding_call_changes; v jsonb; today date := (now() AT TIME ZONE 'utc')::date; cid uuid;
BEGIN
  SELECT call_id INTO cid FROM funding_call_changes WHERE id = _id;
  IF cid IS NULL THEN RETURN 'not_found'; END IF;
  PERFORM 1 FROM funding_calls WHERE id = cid FOR UPDATE; -- serialises decisions on one call
  SELECT * INTO ch FROM funding_call_changes WHERE id = _id FOR UPDATE;
  IF ch.status <> 'pending' THEN RETURN 'already_reviewed'; END IF;
  IF _accept AND ch.field IS NOT NULL AND ch.new_value IS NOT NULL THEN
    IF ch.field NOT IN ('deadline_date','deadline_time','total_budget_eur','max_award_eur','eligibility_summary','applicant_types') THEN
      RETURN 'unsupported_field';
    END IF;
    IF EXISTS (SELECT 1 FROM funding_call_changes n WHERE n.call_id = cid AND n.field = ch.field AND n.status = 'applied' AND n.created_at > ch.created_at) THEN
      RETURN 'superseded';
    END IF;
    v := jsonb_build_object(ch.field, CASE WHEN ch.field = 'applicant_types' THEN to_jsonb(string_to_array(ch.new_value, ',')) ELSE to_jsonb(ch.new_value) END);
    EXECUTE format('UPDATE public.funding_calls SET %1$I = (jsonb_populate_record(NULL::public.funding_calls, $1)).%1$I, last_verified_at = now() WHERE id = $2', ch.field) USING v, cid;
    UPDATE funding_calls SET call_state = CASE
      WHEN deadline_date < today THEN 'closed' WHEN opening_date > today THEN 'upcoming'
      WHEN deadline_date IS NULL THEN 'ongoing' ELSE 'open' END WHERE id = cid;
  END IF;
  UPDATE funding_call_changes SET status = CASE WHEN _accept THEN 'applied' ELSE 'dismissed' END, reviewed_at = now(), reviewed_by = _reviewer WHERE id = _id;
  RETURN 'ok';
END $$;
REVOKE EXECUTE ON FUNCTION public.review_funding_change(uuid, boolean, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.review_funding_change(uuid, boolean, uuid) TO service_role;