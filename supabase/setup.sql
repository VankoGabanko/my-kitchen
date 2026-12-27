-- Run ONCE in a new free Supabase project, after manually creating your mother's
-- confirmed Auth user. Replace the placeholder UUID in the function below.
begin;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;
create or replace function private.is_cookbook_owner()
returns boolean language sql stable security invoker set search_path = ''
as $$ select auth.uid() = 'REPLACE_WITH_MOTHERS_USER_UUID'::uuid $$;
revoke all on function private.is_cookbook_owner() from public, anon;
grant execute on function private.is_cookbook_owner() to authenticated;
create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (length(btrim(title)) between 1 and 200),
  category text not null default 'other',
  description text not null default '',
  minutes integer not null default 0 check (minutes between 0 and 10080),
  servings integer not null default 4 check (servings between 1 and 1000),
  ingredients jsonb not null default '[]' check (jsonb_typeof(ingredients) = 'array'),
  steps jsonb not null default '[]' check (jsonb_typeof(steps) = 'array'),
  notes text not null default '',
  photos text[] not null default '{}' check (cardinality(photos) <= 6),
  favorite boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  bg text not null check (length(btrim(bg)) between 1 and 200),
  en text not null check (length(btrim(en)) between 1 and 200)
);
alter table public.recipes enable row level security;
alter table public.categories enable row level security;
revoke all on public.recipes, public.categories from anon, authenticated;
grant select, insert, update, delete on public.recipes, public.categories to authenticated;
create policy recipes_owner on public.recipes for all to authenticated
using (private.is_cookbook_owner() and owner_id = (select auth.uid()))
with check (private.is_cookbook_owner() and owner_id = (select auth.uid()));
create policy categories_owner on public.categories for all to authenticated
using (private.is_cookbook_owner() and owner_id = (select auth.uid()))
with check (private.is_cookbook_owner() and owner_id = (select auth.uid()));
create index recipes_owner_idx on public.recipes(owner_id,created_at desc);
create index categories_owner_idx on public.categories(owner_id);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('recipe-photos','recipe-photos',false,1000000,array['image/jpeg']);
create policy cookbook_photos_select on storage.objects for select to authenticated
using (bucket_id = 'recipe-photos' and private.is_cookbook_owner() and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy cookbook_photos_insert on storage.objects for insert to authenticated
with check (bucket_id = 'recipe-photos' and private.is_cookbook_owner() and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy cookbook_photos_delete on storage.objects for delete to authenticated
using (bucket_id = 'recipe-photos' and private.is_cookbook_owner() and (storage.foldername(name))[1] = (select auth.uid())::text);
commit;
