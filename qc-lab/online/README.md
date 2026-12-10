# QC Laboratorium Westgard — versi online (Supabase)

Sama dengan `qc-lab/index.html`, tetapi data disimpan di Supabase sehingga bisa dipakai banyak HP sekaligus.

- Login email + password (Supabase Auth). Akun pertama yang login otomatis menjadi **admin**.
- Admin menambahkan email analis/dokter di menu **Data & laporan → Pengguna**; hanya email terdaftar yang bisa membaca/menulis data (Row Level Security).
- Perubahan tersinkron langsung antar-HP (Realtime). Bila offline, data disimpan sementara di HP dan dikirim saat online.

## Alamat
https://qc.kabari.online (Hostinger) · database: proyek Supabase "QC Lab RSUD Koltim" (Singapura).

## Pemasangan
1. Jalankan `supabase/schema.sql` di proyek Supabase.
2. Isi `SB_URL` dan `SB_KEY` (publishable/anon key) di `index.html`.
3. Unggah `index.html` dan folder `vendor/` ke hosting statis mana pun (Hostinger, Netlify, dll.).
4. Di Supabase → Authentication → URL Configuration, isi Site URL dengan alamat aplikasi.
