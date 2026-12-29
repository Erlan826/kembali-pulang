# Kembali Pulang — Versi PHP + MySQL (Siap XAMPP)

Folder ini berisi versi **PHP 8 + MySQL/MariaDB** mandiri dari **Kembali Pulang** yang langsung berjalan di **XAMPP** tanpa perlu `npm` atau proses build.

## Cara Menjalankan di Windows (XAMPP)

1. **Salin folder**
   - Salin seluruh isi folder `php-version/` ke:
     ```
     C:\xampp\htdocs\kembali-pulang\
     ```

2. **Jalankan Apache & MySQL**
   - Buka **XAMPP Control Panel** → klik **Start** pada **Apache** dan **MySQL**.

3. **Buat & impor database di phpMyAdmin**
   - Buka `http://localhost/phpmyadmin`.
   - Klik **New** → buat database bernama **`kembali_pulang`** (*Collation*: `utf8mb4_unicode_ci`).
   - Klik database `kembali_pulang` → tab **Import** → impor **`database/schema.sql`**.
   - Setelah sukses, impor **`database/seed.sql`** untuk contoh data katalog awal.

4. **Buka aplikasi**
   - Kunjungi:
     ```
     http://localhost/kembali-pulang/
     ```
   - Pada halaman **Masuk / Daftar**, klik **Setup Akun Petugas / Admin** (hanya muncul sekali saat belum ada akun admin) untuk membuat password **Admin K3L** dan **Koordinator Posko** Anda sendiri. Akun **Mahasiswa** bisa mendaftar langsung lewat tab **Daftar**.

## Konfigurasi Database Opsional

Secara default koneksi mengikuti XAMPP lokal (`127.0.0.1`, port `3306`, user `root`, password kosong, database `kembali_pulang`). Untuk mengubahnya, salin `.env.example` menjadi `.env` di dalam folder ini lalu isi kredensial MySQL Anda.

## Struktur Folder

- `database/schema.sql` — Skema 6 tabel MySQL/MariaDB (`users`, `found_items`, `claims`, `lost_reports`, `handover_records`, `notification_reads`)
- `database/seed.sql` — Contoh data awal barang temuan & laporan kehilangan
- `config/database.php` — Koneksi PDO aman (prepared statements)
- `config/helpers.php` — Sesi, proteksi CSRF, escaping HTML, validasi URL & peran
- `includes/` — Navbar & footer minimalis
- `index.php` — Seluruh halaman (Publik, Login/Daftar, Katalog, Klaim, Lapor Hilang, Kecocokan Posko, Lapor Temuan, Aktivitas, Posko Koordinator, Serah Terima & Tanda Tangan, Cetak BAP A4, Analitik Admin)
