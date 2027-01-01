-- Correction requests: arrival time is the server's
create trigger aa_stamp_submission_time before insert on public.correction_requests
  for each row execute function public.stamp_submission_time();

-- Reports are no longer ordered on the site, so nobody but staff may create rows
drop policy if exists "Anyone can insert pending report" on public.kyb_reports;
revoke insert, update, delete on public.kyb_reports from anon;

-- Join date belongs to the server
create or replace function public.protect_profile_tier()
returns trigger language plpgsql security definer set search_path to 'public' as $function$
begin
  if auth.uid() is null or public.has_role(auth.uid(), 'admin') then return new; end if;
  if tg_op = 'INSERT' then
    new.tier := 'free';
    new.created_at := now();
  else
    if new.tier is distinct from old.tier then
      raise exception 'Membership tier can only be changed by an administrator';
    end if;
    new.created_at := old.created_at;
  end if;
  return new;
end $function$;

-- Venue files: only the exact paths the upload forms create in the sender's own folder
alter policy "users file own claims" on public.venue_claims with check (
  user_id = auth.uid() and status = 'received' and reviewed_by is null
  and cardinality(attachments) <= 5
  and (select coalesce(bool_and(coalesce(p ~ ('^' || auth.uid()::text || '/claims/[0-9a-f-]{36}-[A-Za-z0-9_.-]+$'), false)), true)
       from unnest(attachments) as p)
);
alter policy "reps submit media" on public.venue_media with check (
  user_id = auth.uid() and status = 'pending' and permission_confirmed and public_url is null
  and public.is_venue_rep(listing_id) and kind in ('logo','photo','cover','brochure')
  and storage_path ~ ('^' || auth.uid()::text || '/venues/' || listing_id::text || '/[0-9a-f-]{36}-[A-Za-z0-9_.-]+$')
);

-- Free press releases: one per verified company email domain
create or replace function public.press_release_domain(_email text)
returns text language plpgsql immutable set search_path to 'public' as $function$
declare parts text[]; n int; d text;
begin
  if not coalesce(public.is_company_email(_email), false) then return null; end if;
  parts := string_to_array(rtrim(lower(split_part(btrim(_email), '@', 2)), '.'), '.');
  n := cardinality(parts);
  -- Registrable domain, so sub-domains of one company count once (firm.com.cy, firm.com)
  if n >= 3 and length(parts[n]) = 2 and parts[n-1] in ('com','co','net','org','gov','ac','edu','ltd','plc','biz','info','pro','press','name','tm','ekloges','parliament','me') then
    d := parts[n-2] || '.' || parts[n-1] || '.' || parts[n];
  else
    d := parts[n-1] || '.' || parts[n];
  end if;
  -- Shared mailboxes say nothing about the company
  if d ~ '^(gmail|googlemail|yahoo|ymail|rocketmail|hotmail|outlook|live|msn|windowslive|icloud|aol|gmx|yandex|proton|protonmail|tutanota|tuta|zoho|zohomail|fastmail)\.'
     or d in ('me.com','mac.com','pm.me','web.de','mail.com','mail.ru','inbox.ru','bk.ru','list.ru','hey.com','qq.com','163.com','126.com','duck.com',
              'cytanet.com.cy','primehome.com','cablenet.com.cy','otenet.gr','forthnet.gr','hol.gr','in.gr')
     or not public.is_company_email('x@' || d) then
    return null;
  end if;
  return d;
end $function$;
revoke execute on function public.press_release_domain(text) from public, anon, authenticated;

alter table public.mp_articles add column if not exists submitter_domain text;
create index if not exists mp_articles_submitter_domain_idx on public.mp_articles (submitter_domain);

select set_config('mp.trusted','on',true);
update public.mp_articles a set submitter_domain = public.press_release_domain(u.email)
  from auth.users u
  where u.id = a.user_id and a.submission_type = 'press_release' and a.status <> 'draft';
select set_config('mp.trusted','off',true);

alter policy "create own drafts" on public.mp_articles with check (
  user_id = (select auth.uid()) and status = 'draft' and lot_id is null
  and sponsored_content_id is null and cna_article_id is null and company_key is null and submitter_domain is null
);

create or replace function public.mp_articles_guard()
returns trigger language plpgsql set search_path to 'public' as $function$
begin
  if current_setting('mp.trusted', true) = 'on' or auth.role() = 'service_role' then
    new.updated_at := now(); return new;
  end if;
  if tg_op = 'UPDATE' then
    if new.status is distinct from old.status or new.lot_id is distinct from old.lot_id
       or new.editor_notes is distinct from old.editor_notes or new.publish_at is distinct from old.publish_at
       or new.sponsored_content_id is distinct from old.sponsored_content_id or new.submitted_at is distinct from old.submitted_at
       or new.environment is distinct from old.environment or new.user_id is distinct from old.user_id
       or new.submission_type is distinct from old.submission_type or new.company_key is distinct from old.company_key
       or new.submitter_domain is distinct from old.submitter_domain
       or new.cna_article_id is distinct from old.cna_article_id then
      raise exception 'Only content can be edited here';
    end if;
  end if;
  new.updated_at := now();
  return new;
end $function$;

create or replace function public.mp_submit_article(p_id uuid)
returns text language plpgsql security definer set search_path to 'public' as $function$
declare a public.mp_articles; v_lot uuid; v_key text; v_domain text;
begin
  select * into a from public.mp_articles where id = p_id for update;
  if a.id is null or a.user_id <> auth.uid() then raise exception 'Not found'; end if;
  if a.status not in ('draft','changes_requested') then raise exception 'This article is already submitted'; end if;
  if char_length(btrim(a.headline)) = 0 or char_length(a.headline) > 100 then raise exception 'Headline must be 1–100 characters'; end if;
  if public.mp_word_count(a.summary) = 0 or public.mp_word_count(a.summary) > 50 then raise exception 'Summary must be 1–50 words'; end if;
  if public.mp_word_count(a.body) < 300 or public.mp_word_count(a.body) > 900 then raise exception 'Body must be 300–900 words'; end if;
  if coalesce(btrim(a.category),'') = '' or coalesce(btrim(a.company_name),'') = '' then raise exception 'Category and company name are required'; end if;
  if coalesce(a.cover_url,'') = '' or coalesce(btrim(a.cover_caption),'') = '' or coalesce(btrim(a.cover_credit),'') = '' then raise exception 'Cover image, caption and credit are required'; end if;
  if jsonb_array_length(a.extra_images) > 2 then raise exception 'At most two additional images'; end if;
  if jsonb_array_length(a.links) > 2 then raise exception 'At most two external links'; end if;

  if a.submission_type = 'press_release' then
    -- A company gets one free submission in total. Drafts do not consume it;
    -- rejected submissions still count unless an editor restores the allowance.
    -- The company is identified by its confirmed email domain as well as the
    -- typed name, so new accounts with invented names gain nothing. A domain
    -- already recorded (changes requested, or restored by an editor) is kept.
    v_domain := a.submitter_domain;
    if v_domain is null then
      select public.press_release_domain(u.email) into v_domain
        from auth.users u where u.id = a.user_id and u.email_confirmed_at is not null;
    end if;
    if v_domain is null then
      raise exception 'A free press release needs a confirmed company email address. Personal mailboxes such as Gmail cannot be used. If your company has no email domain, write to info@businesshub.cy.';
    end if;
    perform pg_advisory_xact_lock(hashtext('mp_free_press_release'));
    v_key := public.normalize_company_name(a.company_name);
    if v_key is null then raise exception 'Company name is required'; end if;
    if exists (
      select 1 from public.mp_articles x
      where x.id <> a.id and x.submission_type = 'press_release' and x.status <> 'draft'
        and (x.user_id = a.user_id or x.company_key = v_key or x.submitter_domain = v_domain)
    ) then
      raise exception 'This company has already used its free press release';
    end if;
    perform set_config('mp.trusted','on',true);
    update public.mp_articles
      set status = 'in_review', lot_id = null, company_key = v_key, submitter_domain = v_domain, submitted_at = now()
      where id = p_id;
    return 'in_review';
  end if;

  v_lot := a.lot_id;
  if v_lot is null then
    select l.id into v_lot from public.mp_credit_lots l
     where l.user_id = a.user_id and l.environment = a.environment and l.expires_at > now()
       and l.credits > (select count(*) from public.mp_articles x where x.lot_id = l.id and x.status <> 'rejected')
     order by l.expires_at limit 1 for update;
    if v_lot is null then raise exception 'No credits available. Buy a package first.'; end if;
  end if;
  perform set_config('mp.trusted','on',true);
  update public.mp_articles set status = 'in_review', lot_id = v_lot, submitted_at = now() where id = p_id;
  return 'in_review';
end $function$;