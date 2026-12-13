create table public.opportunity_notices (
  id uuid primary key default gen_random_uuid(),
  source text not null check (source in ('ted','worldbank','ebrd','espa')),
  reference text not null,
  title text not null,
  title_en text,
  title_el text,
  buyer text,
  country text,
  notice_type text,
  published_at date,
  deadline_at timestamptz,
  value_eur numeric,
  currency text,
  cpv_codes text[] not null default '{}',
  official_url text not null,
  status text not null default 'published' check (status in ('published','hidden')),
  origin text not null default 'import' check (origin in ('import','manual')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (source, reference)
);
create index opportunity_notices_deadline on public.opportunity_notices (deadline_at);
alter table public.opportunity_notices enable row level security;
create policy "Published official notices are public" on public.opportunity_notices for select to anon, authenticated using (status = 'published');
create policy "Admins manage notices" on public.opportunity_notices for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create trigger opportunity_notices_updated before update on public.opportunity_notices for each row execute function public.update_updated_at_column();

insert into public.open_data_sources (slug, title_en, title_el, publisher, portal_url, upstream_url, format, licence, check_frequency, module, dashboard_path, enabled, status) values
 ('ted-greece','TED: EU tenders in Greece','TED: Ευρωπαϊκοί διαγωνισμοί στην Ελλάδα','Publications Office of the EU','https://ted.europa.eu','https://api.ted.europa.eu/v3/notices/search','JSON API','EU reuse (Decision 2011/833/EU)','daily','opportunities','/greece/funding',true,'pending'),
 ('worldbank-procurement','World Bank procurement notices','Προκηρύξεις Παγκόσμιας Τράπεζας','World Bank','https://projects.worldbank.org/en/projects-operations/procurement','https://search.worldbank.org/api/v2/procnotices','JSON API','CC BY 4.0','daily','opportunities','/greece/funding',true,'pending'),
 ('ebrd-procurement','EBRD project procurement (ECEPP)','Προμήθειες έργων EBRD (ECEPP)','EBRD','https://ecepp.ebrd.com',null,'Web pages','Editorial entry only (site blocks automated access)','weekly','opportunities','/greece/funding',false,'manual'),
 ('espa-calls','ΕΣΠΑ: προσκλήσεις','ΕΣΠΑ: προσκλήσεις','Ειδική Γραμματεία ΕΣΠΑ','https://www.espa.gr',null,'Web pages','Editorial entry only (site blocks automated access)','weekly','opportunities','/greece/funding',false,'manual')
on conflict (slug) do nothing;