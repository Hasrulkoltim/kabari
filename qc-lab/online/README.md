# myQC — versi online (Supabase)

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

## Banyak rumah sakit

- Setiap rumah sakit (`qc_orgs`) punya parameter, hasil QC, identitas lab, dan pengguna sendiri. RLS memisahkan datanya lewat kolom `org_id` (lihat `supabase/multi.sql`).
- Hanya **super admin** (`qc_superadmins`) yang bisa menambah rumah sakit: menu Data & laporan → Rumah sakit. Isi nama RS, nama instalasi, serta email dan nama admin pertama. Admin itu lalu membuat akun sendiri dan menambahkan analisnya.
- Satu akun boleh terdaftar di beberapa RS. Ikon gedung di kanan atas membuka daftar untuk berpindah RS.
- Notifikasi push hanya dikirim ke anggota RS yang sama. Pengingat harian dihitung per RS.
- Menambah super admin (SQL Editor): `insert into qc_superadmins(email) values ('nama@contoh.com');`
