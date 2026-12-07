# Kembali Pulang — Layanan Temuan Kampus

Sistem Penataan, Pelaporan, Verifikasi, dan Pengambilan Barang Hilang Terintegrasi Universitas berbasis SSO dengan pemisahan peran untuk **Publik**, **Mahasiswa**, **Petugas Posko**, dan **Admin K3L**.

---

## Bahasa Pemrograman & Teknologi yang Digunakan

Aplikasi ini saat ini dibangun berfokus pada sisi **Frontend (Client-Side Web App / SPA)** terlebih dahulu; pengembangan **Backend & Database server** akan ditambahkan pada tahap selanjutnya.

- **Bahasa Pemrograman**:
  - **TypeScript** (`.ts` & `.tsx` — *superset* dari JavaScript dengan sistem tipe data statis)
  - **HTML5** dan **CSS3**
- **Framework & Library Frontend**:
  - **React 19** — membangun komponen antarmuka (UI) dan manajemen state
  - **Tailwind CSS v4** — mengatur tata letak, desain visual, dan tampilan responsif
  - **Vite** — *build tool* dan *development server* (berjalan di atas **Node.js**)
  - **Lucide React & Material Symbols** — ikon antarmuka
- **Penyimpanan Data Sementara**:
  - **`localStorage` Browser** — menyimpan data barang temuan, laporan kehilangan, profil pengguna, dan sesi login secara lokal di browser.
- **Status Backend**:
  - *Belum menggunakan backend/database server (direncanakan untuk tahap pengembangan berikutnya).*

---

## Fitur Utama

1. **Dashboard Publik (Sebelum Login)**
   - Statistik real-time agregat jumlah barang ditemukan, laporan kehilangan aktif, proses verifikasi, barang tuntas BAST, serta sebaran kategori (daftar detail barang hanya dapat diakses setelah login SSO).
   - Panduan alur klaim, informasi lokasi & jam layanan Posko K3L, serta akses langsung **WhatsApp** dan **Email** Posko.
2. **Dashboard Mahasiswa**
   - Katalog temuan lengkap, pengajuan klaim 3 lapis + unggah bukti kepemilikan, formulir Lapor Kehilangan (*Smart Match*), formulir Lapor Penemuan, pelacakan Aktivitas & Klaim, serta pengaturan Profil SSO.
3. **Dashboard Posko**
   - Antrean verifikasi temuan masuk, audit klaim, serta daftar laporan kehilangan mahasiswa masuk dengan tombol kontak langsung WhatsApp & Email pelapor.
   - Validasi *Side-by-Side* (setujui klaim, tolak klaim, atau minta bukti tambahan) beserta akses langsung ke WhatsApp & Email pengklaim.
   - Serah terima resmi **BAST Digital** dengan pindai/cari kode tiket dan tanda tangan kanvas digital.
4. **Dashboard Admin K3L**
   - Analitik tingkat pemulihan, grafik tren bulanan, peta zona rawan kehilangan, manajemen petugas posko, dan ekspor laporan ke format `.csv`.
5. **Akses Layanan Langsung WhatsApp & Email**
   - Tombol akses cepat lintas halaman untuk menghubungi Posko K3L maupun pelapor/pengklaim melalui WhatsApp (`wa.me`), aplikasi Email (`mailto:`), atau Gmail Web dengan pesan otomatis sesuai konteks barang/laporan.

---

## Prasyarat Menjalankan di Lokal

Pastikan perangkat Anda sudah terpasang:
1. **Node.js** versi `18+` (disarankan **Node.js v20 LTS** atau **v22 LTS**) — unduh di [nodejs.org](https://nodejs.org/).
2. **npm** (otomatis terpasang bersama Node.js).
3. **Git** — unduh di [git-scm.com](https://git-scm.com/).

---

## Cara Menjalankan di Komputer Lokal (Localhost)

### 1. Clone Repository dari GitHub
Buka terminal / Command Prompt / PowerShell, lalu jalankan:

```bash
git clone https://github.com/Erlan826/kembali-pulang.git
cd kembali-pulang
```

*(Jika Anda mengunduh proyek dalam format `.zip` dari AI Studio, cukup ekstrak folder lalu buka terminal di dalam folder proyek tersebut.)*

### 2. Install Dependensi
Jalankan perintah berikut untuk mengunduh semua paket yang dibutuhkan:

```bash
npm install
```

### 3. (Opsional) Siapkan File Environment
Proyek ini dapat langsung berjalan tanpa konfigurasi API eksternal. Jika ingin menyalin template environment:

```bash
cp .env.example .env
```
*(Di Windows Command Prompt gunakan: `copy .env.example .env`)*

### 4. Jalankan Mode Pengembangan (Development Server)
```bash
npm run dev
```

Setelah berjalan, buka browser dan akses:
```
http://localhost:3000
```

---

## Perintah Tambahan

- **Cek tipe TypeScript (Linting)**:
  ```bash
  npm run lint
  ```
- **Build versi produksi**:
  ```bash
  npm run build
  ```
- **Pratinjau hasil build produksi**:
  ```bash
  npm run preview
  ```

---

## Akun Demo per Peran (Halaman Masuk / Daftar)

Klik tombol **Masuk / Daftar** di pojok kanan atas, pilih peran yang diinginkan, lalu tekan tombol masuk:

| Peran | ID / Akun Default | Halaman Tujuan |
| :--- | :--- | :--- |
| **Mahasiswa** | `13521098` | Dashboard Mahasiswa |
| **Posko** | `POSKO-K3L-042` | Dashboard Posko |
| **Admin K3L** | `k3l.pusat@kampus.ac.id` | Dashboard Admin K3L |

> **Catatan**: Karena seluruh data sesi berjalan di `localStorage` browser, seluruh perubahan data (penambahan barang, laporan kehilangan, klaim, BAST) akan tetap tersimpan pada browser yang sama sampai data browser dibersihkan.

---

## Rekomendasi Arsitektur Backend (Tahap Pengembangan Lanjutan)

Saat aplikasi siap dihubungkan ke server dan database produksi untuk menggantikan `localStorage`, berikut rekomendasi arsitektur backend yang paling sesuai dengan struktur aplikasi **Kembali Pulang**:

### 1. Pilihan Stack Backend yang Disarankan

- **Rekomendasi Utama (Full-Stack TypeScript & Kontrol Penuh)**:
  - **Runtime & Framework**: **Node.js + TypeScript** dengan **Express** (ringan) atau **NestJS** (modular untuk skala kampus).
  - **Database & ORM**: **PostgreSQL** + **Prisma** atau **Drizzle ORM** (ideal untuk data relasional, transaksi BAST, dan pemisahan hak akses *RBAC*).
  - **Autentikasi**: **OAuth 2.0 / OIDC / SAML** (integrasi SSO SIAKAD kampus) + **HTTP-only Session Cookie / JWT**.
- **Alternatif Cepat (Backend-as-a-Service / BaaS)**:
  - **Supabase** *(PostgreSQL + Auth + Object Storage + Row-Level Security)* — cepat diintegrasikan tanpa membangun server API manual dari awal.
  - **Firebase** *(Firestore + Firebase Auth + Cloud Storage)* — cocok untuk sinkronisasi status klaim secara *real-time*.

### 2. Rancangan Entitas Database Utama

Menyesuaikan model data yang sudah ada di frontend (`FoundItem`, `LostReport`, `UserProfile`):

| Tabel / Koleksi | Fungsi Utama |
| :--- | :--- |
| `users` | Data akun SSO (`sso_id`, `nim_or_nip`, `name`, `email`, `phone`, `role`: `mahasiswa \| koordinator \| admin`) |
| `found_items` | Inventaris barang temuan posko, lokasi simpan, foto publik, dan `secret_clue_encrypted` (terenkripsi/terbatas untuk petugas) |
| `lost_reports` | Laporan kehilangan mahasiswa, ciri rahasia pelapor, kontak WA/Email, serta status pencocokan (`menunggu \| cocok \| selesai`) |
| `claims` | Pengajuan klaim 3 lapis oleh mahasiswa, berkas bukti kepemilikan, skor kecocokan, dan catatan auditor posko |
| `bast_handovers` | Arsip resmi Berita Acara Serah Terima (`bast_number`, `pickup_code`, tanda tangan digital, waktu serah terima, petugas) |
| `audit_logs` | Jejak aktivitas verifikasi, perubahan status barang, dan ekspor data untuk Admin K3L |

### 3. Rancangan Endpoint API Utama (REST)

- `GET /api/public/stats` — statistik agregat real-time untuk Dashboard Publik (tanpa mengekspos daftar item).
- `POST /api/auth/sso` & `POST /api/auth/logout` — autentikasi SSO dan pengelolaan sesi per peran.
- `GET /api/found-items` & `POST /api/found-items` — daftar barang (khusus terautentikasi) dan input temuan baru.
- `GET /api/lost-reports` & `POST /api/lost-reports` — manajemen laporan kehilangan & pencocokan *Smart Match*.
- `POST /api/claims` & `PATCH /api/claims/:id/verify` — pengajuan klaim mahasiswa dan validasi *Side-by-Side* oleh Koordinator Posko.
- `POST /api/bast/:itemId/complete` — penerbitan nomor BAST resmi dan penyelesaian serah terima barang.

### 4. Layanan Pendukung (Media & Notifikasi Otomatis)

- **Penyimpanan Foto Barang & Bukti Klaim**: **Supabase Storage**, **Cloudflare R2**, atau **AWS S3** (simpan URL file di database, bukan binary gambar).
- **Email Otomatis (Tiket & Salinan BAST)**: **Nodemailer** (SMTP server kampus) atau **Resend**.
- **WhatsApp Bot Otomatis**: **WhatsApp Business Cloud API (Meta)** atau gateway WhatsApp untuk mengirim pembaruan status otomatis melengkapi tautan langsung `wa.me` yang sudah tersedia di website.

