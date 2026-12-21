-- الإعلانات في الصفحة الرئيسية (طُبّق على قاعدة البيانات في 2026-12-21)
create table if not exists public.site_ads (
  id uuid primary key default gen_random_uuid(),
  slot smallint not null unique check (slot between 1 and 3),
  title text,
  link_url text,
  slides jsonb not null default '[]'::jsonb,
  transition text not null default 'fade' check (transition in ('fade','slide','zoom')),
  interval_seconds smallint not null default 4 check (interval_seconds between 2 and 15),
  is_active boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.site_ads enable row level security;
create policy "Anyone reads active ads" on public.site_ads for select to anon, authenticated using (is_active);
create policy "Admins manage ads" on public.site_ads for all to authenticated using (is_admin()) with check (is_admin());
grant select on public.site_ads to anon, authenticated;
grant insert, update, delete on public.site_ads to authenticated;
insert into public.site_ads (slot) values (1),(2),(3) on conflict (slot) do nothing;
insert into storage.buckets (id, name, public) values ('ad-images','ad-images',true) on conflict (id) do nothing;
create policy "Admins upload ad images" on storage.objects for insert to authenticated with check (bucket_id = 'ad-images' and is_admin());
create policy "Admins update ad images" on storage.objects for update to authenticated using (bucket_id = 'ad-images' and is_admin()) with check (bucket_id = 'ad-images' and is_admin());
create policy "Admins delete ad images" on storage.objects for delete to authenticated using (bucket_id = 'ad-images' and is_admin());
