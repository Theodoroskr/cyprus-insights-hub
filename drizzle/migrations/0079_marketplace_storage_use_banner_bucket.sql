drop policy if exists "mp upload own folder" on storage.objects;
drop policy if exists "mp update own folder" on storage.objects;
create policy "mp upload own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'banner-images' and (storage.foldername(name))[1] = 'mp' and (storage.foldername(name))[2] = (select auth.uid())::text);