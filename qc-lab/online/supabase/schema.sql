-- QC Laboratorium Westgard (online) - skema Supabase
-- Jalankan sekali di SQL Editor Supabase (atau sebagai migration).

create table if not exists public.qc_members (
  email      text primary key,
  role       text not null default 'analis' check (role in ('admin','analis')),
  name       text,
  created_at timestamptz not null default now()
);

create table if not exists public.qc_params (
  id         text primary key,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by text
);

create table if not exists public.qc_results (
  id         text primary key,
  pid        text not null,
  date       date not null,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by text
);
create index if not exists qc_results_pid_date on public.qc_results (pid, date);

create table if not exists public.qc_settings (
  id         text primary key,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

-- updated_at otomatis
create or replace function public.qc_touch() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;

drop trigger if exists qc_params_touch on public.qc_params;
create trigger qc_params_touch before update on public.qc_params for each row execute function public.qc_touch();
drop trigger if exists qc_results_touch on public.qc_results;
create trigger qc_results_touch before update on public.qc_results for each row execute function public.qc_touch();
drop trigger if exists qc_settings_touch on public.qc_settings;
create trigger qc_settings_touch before update on public.qc_settings for each row execute function public.qc_touch();

-- Peran pengguna yang sedang login (null = belum terdaftar)
create or replace function public.qc_role() returns text
language sql stable security definer set search_path = '' as $$
  select m.role from public.qc_members m
  where m.email = lower(coalesce(auth.jwt() ->> 'email', ''))
$$;

-- Akun pertama yang login otomatis menjadi admin; selanjutnya admin menambah pengguna lain.
create or replace function public.qc_claim_admin() returns text
language plpgsql security definer set search_path = '' as $$
declare em text := lower(coalesce(auth.jwt() ->> 'email', ''));
begin
  if auth.uid() is null or em = '' then return null; end if;
  lock table public.qc_members in exclusive mode;
  if not exists (select 1 from public.qc_members) then
    insert into public.qc_members (email, role) values (em, 'admin');
  end if;
  return (select m.role from public.qc_members m where m.email = em);
end $$;

revoke execute on function public.qc_role() from public, anon;
revoke execute on function public.qc_claim_admin() from public, anon;
grant execute on function public.qc_role() to authenticated;
grant execute on function public.qc_claim_admin() to authenticated;

-- Row Level Security: hanya pengguna terdaftar yang bisa membaca/menulis
alter table public.qc_members  enable row level security;
alter table public.qc_params   enable row level security;
alter table public.qc_results  enable row level security;
alter table public.qc_settings enable row level security;

drop policy if exists qc_members_read on public.qc_members;
create policy qc_members_read on public.qc_members for select to authenticated
  using ((select public.qc_role()) is not null);
drop policy if exists qc_members_admin on public.qc_members;
create policy qc_members_admin on public.qc_members for all to authenticated
  using ((select public.qc_role()) = 'admin') with check ((select public.qc_role()) = 'admin');

drop policy if exists qc_params_rw on public.qc_params;
create policy qc_params_rw on public.qc_params for all to authenticated
  using ((select public.qc_role()) is not null) with check ((select public.qc_role()) is not null);
drop policy if exists qc_results_rw on public.qc_results;
create policy qc_results_rw on public.qc_results for all to authenticated
  using ((select public.qc_role()) is not null) with check ((select public.qc_role()) is not null);
drop policy if exists qc_settings_rw on public.qc_settings;
create policy qc_settings_rw on public.qc_settings for all to authenticated
  using ((select public.qc_role()) is not null) with check ((select public.qc_role()) is not null);

-- Sinkron langsung antar-HP
do $$ begin
  alter publication supabase_realtime add table public.qc_params, public.qc_results, public.qc_settings;
exception when duplicate_object then null; end $$;
