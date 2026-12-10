# onlab — versi online (Supabase)

Sama dengan `qc-lab/index.html`, tetapi data disimpan di Supabase sehingga bisa dipakai banyak HP sekaligus.

- Login email + password (Supabase Auth). Akun pertama yang login otomatis menjadi **admin**.
- Admin menambahkan email analis/dokter di menu **Atur → Pengguna**; hanya email terdaftar yang bisa membaca/menulis data (Row Level Security).
- Perubahan tersinkron langsung antar-HP (Realtime). Bila offline, data disimpan sementara di HP dan dikirim saat online.

## Alamat
https://onlab.id (Hostinger; alamat lama https://qc.kabari.online tetap aktif) · database: proyek Supabase "QC Lab RSUD Koltim" (Singapura).

## Pemasangan
1. Jalankan `supabase/schema.sql` di proyek Supabase.
2. Isi `SB_URL` dan `SB_KEY` (publishable/anon key) di `index.html`.
3. Unggah `index.html` dan folder `vendor/` ke hosting statis mana pun (Hostinger, Netlify, dll.).
4. Di Supabase → Authentication → URL Configuration, isi Site URL dengan alamat aplikasi.

## Banyak rumah sakit

- Setiap rumah sakit (`qc_orgs`) punya parameter, hasil QC, identitas lab, dan pengguna sendiri. RLS memisahkan datanya lewat kolom `org_id` (lihat `supabase/multi.sql`).
- Hanya **super admin** (`qc_superadmins`) yang bisa menambah rumah sakit: tab **Kontrol** → Tambah rumah sakit. Isi nama RS, nama instalasi, serta email dan nama admin pertama. Admin itu lalu membuat akun sendiri dan menambahkan analisnya.
- Satu akun boleh terdaftar di beberapa RS. Ikon gedung di kanan atas membuka daftar untuk berpindah RS.
- Notifikasi push hanya dikirim ke anggota RS yang sama. Pengingat harian dihitung per RS.
- Menambah super admin (SQL Editor): `insert into qc_superadmins(email) values ('nama@contoh.com');`

## Parameter bawaan RS baru

Saat super admin membuat rumah sakit baru, semua parameter dari RS acuan (bawaan `rsud-koltim`, diatur di `qc_app_cfg` kunci `tpl_org`) otomatis disalin, tanpa hasil QC. Lihat `supabase/template.sql`.

## Langganan (freemium)

- Rumah sakit baru mendapat **uji coba gratis 1 bulan**, lalu **Rp199.000/bulan** (sudah termasuk konsultasi dan perawatan sistem). Lihat `supabase/billing.sql`.
- Admin RS membayar lewat menu **Langganan** dengan transfer bank, lalu mengunggah bukti pembayaran.
- Super admin memeriksa bukti di Kontrol → **Pembayaran masuk**, lalu menekan Konfirmasi (langganan bertambah sesuai jumlah bulan) atau Tolak (dengan alasan). Admin RS mendapat notifikasi.
- Tujuan pembayaran (rekening bank; pembayaran hanya lewat transfer bank) beserta WhatsApp konsultasi dan harga diatur super admin di Kontrol → **Harga & tujuan pembayaran**.
- Setelah langganan habis ada masa tenggang 3 hari. Setelah itu RS menjadi **hanya-baca**: data tetap bisa dilihat dan diunduh, tetapi input dikunci. Ini ditegakkan oleh RLS di database, bukan hanya di tampilan.
- Pengingat langganan otomatis dikirim ke admin RS 7, 3, dan 1 hari sebelum berakhir, pada hari berakhir, dan 3 hari setelahnya.

## Kontrol rumah sakit (super admin)

Tab **Kontrol** hanya muncul untuk super admin. Isinya:

- Ringkasan: jumlah rumah sakit, berlangganan, uji coba, yang perlu perhatian (berakhir, masa tenggang, ≤7 hari, ditangguhkan), pengguna, dan run QC bulan ini.
- Daftar rumah sakit dengan pencarian, saringan, dan urutan; tiap kartu menampilkan status langganan, jumlah pengguna dan parameter, run bulan ini, serta input terakhir.
- Panel kelola per rumah sakit: perpanjang langganan (+1/3/6/12 bulan) atau atur tanggal dan paket, tangguhkan atau aktifkan kembali akses, kelola pengguna, ubah profil dan catatan internal, buka data QC, dan hapus rumah sakit (nama diketik ulang sebagai konfirmasi).
- Pembayaran masuk serta harga dan tujuan pembayaran.

Rumah sakit yang **ditangguhkan** hanya bisa melihat dan mengunduh data; semua penulisan ditolak di server (`qc_active`). Fungsi database: `supabase/super-dashboard.sql`.
