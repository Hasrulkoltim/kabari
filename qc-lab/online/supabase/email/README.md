# Template email onlab (bahasa Indonesia)

Tempel di Supabase: **Authentication → Emails → Templates**. Untuk setiap jenis email, isi *Subject* dengan teks di bawah lalu ganti isi *Message body* dengan seluruh isi file HTML-nya.

| Jenis di Supabase | Subject | File |
|---|---|---|
| Confirm signup | Konfirmasi pendaftaran onlab | `1-konfirmasi-pendaftaran.html` |
| Reset password | Atur ulang password onlab | `2-reset-password.html` |
| Change email address | Konfirmasi perubahan email onlab | `3-ganti-email.html` |
| Magic link | Link masuk onlab | `4-link-masuk.html` |
| Invite user | Undangan bergabung di onlab | `5-undangan.html` |

Teks `{{ .ConfirmationURL }}`, `{{ .Email }}` dan `{{ .NewEmail }}` jangan diubah: Supabase menggantinya dengan link dan alamat email yang sebenarnya.

Logo diambil dari https://onlab.id/icons/icon-192.png, jadi file itu harus tetap ada di hosting.
