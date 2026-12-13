drop policy "Published official notices are public" on public.opportunity_notices;
drop policy "Admins manage notices" on public.opportunity_notices;
create policy "Anon reads published notices" on public.opportunity_notices for select to anon using (status = 'published');
create policy "Members read published notices" on public.opportunity_notices for select to authenticated using (status = 'published' or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert notices" on public.opportunity_notices for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update notices" on public.opportunity_notices for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete notices" on public.opportunity_notices for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));