create table public.editorial_notes (
  id uuid primary key default gen_random_uuid(),
  edition text not null check (edition in ('cy','gr','intl')),
  note_date date not null,
  title text not null,
  body text not null,
  story_ids uuid[] not null default '{}',
  automated boolean not null default true,
  model text,
  status text not null default 'published' check (status in ('published','hidden')),
  created_at timestamptz not null default now(),
  unique (edition, note_date)
);
alter table public.editorial_notes enable row level security;
create policy "Public reads published notes" on public.editorial_notes for select to anon using (status = 'published');
create policy "Signed-in read notes" on public.editorial_notes for select to authenticated
  using (status = 'published' or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update notes" on public.editorial_notes for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete notes" on public.editorial_notes for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));