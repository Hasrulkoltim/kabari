-- onlab: parameter RS acuan otomatis disalin ke setiap rumah sakit baru.
-- RS acuan disimpan di qc_app_cfg('tpl_org'); bawaan: rsud-koltim.
insert into public.qc_app_cfg (k, v) values ('tpl_org', '"rsud-koltim"'::jsonb)
on conflict (k) do nothing;

create or replace function public.qc_create_org(org_name text, inst text, admin_email text, admin_name text)
returns text language plpgsql security definer set search_path to '' as $function$
declare oid text; base text; em text := lower(trim(admin_email)); tpl text;
begin
  if not public.qc_is_super() then raise exception 'Hanya super admin yang bisa membuat rumah sakit'; end if;
  if coalesce(trim(org_name), '') = '' or em !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Nama rumah sakit dan email admin wajib diisi'; end if;
  base := trim(both '-' from regexp_replace(lower(trim(org_name)), '[^a-z0-9]+', '-', 'g'));
  oid := left(coalesce(nullif(base, ''), 'rs'), 40) || '-' || substr(md5(random()::text), 1, 5);
  insert into public.qc_orgs (id, name, created_by) values (oid, upper(trim(org_name)), public.qc_email());
  insert into public.qc_members (org_id, email, role, name) values (oid, em, 'admin', nullif(trim(admin_name), ''));
  insert into public.qc_settings (org_id, id, data) values (oid, 'lab',
    jsonb_build_object('rs', upper(trim(org_name)), 'inst', coalesce(nullif(upper(trim(inst)), ''), 'INSTALASI LABORATORIUM'), 'kota', '', 'dpjp', ''));
  -- salin definisi parameter (tanpa hasil QC) dari RS acuan
  select v #>> '{}' into tpl from public.qc_app_cfg where k = 'tpl_org';
  insert into public.qc_params (org_id, id, data, updated_by)
    select oid, p.id, p.data, 'template:' || p.org_id
    from public.qc_params p where p.org_id = coalesce(tpl, 'rsud-koltim');
  return oid;
end $function$;
