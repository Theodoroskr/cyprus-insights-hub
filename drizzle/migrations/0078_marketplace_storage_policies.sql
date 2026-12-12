create policy "mp upload own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'marketplace' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "mp update own folder" on storage.objects for update to authenticated
  using (bucket_id = 'marketplace' and (storage.foldername(name))[1] = (select auth.uid())::text);