-- onlab: pembayaran langganan hanya lewat transfer bank.
-- Kolom method tetap menerima nilai lama (qris/ovo/gopay) untuk riwayat,
-- tetapi pembayaran BARU dari admin rumah sakit wajib 'transfer'.
drop policy if exists qc_pay_ins on public.qc_payments;
create policy qc_pay_ins on public.qc_payments for insert to authenticated
with check (
  (select public.qc_role(org_id)) = 'admin'
  and status = 'pending'
  and decided_by is null
  and created_by = (select public.qc_email())
  and length(coalesce(proof,'')) < 1500000
  and method = 'transfer'
);
alter table public.qc_payments alter column method set default 'transfer';
-- hapus tujuan pembayaran selain rekening bank dari konfigurasi
update public.qc_app_cfg set v = v - 'ovo' - 'gopay' - 'qris' where k = 'pay';
