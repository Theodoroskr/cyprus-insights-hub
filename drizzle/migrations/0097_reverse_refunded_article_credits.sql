alter table public.mp_orders drop constraint mp_orders_status_check;
alter table public.mp_orders add constraint mp_orders_status_check
  check (status in ('pending','paid','expired','failed','refunded','disputed'));

-- credits = what may still be used; purchased_credits = what the package held.
alter table public.mp_credit_lots add column purchased_credits int;
update public.mp_credit_lots set purchased_credits = credits;

create or replace function public.mp_fulfill_order(p_order uuid) returns text
language plpgsql security definer set search_path = public as $$
declare o public.mp_orders; pk public.mp_article_packages; b record; taken int; cap int;
begin
  perform pg_advisory_xact_lock(hashtext('mp_banner_inventory'));
  select * into o from public.mp_orders where id = p_order for update;
  if o.id is null then raise exception 'Order not found'; end if;
  -- A late or repeated success event must not revive a reversed order.
  if o.status in ('paid','refunded','disputed') then return 'already'; end if;
  if o.kind = 'credits' then
    select * into pk from public.mp_article_packages where price_id = o.price_id;
    insert into public.mp_credit_lots (user_id, order_id, credits, purchased_credits, expires_at, environment)
    values (o.user_id, o.id, pk.credits, pk.credits, now() + make_interval(days => pk.valid_days), o.environment)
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

-- Sets the credits of one checkout to match the payment's current state.
-- Receives totals, not deltas, so repeated or reordered events are harmless.
create or replace function public.mp_sync_credit_reversal(p_orders uuid[], p_charged bigint, p_refunded bigint, p_disputed boolean)
returns int language plpgsql security definer set search_path = public as $$
declare
  o public.mp_orders; l public.mp_credit_lots; v_total bigint; v_net numeric; v_match uuid;
  v_share numeric; v_left int; v_used int; v_status text; v_changed int := 0; r record;
begin
  if p_charged is null or p_charged <= 0 or p_refunded is null or p_refunded < 0 or p_disputed is null then
    raise exception 'Invalid payment totals';
  end if;
  perform 1 from public.mp_orders where id = any(p_orders) order by id for update;
  select sum(amount_cents) into v_total from public.mp_orders where id = any(p_orders);
  v_net := p_refunded::numeric * v_total / p_charged;
  -- A refund equal to one cart item belongs to that item alone.
  if p_refunded > 0 and p_refunded < p_charged then
    select id into v_match from public.mp_orders
      where id = any(p_orders) and abs(amount_cents - v_net) <= 1 order by created_at, id limit 1;
  end if;

  for o in select * from public.mp_orders where id = any(p_orders) and kind = 'credits' order by id loop
    select * into l from public.mp_credit_lots where order_id = o.id for update;
    if l.id is null then continue; end if;
    v_share := case
      when p_disputed or p_refunded >= p_charged then 1
      when v_match is not null then case when v_match = o.id then 1 else 0 end
      else p_refunded::numeric / p_charged end;
    v_left := greatest(0, l.purchased_credits - round(l.purchased_credits * v_share)::int);
    v_status := case when p_disputed then 'disputed' when v_share = 1 then 'refunded' else 'paid' end;
    if v_left = l.credits and v_status = o.status then continue; end if;

    update public.mp_credit_lots set credits = v_left where id = l.id;
    update public.mp_orders set status = v_status where id = o.id;
    v_changed := v_changed + 1;

    -- Scheduled stories go live by date alone, so pull back the uncovered ones.
    select count(*) into v_used from public.mp_articles where lot_id = l.id and status <> 'rejected';
    if v_used > v_left then
      perform set_config('mp.trusted','on',true);
      for r in select id, sponsored_content_id from public.mp_articles
        where lot_id = l.id and status = 'scheduled' and publish_at > now()
        order by publish_at desc limit v_used - v_left
      loop
        update public.sponsored_content set active = false where id = r.sponsored_content_id;
        update public.mp_articles set status = 'changes_requested',
          editor_notes = 'The payment for this article was refunded or disputed, so it is on hold.' where id = r.id;
      end loop;
    end if;

    insert into public.notifications (user_id, type, title, body, href)
    select ur.user_id, 'marketplace_reversal', 'Sponsored-article credits changed after a refund or dispute',
      format('%s: %s of %s credits remain, %s in use. Review any stories already published.', o.description, v_left, l.purchased_credits, v_used),
      '/editorial?tab=marketplace'
    from public.user_roles ur where ur.role = 'admin';
  end loop;
  return v_changed;
end $$;
revoke execute on function public.mp_sync_credit_reversal(uuid[],bigint,bigint,boolean) from public, anon, authenticated;
grant execute on function public.mp_sync_credit_reversal(uuid[],bigint,bigint,boolean) to service_role;

-- Every step towards publication needs a credit that is still paid for,
-- including articles that reserved theirs before the refund.
create or replace function public.mp_articles_credit_check() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_credits int; v_used int;
begin
  if new.lot_id is null or new.status not in ('in_review','approved','scheduled','published') then return new; end if;
  if tg_op = 'UPDATE' and new.status = old.status and new.lot_id is not distinct from old.lot_id
     and new.publish_at is not distinct from old.publish_at then return new; end if;
  select credits into v_credits from public.mp_credit_lots where id = new.lot_id for update;
  select count(*) into v_used from public.mp_articles where lot_id = new.lot_id and id <> new.id and status <> 'rejected';
  if v_used + 1 > coalesce(v_credits, 0) then
    raise exception 'The payment for this article''s credit was refunded or disputed';
  end if;
  return new;
end $$;
revoke execute on function public.mp_articles_credit_check() from public, anon, authenticated;
create trigger mp_articles_credit_check before insert or update on public.mp_articles
  for each row execute function public.mp_articles_credit_check();