create extension if not exists pgcrypto;

create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  course text,
  kind text not null check (kind in ('pdf', 'image', 'markdown', 'text')),
  mime_type text not null,
  size_bytes bigint not null check (size_bytes <= 10485760),
  file_name text,
  storage_path text unique,
  excerpt text,
  text_content text,
  created_at timestamptz not null default now()
);

-- If the table already existed before adding file_name / excerpt:
alter table public.materials add column if not exists file_name text;
alter table public.materials add column if not exists excerpt text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('vault-materials', 'vault-materials', false, 10485760,
  array['application/pdf','image/jpeg','image/png','image/webp','text/markdown','text/plain'])
on conflict (id) do update set public = false, file_size_limit = 10485760;

alter table public.materials enable row level security;

-- Personal single-user access policy for client-side anon key usage.
-- For multi-user production apps, replace `using (true)` with `auth.uid() = user_id`.
drop policy if exists "Personal vault read" on public.materials;
create policy "Personal vault read"
  on public.materials for select
  using (true);

drop policy if exists "Personal vault insert" on public.materials;
create policy "Personal vault insert"
  on public.materials for insert
  with check (true);

drop policy if exists "Personal vault update" on public.materials;
create policy "Personal vault update"
  on public.materials for update
  using (true)
  with check (true);

drop policy if exists "Personal vault delete" on public.materials;
create policy "Personal vault delete"
  on public.materials for delete
  using (true);
