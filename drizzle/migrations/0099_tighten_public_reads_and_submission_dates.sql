-- 1. Hidden or retired records are not publicly readable. Admins keep their own policies.
drop policy "Anyone can view active banners" on public.banner_placements;
create policy "Anyone can view live banners" on public.banner_placements for select
  using (is_active and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at >= now()));

drop policy "Market quotes are public" on public.market_quotes;
create policy "Active market quotes are public" on public.market_quotes for select using (active);

drop policy "Anyone can view featured companies" on public.featured_companies;
create policy "Anyone can view featured companies" on public.featured_companies for select using (is_featured);

drop policy "read packages" on public.mp_article_packages;
create policy "read packages" on public.mp_article_packages for select to anon, authenticated
  using (active or (select public.has_role((select auth.uid()), 'admin')));
drop policy "read placements" on public.mp_banner_placements;
create policy "read placements" on public.mp_banner_placements for select to anon, authenticated
  using (active or (select public.has_role((select auth.uid()), 'admin')));

drop policy "Anyone can view article_companies" on public.article_companies;
create policy "Anyone can view article_companies" on public.article_companies for select
  using (exists (select 1 from public.directory_articles a where a.id = article_id and a.is_published));
drop policy "Anyone can view article_industries" on public.article_industries;
create policy "Anyone can view article_industries" on public.article_industries for select
  using (exists (select 1 from public.directory_articles a where a.id = article_id and a.is_published));
-- The people lookup runs under the reader's own access, so hidden people stay hidden.
drop policy "Anyone can view article_people" on public.article_people;
create policy "Anyone can view article_people" on public.article_people for select
  using (exists (select 1 from public.directory_articles a where a.id = article_id and a.is_published)
    and exists (select 1 from public.people p where p.id = person_id));
drop policy "Anyone can view relationships" on public.relationships;
create policy "Anyone can view relationships" on public.relationships for select
  using (exists (select 1 from public.people p where p.id = person_id));

drop policy "Approved links are public" on public.news_entity_links;
create policy "Approved links to published stories are public" on public.news_entity_links for select
  using (status = 'approved' and exists (select 1 from public.cna_articles a
    where a.id = article_id and a.status = 'published' and (a.published_at is null or a.published_at <= now())));

-- 2. Client monitoring belongs to the client alone. Reports and clippings follow
-- the list policy, so narrowing the lists narrows all three.
drop policy clipping_lists_read on public.clipping_lists;
create policy clipping_lists_read on public.clipping_lists for select to authenticated
  using ((select public.has_premium_access()) and user_id = (select auth.uid()));
drop policy clipping_lists_update on public.clipping_lists;
create policy clipping_lists_update on public.clipping_lists for update to authenticated
  using ((select public.has_premium_access()) and user_id = (select auth.uid()))
  with check ((select public.has_premium_access()) and user_id = (select auth.uid()));
drop policy clipping_lists_delete on public.clipping_lists;
create policy clipping_lists_delete on public.clipping_lists for delete to authenticated
  using ((select public.has_premium_access()) and user_id = (select auth.uid()));
drop policy clipping_reports_read on public.clipping_reports;
create policy clipping_reports_read on public.clipping_reports for select to authenticated
  using (exists (select 1 from public.clipping_lists l where l.id = list_id and l.user_id = (select auth.uid())));

-- 3. Submission dates come from the server, whatever the sender supplies.
create or replace function public.stamp_submission_time() returns trigger
language plpgsql set search_path = public as $$
begin
  if auth.role() in ('anon', 'authenticated') then
    new := jsonb_populate_record(new, jsonb_build_object('created_at', now(), 'updated_at', now()));
  end if;
  return new;
end $$;
revoke execute on function public.stamp_submission_time() from public, anon, authenticated;
create trigger aa_stamp_submission_time before insert on public.newsletter_subscribers for each row execute function public.stamp_submission_time();
create trigger aa_stamp_submission_time before insert on public.venue_claims for each row execute function public.stamp_submission_time();
create trigger aa_stamp_submission_time before insert on public.venue_change_requests for each row execute function public.stamp_submission_time();
create trigger aa_stamp_submission_time before insert on public.venue_upgrade_requests for each row execute function public.stamp_submission_time();
create trigger aa_stamp_submission_time before insert on public.venue_media for each row execute function public.stamp_submission_time();
create trigger aa_stamp_submission_time before insert on public.mp_creatives for each row execute function public.stamp_submission_time();
create trigger aa_stamp_submission_time before insert on public.cta_events for each row execute function public.stamp_submission_time();

-- 4. Views: the viewer is identified by the server from the connection address
-- (sb-forwarded-for is set by the platform), salted and rotated daily so no
-- address is stored. The browser's own id only separates people sharing one address.
create or replace function public.article_views_dedupe() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  h json := nullif(current_setting('request.headers', true), '')::json;
  ip text := coalesce(nullif(btrim(h->>'sb-forwarded-for'), ''), 'unknown');
  net text; n int;
begin
  if new.viewer_hash is null then return null; end if;
  begin
    -- One IPv6 household or server owns a whole /64.
    if family(ip::inet) = 6 then ip := host(network(set_masklen(ip::inet, 64))); end if;
  exception when others then ip := 'unknown'; end;
  net := left(encode(sha256(convert_to(
    coalesce((select value from public.internal_secrets where name = 'cron'), '') || '|' || current_date || '|' || ip, 'UTF8')), 'hex'), 32);
  new.viewer_hash := net || left(md5(new.viewer_hash), 32);
  perform pg_advisory_xact_lock(hashtextextended(new.article_id::text || net, 0));
  if exists (select 1 from public.article_views v where v.article_id = new.article_id
             and v.viewer_hash = new.viewer_hash and v.created_at > now() - interval '24 hours') then return null; end if;
  select count(*) into n from public.article_views v where v.article_id = new.article_id
    and left(v.viewer_hash, 32) = net and v.created_at > now() - interval '24 hours';
  if n >= 3 then return null; end if;
  new.created_at := now();
  return new;
end $$;
revoke execute on function public.article_views_dedupe() from public, anon, authenticated;

-- 5. Banner artwork lives in a private bucket and is served only while its campaign is live.
create policy "Admins manage campaign images" on storage.objects for all to authenticated
  using (bucket_id = 'banner-campaigns' and public.has_role(auth.uid(), 'admin'))
  with check (bucket_id = 'banner-campaigns' and public.has_role(auth.uid(), 'admin'));
create policy "Buyers upload own campaign images" on storage.objects for insert to authenticated
  with check (bucket_id = 'banner-campaigns' and (storage.foldername(name))[1] = 'mp' and (storage.foldername(name))[2] = (select auth.uid())::text);
create policy "Buyers read own campaign images" on storage.objects for select to authenticated
  using (bucket_id = 'banner-campaigns' and (storage.foldername(name))[1] = 'mp' and (storage.foldername(name))[2] = (select auth.uid())::text);