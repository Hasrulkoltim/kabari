-- onlab: dashboard super admin (kontrol semua rumah sakit)
alter table public.qc_orgs
  add column if not exists suspended boolean not null default false,
  add column if not exists note text;

-- RS yang ditangguhkan: data hanya bisa dibaca (semua kebijakan tulis memakai qc_active)
create or replace function public.qc_active(org text)
returns boolean language sql stable security definer set search_path to '' as $$
  select exists (select 1 from public.qc_orgs o where o.id = org and not o.suspended and o.paid_until + interval '3 days' > now())
$$;

-- ringkasan per rumah sakit, hanya super admin
create or replace function public.qc_super_overview()
returns table(id text, name text, city text, contact_wa text, source text, created_at timestamptz, created_by text,
  plan text, paid_until timestamptz, suspended boolean, note text,
  users int, admins int, admin_emails text, params int,
  results_total int, runs_month int, runs_7d int, last_input date, last_activity timestamptz, active_users_30d int, pending_pay int)
language plpgsql stable security definer set search_path to '' as $$
begin
  if not public.qc_is_super() then raise exception 'Hanya super admin'; end if;
  return query
  select o.id, o.name, o.city, o.contact_wa, o.source, o.created_at, o.created_by, o.plan, o.paid_until, o.suspended, o.note,
    (select count(*)::int from public.qc_members m where m.org_id = o.id),
    (select count(*)::int from public.qc_members m where m.org_id = o.id and m.role = 'admin'),
    (select string_agg(m.email, ', ' order by m.created_at) from public.qc_members m where m.org_id = o.id and m.role = 'admin'),
    (select count(*)::int from public.qc_params p where p.org_id = o.id),
    coalesce(r.tot, 0), coalesce(r.mon, 0), coalesce(r.d7, 0), r.last_date, r.last_upd, coalesce(r.au, 0),
    (select count(*)::int from public.qc_payments y where y.org_id = o.id and y.status = 'pending')
  from public.qc_orgs o
  left join lateral (
    select count(*)::int as tot,
      count(distinct (q.date, q.data->>'run')) filter (where q.date >= date_trunc('month', now())::date)::int as mon,
      count(distinct (q.date, q.data->>'run')) filter (where q.date >= current_date - 6)::int as d7,
      max(q.date) as last_date, max(q.updated_at) as last_upd,
      count(distinct q.updated_by) filter (where q.updated_at > now() - interval '30 days')::int as au
    from public.qc_results q where q.org_id = o.id) r on true
  order by o.name;
end $$;

-- ubah data / langganan / status RS, hanya super admin
create or replace function public.qc_super_update_org(org text, p jsonb)
returns void language plpgsql security definer set search_path to '' as $$
begin
  if not public.qc_is_super() then raise exception 'Hanya super admin'; end if;
  if p ? 'name' and length(trim(p->>'name')) < 3 then raise exception 'Nama rumah sakit terlalu pendek'; end if;
  if p ? 'name' and exists (select 1 from public.qc_orgs x where x.id <> org and x.name = upper(trim(p->>'name'))) then
    raise exception 'Nama rumah sakit sudah dipakai'; end if;
  update public.qc_orgs o set
    name       = case when p ? 'name' then upper(trim(p->>'name')) else o.name end,
    city       = case when p ? 'city' then nullif(trim(p->>'city'), '') else o.city end,
    contact_wa = case when p ? 'wa' then nullif(trim(p->>'wa'), '') else o.contact_wa end,
    note       = case when p ? 'note' then nullif(trim(p->>'note'), '') else o.note end,
    plan       = case when p->>'plan' in ('trial', 'paid') then p->>'plan' else o.plan end,
    paid_until = case when p ? 'until' then (p->>'until')::timestamptz else o.paid_until end,
    suspended  = case when p ? 'suspended' then (p->>'suspended')::boolean else o.suspended end
  where o.id = org;
  if not found then raise exception 'Rumah sakit tidak ditemukan'; end if;
end $$;

-- hapus RS beserta seluruh datanya; nama harus diketik ulang sebagai konfirmasi
create or replace function public.qc_super_delete_org(org text, confirm_name text)
returns void language plpgsql security definer set search_path to '' as $$
begin
  if not public.qc_is_super() then raise exception 'Hanya super admin'; end if;
  delete from public.qc_orgs o where o.id = org and o.name = upper(trim(confirm_name));
  if not found then raise exception 'Nama konfirmasi tidak cocok'; end if;
end $$;

revoke execute on function public.qc_super_overview() from public, anon;
revoke execute on function public.qc_super_update_org(text, jsonb) from public, anon;
revoke execute on function public.qc_super_delete_org(text, text) from public, anon;
grant execute on function public.qc_super_overview() to authenticated;
grant execute on function public.qc_super_update_org(text, jsonb) to authenticated;
grant execute on function public.qc_super_delete_org(text, text) to authenticated;
