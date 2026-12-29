# Kembali Pulang — Layanan Temuan Kampus

Sistem Penataan, Pelaporan, Verifikasi, dan Pengambilan Barang Hilang Terintegrasi Universitas dengan pemisahan peran untuk **Publik**, **Mahasiswa**, **Koordinator Posko**, dan **Admin K3L**.

Repository ini berisi **3 varian** yang dapat dipilih sesuai kebutuhan:

| Folder | Stack | Keterangan |
| :--- | :--- | :--- |
| **`/` (root)** | **React 19 + TypeScript + Vite + Tailwind CSS v4** | Aplikasi utama (SPA, penyimpanan lokal `localStorage`) — siap build ke `dist/` termasuk untuk subfolder XAMPP |
| **`laravel-blade/`** | **Laravel 11 (Blade + Tailwind CSS + MySQL)** | Versi backend & Blade siap salin ke proyek Laravel + XAMPP |
| **`php-version/`** | **PHP 8 Native + PDO MySQL/MariaDB** | Versi PHP mandiri siap letakkan di `htdocs/` tanpa Composer/Node |

---

## Teknologi Aplikasi Utama (React / Vite)

- **Bahasa**: TypeScript (`.ts` / `.tsx`), HTML5, CSS3
- **Framework & Library**:
  - **React 19** — antarmuka berbasis komponen dan manajemen state
  - **Tailwind CSS v4** — tata letak, sistem warna, dan desain responsif
  - **Vite** — *development server* & *build tool* (`base: './'` agar aman dijalankan di subfolder server seperti XAMPP)
  - **jsQR** — pemindaian kode QR langsung dari kamera perangkat maupun unggahan gambar
  - **Lucide React & Material Symbols** — ikon antarmuka
- **Penyimpanan Data (Mode Pratinjau SPA)**: `localStorage` browser (tidak memerlukan database eksternal untuk mencoba fitur).

---

## Fitur Utama

1. **Dashboard Publik (Sebelum Login)**
   - Statistik agregat real-time barang ditemukan, laporan kehilangan aktif, proses verifikasi, barang selesai diserahkan, serta sebaran kategori.
   - Panduan alur klaim, lokasi & jam layanan Posko K3L, serta tombol langsung **WhatsApp** dan **Email** Posko.
2. **Dashboard Mahasiswa**
   - Katalog barang temuan lengkap dan pengajuan klaim terverifikasi dengan ciri rahasia.
   - Formulir **Lapor Kehilangan** terhubung langsung ke halaman **Kecocokan Posko** (*Smart Match*).
   - Formulir **Lapor Penemuan** untuk warga kampus.
   - Halaman **Aktivitas & Klaim** yang ringkas dengan pelacak progres 5 langkah untuk klaim aktif serta tab **Laporan**, **Klaim**, dan **Selesai**.
3. **Dashboard Posko (Koordinator)**
   - Antrean verifikasi temuan masuk dan perbandingan ciri rahasia *Side-by-Side* antara catatan posko dan jawaban pengklaim.
   - Halaman **Serah Terima & Berita Acara** dengan **pemindai QR kamera aktif** (plus unggah gambar QR dan opsi simulasi cepat), daftar periksa loket, tanda tangan digital dua pihak, serta cetak **Berita Acara Penyerahan (BAP)** ukuran A4.
4. **Dashboard Admin K3L**
   - Ringkasan KPI, arsip dokumen Berita Acara Penyerahan, pengelolaan operasional, dan ekspor laporan ke format **CSV**.
5. **Akses Kontak Cepat WhatsApp & Email**
   - Tautan langsung (`wa.me` dan `mailto:`) dengan draf pesan otomatis sesuai konteks barang atau laporan.

---

## Cara Menjalankan di Komputer Lokal

### Opsi A — Aplikasi Utama (React + Vite)

Prasyarat: **Node.js `18+`** (disarankan v20/v22 LTS), **npm**, dan **Git**.

```bash
git clone https://github.com/Erlan826/kembali-pulang.git
cd kembali-pulang
npm install
npm run dev
```

Buka browser di **`http://localhost:3000`**.

#### Perintah Tambahan
| Perintah | Fungsi |
| :--- | :--- |
| `npm run lint` | Pengecekan tipe TypeScript (`tsc --noEmit`) |
| `npm run build` | Membuat build produksi di folder `dist/` |
| `npm run preview` | Pratinjau hasil build produksi secara lokal |
| `npm run clean` | Menghapus folder hasil build `dist/` |

#### Menjalankan Hasil Build (`dist/`) di XAMPP
Konfigurasi `vite.config.ts` sudah memakai `base: './'` dan menyertakan `public/.htaccess` (otomatis tersalin ke `dist/.htaccess`) agar tampil normal di subfolder XAMPP:
1. Jalankan `npm run build`.
2. Salin **seluruh isi** folder `dist/` (termasuk file `.htaccess`) ke `C:\xampp\htdocs\kembali-pulang\`.
3. Nyalakan **Apache** di XAMPP, lalu buka `http://localhost/kembali-pulang/`.

---

### Opsi B — Versi Laravel Blade + MySQL (XAMPP)
Panduan lengkap tersedia di **[`laravel-blade/README.md`](./laravel-blade/README.md)**. Ringkasnya:
1. Nyalakan **Apache** dan **MySQL** di XAMPP, buat database **`kembali_pulang`** di phpMyAdmin.
2. Buat proyek Laravel baru (`composer create-project laravel/laravel kembali-pulang`), lalu salin isi `laravel-blade/` (`app/`, `database/`, `resources/`, `routes/`).
3. Daftarkan alias middleware `role` di `bootstrap/app.php`, atur `.env` ke MySQL XAMPP, lalu jalankan `php artisan migrate --seed` dan `php artisan serve`.

---

### Opsi C — Versi PHP Native + MySQL (XAMPP)
Panduan lengkap tersedia di **[`php-version/README.md`](./php-version/README.md)**. Cukup salin isi `php-version/` ke `C:\xampp\htdocs\kembali-pulang\`, impor `database/schema.sql` dan `database/seed.sql` di phpMyAdmin, lalu buka `http://localhost/kembali-pulang/`.

---

## Akun Demo per Peran (Versi React / `localStorage`)

Pada halaman **Masuk / Daftar**, pilih peran yang diinginkan lalu masuk:

| Peran | ID / Akun Demo | Halaman Tujuan |
| :--- | :--- | :--- |
| **Mahasiswa** | `13521098` | Dashboard Mahasiswa |
| **Koordinator Posko** | `POSKO-K3L-042` | Dashboard Posko |
| **Admin K3L** | `k3l.pusat@kampus.ac.id` | Dashboard Admin K3L |

> Pada versi React SPA, perubahan data disimpan di `localStorage` browser yang sama. Untuk penyimpanan multi-pengguna berbasis MySQL, gunakan versi **`laravel-blade/`** atau **`php-version/`**.

---

## Ringkasan Skema Database (Versi PHP & Laravel)

| Tabel | Fungsi Utama |
| :--- | :--- |
| `users` | Akun pengguna dengan peran (`mahasiswa`, `koordinator`, `admin`) |
| `found_items` | Inventaris barang temuan, lokasi simpan, foto publik, dan ciri rahasia khusus petugas |
| `lost_reports` | Laporan kehilangan mahasiswa dan kontak pelapor |
| `claims` | Pengajuan klaim, jawaban rahasia, skor kecocokan, kode tiket, dan catatan petugas |
| `handover_records` | Arsip resmi Berita Acara Penyerahan (`bap_number`, checklist, tanda tangan digital, petugas) |
| `notification_reads` | Status baca notifikasi pengguna (pada versi PHP native) |

---

## Rencana Pengembangan Lanjutan

- Integrasi **SSO kampus (OAuth 2.0 / OIDC / SAML)** untuk autentikasi produksi.
- Penyimpanan foto barang & bukti klaim ke **Object Storage** (S3 / R2 / Supabase Storage).
- Notifikasi otomatis **Email** (SMTP) dan **WhatsApp Business Cloud API** untuk pembaruan status klaim dan pengiriman salinan Berita Acara Penyerahan.
