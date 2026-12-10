-- onlab: pendaftaran mandiri rumah sakit baru + harga promo.

-- 1) Info tambahan RS
alter table public.qc_orgs add column if not exists source text not null default 'super';
alter table public.qc_orgs add column if not exists contact_wa text;
alter table public.qc_orgs add column if not exists city text;

-- 2) Pembuat RS bersama (dipakai super admin & pendaftaran mandiri)
create or replace function public._qc_make_org(org_name text, inst text, city text, admin_email text, admin_name text, src text, wa text)
returns text language plpgsql security definer set search_path to '' as $f$
declare oid text; base text; em text := lower(trim(admin_email)); tpl text;
begin
  if coalesce(trim(org_name), '') = '' or em !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Nama rumah sakit dan email admin wajib diisi'; end if;
  base := trim(both '-' from regexp_replace(lower(trim(org_name)), '[^a-z0-9]+', '-', 'g'));
  oid := left(coalesce(nullif(base, ''), 'rs'), 40) || '-' || substr(md5(random()::text), 1, 5);
  insert into public.qc_orgs (id, name, created_by, source, contact_wa, city)
    values (oid, upper(trim(org_name)), public.qc_email(), src, nullif(trim(wa), ''), nullif(trim(city), ''));
  insert into public.qc_members (org_id, email, role, name) values (oid, em, 'admin', nullif(trim(admin_name), ''));
  insert into public.qc_settings (org_id, id, data) values (oid, 'lab',
    jsonb_build_object('rs', upper(trim(org_name)), 'inst', coalesce(nullif(upper(trim(inst)), ''), 'INSTALASI LABORATORIUM'),
      'kota', coalesce(trim(city), ''), 'dpjp', ''));
  select v #>> '{}' into tpl from public.qc_app_cfg where k = 'tpl_org';
  insert into public.qc_params (org_id, id, data, updated_by)
    select oid, p.id, p.data, 'template:' || p.org_id from public.qc_params p where p.org_id = coalesce(tpl, 'rsud-koltim');
  return oid;
end $f$;
revoke all on function public._qc_make_org(text,text,text,text,text,text,text) from public, anon, authenticated;

create or replace function public.qc_create_org(org_name text, inst text, admin_email text, admin_name text)
returns text language plpgsql security definer set search_path to '' as $f$
begin
  if not public.qc_is_super() then raise exception 'Hanya super admin yang bisa membuat rumah sakit'; end if;
  return public._qc_make_org(org_name, inst, null, admin_email, admin_name, 'super', null);
end $f$;

-- 3) Pendaftaran mandiri: pengguna login (email terkonfirmasi) mendaftarkan RS-nya sendiri dan menjadi admin
create or replace function public.qc_register_org(org_name text, inst text, city text, wa text, admin_name text)
returns text language plpgsql security definer set search_path to '' as $f$
declare em text := public.qc_email(); ok boolean;
begin
  if auth.uid() is null or em = '' then raise exception 'Silakan masuk terlebih dahulu'; end if;
  select email_confirmed_at is not null into ok from auth.users where id = auth.uid();
  if not coalesce(ok, false) then raise exception 'Konfirmasi email Anda terlebih dahulu'; end if;
  if coalesce(trim(org_name), '') = '' then raise exception 'Nama rumah sakit wajib diisi'; end if;
  if length(trim(org_name)) > 120 or length(coalesce(inst,'')) > 120 or length(coalesce(city,'')) > 80 or length(coalesce(wa,'')) > 30 then
    raise exception 'Isian terlalu panjang'; end if;
  if coalesce(trim(wa), '') !~ '^\+?[0-9 ()-]{8,20}$' then raise exception 'Nomor WhatsApp tidak valid'; end if;
  if exists (select 1 from public.qc_orgs where created_by = em and source = 'self') then
    raise exception 'Akun ini sudah pernah mendaftarkan rumah sakit. Hubungi pengelola onlab untuk menambah rumah sakit lain.'; end if;
  if exists (select 1 from public.qc_orgs where name = upper(trim(org_name))) then
    raise exception 'Rumah sakit dengan nama ini sudah terdaftar di onlab. Minta admin laboratoriumnya menambahkan email Anda.'; end if;
  return public._qc_make_org(org_name, inst, city, em, admin_name, 'self', wa);
end $f$;
revoke all on function public.qc_register_org(text,text,text,text,text) from public, anon;
grant execute on function public.qc_register_org(text,text,text,text,text) to authenticated;

-- 4) Nama pengguna otomatis dari formulir Daftar saat admin menambahkan email-nya
create or replace function public.qc_member_name() returns trigger language plpgsql security definer set search_path to '' as $f$
begin
  if coalesce(trim(new.name), '') = '' then
    select nullif(trim(u.raw_user_meta_data ->> 'name'), '') into new.name from auth.users u where lower(u.email) = lower(new.email) limit 1;
  end if;
  return new;
end $f$;
drop trigger if exists qc_member_name on public.qc_members;
create trigger qc_member_name before insert on public.qc_members for each row execute function public.qc_member_name();

-- 5) Harga promo: harga per paket bulan + harga coret
update public.qc_app_cfg set v = '49000'::jsonb where k = 'price';
insert into public.qc_app_cfg (k, v) values ('price', '49000'::jsonb) on conflict (k) do nothing;
insert into public.qc_app_cfg (k, v) values ('pricing',
  '{"promo":"Promo Tahun Baru","strike":99000,"plans":{"1":49000,"3":139000,"6":259000,"12":469000}}'::jsonb)
on conflict (k) do update set v = excluded.v;

-- harga boleh dibaca calon pendaftar (belum login); data pembayaran tetap hanya untuk pengguna login
drop policy if exists qc_cfg_price_anon on public.qc_app_cfg;
create policy qc_cfg_price_anon on public.qc_app_cfg for select to anon using (k in ('price', 'pricing'));
grant select on public.qc_app_cfg to anon;
