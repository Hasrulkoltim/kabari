# onlab · Online Laboratory (QC Westgard)

Aplikasi pemantapan mutu internal (PMI) laboratorium patologi klinik, dalam satu file `index.html`.
Tidak perlu server atau instalasi: buka `index.html` di Chrome/Edge/Firefox.

## Fitur
- Banyak parameter, masing-masing dengan 1–5 level kontrol (Normal, Patologis, dst.).
- Nilai target diinput sendiri: rata-rata & SD, atau rentang dari insert kontrol (X ± 2SD / X ± 3SD).
  Tombol "Hitung dari data lot ini" menetapkan rata-rata & SD dari data laboratorium sendiri.
- Input hasil QC harian semua parameter dalam satu layar (beberapa run per hari).
- Evaluasi otomatis aturan Westgard: 1-2s (peringatan), 1-3s, 2-2s, R-4s, 4-1s, 10x (default),
  plus opsional 2of3-2s, 3-1s, 6x, 8x, 9x, 12x. Aturan bisa diaktifkan per parameter.
  Evaluasi dalam satu level dan lintas level; run yang ditolak tidak dipakai sebagai riwayat dan kumulasi.
- Grafik Levey-Jennings per level per bulan, lembar QC harian, kumulasi X, SD, CV, bias, Sigma (bila TEa diisi).
- Lembar Evaluasi PMI: jenis kesalahan (acak/sistematik), ketentuan penolakan, langkah pemecahan masalah (ada saran otomatis).
- Ekspor Excel (.xlsx, perlu internet untuk memuat pustaka), laporan bulanan siap cetak dengan kolom verifikasi DPJP.
- Cadangan dan pemulihan data (.json).

## Penyimpanan
Bila dibuka sebagai file, data tersimpan di browser komputer tersebut (localStorage).
Unduh cadangan secara rutin dari menu **Data & laporan**.
