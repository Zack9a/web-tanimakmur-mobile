# TaniMakmur Mobile

Situs statis TaniMakmur untuk GitHub Pages.

- `index.html`: beranda toko.
- `TaniMakmur-Mobile.html`: versi mobile mandiri.
- `index2.html`: panel untuk mengelola konten dan produk.

## Aktifkan GitHub Pages

Di repository, buka **Settings → Pages**, pilih **Deploy from a branch**, lalu pilih branch `main` dan folder `/ (root)`.

## Catatan panel admin

Panel `index2.html` menggunakan Supabase untuk login admin, katalog, gambar produk, dan konten situs. GitHub Pages tetap menjadi hosting statis; Supabase menyimpan data bersama agar perubahan dapat dilihat semua pengunjung.
Pada halaman pelanggan, halaman login admin dibuka dengan mengeklik teks logo TaniMakmur; tidak ada ikon atau tautan panel pengelola yang ditampilkan.

### Menyiapkan panel admin online

1. Masuk atau daftar di [Supabase Dashboard](https://supabase.com/dashboard), lalu buat proyek bernama `TaniMakmur`. Simpan password database secara pribadi; jangan kirim ke chat.
2. Nonaktifkan pendaftaran pengguna baru di **Authentication → Sign In / Providers**, lalu undang `zulfikarrahmadani2312@gmail.com` melalui **Authentication → Users → Add user → Send invitation**. Admin harus menerima email undangan untuk mengatur password.
3. Jalankan [`supabase/schema.sql`](./supabase/schema.sql) pada SQL Editor, lalu izinkan admin tersebut:
   ```sql
   insert into public.admin_allowlist (email)
   values ('zulfikarrahmadani2312@gmail.com')
   on conflict (email) do nothing;
   ```
4. Di **Authentication → URL Configuration**, set Site URL ke `https://zack9a.github.io/web-tanimakmur-mobile/` dan tambahkan redirect URL `https://zack9a.github.io/web-tanimakmur-mobile/**`.
5. Isi Project URL dan publishable/anon key pada `CSS/js/supabase-config.js`. Jangan pernah menaruh `service_role` key di kode browser.
6. Commit perubahan ke branch `main`; GitHub Pages akan menerbitkan situs dan panel admin.

Setelah terhubung, perubahan konten dan katalog tersimpan di Supabase. Laporan penjualan masih lokal dan checkout belum memproses pesanan.
