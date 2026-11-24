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
   - Statistik real-time jumlah barang ditemukan, laporan kehilangan aktif, proses verifikasi, barang tuntas BAST, serta sebaran kategori.
   - Daftar barang temuan publik dengan pencarian, filter kategori, dan filter status (ciri rahasia tetap disamarkan).
2. **Dashboard Mahasiswa**
   - Katalog temuan lengkap, pengajuan klaim 3 lapis + unggah bukti kepemilikan, formulir Lapor Kehilangan (*Smart Match*), formulir Lapor Penemuan, pelacakan Aktivitas & Klaim, serta pengaturan Profil SSO.
3. **Dashboard Posko**
   - Antrean verifikasi temuan masuk, audit klaim, serta daftar laporan kehilangan mahasiswa masuk.
   - Validasi *Side-by-Side* (setujui klaim, tolak klaim, atau minta bukti tambahan).
   - Serah terima resmi **BAST Digital** dengan pindai/cari kode tiket dan tanda tangan kanvas digital.
4. **Dashboard Admin K3L**
   - Analitik tingkat pemulihan, grafik tren bulanan, peta zona rawan kehilangan, manajemen petugas posko, dan ekspor laporan ke format `.csv`.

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
git clone https://github.com/USERNAME/NAMA-REPO.git
cd NAMA-REPO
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
