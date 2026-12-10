-- onlab: langganan freemium (uji coba 1 bulan, lalu Rp199.000/bulan)
-- Pembayaran OVO / GoPay / QRIS / Transfer dikonfirmasi manual oleh super admin.
-- RS yang langganannya habis (lewat masa tenggang 3 hari) menjadi hanya-baca.

alter table public.qc_orgs add column if not exists paid_until timestamptz not null default (now() + interval '30 days');
alter table public.qc_orgs add column if not exists plan text not null default 'trial' check (plan in ('trial','paid'));
update public.qc_orgs set paid_until = now() + interval '30 days' where plan = 'trial';

-- Pengaturan aplikasi (harga, tujuan pembayaran, QRIS, WhatsApp konsultasi)
create table if not exists public.qc_app_cfg (k text primary key, v jsonb not null);
insert into public.qc_app_cfg (k, v) values
  ('price', '199000'::jsonb),
  ('pay', jsonb_build_object('bank','', 'rek','', 'an','', 'ovo','', 'gopay','', 'qris','', 'wa',''))
on conflict do nothing;

create table if not exists public.qc_payments (
  id           uuid primary key default gen_random_uuid(),
  org_id       text not null references public.qc_orgs(id) on delete cascade,
  months       int  not null check (months between 1 and 12),
  amount       int  not null,
  method       text not null check (method in ('qris','ovo','gopay','transfer')),
  proof        text,
  note         text,
  status       text not null default 'pending' check (status in ('pending','confirmed','rejected')),
  reason       text,
  created_by   text not null default public.qc_email(),
  created_at   timestamptz not null default now(),
  decided_by   text,
  decided_at   timestamptz
);
create index if not exists qc_payments_org_idx on public.qc_payments (org_id, created_at desc);

-- Langganan aktif (termasuk masa tenggang 3 hari)
create or replace function public.qc_active(org text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.qc_orgs o where o.id = org and o.paid_until + interval '3 days' > now())
$$;

drop policy if exists qc_push_own on public.qc_push_subs;
drop function if exists public.qc_my_orgs();
create function public.qc_my_orgs() returns table (org_id text, name text, role text, paid_until timestamptz, plan text)
language sql stable security definer set search_path = '' as $$
  select m.org_id, o.name, m.role, o.paid_until, o.plan from public.qc_members m join public.qc_orgs o on o.id = m.org_id
  where m.email = public.qc_email() order by o.name
$$;
create policy qc_push_own on public.qc_push_subs for all to authenticated
  using (email = (select public.qc_email()))
  with check (email = (select public.qc_email()) and exists (select 1 from public.qc_my_orgs()));

create or replace function public.qc_decide_payment(pid uuid, ok boolean, why text default null) returns timestamptz
language plpgsql security definer set search_path = '' as $$
declare p public.qc_payments; until timestamptz;
begin
  if not public.qc_is_super() then raise exception 'Hanya super admin yang bisa mengonfirmasi pembayaran'; end if;
  select * into p from public.qc_payments where id = pid for update;
  if p.id is null then raise exception 'Pembayaran tidak ditemukan'; end if;
  if p.status <> 'pending' then raise exception 'Pembayaran ini sudah diproses'; end if;
  if ok then
    update public.qc_orgs set paid_until = greatest(paid_until, now()) + make_interval(months => p.months), plan = 'paid'
      where id = p.org_id returning paid_until into until;
  end if;
  update public.qc_payments set status = case when ok then 'confirmed' else 'rejected' end,
    reason = nullif(trim(why), ''), decided_by = public.qc_email(), decided_at = now() where id = pid;
  return until;
end $$;

create or replace function public.qc_extend_org(org text, months int) returns timestamptz
language plpgsql security definer set search_path = '' as $$
declare until timestamptz;
begin
  if not public.qc_is_super() then raise exception 'Hanya super admin'; end if;
  if months < 1 or months > 24 then raise exception 'Jumlah bulan 1–24'; end if;
  update public.qc_orgs set paid_until = greatest(paid_until, now()) + make_interval(months => months) where id = org returning paid_until into until;
  return until;
end $$;

revoke execute on function public.qc_active(text), public.qc_my_orgs(), public.qc_decide_payment(uuid,boolean,text), public.qc_extend_org(text,int) from public, anon;
grant execute on function public.qc_active(text), public.qc_my_orgs(), public.qc_decide_payment(uuid,boolean,text), public.qc_extend_org(text,int) to authenticated;

-- RLS
alter table public.qc_app_cfg enable row level security;
alter table public.qc_payments enable row level security;
revoke all on public.qc_app_cfg, public.qc_payments from anon;
grant select, insert, update on public.qc_app_cfg to authenticated;
grant select, insert on public.qc_payments to authenticated;

drop policy if exists qc_cfg_read on public.qc_app_cfg;
create policy qc_cfg_read on public.qc_app_cfg for select to authenticated using (true);
drop policy if exists qc_cfg_write on public.qc_app_cfg;
create policy qc_cfg_write on public.qc_app_cfg for insert to authenticated with check ((select public.qc_is_super()));
drop policy if exists qc_cfg_upd on public.qc_app_cfg;
create policy qc_cfg_upd on public.qc_app_cfg for update to authenticated using ((select public.qc_is_super())) with check ((select public.qc_is_super()));

drop policy if exists qc_pay_read on public.qc_payments;
create policy qc_pay_read on public.qc_payments for select to authenticated
  using ((select public.qc_role(org_id)) is not null or (select public.qc_is_super()));
drop policy if exists qc_pay_ins on public.qc_payments;
create policy qc_pay_ins on public.qc_payments for insert to authenticated
  with check ((select public.qc_role(org_id)) = 'admin' and status = 'pending' and decided_by is null
              and created_by = (select public.qc_email()) and length(coalesce(proof,'')) < 1500000);

-- Data QC: baca selalu boleh, tulis hanya bila langganan aktif
do $$
declare t text;
begin
  foreach t in array array['qc_params','qc_results','qc_settings'] loop
    execute format('drop policy if exists %I on public.%I', t || '_rw', t);
    execute format('drop policy if exists %I on public.%I', t || '_read', t);
    execute format('drop policy if exists %I on public.%I', t || '_ins', t);
    execute format('drop policy if exists %I on public.%I', t || '_upd', t);
    execute format('drop policy if exists %I on public.%I', t || '_del', t);
    execute format('create policy %I on public.%I for select to authenticated using ((select public.qc_role(org_id)) is not null)', t || '_read', t);
    execute format('create policy %I on public.%I for insert to authenticated with check ((select public.qc_role(org_id)) is not null and (select public.qc_active(org_id)))', t || '_ins', t);
    execute format('create policy %I on public.%I for update to authenticated using ((select public.qc_role(org_id)) is not null and (select public.qc_active(org_id))) with check ((select public.qc_role(org_id)) is not null and (select public.qc_active(org_id)))', t || '_upd', t);
    execute format('create policy %I on public.%I for delete to authenticated using ((select public.qc_role(org_id)) is not null and (select public.qc_active(org_id)))', t || '_del', t);
  end loop;
end $$;

