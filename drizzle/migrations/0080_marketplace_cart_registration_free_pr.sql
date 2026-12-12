alter table public.profiles
  add column if not exists country text,
  add column if not exists vat_number text;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (user_id, display_name, company, country, vat_number, tier)
  values (
    new.id,
    coalesce(nullif(btrim(new.raw_user_meta_data->>'full_name'), ''), new.email),
    nullif(btrim(new.raw_user_meta_data->>'company'), ''),
    nullif(btrim(new.raw_user_meta_data->>'country'), ''),
    nullif(btrim(new.raw_user_meta_data->>'vat_number'), ''),
    'free'
  )
  on conflict (user_id) do nothing;
  return new;
end $$;

-- One Stripe checkout can fulfil several independent orders. Keeping one order
-- per item preserves existing credit validity and per-campaign artwork rules.
alter table public.mp_orders add column if not exists checkout_group_id uuid;
create index if not exists mp_orders_checkout_group_idx on public.mp_orders (checkout_group_id);

alter table public.mp_articles
  add column if not exists submission_type text not null default 'sponsored',
  add column if not exists company_key text,
  add column if not exists press_contact text,
  add column if not exists cna_article_id uuid references public.cna_articles(id) on delete set null;
alter table public.mp_articles
  drop constraint if exists mp_articles_submission_type_check;
alter table public.mp_articles
  add constraint mp_articles_submission_type_check check (submission_type in ('sponsored','press_release'));
create index if not exists mp_articles_submission_idx on public.mp_articles (submission_type, status);
create index if not exists mp_articles_company_key_idx on public.mp_articles (company_key);

drop policy if exists "create own drafts" on public.mp_articles;
create policy "create own drafts" on public.mp_articles for insert to authenticated
  with check (
    user_id = (select auth.uid()) and status = 'draft' and lot_id is null
    and sponsored_content_id is null and cna_article_id is null and company_key is null
  );
drop policy if exists "edit own drafts" on public.mp_articles;
create policy "edit own drafts" on public.mp_articles for update to authenticated
  using (user_id = (select auth.uid()) and status in ('draft','changes_requested'))
  with check (
    user_id = (select auth.uid()) and status in ('draft','changes_requested')
    and sponsored_content_id is null and cna_article_id is null
  );

create or replace function public.mp_articles_guard() returns trigger language plpgsql set search_path = public as $$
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
       or new.cna_article_id is distinct from old.cna_article_id then
      raise exception 'Only content can be edited here';
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;

create or replace function public.mp_submit_article(p_id uuid) returns text
language plpgsql security definer set search_path = public as $$
declare a public.mp_articles; v_lot uuid; v_key text;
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
    perform pg_advisory_xact_lock(hashtext('mp_free_press_release'));
    v_key := public.normalize_company_name(a.company_name);
    if v_key is null then raise exception 'Company name is required'; end if;
    if exists (
      select 1 from public.mp_articles x
      where x.id <> a.id and x.submission_type = 'press_release' and x.status <> 'draft'
        and (x.user_id = a.user_id or x.company_key = v_key)
    ) then
      raise exception 'This company has already used its free press release';
    end if;
    perform set_config('mp.trusted','on',true);
    update public.mp_articles
      set status = 'in_review', lot_id = null, company_key = v_key, submitted_at = now()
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
end $$;
revoke execute on function public.mp_submit_article(uuid) from public, anon;
grant execute on function public.mp_submit_article(uuid) to authenticated;

create or replace function public.mp_review_article(p_id uuid, p_action text, p_notes text default null, p_publish_at timestamptz default null) returns text
language plpgsql security definer set search_path = public as $$
declare
  a public.mp_articles;
  v_sc uuid;
  v_cna uuid;
  v_at timestamptz;
  v_status text;
  v_body text;
  v_link record;
begin
  if not public.has_role(auth.uid(),'admin') then raise exception 'Editors only'; end if;
  select * into a from public.mp_articles where id = p_id for update;
  if a.id is null then raise exception 'Not found'; end if;
  perform set_config('mp.trusted','on',true);

  if p_action = 'request_changes' then
    if a.status not in ('in_review','approved','scheduled') then raise exception 'Cannot request changes now'; end if;
    update public.mp_articles set status='changes_requested', editor_notes=p_notes where id=p_id;
    return 'changes_requested';
  elsif p_action = 'reject' then
    if a.status = 'published' then raise exception 'Already published'; end if;
    update public.mp_articles set status='rejected', lot_id=null, editor_notes=p_notes where id=p_id;
    return 'rejected';
  elsif p_action = 'restore_free' then
    if a.submission_type <> 'press_release' or a.status <> 'rejected' then raise exception 'Only a rejected free press release can be restored'; end if;
    update public.mp_articles set status='draft', company_key=null, submitted_at=null, editor_notes=p_notes where id=p_id;
    return 'draft';
  elsif p_action = 'approve' then
    if a.status <> 'in_review' then raise exception 'Only articles in review can be approved'; end if;
    update public.mp_articles set status='approved', editor_notes=coalesce(p_notes,editor_notes) where id=p_id;
    return 'approved';
  elsif p_action = 'publish' then
    if a.status not in ('in_review','approved','scheduled') then raise exception 'Cannot publish now'; end if;
    v_at := coalesce(p_publish_at, now());
    v_status := case when v_at > now() then 'scheduled' else 'published' end;

    if a.submission_type = 'press_release' then
      if a.language = 'el' then
        v_body := format('**Δελτίο Τύπου από: %s.** Δημοσιεύεται όπως ελήφθη· το BusinessHub δεν έχει επαληθεύσει ανεξάρτητα όσα αναφέρει.%s%s', a.company_name, E'\n\n', a.body);
        if coalesce(btrim(a.press_contact),'') <> '' then v_body := v_body || format('%s**Επικοινωνία Τύπου:** %s', E'\n\n', a.press_contact); end if;
      else
        v_body := format('**Press release issued by %s.** Published as received; BusinessHub has not independently verified its claims.%s%s', a.company_name, E'\n\n', a.body);
        if coalesce(btrim(a.press_contact),'') <> '' then v_body := v_body || format('%s**Press contact:** %s', E'\n\n', a.press_contact); end if;
      end if;
      for v_link in select value from jsonb_array_elements(a.links) loop
        if coalesce(v_link.value->>'url','') <> '' then
          v_body := v_body || format('%s[%s](%s)', E'\n\n', coalesce(nullif(v_link.value->>'label',''), v_link.value->>'url'), v_link.value->>'url');
        end if;
      end loop;

      if a.cna_article_id is null then
        insert into public.cna_articles (
          title, summary, body_markdown, title_el, summary_el, body_el,
          image_url, vertical, tags, status, published_at, edition,
          event_type, original_language, gr_section, greece_related
        ) values (
          a.headline,
          a.summary,
          case when a.language = 'en' then v_body else null end,
          case when a.language = 'el' then a.headline else null end,
          case when a.language = 'el' then a.summary else null end,
          case when a.language = 'el' then v_body else null end,
          a.cover_url,
          'general',
          array['Press release'],
          'published',
          v_at,
          array[a.edition],
          'press_release',
          a.language,
          case when a.edition = 'gr' then 'business' else null end,
          a.edition = 'gr'
        ) returning id into v_cna;
      else
        v_cna := a.cna_article_id;
        update public.cna_articles set published_at = v_at, status = 'published' where id = v_cna;
      end if;
      update public.mp_articles
        set status=v_status, publish_at=v_at, cna_article_id=v_cna, editor_notes=coalesce(p_notes,editor_notes)
        where id=p_id;
      return v_status;
    end if;

    if a.sponsored_content_id is null then
      insert into public.sponsored_content (title, summary, image_url, category, sponsor_name, content, active, publish_at, sort_order)
      values (a.headline, a.summary, a.cover_url, a.category, a.company_name, a.body, true, v_at, 0) returning id into v_sc;
    else
      v_sc := a.sponsored_content_id;
      update public.sponsored_content set publish_at = v_at, active = true where id = v_sc;
    end if;
    update public.mp_articles set status=v_status, publish_at=v_at, sponsored_content_id=v_sc, editor_notes=coalesce(p_notes,editor_notes) where id=p_id;
    return v_status;
  end if;
  raise exception 'Unknown action';
end $$;
revoke execute on function public.mp_review_article(uuid,text,text,timestamptz) from public, anon;
grant execute on function public.mp_review_article(uuid,text,text,timestamptz) to authenticated;

-- Scheduled press releases use the normal story status, but cannot be read
-- publicly before their publication instant.
drop policy if exists "Anyone can view published articles" on public.cna_articles;
create policy "Anyone can view published articles" on public.cna_articles for select
  using (status = 'published' and (published_at is null or published_at <= now()));
