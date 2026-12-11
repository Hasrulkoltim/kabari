-- Hanya satu super admin (pemilik onlab). Ganti OWNER_EMAIL dengan email pemilik sebelum dijalankan.
-- Setelah dijalankan, tabel qc_superadmins tidak bisa diubah dari aplikasi (hanya lewat SQL editor / service role).
delete from public.qc_superadmins where lower(email) <> lower('OWNER_EMAIL');
insert into public.qc_superadmins(email) values (lower('OWNER_EMAIL')) on conflict do nothing;
alter table public.qc_superadmins drop constraint if exists qc_superadmins_only_owner;
alter table public.qc_superadmins add constraint qc_superadmins_only_owner check (lower(email) = lower('OWNER_EMAIL'));
revoke insert, update, delete, truncate, references, trigger on public.qc_superadmins from authenticated, anon;
