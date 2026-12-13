create policy "Members read applied changes of verified calls" on public.funding_call_changes
for select to authenticated
using (status = 'applied' and exists (select 1 from public.funding_calls c where c.id = call_id and c.status = 'verified'));