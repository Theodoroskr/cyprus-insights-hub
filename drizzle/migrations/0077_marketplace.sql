
alter table public.sponsored_content add column if not exists publish_at timestamptz;
drop policy if exists "Anyone can view active sponsored content" on public.sponsored_content;
create policy "Anyone can view active sponsored content" on public.sponsored_content for select
  using (active = true and (publish_at is null or publish_at <= now()));

create table public.mp_settings (
  id boolean primary key default true check (id),
  creative_deadline_business_days int not null default 5,
  hold_minutes int not null default 35,
  categories text[] not null default array['Business','Finance','Technology','Real Estate','Tourism','Energy','Compliance','Careers'],
  updated_at timestamptz not null default now()
);
insert into public.mp_settings default values;

create table public.mp_article_packages (
  price_id text primary key,
  name text not null,
  credits int not null,
  valid_days int not null,
  price_cents int not null,
  sort_order int not null default 0,
  active boolean not null default true
);
insert into public.mp_article_packages values
 ('sponsored_article_1_once','1 article',1,90,14900,1,true),
 ('sponsored_article_6_once','6 articles',6,365,69900,2,true),
 ('sponsored_article_12_once','12 articles',12,365,119900,3,true);

create table public.mp_banner_placements (
  id text primary key,
  name text not null,
  description text,
  price_one_cents int not null,
  price_all_cents int not null,
  price_id_one text not null,
  price_id_all text not null,
  capacity int not null default 1,
  rotation text not null default 'exclusive',
  desktop_size text not null,
  mobile_size text not null,
  max_kb int not null default 500,
  slots jsonb not null,
  sort_order int not null default 0,
  active boolean not null default true
);
insert into public.mp_banner_placements values
 ('homepage','Homepage Leaderboard','Top of the edition front page, under the nameplate.',45000,108000,'banner_homepage_one_month','banner_homepage_all_month',1,'exclusive','1940×250 px (shown at 970×125)','728×90 px',500,
  '{"cy":["homepage-top"],"gr":["greece-top"],"intl":["intl-top"]}',1,true),
 ('section','Section Banner','Top of one section front page of your choice.',25000,60000,'banner_section_one_month','banner_section_all_month',1,'exclusive','1940×250 px (shown at 970×125)','728×90 px',500,
  '{"cy":["fintech-top","compliance-top","regtech-top","tourism-top","energy-top"],"gr":["greece-mid"],"intl":["intl-mid"]}',2,true),
 ('article','Article Banner','Inside story pages, between paragraphs.',15000,36000,'banner_article_one_month','banner_article_all_month',3,'rotation','728×90 px','300×250 px',300,
  '{"cy":["article-inline"],"gr":["article-inline"],"intl":["article-inline"]}',3,true);

grant select on public.mp_settings, public.mp_article_packages, public.mp_banner_placements to anon, authenticated;
grant update on public.mp_settings, public.mp_article_packages, public.mp_banner_placements to authenticated;
grant all on public.mp_settings, public.mp_article_packages, public.mp_banner_placements to service_role;
alter table public.mp_settings enable row level security;
alter table public.mp_article_packages enable row level security;
alter table public.mp_banner_placements enable row level security;
create policy "read settings" on public.mp_settings for select to anon, authenticated using (true);
create policy "admins edit settings" on public.mp_settings for update to authenticated using ((select public.has_role((select auth.uid()),'admin')));
create policy "read packages" on public.mp_article_packages for select to anon, authenticated using (true);
create policy "admins edit packages" on public.mp_article_packages for update to authenticated using ((select public.has_role((select auth.uid()),'admin')));
create policy "read placements" on public.mp_banner_placements for select to anon, authenticated using (true);
create policy "admins edit placements" on public.mp_banner_placements for update to authenticated using ((select public.has_role((select auth.uid()),'admin')));

create table public.mp_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('credits','banner')),
  price_id text not null,
  description text not null,
  amount_cents int not null,
  status text not null default 'pending' check (status in ('pending','paid','expired','failed')),
  stripe_session_id text unique,
  environment text not null default 'sandbox',
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index mp_orders_user_idx on public.mp_orders (user_id, created_at desc);
grant select on public.mp_orders to authenticated; grant all on public.mp_orders to service_role;
alter table public.mp_orders enable row level security;
create policy "own or admin orders" on public.mp_orders for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()),'admin')));

create table public.mp_credit_lots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  order_id uuid not null unique references public.mp_orders(id) on delete cascade,
  credits int not null,
  expires_at timestamptz not null,
  environment text not null,
  created_at timestamptz not null default now()
);
create index mp_credit_lots_user_idx on public.mp_credit_lots (user_id, expires_at);
grant select on public.mp_credit_lots to authenticated; grant all on public.mp_credit_lots to service_role;
alter table public.mp_credit_lots enable row level security;
create policy "own or admin lots" on public.mp_credit_lots for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()),'admin')));

create table public.mp_articles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lot_id uuid references public.mp_credit_lots(id) on delete set null,
  status text not null default 'draft' check (status in ('draft','in_review','changes_requested','approved','scheduled','published','rejected')),
  edition text not null default 'cy' check (edition in ('cy','gr','intl')),
  language text not null default 'en' check (language in ('en','el')),
  category text,
  company_name text,
  headline text not null default '',
  summary text not null default '',
  body text not null default '',
  cover_url text, cover_caption text, cover_credit text,
  extra_images jsonb not null default '[]',
  links jsonb not null default '[]',
  editor_notes text,
  publish_at timestamptz,
  sponsored_content_id uuid references public.sponsored_content(id) on delete set null,
  environment text not null default 'sandbox',
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index mp_articles_user_idx on public.mp_articles (user_id, created_at desc);
create index mp_articles_lot_idx on public.mp_articles (lot_id);
create index mp_articles_status_idx on public.mp_articles (status);
create index mp_articles_sc_idx on public.mp_articles (sponsored_content_id);
grant select, insert, update, delete on public.mp_articles to authenticated; grant all on public.mp_articles to service_role;
alter table public.mp_articles enable row level security;
create policy "read own or admin" on public.mp_articles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()),'admin')));
create policy "create own drafts" on public.mp_articles for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'draft' and lot_id is null and sponsored_content_id is null);
create policy "edit own drafts" on public.mp_articles for update to authenticated
  using (user_id = (select auth.uid()) and status in ('draft','changes_requested'))
  with check (user_id = (select auth.uid()) and status in ('draft','changes_requested') and sponsored_content_id is null);
create policy "delete own drafts" on public.mp_articles for delete to authenticated
  using (user_id = (select auth.uid()) and status = 'draft');

-- Owners may only change content columns; status, lot and review fields go through functions.
create or replace function public.mp_articles_guard() returns trigger language plpgsql set search_path = public as $$
begin
  if current_setting('mp.trusted', true) = 'on' or auth.role() = 'service_role' then
    new.updated_at := now(); return new;
  end if;
  if tg_op = 'UPDATE' then
    if new.status is distinct from old.status or new.lot_id is distinct from old.lot_id
       or new.editor_notes is distinct from old.editor_notes or new.publish_at is distinct from old.publish_at
       or new.sponsored_content_id is distinct from old.sponsored_content_id or new.submitted_at is distinct from old.submitted_at
       or new.environment is distinct from old.environment or new.user_id is distinct from old.user_id then
      raise exception 'Only content can be edited here';
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger mp_articles_guard before insert or update on public.mp_articles for each row execute function public.mp_articles_guard();

create or replace function public.mp_word_count(t text) returns int language sql immutable as $$
  select coalesce(array_length(regexp_split_to_array(nullif(btrim(coalesce(t,'')),''), '\s+'),1),0)
$$;

create or replace function public.mp_submit_article(p_id uuid) returns text
language plpgsql security definer set search_path = public as $$
declare a public.mp_articles; v_lot uuid;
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
declare a public.mp_articles; v_sc uuid; v_at timestamptz; v_status text;
begin
  if not public.has_role(auth.uid(),'admin') then raise exception 'Editors only'; end if;
  select * into a from public.mp_articles where id = p_id for update;
  if a.id is null then raise exception 'Not found'; end if;
  perform set_config('mp.trusted','on',true);
  if p_action = 'request_changes' then
    if a.status not in ('in_review','approved','scheduled') then raise exception 'Cannot request changes now'; end if;
    update public.mp_articles set status='changes_requested', editor_notes=p_notes where id=p_id; return 'changes_requested';
  elsif p_action = 'reject' then
    if a.status = 'published' then raise exception 'Already published'; end if;
    update public.mp_articles set status='rejected', lot_id=null, editor_notes=p_notes where id=p_id; return 'rejected';
  elsif p_action = 'approve' then
    if a.status <> 'in_review' then raise exception 'Only articles in review can be approved'; end if;
    update public.mp_articles set status='approved', editor_notes=coalesce(p_notes,editor_notes) where id=p_id; return 'approved';
  elsif p_action = 'publish' then
    if a.status not in ('in_review','approved','scheduled') then raise exception 'Cannot publish now'; end if;
    v_at := coalesce(p_publish_at, now());
    v_status := case when v_at > now() then 'scheduled' else 'published' end;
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

create table public.mp_banner_bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  order_id uuid not null references public.mp_orders(id) on delete cascade,
  placement_id text not null references public.mp_banner_placements(id),
  edition text not null check (edition in ('cy','gr','intl')),
  slot_id text not null,
  month date not null check (extract(day from month) = 1),
  status text not null default 'hold' check (status in ('hold','confirmed','released','flagged')),
  hold_expires_at timestamptz,
  banner_placement_id uuid references public.banner_placements(id) on delete set null,
  created_at timestamptz not null default now()
);
create index mp_bookings_inv_idx on public.mp_banner_bookings (placement_id, edition, slot_id, month, status);
create index mp_bookings_user_idx on public.mp_banner_bookings (user_id, month desc);
create index mp_bookings_order_idx on public.mp_banner_bookings (order_id);
create index mp_bookings_bp_idx on public.mp_banner_bookings (banner_placement_id);
grant select on public.mp_banner_bookings to authenticated; grant all on public.mp_banner_bookings to service_role;
alter table public.mp_banner_bookings enable row level security;
create policy "own or admin bookings" on public.mp_banner_bookings for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()),'admin')));

-- Public availability: counts only, no buyer data.
create or replace function public.mp_banner_availability(p_from date, p_to date)
returns table (placement_id text, edition text, slot_id text, month date, taken int)
language sql stable security definer set search_path = public as $$
  select placement_id, edition, slot_id, month, count(*)::int from public.mp_banner_bookings
  where month between p_from and p_to and (status in ('confirmed','flagged') or (status='hold' and hold_expires_at > now()))
  group by 1,2,3,4
$$;
grant execute on function public.mp_banner_availability(date,date) to anon, authenticated;

create or replace function public.mp_first_bookable_month() returns date language sql stable set search_path = public as $$
  select (date_trunc('month', now() at time zone 'Europe/Nicosia') + interval '1 month')::date
$$;
grant execute on function public.mp_first_bookable_month() to anon, authenticated;

-- Last day to book/submit creative: N business days before the 1st.
create or replace function public.mp_creative_deadline(p_month date) returns date language plpgsql stable set search_path = public as $$
declare d date := p_month; n int; begin
  select creative_deadline_business_days into n from public.mp_settings limit 1;
  while n > 0 loop d := d - 1; if extract(isodow from d) < 6 then n := n - 1; end if; end loop;
  return d;
end $$;
grant execute on function public.mp_creative_deadline(date) to anon, authenticated;

create or replace function public.mp_hold_banner(p_user uuid, p_order uuid, p_placement text, p_editions text[], p_slots jsonb, p_month date) returns void
language plpgsql security definer set search_path = public as $$
declare pl public.mp_banner_placements; e text; s text; taken int; hold int;
begin
  perform pg_advisory_xact_lock(hashtext('mp_banner_inventory'));
  select * into pl from public.mp_banner_placements where id = p_placement and active;
  if pl.id is null then raise exception 'Unknown placement'; end if;
  if p_month < public.mp_first_bookable_month() then raise exception 'Choose a future month'; end if;
  if (now() at time zone 'Europe/Nicosia')::date > public.mp_creative_deadline(p_month) then raise exception 'Booking deadline for this month has passed'; end if;
  select hold_minutes into hold from public.mp_settings limit 1;
  update public.mp_banner_bookings set status='released' where status='hold' and hold_expires_at <= now();
  foreach e in array p_editions loop
    s := coalesce(p_slots->>e, pl.slots->e->>0);
    if not (pl.slots->e) ? s then raise exception 'Section not available for this edition'; end if;
    select count(*) into taken from public.mp_banner_bookings b where b.placement_id=p_placement and b.edition=e and b.slot_id=s and b.month=p_month
      and (b.status in ('confirmed','flagged') or (b.status='hold' and b.hold_expires_at > now()));
    if taken >= pl.capacity then raise exception 'Sold out for % in this month', e; end if;
    insert into public.mp_banner_bookings (user_id, order_id, placement_id, edition, slot_id, month, status, hold_expires_at)
    values (p_user, p_order, p_placement, e, s, p_month, 'hold', now() + make_interval(mins => hold));
  end loop;
end $$;
revoke execute on function public.mp_hold_banner(uuid,uuid,text,text[],jsonb,date) from public, anon, authenticated;
grant execute on function public.mp_hold_banner(uuid,uuid,text,text[],jsonb,date) to service_role;

-- Idempotent: a repeated payment event changes nothing.
create or replace function public.mp_fulfill_order(p_order uuid) returns text
language plpgsql security definer set search_path = public as $$
declare o public.mp_orders; pk public.mp_article_packages; b record; taken int; cap int;
begin
  perform pg_advisory_xact_lock(hashtext('mp_banner_inventory'));
  select * into o from public.mp_orders where id = p_order for update;
  if o.id is null then raise exception 'Order not found'; end if;
  if o.status = 'paid' then return 'already'; end if;
  if o.kind = 'credits' then
    select * into pk from public.mp_article_packages where price_id = o.price_id;
    insert into public.mp_credit_lots (user_id, order_id, credits, expires_at, environment)
    values (o.user_id, o.id, pk.credits, now() + make_interval(days => pk.valid_days), o.environment)
    on conflict (order_id) do nothing;
  else
    for b in select * from public.mp_banner_bookings where order_id = o.id loop
      select capacity into cap from public.mp_banner_placements where id = b.placement_id;
      select count(*) into taken from public.mp_banner_bookings x where x.id <> b.id and x.placement_id=b.placement_id and x.edition=b.edition
        and x.slot_id=b.slot_id and x.month=b.month and (x.status in ('confirmed','flagged') or (x.status='hold' and x.hold_expires_at > now()));
      update public.mp_banner_bookings set status = case when taken >= cap then 'flagged' else 'confirmed' end, hold_expires_at = null where id = b.id;
    end loop;
  end if;
  update public.mp_orders set status='paid', paid_at=now() where id = o.id;
  return 'paid';
end $$;
revoke execute on function public.mp_fulfill_order(uuid) from public, anon, authenticated;
grant execute on function public.mp_fulfill_order(uuid) to service_role;

create or replace function public.mp_expire_order(p_order uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.mp_orders set status='expired' where id = p_order and status='pending';
  update public.mp_banner_bookings set status='released' where order_id = p_order and status='hold';
end $$;
revoke execute on function public.mp_expire_order(uuid) from public, anon, authenticated;
grant execute on function public.mp_expire_order(uuid) to service_role;

create table public.mp_creatives (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  order_id uuid not null references public.mp_orders(id) on delete cascade,
  desktop_url text not null,
  mobile_url text not null,
  destination_url text not null check (destination_url ~ '^https?://'),
  alt_text text not null check (char_length(alt_text) between 1 and 150),
  status text not null default 'submitted' check (status in ('submitted','approved','changes_requested','superseded')),
  editor_notes text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index mp_creatives_order_idx on public.mp_creatives (order_id, created_at desc);
create index mp_creatives_user_idx on public.mp_creatives (user_id);
create index mp_creatives_status_idx on public.mp_creatives (status);
grant select, insert on public.mp_creatives to authenticated; grant all on public.mp_creatives to service_role;
alter table public.mp_creatives enable row level security;
create policy "read own or admin creatives" on public.mp_creatives for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()),'admin')));
create policy "submit creative for own paid order" on public.mp_creatives for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'submitted' and editor_notes is null
    and order_id in (select id from public.mp_orders where user_id = (select auth.uid()) and kind='banner' and status='paid'));

create or replace function public.mp_review_creative(p_id uuid, p_action text, p_notes text default null) returns text
language plpgsql security definer set search_path = public as $$
declare c public.mp_creatives; b record; v_bp uuid; v_start timestamptz; v_end timestamptz;
begin
  if not public.has_role(auth.uid(),'admin') then raise exception 'Editors only'; end if;
  select * into c from public.mp_creatives where id = p_id for update;
  if c.id is null or c.status <> 'submitted' then raise exception 'Nothing to review'; end if;
  if p_action = 'request_changes' then
    update public.mp_creatives set status='changes_requested', editor_notes=p_notes, reviewed_at=now() where id=p_id; return 'changes_requested';
  elsif p_action <> 'approve' then raise exception 'Unknown action'; end if;
  update public.mp_creatives set status='superseded' where order_id=c.order_id and status='approved';
  update public.mp_creatives set status='approved', editor_notes=p_notes, reviewed_at=now() where id=p_id;
  for b in select * from public.mp_banner_bookings where order_id=c.order_id and status in ('confirmed','flagged') loop
    v_start := (b.month::timestamp) at time zone 'Europe/Nicosia';
    v_end := ((b.month + interval '1 month')::timestamp) at time zone 'Europe/Nicosia';
    if b.banner_placement_id is null then
      insert into public.banner_placements (name, slot_id, image_url, click_url, is_active, starts_at, ends_at)
      values (c.alt_text, b.slot_id, c.desktop_url, c.destination_url, b.status='confirmed', v_start, v_end) returning id into v_bp;
      update public.mp_banner_bookings set banner_placement_id = v_bp where id = b.id;
    else
      update public.banner_placements set name=c.alt_text, image_url=c.desktop_url, click_url=c.destination_url, starts_at=v_start, ends_at=v_end, updated_at=now()
      where id = b.banner_placement_id;
    end if;
  end loop;
  return 'approved';
end $$;
revoke execute on function public.mp_review_creative(uuid,text,text) from public, anon;
grant execute on function public.mp_review_creative(uuid,text,text) to authenticated;
