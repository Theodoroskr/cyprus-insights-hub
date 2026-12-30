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

    -- Uncovered stories give their credit back, furthest from publication first,
    -- so the covered ones can proceed and the rest can use another package.
    -- A scheduled story whose date has passed is already live and stays.
    select count(*) into v_used from public.mp_articles where lot_id = l.id and status <> 'rejected';
    if v_used > v_left then
      perform set_config('mp.trusted','on',true);
      for r in select id, status, sponsored_content_id from public.mp_articles
        where lot_id = l.id
          and (status in ('changes_requested','in_review','approved') or (status = 'scheduled' and publish_at > now()))
        order by array_position(array['changes_requested','in_review','approved','scheduled'], status),
          publish_at desc nulls first, submitted_at desc nulls first, id
        limit v_used - v_left
      loop
        if r.status = 'scheduled' then
          update public.sponsored_content set active = false where id = r.sponsored_content_id;
        end if;
        update public.mp_articles set status = 'changes_requested', lot_id = null,
          editor_notes = case when r.status = 'changes_requested' and editor_notes is not null then editor_notes || E'\n' else '' end
            || 'The payment for this article was refunded or disputed. Submit it again to use another available credit.'
          where id = r.id;
        v_used := v_used - 1;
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