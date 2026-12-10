-- myQC push server (Web Push). Sudah diterapkan sebagai migration "qc_push".
create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Konfigurasi rahasia server (kunci VAPID dibuat otomatis oleh Edge Function, kunci cron): tidak bisa dibaca klien.
create schema if not exists qc_private;
revoke all on schema qc_private from public, anon, authenticated;
create table if not exists qc_private.cfg (k text primary key, v text not null);
insert into qc_private.cfg (k, v) values ('cron', encode(extensions.gen_random_bytes(24), 'hex')) on conflict (k) do nothing;

create or replace function public.qc_cfg_get(key text) returns text
language sql stable security definer set search_path = '' as $$ select v from qc_private.cfg where k = key $$;
create or replace function public.qc_cfg_init(key text, val text) returns text
language plpgsql security definer set search_path = '' as $$
begin insert into qc_private.cfg (k, v) values (key, val) on conflict (k) do nothing; return (select v from qc_private.cfg where k = key); end $$;
revoke execute on function public.qc_cfg_get(text) from public, anon, authenticated;
revoke execute on function public.qc_cfg_init(text, text) from public, anon, authenticated;
grant execute on function public.qc_cfg_get(text) to service_role;
grant execute on function public.qc_cfg_init(text, text) to service_role;

-- Langganan notifikasi push per perangkat
create table if not exists public.qc_push_subs (
  endpoint   text primary key,
  email      text not null,
  sub        jsonb not null,
  created_at timestamptz not null default now(),
  last_ok    timestamptz
);
alter table public.qc_push_subs enable row level security;
drop policy if exists qc_push_own on public.qc_push_subs;
create policy qc_push_own on public.qc_push_subs for all to authenticated
  using (email = lower(coalesce((select auth.jwt()) ->> 'email', '')))
  with check (email = lower(coalesce((select auth.jwt()) ->> 'email', '')) and (select public.qc_role()) is not null);
revoke all on public.qc_push_subs from anon;
grant select, insert, update, delete on public.qc_push_subs to authenticated;

-- Pengingat harian 10.00 WITA (02.00 UTC) bila QC hari itu belum diinput
select cron.unschedule('qc-reminder') where exists (select 1 from cron.job where jobname = 'qc-reminder');
select cron.schedule('qc-reminder', '0 2 * * *', $job$
  select net.http_post(
    url := 'https://tblqknxvjnaiirwmchlq.supabase.co/functions/v1/qc-push',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-key', (select v from qc_private.cfg where k = 'cron')),
    body := '{"type":"reminder"}'::jsonb,
    timeout_milliseconds := 20000)
$job$);
