# Kembali Pulang — Versi Laravel Blade + MySQL (XAMPP)

Folder ini berisi struktur lengkap **Laravel 11 (Blade + Tailwind CSS + MySQL)** yang desain dan fiturnya disamakan dengan versi React **Kembali Pulang**, memakai istilah **Serah Terima / Berita Acara / BAP**.

## Cara Menjalankan di Windows (XAMPP + Composer)

### 1. Siapkan XAMPP & Composer
- Pastikan **Apache** dan **MySQL** sudah **Start** di **XAMPP Control Panel**.
- Pastikan **PHP 8.2+** dan **Composer** sudah terpasang (`composer -V`).
- Buka `http://localhost/phpmyadmin` → buat database baru bernama **`kembali_pulang`** (*Collation*: `utf8mb4_unicode_ci`).

### 2. Buat proyek Laravel baru & salin folder ini
```powershell
composer create-project laravel/laravel kembali-pulang
cd kembali-pulang
```
Lalu salin isi folder **`laravel-blade/`** (`app/`, `database/`, `resources/`, `routes/`) ke dalam folder `kembali-pulang/` (pilih *Replace/Overwrite* jika diminta).

### 3. Daftarkan middleware peran
Buka `bootstrap/app.php` dan tambahkan alias middleware `role` di dalam `->withMiddleware(...)`:
```php
->withMiddleware(function (Middleware $middleware) {
    $middleware->alias([
        'role' => \App\Http\Middleware\EnsureRole::class,
    ]);
})
```

### 4. Konfigurasi `.env` untuk MySQL XAMPP
Salin isi dari `.env.example` (atau sesuaikan bagian database di `.env` Laravel Anda):
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=kembali_pulang
DB_USERNAME=root
DB_PASSWORD=
```

### 5. Jalankan Migration, Seeder & Server
```powershell
php artisan migrate --seed
php artisan serve
```
Buka browser ke:
```
http://127.0.0.1:8000
```
- Pada halaman **Masuk / Daftar**, pilih tab **Setup Admin Pertama** (muncul sekali sampai akun admin dibuat) untuk menentukan password **Admin K3L** atau **Koordinator Posko** Anda.
- Akun **Mahasiswa** dapat mendaftar langsung lewat tab **Daftar**.

*(Opsional: jika Anda ingin menampilkan logo asli di navbar, salin file `Image_18_7b9afcbe.png` ke `public/images/logo.png`.)*
