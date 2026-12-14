-- SENTINELLE: schéma cloud optionnel.
-- À exécuter après avoir créé exactement deux utilisateurs Supabase Auth.
-- En local, l'application continue de fonctionner avec IndexedDB sans ce schéma.
create table if not exists public.sentinel_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  guard_slot smallint not null check (guard_slot in (1, 2)),
  display_name text not null,
  residence text not null default '',
  created_at timestamptz not null default now(),
  unique (guard_slot)
);

create table if not exists public.sentinel_records (
  id uuid primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  record_type text not null check (record_type in ('cycle','punch','entry','voice_index','audit','tombstone')),
  payload jsonb not null,
  updated_at timestamptz not null default now()
);
create index if not exists sentinel_records_owner_updated on public.sentinel_records(owner_id, updated_at desc);
alter table public.sentinel_records drop constraint if exists sentinel_records_record_type_check;
alter table public.sentinel_records add constraint sentinel_records_record_type_check check (record_type in ('cycle','punch','entry','voice_index','audit','tombstone'));

alter table public.sentinel_profiles enable row level security;
alter table public.sentinel_records enable row level security;
drop policy if exists "sentinels read own profile" on public.sentinel_profiles;
create policy "sentinels read own profile" on public.sentinel_profiles for select to authenticated using (id = (select auth.uid()));
drop policy if exists "sentinels read own records" on public.sentinel_records;
create policy "sentinels read own records" on public.sentinel_records for select to authenticated using (owner_id = (select auth.uid()));
drop policy if exists "sentinels insert own records" on public.sentinel_records;
create policy "sentinels insert own records" on public.sentinel_records for insert to authenticated with check (owner_id = (select auth.uid()));
drop policy if exists "sentinels update own records" on public.sentinel_records;
create policy "sentinels update own records" on public.sentinel_records for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
drop policy if exists "sentinels delete own records" on public.sentinel_records;
create policy "sentinels delete own records" on public.sentinel_records for delete to authenticated using (owner_id = (select auth.uid()));
grant select on public.sentinel_profiles to authenticated;
grant select, insert, update, delete on public.sentinel_records to authenticated;

insert into storage.buckets (id, name, public)
values ('sentinel-voices', 'sentinel-voices', false)
on conflict (id) do nothing;
drop policy if exists "sentinels read own voice files" on storage.objects;
create policy "sentinels read own voice files" on storage.objects for select to authenticated using (bucket_id = 'sentinel-voices' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "sentinels add own voice files" on storage.objects;
create policy "sentinels add own voice files" on storage.objects for insert to authenticated with check (bucket_id = 'sentinel-voices' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "sentinels update own voice files" on storage.objects;
create policy "sentinels update own voice files" on storage.objects for update to authenticated using (bucket_id = 'sentinel-voices' and (storage.foldername(name))[1] = (select auth.uid())::text) with check (bucket_id = 'sentinel-voices' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "sentinels delete own voice files" on storage.objects;
create policy "sentinels delete own voice files" on storage.objects for delete to authenticated using (bucket_id = 'sentinel-voices' and (storage.foldername(name))[1] = (select auth.uid())::text);
