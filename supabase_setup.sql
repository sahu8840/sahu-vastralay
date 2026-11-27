-- Run this entire script in Supabase SQL Editor.

create table if not exists public.clothing_items (
  id text primary key,
  photo_url text not null,
  price integer not null check (price > 0),
  category text not null check (category in ('saree', 'pant', 'shirt', 'ladies_suit')),
  tags text[] not null default '{}',
  created_at bigint not null
);

create index if not exists clothing_items_created_at_idx
  on public.clothing_items (created_at desc);

alter table public.clothing_items enable row level security;

-- Public catalog: no Supabase authentication is required.
drop policy if exists "Public can read clothing items" on public.clothing_items;
create policy "Public can read clothing items"
  on public.clothing_items for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can publish clothing items" on public.clothing_items;
create policy "Public can publish clothing items"
  on public.clothing_items for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Public can update clothing items" on public.clothing_items;
create policy "Public can update clothing items"
  on public.clothing_items for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Public can delete clothing items" on public.clothing_items;
create policy "Public can delete clothing items"
  on public.clothing_items for delete
  to anon, authenticated
  using (true);

insert into storage.buckets (id, name, public)
values ('clothing-photos', 'clothing-photos', true)
on conflict (id) do update set public = true;

-- Public photo access and uploads. No authentication is required.
drop policy if exists "Public can view clothing photos" on storage.objects;
create policy "Public can view clothing photos"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'clothing-photos');

drop policy if exists "Public can upload clothing photos" on storage.objects;
create policy "Public can upload clothing photos"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'clothing-photos');

drop policy if exists "Public can update clothing photos" on storage.objects;
create policy "Public can update clothing photos"
  on storage.objects for update
  to anon, authenticated
  using (bucket_id = 'clothing-photos')
  with check (bucket_id = 'clothing-photos');

drop policy if exists "Public can delete clothing photos" on storage.objects;
create policy "Public can delete clothing photos"
  on storage.objects for delete
  to anon, authenticated
  using (bucket_id = 'clothing-photos');

-- Supabase API roles need table privileges in addition to RLS policies.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.clothing_items to anon, authenticated;

-- Optional: enable live catalog updates for the Supabase Realtime service.
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'clothing_items'
  ) then
    alter publication supabase_realtime add table public.clothing_items;
  end if;
end $$;
