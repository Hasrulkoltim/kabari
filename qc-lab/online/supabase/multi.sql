-- myQC: banyak rumah sakit (multi-tenant). Diterapkan sebagai migration "qc_multi".
-- Setiap baris data milik satu rumah sakit (org_id). Pengguna bisa anggota beberapa RS.
-- Hanya super admin yang bisa membuat rumah sakit baru.

create table if not exists public.qc_orgs (
  id         text primary key,
  name       text not null,
  created_at timestamptz not null default now(),
  created_by text
);
create table if not exists public.qc_superadmins (email text primary key);

insert into public.qc_orgs (id, name) values ('rsud-koltim', 'RSUD KOLAKA TIMUR') on conflict do nothing;
insert into public.qc_superadmins (email) values ('ismirawatihasrul@gmail.com'), ('investamakoltim@gmail.com') on conflict do nothing;

-- org_id di semua tabel data; data lama masuk ke RSUD Kolaka Timur
do $$
declare t text;
begin
  foreach t in array array['qc_members','qc_params','qc_results','qc_settings'] loop
    execute format('alter table public.%I add column if not exists org_id text', t);
    execute format('update public.%I set org_id = %L where org_id is null', t, 'rsud-koltim');
    execute format('alter table public.%I alter column org_id set not null', t);
    execute format('alter table public.%I drop constraint if exists %I', t, t || '_org_fk');
    execute format('alter table public.%I add constraint %I foreign key (org_id) references public.qc_orgs(id) on delete cascade', t, t || '_org_fk');
    execute format('create index if not exists %I on public.%I (org_id)', t || '_org_idx', t);
  end loop;
end $$;
alter table public.qc_members drop constraint if exists qc_members_pkey;
alter table public.qc_members add primary key (org_id, email);
alter table public.qc_settings drop constraint if exists qc_settings_pkey;
alter table public.qc_settings add primary key (org_id, id);

-- Fungsi peran
create or replace function public.qc_email() returns text
language sql stable set search_path = '' as $$ select lower(coalesce(auth.jwt() ->> 'email', '')) $$;
create or replace function public.qc_role(org text) returns text
language sql stable security definer set search_path = '' as $$
  select m.role from public.qc_members m where m.org_id = org and m.email = public.qc_email()
$$;
create or replace function public.qc_is_super() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.qc_superadmins s where s.email = public.qc_email())
$$;
create or replace function public.qc_my_orgs() returns table (org_id text, name text, role text)
language sql stable security definer set search_path = '' as $$
  select m.org_id, o.name, m.role from public.qc_members m join public.qc_orgs o on o.id = m.org_id
  where m.email = public.qc_email() order by o.name
$$;
-- Super admin membuat rumah sakit baru beserta admin pertamanya
create or replace function public.qc_create_org(org_name text, inst text, admin_email text, admin_name text) returns text
language plpgsql security definer set search_path = '' as $$
declare oid text; base text; em text := lower(trim(admin_email));
begin
  if not public.qc_is_super() then raise exception 'Hanya super admin yang bisa membuat rumah sakit'; end if;
  if coalesce(trim(org_name), '') = '' or em !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Nama rumah sakit dan email admin wajib diisi'; end if;
  base := trim(both '-' from regexp_replace(lower(trim(org_name)), '[^a-z0-9]+', '-', 'g'));
  oid := left(coalesce(nullif(base, ''), 'rs'), 40) || '-' || substr(md5(random()::text), 1, 5);
  insert into public.qc_orgs (id, name, created_by) values (oid, upper(trim(org_name)), public.qc_email());
  insert into public.qc_members (org_id, email, role, name) values (oid, em, 'admin', nullif(trim(admin_name), ''));
  insert into public.qc_settings (org_id, id, data) values (oid, 'lab',
    jsonb_build_object('rs', upper(trim(org_name)), 'inst', coalesce(nullif(upper(trim(inst)), ''), 'INSTALASI LABORATORIUM'), 'kota', '', 'dpjp', ''));
  return oid;
end $$;
create or replace function public.qc_rename_org(org text, org_name text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not (public.qc_is_super() or public.qc_role(org) = 'admin') then raise exception 'Tidak diizinkan'; end if;
  update public.qc_orgs set name = upper(trim(org_name)) where id = org;
end $$;

revoke execute on function public.qc_role(text), public.qc_is_super(), public.qc_my_orgs(), public.qc_create_org(text,text,text,text), public.qc_rename_org(text,text) from public, anon;
grant execute on function public.qc_role(text), public.qc_is_super(), public.qc_my_orgs(), public.qc_create_org(text,text,text,text), public.qc_rename_org(text,text) to authenticated;

-- Row Level Security per rumah sakit
alter table public.qc_orgs enable row level security;
alter table public.qc_superadmins enable row level security;
drop policy if exists qc_orgs_read on public.qc_orgs;
create policy qc_orgs_read on public.qc_orgs for select to authenticated
  using ((select public.qc_is_super()) or (select public.qc_role(id)) is not null);
drop policy if exists qc_super_self on public.qc_superadmins;
create policy qc_super_self on public.qc_superadmins for select to authenticated using (email = (select public.qc_email()));
revoke all on public.qc_orgs, public.qc_superadmins from anon;
grant select on public.qc_orgs, public.qc_superadmins to authenticated;

drop policy if exists qc_members_read on public.qc_members;
drop policy if exists qc_members_admin on public.qc_members;
create policy qc_members_read on public.qc_members for select to authenticated
  using ((select public.qc_role(org_id)) is not null or (select public.qc_is_super()));
create policy qc_members_ins on public.qc_members for insert to authenticated
  with check ((select public.qc_role(org_id)) = 'admin' or (select public.qc_is_super()));
create policy qc_members_upd on public.qc_members for update to authenticated
  using ((select public.qc_role(org_id)) = 'admin' or (select public.qc_is_super()))
  with check ((select public.qc_role(org_id)) = 'admin' or (select public.qc_is_super()));
create policy qc_members_del on public.qc_members for delete to authenticated
  using ((select public.qc_role(org_id)) = 'admin' or (select public.qc_is_super()));

drop policy if exists qc_params_rw on public.qc_params;
create policy qc_params_rw on public.qc_params for all to authenticated
  using ((select public.qc_role(org_id)) is not null) with check ((select public.qc_role(org_id)) is not null);
drop policy if exists qc_results_rw on public.qc_results;
create policy qc_results_rw on public.qc_results for all to authenticated
  using ((select public.qc_role(org_id)) is not null) with check ((select public.qc_role(org_id)) is not null);
drop policy if exists qc_settings_rw on public.qc_settings;
create policy qc_settings_rw on public.qc_settings for all to authenticated
  using ((select public.qc_role(org_id)) is not null) with check ((select public.qc_role(org_id)) is not null);

drop policy if exists qc_push_own on public.qc_push_subs;
create policy qc_push_own on public.qc_push_subs for all to authenticated
  using (email = (select public.qc_email()))
  with check (email = (select public.qc_email()) and exists (select 1 from public.qc_my_orgs()));

-- qc_multi_pk: kunci data per rumah sakit (cadangan dari RS lain tidak bentrok)
alter table public.qc_params drop constraint qc_params_pkey, add primary key (org_id, id);
alter table public.qc_results drop constraint qc_results_pkey, add primary key (org_id, id);

-- qc_multi_cleanup: setelah klien baru terpasang
alter table public.qc_members alter column org_id drop default;
alter table public.qc_params alter column org_id drop default;
alter table public.qc_results alter column org_id drop default;
alter table public.qc_settings alter column org_id drop default;
drop function if exists public.qc_claim_admin();
drop function if exists public.qc_role();
