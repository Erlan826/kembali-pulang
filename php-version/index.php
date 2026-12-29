<?php
declare(strict_types=1);

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/config/helpers.php';

start_secure_session();

$page = (string)($_GET['page'] ?? '');
$user = current_user();

$CATEGORY_LABELS = [
    'elektronik' => 'Elektronik & Gadget',
    'identitas' => 'Dompet & Kartu Identitas',
    'kunci' => 'Kunci & Kendaraan',
    'buku' => 'Tas, Buku & Alat Lab',
    'aksesoris' => 'Botol & Aksesoris',
    'lainnya' => 'Lain-lain',
];

$LOCATION_LABELS = [
    'perpus-2' => 'Gedung Perpustakaan Pusat (Lt. 1 & 2)',
    'kantin-pusat' => 'Kantin Pusat / Foodcourt Barat',
    'lab-komputer' => 'Gedung Riset Komputer Lt. 3',
    'rektorat' => 'Plaza Rektorat & Selasar Barat',
    'masjid' => "Masjid Al-Jami' Kampus",
    'lapangan' => 'Stadion Olahraga & Hall Serbaguna',
];

// Cek koneksi database dengan pesan ramah untuk setup XAMPP pertama kali
try {
    $pdo = db();
} catch (Throwable $ex) {
    $page = 'db-error';
    require __DIR__ . '/includes/header.php';
    ?>
    <div class="container-narrow">
      <div class="card stack">
        <span class="badge badge-red" style="align-self:flex-start;">Koneksi MySQL Belum Siap</span>
        <h1 style="margin:0;">Tidak dapat terhubung ke database <code>kembali_pulang</code></h1>
        <p class="muted">Pastikan <strong>MySQL</strong> sudah aktif di XAMPP Control Panel, database <code>kembali_pulang</code> sudah dibuat di phpMyAdmin, dan file <code>database/schema.sql</code> sudah diimpor.</p>
        <p class="muted mono" style="font-size:12px;">Detail: <?= e($ex->getMessage()) ?></p>
      </div>
    </div>
    <?php
    require __DIR__ . '/includes/footer.php';
    exit;
}

$hasAdmin = (int)$pdo->query("SELECT COUNT(*) FROM users WHERE role = 'admin'")->fetchColumn() > 0;

if ($page === '') {
    $page = $user ? ($user['role'] === 'koordinator' ? 'coordinator' : ($user['role'] === 'admin' ? 'admin' : 'catalog')) : 'public';
}

// =====================================================================
// HANDLER AKSI POST (Seluruh mutasi wajib CSRF + Prepared Statement)
// =====================================================================
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verify_csrf()) {
        set_flash('error', 'Sesi formulir tidak valid. Silakan muat ulang halaman dan coba lagi.');
        redirect($page ?: 'public');
    }

    // 1. Logout
    if ($page === 'logout') {
        $_SESSION = [];
        session_destroy();
        redirect('public');
    }

    // 2. Setup Akun Admin & Koordinator Pertama (otomatis terkunci setelah ada admin)
    if ($page === 'setup-admin') {
        if ($hasAdmin) {
            set_flash('error', 'Setup admin pertama sudah terkunci karena akun admin sudah terdaftar.');
            redirect('auth');
        }
        $name = trim((string)($_POST['name'] ?? ''));
        $email = strtolower(trim((string)($_POST['email'] ?? '')));
        $password = (string)($_POST['password'] ?? '');
        $role = ($_POST['role'] ?? 'admin') === 'koordinator' ? 'koordinator' : 'admin';

        if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 6) {
            set_flash('error', 'Isi nama, email valid, dan password minimal 6 karakter.');
            redirect('auth', ['tab' => 'setup']);
        }

        $exists = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
        $exists->execute([$email]);
        if ($exists->fetch()) {
            set_flash('error', 'Email sudah terdaftar.');
            redirect('auth', ['tab' => 'setup']);
        }

        $id = 'USR-' . strtoupper(bin2hex(random_bytes(4)));
        $hash = password_hash($password, PASSWORD_DEFAULT);
        $stmt = $pdo->prepare('INSERT INTO users (id, nim_or_nip, name, email, password_hash, role, status_label) VALUES (?, ?, ?, ?, ?, ?, ?)');
        $stmt->execute([
            $id,
            $role === 'admin' ? 'ADMIN-' . random_int(100, 999) : 'K3L-' . random_int(100, 999),
            $name,
            $email,
            $hash,
            $role,
            $role === 'admin' ? 'Admin Otoritas K3L' : 'Petugas Posko K3L',
        ]);

        set_flash('success', 'Akun ' . strtoupper($role) . ' berhasil dibuat. Silakan masuk.');
        redirect('auth', ['tab' => 'login']);
    }

    // 3. Registrasi Mahasiswa
    if ($page === 'register') {
        $name = trim((string)($_POST['name'] ?? ''));
        $nim = trim((string)($_POST['nim'] ?? ''));
        $email = strtolower(trim((string)($_POST['email'] ?? '')));
        $phone = trim((string)($_POST['phone'] ?? ''));
        $program = trim((string)($_POST['program'] ?? ''));
        $password = (string)($_POST['password'] ?? '');

        if ($name === '' || $nim === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 6) {
            set_flash('error', 'Lengkapi nama, NIM, email valid, dan password minimal 6 karakter.');
            redirect('auth', ['tab' => 'register']);
        }

        $check = $pdo->prepare('SELECT id FROM users WHERE email = ? OR nim_or_nip = ? LIMIT 1');
        $check->execute([$email, $nim]);
        if ($check->fetch()) {
            set_flash('error', 'Email atau NIM sudah terdaftar.');
            redirect('auth', ['tab' => 'register']);
        }

        $id = 'USR-' . strtoupper(bin2hex(random_bytes(4)));
        $ssoId = 'IDN-UNIV-' . random_int(1000000, 9999999);
        $hash = password_hash($password, PASSWORD_DEFAULT);
        $stmt = $pdo->prepare('INSERT INTO users (id, sso_id, nim_or_nip, name, email, password_hash, phone, program, role) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
        $stmt->execute([$id, $ssoId, $nim, $name, $email, $hash, $phone, $program, 'mahasiswa']);

        session_regenerate_id(true);
        $_SESSION['user'] = [
            'id' => $id,
            'name' => $name,
            'nim' => $nim,
            'email' => $email,
            'phone' => $phone,
            'program' => $program,
            'role' => 'mahasiswa',
        ];
        set_flash('success', 'Akun berhasil dibuat. Selamat datang di Kembali Pulang.');
        redirect('catalog');
    }

    // 4. Login
    if ($page === 'login') {
        $email = strtolower(trim((string)($_POST['email'] ?? '')));
        $password = (string)($_POST['password'] ?? '');

        $stmt = $pdo->prepare('SELECT id, name, nim_or_nip, email, phone, program, role, password_hash FROM users WHERE email = ? LIMIT 1');
        $stmt->execute([$email]);
        $row = $stmt->fetch();

        if (!$row || !password_verify($password, (string)$row['password_hash'])) {
            set_flash('error', 'Email atau password salah.');
            redirect('auth', ['tab' => 'login']);
        }

        session_regenerate_id(true);
        $_SESSION['user'] = [
            'id' => $row['id'],
            'name' => $row['name'],
            'nim' => (string)$row['nim_or_nip'],
            'email' => $row['email'],
            'phone' => (string)$row['phone'],
            'program' => (string)$row['program'],
            'role' => $row['role'],
        ];
        $home = $row['role'] === 'koordinator' ? 'coordinator' : ($row['role'] === 'admin' ? 'admin' : 'catalog');
        redirect($home);
    }

    // Semua aksi di bawah wajib login
    if (!$user) {
        set_flash('error', 'Silakan masuk terlebih dahulu.');
        redirect('auth');
    }

    // 5. Lapor Barang Temuan
    if ($page === 'report-found') {
        $title = trim((string)($_POST['title'] ?? ''));
        $category = (string)($_POST['category'] ?? 'lainnya');
        if (!isset($CATEGORY_LABELS[$category])) {
            $category = 'lainnya';
        }
        $location = trim((string)($_POST['location'] ?? ''));
        $storage = trim((string)($_POST['storage_location'] ?? 'Posko K3L Perpustakaan Pusat Lt. 1'));
        $publicDesc = trim((string)($_POST['public_desc'] ?? ''));
        $secretClue = trim((string)($_POST['secret_clue_registered'] ?? ''));
        $imageUrl = safe_url((string)($_POST['image_url'] ?? ''));

        if ($title === '' || $location === '' || $publicDesc === '' || $secretClue === '') {
            set_flash('error', 'Lengkapi semua kolom wajib laporan temuan.');
            redirect('report-found');
        }

        $id = 'INV-' . date('Y') . '-' . random_int(1000, 9999);
        $isCoord = is_staff();
        $status = $isCoord ? 'diverifikasi' : 'dilaporkan';
        $statusLabel = $isCoord ? 'Diverifikasi (Siap Diklaim)' : 'Verifikasi Awal Posko';

        $stmt = $pdo->prepare('INSERT INTO found_items (id, title, category, category_label, location, storage_location, found_at, finder_user_id, finder_name, finder_role, image_url, image_alt, public_desc, secret_clue_summary, secret_clue_registered, status, status_label) VALUES (?, ?, ?, ?, ?, ?, NOW(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
        $stmt->execute([
            $id,
            $title,
            $category,
            $CATEGORY_LABELS[$category],
            $location,
            $storage,
            $user['id'],
            $isCoord ? $user['name'] : $user['name'],
            $isCoord ? 'Petugas Posko K3L' : 'Pelapor Mahasiswa',
            $imageUrl,
            $title,
            $publicDesc,
            'Ciri Rahasia Disamarkan',
            $secretClue,
            $status,
            $statusLabel,
        ]);

        set_flash('success', "Laporan temuan #$id berhasil disimpan.");
        redirect($isCoord ? 'coordinator' : 'catalog');
    }

    // 6. Lapor Kehilangan
    if ($page === 'report-lost') {
        $title = trim((string)($_POST['title'] ?? ''));
        $category = trim((string)($_POST['category'] ?? 'lainnya'));
        $location = trim((string)($_POST['location'] ?? 'perpus-2'));
        $lostAt = trim((string)($_POST['datetime'] ?? '')) ?: date('Y-m-d\TH:i');
        $publicDesc = trim((string)($_POST['public_desc'] ?? ''));
        $secretClue = trim((string)($_POST['secret_clue'] ?? ''));

        if ($title === '' || $publicDesc === '' || $secretClue === '') {
            set_flash('error', 'Lengkapi judul, deskripsi, dan ciri rahasia barang hilang.');
            redirect('report-lost');
        }

        $id = 'REP-' . date('Y') . '-' . random_int(1000, 9999);
        $stmt = $pdo->prepare('INSERT INTO lost_reports (id, reporter_user_id, title, category, location, location_label, lost_at, public_desc, secret_clue, contact_wa, contact_email, status, status_label) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
        $stmt->execute([
            $id,
            $user['id'],
            $title,
            $category,
            $location,
            $LOCATION_LABELS[$location] ?? $location,
            str_replace('T', ' ', $lostAt) . ':00',
            $publicDesc,
            $secretClue,
            $user['phone'] ?: posko_whatsapp(),
            $user['email'],
            'menunggu',
            'Menunggu Pencocokan',
        ]);

        set_flash('success', "Laporan kehilangan #$id berhasil dikirim.");
        redirect('activity');
    }

    // 7. Pengajuan Klaim
    if ($page === 'claim') {
        $itemId = trim((string)($_POST['item_id'] ?? ''));
        $secretAnswer = trim((string)($_POST['secret_answer'] ?? ''));
        $pickupMethod = ($_POST['pickup_method'] ?? 'direct') === 'proxy' ? 'proxy' : 'direct';

        if ($itemId === '' || $secretAnswer === '') {
            set_flash('error', 'Ciri rahasia wajib diisi untuk verifikasi kepemilikan.');
            redirect('claim', ['id' => $itemId]);
        }

        $itemStmt = $pdo->prepare('SELECT id, secret_clue_registered, status FROM found_items WHERE id = ? LIMIT 1');
        $itemStmt->execute([$itemId]);
        $item = $itemStmt->fetch();
        if (!$item || $item['status'] === 'selesai') {
            set_flash('error', 'Barang tidak ditemukan atau sudah selesai diserahkan.');
            redirect('catalog');
        }

        $claimId = 'CLM-' . random_int(1000, 9999);
        $score = compute_match_score((string)$item['secret_clue_registered'], $secretAnswer);

        $pdo->beginTransaction();
        try {
            $ins = $pdo->prepare('INSERT INTO claims (id, item_id, claimant_user_id, claimant_name, claimant_nim, claimant_phone, claimant_email, claimant_major, secret_answer, pickup_method, match_score, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
            $ins->execute([
                $claimId,
                $itemId,
                $user['id'],
                $user['name'],
                $user['nim'],
                $user['phone'],
                $user['email'],
                $user['program'],
                $secretAnswer,
                $pickupMethod,
                $score,
                'menunggu',
            ]);
            $upd = $pdo->prepare("UPDATE found_items SET status = 'dalam_klaim', status_label = 'Dalam Proses Klaim' WHERE id = ?");
            $upd->execute([$itemId]);
            $pdo->commit();
        } catch (Throwable $ex) {
            $pdo->rollBack();
            set_flash('error', 'Gagal menyimpan klaim.');
            redirect('claim', ['id' => $itemId]);
        }

        set_flash('success', "Klaim #$claimId berhasil diajukan. Pantau status di halaman Aktivitas.");
        redirect('activity');
    }

    // 8. Verifikasi Temuan Baru (Khusus Koordinator / Admin)
    if ($page === 'verify-intake') {
        if (!is_staff()) {
            set_flash('error', 'Akses khusus petugas posko.');
            redirect('catalog');
        }
        $itemId = trim((string)($_POST['item_id'] ?? ''));
        $stmt = $pdo->prepare("UPDATE found_items SET status = 'diverifikasi', status_label = 'Diverifikasi (Siap Diklaim)', verification_note = 'Lolos verifikasi fisik posko' WHERE id = ?");
        $stmt->execute([$itemId]);
        set_flash('success', "Barang #$itemId lolos verifikasi dan tampil di katalog.");
        redirect('coordinator');
    }

    // 9. Keputusan Klaim (Khusus Koordinator / Admin)
    if ($page === 'review-claim') {
        if (!is_staff()) {
            set_flash('error', 'Akses khusus petugas posko.');
            redirect('catalog');
        }
        $claimId = trim((string)($_POST['claim_id'] ?? ''));
        $itemId = trim((string)($_POST['item_id'] ?? ''));
        $decision = (string)($_POST['decision'] ?? '');
        $notes = trim((string)($_POST['auditor_notes'] ?? ''));

        $pdo->beginTransaction();
        try {
            if ($decision === 'approve') {
                $ticket = 'TKT-' . random_int(1000, 9999);
                $pdo->prepare("UPDATE claims SET status = 'disetujui', auditor_notes = ?, pickup_code = COALESCE(pickup_code, ?) WHERE id = ?")->execute([$notes, $ticket, $claimId]);
                $pdo->prepare("UPDATE found_items SET status = 'siap_ambil', status_label = 'Siap Diambil di Posko', verification_note = 'Disetujui posko • Tiket pengambilan diterbitkan' WHERE id = ?")->execute([$itemId]);
                set_flash('success', "Klaim #$claimId disetujui. Tiket pengambilan $ticket diterbitkan.");
            } elseif ($decision === 'reject') {
                $pdo->prepare("UPDATE claims SET status = 'ditolak', auditor_notes = ? WHERE id = ?")->execute([$notes, $claimId]);
                $pdo->prepare("UPDATE found_items SET status = 'diverifikasi', status_label = 'Diverifikasi (Siap Diklaim)', verification_note = 'Klaim sebelumnya ditolak posko' WHERE id = ?")->execute([$itemId]);
                set_flash('success', "Klaim #$claimId ditolak. Barang dikembalikan ke katalog.");
            }
            $pdo->commit();
        } catch (Throwable $ex) {
            $pdo->rollBack();
            set_flash('error', 'Gagal memproses keputusan klaim.');
        }
        redirect('coordinator');
    }

    // 10. Pengesahan Serah Terima & BAP (Khusus Koordinator / Admin)
    if ($page === 'handover-submit') {
        if (!is_staff()) {
            set_flash('error', 'Akses khusus petugas posko.');
            redirect('catalog');
        }
        $itemId = trim((string)($_POST['item_id'] ?? ''));
        $claimId = trim((string)($_POST['claim_id'] ?? '')) ?: null;
        $recipientName = trim((string)($_POST['recipient_name'] ?? ''));
        $recipientNim = trim((string)($_POST['recipient_nim'] ?? ''));
        $recipientMajor = trim((string)($_POST['recipient_major'] ?? ''));
        $recipientEmail = trim((string)($_POST['recipient_email'] ?? ''));
        $check1 = !empty($_POST['check_identity']) ? 1 : 0;
        $check2 = !empty($_POST['check_secret_clue']) ? 1 : 0;
        $check3 = !empty($_POST['check_condition']) ? 1 : 0;
        $studentSig = safe_signature_data_url((string)($_POST['student_signature'] ?? ''));
        $officerSig = safe_signature_data_url((string)($_POST['officer_signature'] ?? ''));

        if ($itemId === '' || $recipientName === '' || !$check1 || !$check2 || !$check3) {
            set_flash('error', 'Lengkapi data penerima dan ketiga checklist verifikasi fisik.');
            redirect('handover', ['id' => $itemId]);
        }

        $bapNumber = 'BAP/K3L-UI/' . date('Y') . '/' . substr($itemId, -4) . '-' . random_int(10, 99);

        $pdo->beginTransaction();
        try {
            $ins = $pdo->prepare('INSERT INTO handover_records (bap_number, item_id, claim_id, officer_user_id, officer_name, recipient_name, recipient_nim, recipient_major, recipient_email, check_identity, check_secret_clue, check_condition, student_signature_url, officer_signature_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
            $ins->execute([
                $bapNumber,
                $itemId,
                $claimId,
                $user['id'],
                $user['name'],
                $recipientName,
                $recipientNim,
                $recipientMajor,
                $recipientEmail,
                $check1,
                $check2,
                $check3,
                $studentSig,
                $officerSig,
            ]);
            $pdo->prepare("UPDATE found_items SET status = 'selesai', status_label = 'Selesai / Dikembalikan' WHERE id = ?")->execute([$itemId]);
            if ($claimId) {
                $pdo->prepare("UPDATE claims SET status = 'selesai' WHERE id = ?")->execute([$claimId]);
            }
            $pdo->commit();
        } catch (Throwable $ex) {
            $pdo->rollBack();
            set_flash('error', 'Gagal menyimpan Berita Acara Serah Terima.');
            redirect('handover', ['id' => $itemId]);
        }

        set_flash('success', "Serah terima selesai. Dokumen $bapNumber telah tersimpan.");
        redirect('bap-print', ['bap' => $bapNumber]);
    }
}

// =====================================================================
// EKSPOR CSV AMAN (Khusus Admin / Koordinator)
// =====================================================================
if ($page === 'export-csv') {
    if (!is_staff()) {
        http_response_code(403);
        exit('Akses ditolak');
    }
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="laporan-kembali-pulang.csv"');
    $out = fopen('php://output', 'w');
    fputcsv($out, ['ID Inventaris', 'Nama Barang', 'Kategori', 'Lokasi', 'Status', 'No BAP']);
    $rows = $pdo->query('SELECT f.id, f.title, f.category_label, f.location, f.status_label, h.bap_number FROM found_items f LEFT JOIN handover_records h ON h.item_id = f.id ORDER BY f.created_at DESC');
    foreach ($rows as $r) {
        fputcsv($out, [$r['id'], $r['title'], $r['category_label'], $r['location'], $r['status_label'], $r['bap_number'] ?? '-']);
    }
    fclose($out);
    exit;
}

// =====================================================================
// PENJAGAAN AKSES HALAMAN
// =====================================================================
$publicPages = ['public', 'auth'];
if (!$user && !in_array($page, $publicPages, true)) {
    redirect('auth');
}
if (in_array($page, ['coordinator', 'handover', 'bap-print'], true) && !is_staff()) {
    set_flash('error', 'Halaman ini khusus petugas posko / admin.');
    redirect('catalog');
}
if ($page === 'admin' && (!$user || $user['role'] !== 'admin')) {
    set_flash('error', 'Halaman ini khusus admin K3L.');
    redirect($user && $user['role'] === 'koordinator' ? 'coordinator' : 'catalog');
}

// =====================================================================
// RENDER HALAMAN
// =====================================================================
require __DIR__ . '/includes/header.php';

if ($page === 'public'):
    $totalFound = (int)$pdo->query('SELECT COUNT(*) FROM found_items')->fetchColumn();
    $readyClaim = (int)$pdo->query("SELECT COUNT(*) FROM found_items WHERE status IN ('dilaporkan','diverifikasi')")->fetchColumn();
    $inVerify = (int)$pdo->query("SELECT COUNT(*) FROM found_items WHERE status IN ('dalam_klaim','siap_ambil')")->fetchColumn();
    $doneCount = (int)$pdo->query("SELECT COUNT(*) FROM found_items WHERE status = 'selesai'")->fetchColumn();
    $activeLost = (int)$pdo->query("SELECT COUNT(*) FROM lost_reports WHERE status <> 'selesai'")->fetchColumn();
    $pct = $totalFound > 0 ? (int)round(($doneCount / $totalFound) * 100) : 0;
    ?>
    <div class="stack" style="gap:24px;">
      <section class="card" style="padding:36px;">
        <div style="max-width:640px;">
          <p style="margin:0 0 8px;color:var(--blue);font-size:12px;font-weight:700;">Layanan Temuan Kampus · K3L &amp; Kemahasiswaan</p>
          <h1 style="margin:0 0 12px;font-size:36px;line-height:1.15;color:var(--navy);">Barang Hilang Kampus, Kembali Lebih Cepat.</h1>
          <p class="muted" style="font-size:15px;margin:0 0 20px;">Pantau statistik temuan secara terbuka. Masuk akun untuk melihat katalog &amp; mengajukan klaim.</p>
          <div class="actions">
            <a href="index.php?page=auth" class="btn btn-primary">Masuk / Daftar</a>
            <a href="#posko-flow" class="btn btn-soft">Lokasi Posko</a>
          </div>
        </div>
      </section>

      <section class="grid grid-4">
        <div class="card">
          <span class="muted">Ditemukan</span>
          <div class="stat-num" style="color:var(--navy);"><?= $totalFound ?></div>
          <span style="font-size:12px;color:var(--blue);font-weight:700;"><?= $readyClaim ?> siap klaim</span>
        </div>
        <div class="card">
          <span class="muted">Hilang Aktif</span>
          <div class="stat-num" style="color:var(--red);"><?= $activeLost ?></div>
          <span class="muted" style="font-size:12px;">Dalam pantauan</span>
        </div>
        <div class="card">
          <span class="muted">Verifikasi</span>
          <div class="stat-num" style="color:var(--blue);"><?= $inVerify ?></div>
          <span class="muted" style="font-size:12px;">Audit loket</span>
        </div>
        <div class="card-dark">
          <span style="font-size:13px;color:#b7c4ff;">Dikembalikan</span>
          <div class="stat-num" style="color:#fff;"><?= $doneCount ?></div>
          <span style="font-size:12px;color:var(--mint);font-weight:700;"><?= $pct ?>% tuntas</span>
        </div>
      </section>

      <section id="posko-flow" class="grid grid-2">
        <div class="card stack">
          <h2 style="margin:0;font-size:18px;">Alur Pengambilan</h2>
          <div class="grid grid-3">
            <div style="background:var(--blue-soft);padding:14px;border-radius:12px;">
              <strong class="mono" style="color:var(--blue);">01</strong>
              <div style="font-weight:700;margin-top:4px;">Masuk Akun</div>
              <div class="muted" style="font-size:12px;">Cek katalog &amp; klaim</div>
            </div>
            <div style="background:var(--blue-soft);padding:14px;border-radius:12px;">
              <strong class="mono" style="color:var(--blue);">02</strong>
              <div style="font-weight:700;margin-top:4px;">Cocokkan Ciri</div>
              <div class="muted" style="font-size:12px;">Validasi petugas</div>
            </div>
            <div style="background:var(--blue-soft);padding:14px;border-radius:12px;">
              <strong class="mono" style="color:var(--blue);">03</strong>
              <div style="font-weight:700;margin-top:4px;">Ambil di Posko</div>
              <div class="muted" style="font-size:12px;">KTM asli + QR</div>
            </div>
          </div>
        </div>

        <div class="card-dark stack" style="justify-content:space-between;">
          <div>
            <span style="color:var(--mint);font-size:12px;font-weight:700;">Posko Utama K3L</span>
            <h3 style="margin:4px 0;">Perpustakaan Pusat Lt. 1</h3>
            <p style="margin:0;font-size:13px;color:#b7c4ff;">Sen–Jum 08.00–16.30 · Sab 09.00–13.00 WIB</p>
          </div>
          <div class="actions">
            <a class="btn btn-green" target="_blank" rel="noopener noreferrer" href="<?= e(build_whatsapp_url(posko_whatsapp(), 'Halo Posko K3L Kembali Pulang, saya ingin menanyakan barang kampus.')) ?>">WhatsApp</a>
            <a class="btn btn-soft" href="<?= e(build_mailto_url(posko_email(), '[Kembali Pulang] Pertanyaan Posko K3L', 'Halo Petugas Posko K3L,')) ?>">Email</a>
          </div>
        </div>
      </section>
    </div>

<?php elseif ($page === 'auth'):
    $tab = (string)($_GET['tab'] ?? 'login');
    ?>
    <div class="container-narrow">
      <div class="card stack">
        <div class="actions">
          <a href="index.php?page=auth&tab=login" class="btn <?= $tab === 'login' ? 'btn-primary' : 'btn-soft' ?> btn-sm">Masuk</a>
          <a href="index.php?page=auth&tab=register" class="btn <?= $tab === 'register' ? 'btn-primary' : 'btn-soft' ?> btn-sm">Daftar Mahasiswa</a>
          <?php if (!$hasAdmin): ?>
            <a href="index.php?page=auth&tab=setup" class="btn <?= $tab === 'setup' ? 'btn-blue' : 'btn-soft' ?> btn-sm">Setup Admin Pertama</a>
          <?php endif; ?>
        </div>

        <?php if ($tab === 'register'): ?>
          <h2 style="margin:0;">Buat Akun Mahasiswa</h2>
          <form method="post" action="index.php?page=register">
            <?= csrf_field() ?>
            <div class="grid grid-2">
              <div class="field"><label>Nama Lengkap</label><input type="text" name="name" required></div>
              <div class="field"><label>NIM</label><input type="text" name="nim" required></div>
            </div>
            <div class="grid grid-2">
              <div class="field"><label>Email Kampus</label><input type="email" name="email" required></div>
              <div class="field"><label>Nomor WhatsApp</label><input type="text" name="phone" placeholder="0812..."></div>
            </div>
            <div class="field"><label>Program Studi</label><input type="text" name="program" placeholder="Contoh: Teknik Informatika"></div>
            <div class="field"><label>Password (min. 6 karakter)</label><input type="password" name="password" minlength="6" required></div>
            <button type="submit" class="btn btn-primary">Daftar &amp; Masuk</button>
          </form>
        <?php elseif ($tab === 'setup' && !$hasAdmin): ?>
          <h2 style="margin:0;">Setup Akun Petugas / Admin Pertama</h2>
          <p class="muted" style="margin:0;">Formulir ini otomatis terkunci begitu akun Admin K3L pertama selesai dibuat.</p>
          <form method="post" action="index.php?page=setup-admin">
            <?= csrf_field() ?>
            <div class="field"><label>Peran</label>
              <select name="role">
                <option value="admin">Admin K3L</option>
                <option value="koordinator">Koordinator Posko</option>
              </select>
            </div>
            <div class="field"><label>Nama Lengkap</label><input type="text" name="name" required></div>
            <div class="field"><label>Email</label><input type="email" name="email" required></div>
            <div class="field"><label>Password (min. 6 karakter)</label><input type="password" name="password" minlength="6" required></div>
            <button type="submit" class="btn btn-blue">Simpan Akun &amp; Kunci Setup</button>
          </form>
        <?php else: ?>
          <h2 style="margin:0;">Masuk ke Kembali Pulang</h2>
          <form method="post" action="index.php?page=login">
            <?= csrf_field() ?>
            <div class="field"><label>Email</label><input type="email" name="email" required></div>
            <div class="field"><label>Password</label><input type="password" name="password" required></div>
            <button type="submit" class="btn btn-primary">Masuk</button>
          </form>
        <?php endif; ?>
      </div>
    </div>

<?php elseif ($page === 'catalog'):
    $q = trim((string)($_GET['q'] ?? ''));
    $cat = (string)($_GET['cat'] ?? 'all');
    $sql = "SELECT id, title, category, category_label, location, storage_location, found_at, image_url, public_desc, status, status_label FROM found_items WHERE 1=1";
    $params = [];
    if ($cat !== 'all' && isset($CATEGORY_LABELS[$cat])) {
        $sql .= ' AND category = ?';
        $params[] = $cat;
    }
    if ($q !== '') {
        $sql .= ' AND (title LIKE ? OR public_desc LIKE ? OR location LIKE ?)';
        $like = '%' . $q . '%';
        $params[] = $like;
        $params[] = $like;
        $params[] = $like;
    }
    $sql .= ' ORDER BY created_at DESC';
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $items = $stmt->fetchAll();
    ?>
    <div class="stack">
      <div class="row-between">
        <div>
          <h1 style="margin:0;">Katalog Barang Temuan</h1>
          <p class="muted" style="margin:2px 0 0;">Cari barang Anda dan ajukan klaim kepemilikan.</p>
        </div>
        <div class="actions">
          <a href="index.php?page=smart-match" class="btn btn-soft">Kecocokan Posko</a>
          <a href="index.php?page=report-lost" class="btn btn-primary">Lapor Kehilangan</a>
        </div>
      </div>

      <form method="get" action="index.php" class="card actions" style="gap:10px;">
        <input type="hidden" name="page" value="catalog">
        <input type="text" name="q" value="<?= e($q) ?>" placeholder="Cari nama barang atau lokasi..." style="flex:1;min-width:200px;">
        <select name="cat" style="width:200px;">
          <option value="all">Semua Kategori</option>
          <?php foreach ($CATEGORY_LABELS as $k => $lbl): ?>
            <option value="<?= e($k) ?>" <?= $cat === $k ? 'selected' : '' ?>><?= e($lbl) ?></option>
          <?php endforeach; ?>
        </select>
        <button type="submit" class="btn btn-blue">Filter</button>
      </form>

      <div class="grid grid-3">
        <?php foreach ($items as $it): $img = safe_url($it['image_url']); ?>
          <article class="card stack" style="justify-content:space-between;">
            <div class="stack" style="gap:10px;">
              <?php if ($img): ?>
                <img src="<?= e($img) ?>" alt="<?= e($it['title']) ?>" referrerpolicy="no-referrer" class="thumb-lg">
              <?php endif; ?>
              <div class="row-between">
                <span class="badge <?= $it['status'] === 'selesai' ? 'badge-green' : ($it['status'] === 'dilaporkan' ? 'badge-red' : '') ?>">
                  <?= e($it['status_label']) ?>
                </span>
                <span class="mono muted" style="font-size:11px;">#<?= e($it['id']) ?></span>
              </div>
              <h3 style="margin:0;font-size:16px;"><?= e($it['title']) ?></h3>
              <p class="muted" style="margin:0;font-size:12.5px;"><?= e($it['location']) ?></p>
            </div>
            <?php if ($it['status'] !== 'selesai'): ?>
              <a href="index.php?page=claim&id=<?= rawurlencode($it['id']) ?>" class="btn btn-primary btn-sm">Ajukan Klaim</a>
            <?php endif; ?>
          </article>
        <?php endforeach; ?>
        <?php if (!$items): ?>
          <div class="card muted" style="grid-column:1 / -1;text-align:center;">Belum ada barang yang cocok dengan filter ini.</div>
        <?php endif; ?>
      </div>
    </div>

<?php elseif ($page === 'smart-match'):
    $q = trim((string)($_GET['q'] ?? ''));
    $cat = (string)($_GET['cat'] ?? 'all');
    $rows = $pdo->query("SELECT id, title, category, category_label, location, storage_location, image_url, public_desc, status FROM found_items WHERE status <> 'selesai' ORDER BY created_at DESC")->fetchAll();
    $tokens = array_values(array_filter(preg_split('/\s+/', strtolower((string)preg_replace('/[^a-zA-Z0-9\s]/', ' ', $q))) ?: [], fn($w) => strlen($w) >= 2));
    $matches = [];
    foreach ($rows as $row) {
        $hay = strtolower($row['title'] . ' ' . $row['public_desc'] . ' ' . $row['location']);
        $catOk = $cat === 'all' || $row['category'] === $cat;
        $hits = 0;
        foreach ($tokens as $t) {
            if (str_contains($hay, $t)) $hits++;
        }
        $isMatch = count($tokens) > 0 ? $hits > 0 : $catOk;
        if (!$isMatch) continue;
        $score = count($tokens) > 0
            ? (int)min(98, max(68, round(70 + ($hits / count($tokens)) * 22 + ($catOk ? 6 : 0))))
            : ($cat !== 'all' ? 88 : 80);
        $row['score'] = $score;
        $matches[] = $row;
    }
    usort($matches, fn($a, $b) => $b['score'] <=> $a['score']);
    ?>
    <div class="stack">
      <div class="row-between">
        <div>
          <span style="color:var(--blue);font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;">Smart Match · Otomatis</span>
          <h1 style="margin:2px 0 0;">Kecocokan Posko</h1>
        </div>
        <a href="index.php?page=report-lost" class="btn btn-soft">Kembali ke Form Lapor</a>
      </div>

      <form method="get" action="index.php" class="card actions">
        <input type="hidden" name="page" value="smart-match">
        <input type="text" name="q" value="<?= e($q) ?>" placeholder="Kata kunci barang, merk, warna, lokasi..." style="flex:1;min-width:200px;">
        <select name="cat" style="width:200px;">
          <option value="all">Semua Kategori</option>
          <?php foreach ($CATEGORY_LABELS as $k => $lbl): ?>
            <option value="<?= e($k) ?>" <?= $cat === $k ? 'selected' : '' ?>><?= e($lbl) ?></option>
          <?php endforeach; ?>
        </select>
        <button type="submit" class="btn btn-blue">Cocokkan</button>
      </form>

      <div class="grid grid-3">
        <?php foreach ($matches as $m): $img = safe_url($m['image_url']); ?>
          <article class="card stack" style="justify-content:space-between;">
            <div class="actions" style="align-items:flex-start;flex-wrap:nowrap;">
              <?php if ($img): ?><img src="<?= e($img) ?>" alt="<?= e($m['title']) ?>" referrerpolicy="no-referrer" class="thumb"><?php endif; ?>
              <div style="min-width:0;">
                <span class="badge <?= $m['score'] >= 88 ? 'badge-green' : 'badge-muted' ?>">Cocok <?= (int)$m['score'] ?>%</span>
                <h3 style="margin:6px 0 2px;font-size:15px;"><?= e($m['title']) ?></h3>
                <p class="muted" style="margin:0;font-size:12px;"><?= e($m['location']) ?></p>
                <p class="muted" style="margin:2px 0 0;font-size:11.5px;">Disimpan: <?= e($m['storage_location']) ?></p>
              </div>
            </div>
            <a href="index.php?page=claim&id=<?= rawurlencode($m['id']) ?>" class="btn btn-blue btn-sm">Cocok, Ajukan Klaim Sekarang</a>
          </article>
        <?php endforeach; ?>
      </div>
    </div>

<?php elseif ($page === 'claim'):
    $id = trim((string)($_GET['id'] ?? ''));
    $stmt = $pdo->prepare('SELECT id, title, category_label, location, storage_location, image_url, public_desc, status, status_label FROM found_items WHERE id = ? LIMIT 1');
    $stmt->execute([$id]);
    $item = $stmt->fetch();
    if (!$item): ?>
      <div class="card">Barang tidak ditemukan. <a href="index.php?page=catalog" style="color:var(--blue);font-weight:700;">Kembali ke katalog</a>.</div>
    <?php else: $img = safe_url($item['image_url']); ?>
      <div class="container-narrow stack">
        <a href="index.php?page=catalog" class="muted" style="font-weight:700;">&larr; Kembali ke Katalog</a>
        <div class="card stack">
          <?php if ($img): ?><img src="<?= e($img) ?>" alt="<?= e($item['title']) ?>" referrerpolicy="no-referrer" class="thumb-lg"><?php endif; ?>
          <span class="badge" style="align-self:flex-start;"><?= e($item['category_label']) ?></span>
          <h1 style="margin:0;"><?= e($item['title']) ?></h1>
          <p class="muted" style="margin:0;"><?= e($item['public_desc']) ?></p>
          <p class="muted" style="margin:0;font-size:12.5px;">Lokasi temuan: <strong><?= e($item['location']) ?></strong> · Disimpan: <strong><?= e($item['storage_location']) ?></strong></p>

          <form method="post" action="index.php?page=claim" style="margin-top:8px;">
            <?= csrf_field() ?>
            <input type="hidden" name="item_id" value="<?= e($item['id']) ?>">
            <div class="field">
              <label>Ciri Rahasia Barang Anda (Wajib)</label>
              <textarea name="secret_answer" rows="4" required placeholder="Tuliskan stiker, lecet khusus, wallpaper, nama Bluetooth, atau isi barang..."></textarea>
            </div>
            <div class="field">
              <label>Metode Pengambilan</label>
              <select name="pickup_method">
                <option value="direct">Ambil Sendiri di Posko</option>
                <option value="proxy">Diwakilkan dengan Surat Kuasa</option>
              </select>
            </div>
            <button type="submit" class="btn btn-blue">Kirim Pengajuan Klaim</button>
          </form>
        </div>
      </div>
    <?php endif;

elseif ($page === 'report-lost'): ?>
    <div class="container-narrow stack">
      <div class="row-between">
        <h1 style="margin:0;">Lapor Barang Hilang</h1>
        <a href="index.php?page=smart-match" class="btn btn-soft btn-sm">Cek Kecocokan Posko &rarr;</a>
      </div>
      <form method="post" action="index.php?page=report-lost" class="card">
        <?= csrf_field() ?>
        <div class="field"><label>Nama / Judul Barang</label><input type="text" name="title" required placeholder="Contoh: Botol Minum Corkcicle Hitam"></div>
        <div class="grid grid-2">
          <div class="field"><label>Kategori</label>
            <select name="category">
              <?php foreach ($CATEGORY_LABELS as $k => $lbl): ?>
                <option value="<?= e($k) ?>"><?= e($lbl) ?></option>
              <?php endforeach; ?>
            </select>
          </div>
          <div class="field"><label>Perkiraan Lokasi Terakhir</label>
            <select name="location">
              <?php foreach ($LOCATION_LABELS as $k => $lbl): ?>
                <option value="<?= e($k) ?>"><?= e($lbl) ?></option>
              <?php endforeach; ?>
            </select>
          </div>
        </div>
        <div class="field"><label>Waktu Kehilangan</label><input type="datetime-local" name="datetime" value="<?= e(date('Y-m-d\TH:i')) ?>"></div>
        <div class="field"><label>Deskripsi Tampilan Luar</label><textarea name="public_desc" rows="3" required></textarea></div>
        <div class="field"><label>Ciri Rahasia (Hanya terlihat petugas)</label><textarea name="secret_clue" rows="3" required></textarea></div>
        <button type="submit" class="btn btn-primary">Kirim Laporan Kehilangan</button>
      </form>
    </div>

<?php elseif ($page === 'report-found'): ?>
    <div class="container-narrow stack">
      <h1 style="margin:0;"><?= is_staff() ? 'Input Temuan Posko' : 'Lapor Penemuan Barang' ?></h1>
      <form method="post" action="index.php?page=report-found" class="card">
        <?= csrf_field() ?>
        <div class="field"><label>Nama Barang</label><input type="text" name="title" required></div>
        <div class="grid grid-2">
          <div class="field"><label>Kategori</label>
            <select name="category">
              <?php foreach ($CATEGORY_LABELS as $k => $lbl): ?>
                <option value="<?= e($k) ?>"><?= e($lbl) ?></option>
              <?php endforeach; ?>
            </select>
          </div>
          <div class="field"><label>Lokasi Ditemukan</label><input type="text" name="location" required></div>
        </div>
        <div class="field"><label>Lokasi Penyimpanan Posko</label><input type="text" name="storage_location" value="Posko K3L Perpustakaan Pusat Lt. 1"></div>
        <div class="field"><label>URL Foto Barang (Opsional)</label><input type="url" name="image_url" placeholder="https://..."></div>
        <div class="field"><label>Deskripsi Umum</label><textarea name="public_desc" rows="3" required></textarea></div>
        <div class="field"><label>Ciri Rahasia Tercatat (Internal Posko)</label><textarea name="secret_clue_registered" rows="3" required></textarea></div>
        <button type="submit" class="btn btn-primary">Simpan Laporan Temuan</button>
      </form>
    </div>

<?php elseif ($page === 'activity'):
    $claimsStmt = $pdo->prepare('SELECT c.id, c.item_id, c.status, c.pickup_code, c.match_score, f.title, f.storage_location FROM claims c JOIN found_items f ON f.id = c.item_id WHERE c.claimant_user_id = ? OR c.claimant_email = ? ORDER BY c.submitted_at DESC');
    $claimsStmt->execute([$user['id'], $user['email']]);
    $myClaims = $claimsStmt->fetchAll();

    $lostStmt = $pdo->prepare('SELECT id, title, location_label, status, status_label, created_at FROM lost_reports WHERE reporter_user_id = ? OR contact_email = ? ORDER BY created_at DESC');
    $lostStmt->execute([$user['id'], $user['email']]);
    $myLost = $lostStmt->fetchAll();
    ?>
    <div class="stack">
      <h1 style="margin:0;">Aktivitas &amp; Klaim Saya</h1>
      <div class="card stack">
        <h2 style="margin:0;font-size:17px;">Pengajuan Klaim</h2>
        <table>
          <thead><tr><th>ID Klaim</th><th>Barang</th><th>Skor</th><th>Tiket Ambil</th><th>Status</th></tr></thead>
          <tbody>
            <?php foreach ($myClaims as $c): ?>
              <tr>
                <td class="mono"><?= e($c['id']) ?></td>
                <td><strong><?= e($c['title']) ?></strong><br><span class="muted" style="font-size:12px;"><?= e($c['storage_location']) ?></span></td>
                <td class="mono"><?= (int)$c['match_score'] ?>%</td>
                <td class="mono"><?= e($c['pickup_code'] ?: '-') ?></td>
                <td><span class="badge <?= $c['status'] === 'disetujui' || $c['status'] === 'selesai' ? 'badge-green' : ($c['status'] === 'ditolak' ? 'badge-red' : '') ?>"><?= e(strtoupper($c['status'])) ?></span></td>
              </tr>
            <?php endforeach; ?>
            <?php if (!$myClaims): ?><tr><td colspan="5" class="muted">Belum ada pengajuan klaim.</td></tr><?php endif; ?>
          </tbody>
        </table>
      </div>

      <div class="card stack">
        <h2 style="margin:0;font-size:17px;">Laporan Kehilangan</h2>
        <table>
          <thead><tr><th>ID Laporan</th><th>Barang</th><th>Lokasi</th><th>Status</th></tr></thead>
          <tbody>
            <?php foreach ($myLost as $l): ?>
              <tr>
                <td class="mono"><?= e($l['id']) ?></td>
                <td><?= e($l['title']) ?></td>
                <td><?= e($l['location_label']) ?></td>
                <td><span class="badge"><?= e($l['status_label'] ?: $l['status']) ?></span></td>
              </tr>
            <?php endforeach; ?>
            <?php if (!$myLost): ?><tr><td colspan="4" class="muted">Belum ada laporan kehilangan.</td></tr><?php endif; ?>
          </tbody>
        </table>
      </div>
    </div>

<?php elseif ($page === 'coordinator'):
    $intake = $pdo->query("SELECT id, title, location, storage_location, status, status_label FROM found_items WHERE status = 'dilaporkan' ORDER BY created_at DESC")->fetchAll();
    $claims = $pdo->query("SELECT c.id, c.item_id, c.claimant_name, c.claimant_nim, c.secret_answer, c.match_score, c.status, c.pickup_code, f.title, f.secret_clue_registered FROM claims c JOIN found_items f ON f.id = c.item_id WHERE c.status IN ('menunggu','disetujui') ORDER BY c.submitted_at DESC")->fetchAll();
    ?>
    <div class="stack">
      <div class="row-between">
        <h1 style="margin:0;">Dashboard Posko</h1>
        <div class="actions">
          <a href="index.php?page=report-found" class="btn btn-primary btn-sm">Input Temuan</a>
          <a href="index.php?page=handover" class="btn btn-blue btn-sm">Serah Terima</a>
        </div>
      </div>

      <div class="card stack">
        <h2 style="margin:0;font-size:17px;">Antrean Verifikasi Temuan Baru</h2>
        <table>
          <thead><tr><th>ID</th><th>Barang</th><th>Lokasi</th><th>Aksi</th></tr></thead>
          <tbody>
            <?php foreach ($intake as $it): ?>
              <tr>
                <td class="mono"><?= e($it['id']) ?></td>
                <td><strong><?= e($it['title']) ?></strong></td>
                <td><?= e($it['location']) ?></td>
                <td>
                  <form method="post" action="index.php?page=verify-intake" style="margin:0;">
                    <?= csrf_field() ?>
                    <input type="hidden" name="item_id" value="<?= e($it['id']) ?>">
                    <button type="submit" class="btn btn-green btn-sm">Verifikasi ke Katalog</button>
                  </form>
                </td>
              </tr>
            <?php endforeach; ?>
            <?php if (!$intake): ?><tr><td colspan="4" class="muted">Tidak ada temuan menunggu verifikasi.</td></tr><?php endif; ?>
          </tbody>
        </table>
      </div>

      <div class="card stack">
        <h2 style="margin:0;font-size:17px;">Audit Klaim &amp; Ciri Rahasia</h2>
        <?php foreach ($claims as $cl): ?>
          <div class="card" style="background:var(--blue-soft);">
            <div class="row-between">
              <div>
                <span class="mono" style="font-size:12px;color:var(--blue);font-weight:700;"><?= e($cl['id']) ?> · #<?= e($cl['item_id']) ?></span>
                <h3 style="margin:2px 0;"><?= e($cl['title']) ?></h3>
                <p class="muted" style="margin:0;">Pengklaim: <strong><?= e($cl['claimant_name']) ?></strong> (<?= e($cl['claimant_nim']) ?>) · Skor: <?= (int)$cl['match_score'] ?>%</p>
              </div>
              <span class="badge <?= $cl['status'] === 'disetujui' ? 'badge-green' : '' ?>"><?= e(strtoupper($cl['status'])) ?></span>
            </div>
            <div class="grid grid-2" style="margin:12px 0;">
              <div style="background:#fff;padding:12px;border-radius:10px;border:1px solid var(--blue-border);">
                <strong style="font-size:11px;color:var(--muted);">CIRI RAHASIA POSKO</strong>
                <p style="margin:4px 0 0;font-size:13px;"><?= e($cl['secret_clue_registered']) ?></p>
              </div>
              <div style="background:#fff;padding:12px;border-radius:10px;border:1px solid var(--blue-border);">
                <strong style="font-size:11px;color:var(--muted);">JAWABAN PENGKLAIM</strong>
                <p style="margin:4px 0 0;font-size:13px;"><?= e($cl['secret_answer']) ?></p>
              </div>
            </div>
            <?php if ($cl['status'] === 'menunggu'): ?>
              <form method="post" action="index.php?page=review-claim" class="actions">
                <?= csrf_field() ?>
                <input type="hidden" name="claim_id" value="<?= e($cl['id']) ?>">
                <input type="hidden" name="item_id" value="<?= e($cl['item_id']) ?>">
                <input type="text" name="auditor_notes" placeholder="Catatan auditor (opsional)" style="flex:1;min-width:200px;">
                <button type="submit" name="decision" value="approve" class="btn btn-green btn-sm">Setujui &amp; Terbit Tiket</button>
                <button type="submit" name="decision" value="reject" class="btn btn-danger btn-sm">Tolak</button>
              </form>
            <?php else: ?>
              <div class="actions">
                <span class="mono" style="font-size:12px;">Tiket: <strong><?= e($cl['pickup_code']) ?></strong></span>
                <a href="index.php?page=handover&id=<?= rawurlencode($cl['item_id']) ?>" class="btn btn-primary btn-sm">Proses Serah Terima</a>
              </div>
            <?php endif; ?>
          </div>
        <?php endforeach; ?>
        <?php if (!$claims): ?><p class="muted" style="margin:0;">Belum ada antrean klaim aktif.</p><?php endif; ?>
      </div>
    </div>

<?php elseif ($page === 'handover'):
    $activeItems = $pdo->query("SELECT f.id, f.title, f.location, f.storage_location, f.status, c.id AS claim_id, c.claimant_name, c.claimant_nim, c.claimant_major, c.claimant_email, c.pickup_code FROM found_items f LEFT JOIN claims c ON c.item_id = f.id AND c.status = 'disetujui' WHERE f.status <> 'selesai' ORDER BY FIELD(f.status,'siap_ambil','dalam_klaim','diverifikasi','dilaporkan')")->fetchAll();
    $selectedId = trim((string)($_GET['id'] ?? ($activeItems[0]['id'] ?? '')));
    $selected = null;
    foreach ($activeItems as $ai) {
        if ($ai['id'] === $selectedId) { $selected = $ai; break; }
    }
    ?>
    <div class="stack">
      <h1 style="margin:0;">Verifikasi &amp; Berita Acara Serah Terima</h1>

      <form method="get" action="index.php" class="card actions">
        <input type="hidden" name="page" value="handover">
        <select name="id" style="flex:1;min-width:240px;">
          <?php foreach ($activeItems as $ai): ?>
            <option value="<?= e($ai['id']) ?>" <?= $ai['id'] === $selectedId ? 'selected' : '' ?>>
              #<?= e($ai['id']) ?> — <?= e($ai['title']) ?> <?= $ai['pickup_code'] ? '(' . e($ai['pickup_code']) . ')' : '' ?>
            </option>
          <?php endforeach; ?>
        </select>
        <button type="submit" class="btn btn-soft">Pilih Barang</button>
      </form>

      <?php if ($selected): ?>
        <form method="post" action="index.php?page=handover-submit" id="handoverForm" class="card stack">
          <?= csrf_field() ?>
          <input type="hidden" name="item_id" value="<?= e($selected['id']) ?>">
          <input type="hidden" name="claim_id" value="<?= e((string)$selected['claim_id']) ?>">
          <input type="hidden" name="student_signature" id="studentSigInput">
          <input type="hidden" name="officer_signature" id="officerSigInput">

          <div class="grid grid-2">
            <div class="field"><label>Nama Penerima</label><input type="text" name="recipient_name" value="<?= e((string)$selected['claimant_name']) ?>" required></div>
            <div class="field"><label>NIM / Identitas</label><input type="text" name="recipient_nim" value="<?= e((string)$selected['claimant_nim']) ?>" required></div>
            <div class="field"><label>Program Studi</label><input type="text" name="recipient_major" value="<?= e((string)$selected['claimant_major']) ?>"></div>
            <div class="field"><label>Email</label><input type="email" name="recipient_email" value="<?= e((string)$selected['claimant_email']) ?>"></div>
          </div>

          <div class="stack" style="gap:8px;background:var(--blue-soft);padding:14px;border-radius:12px;">
            <label style="display:flex;gap:8px;align-items:center;margin:0;cursor:pointer;"><input type="checkbox" name="check_identity" value="1" checked required> KTM / KTP asli sudah cocok dengan penerima.</label>
            <label style="display:flex;gap:8px;align-items:center;margin:0;cursor:pointer;"><input type="checkbox" name="check_secret_clue" value="1" checked required> Ciri rahasia barang sudah dibuktikan langsung.</label>
            <label style="display:flex;gap:8px;align-items:center;margin:0;cursor:pointer;"><input type="checkbox" name="check_condition" value="1" checked required> Kondisi barang diterima utuh oleh pemilik.</label>
          </div>

          <div class="grid grid-2">
            <div>
              <div class="row-between"><label>Tanda Tangan Penerima</label><button type="button" class="btn btn-soft btn-sm" onclick="clearPad('studentPad')">Hapus</button></div>
              <canvas id="studentPad" width="460" height="140" class="sig-pad"></canvas>
            </div>
            <div>
              <div class="row-between"><label>Tanda Tangan Petugas</label><button type="button" class="btn btn-soft btn-sm" onclick="clearPad('officerPad')">Hapus</button></div>
              <canvas id="officerPad" width="460" height="140" class="sig-pad"></canvas>
            </div>
          </div>

          <div class="actions">
            <button type="submit" class="btn btn-green">Sahkan &amp; Terbitkan BAP</button>
          </div>
        </form>

        <script>
          function initPad(id) {
            const canvas = document.getElementById(id);
            const ctx = canvas.getContext('2d');
            let drawing = false;
            const pos = (e) => {
              const r = canvas.getBoundingClientRect();
              return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
            };
            canvas.addEventListener('pointerdown', (e) => { drawing = true; canvas.setPointerCapture(e.pointerId); const p = pos(e); ctx.strokeStyle = '#091426'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p.x, p.y); });
            canvas.addEventListener('pointermove', (e) => { if (!drawing) return; const p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); });
            canvas.addEventListener('pointerup', () => { drawing = false; });
          }
          function clearPad(id) { const c = document.getElementById(id); c.getContext('2d').clearRect(0, 0, c.width, c.height); }
          initPad('studentPad');
          initPad('officerPad');
          document.getElementById('handoverForm').addEventListener('submit', () => {
            document.getElementById('studentSigInput').value = document.getElementById('studentPad').toDataURL('image/png');
            document.getElementById('officerSigInput').value = document.getElementById('officerPad').toDataURL('image/png');
          });
        </script>
      <?php else: ?>
        <div class="card muted">Tidak ada barang aktif untuk serah terima.</div>
      <?php endif; ?>
    </div>

<?php elseif ($page === 'bap-print'):
    $bapNum = trim((string)($_GET['bap'] ?? ''));
    $stmt = $pdo->prepare('SELECT h.*, f.title, f.category_label, f.location, f.storage_location FROM handover_records h JOIN found_items f ON f.id = h.item_id WHERE h.bap_number = ? LIMIT 1');
    $stmt->execute([$bapNum]);
    $rec = $stmt->fetch();
    if (!$rec): ?>
      <div class="card">Dokumen BAP tidak ditemukan.</div>
    <?php else:
      $sSig = safe_signature_data_url($rec['student_signature_url']);
      $oSig = safe_signature_data_url($rec['officer_signature_url']);
    ?>
      <div class="container-narrow stack">
        <div class="actions print-hide" style="justify-content:flex-end;">
          <a href="index.php?page=coordinator" class="btn btn-soft btn-sm">Kembali</a>
          <button type="button" class="btn btn-primary btn-sm" onclick="window.print()">Cetak Salinan Fisik BAP</button>
        </div>

        <article class="card stack" style="border-color:#d1d5db;padding:34px;">
          <div style="border-bottom:2px solid #091426;padding-bottom:14px;" class="row-between">
            <div>
              <div style="font-size:11px;font-weight:700;letter-spacing:.12em;color:var(--muted);">KEMBALI PULANG · POSKO K3L</div>
              <h1 style="margin:2px 0;font-size:20px;">Berita Acara Penyerahan (BAP)</h1>
            </div>
            <div class="mono" style="font-size:12px;text-align:right;">
              <strong><?= e($rec['bap_number']) ?></strong><br>
              <span><?= e(date('d M Y H:i', strtotime((string)$rec['handed_over_at']))) ?> WIB</span>
            </div>
          </div>

          <div class="grid grid-2">
            <div>
              <strong style="font-size:11px;color:var(--muted);">DATA BARANG</strong>
              <p style="margin:4px 0 0;"><strong><?= e($rec['title']) ?></strong><br>#<?= e($rec['item_id']) ?> · <?= e($rec['category_label']) ?><br><?= e($rec['location']) ?></p>
            </div>
            <div>
              <strong style="font-size:11px;color:var(--muted);">PENERIMA</strong>
              <p style="margin:4px 0 0;"><strong><?= e($rec['recipient_name']) ?></strong><br>NIM/ID: <?= e($rec['recipient_nim']) ?><br><?= e($rec['recipient_major']) ?></p>
            </div>
          </div>

          <div class="grid grid-2" style="text-align:center;margin-top:20px;">
            <div>
              <span class="muted" style="font-size:12px;">Penerima Barang</span>
              <div style="height:80px;display:flex;align-items:center;justify-content:center;border-bottom:1px solid #091426;margin:8px 18px;">
                <?php if ($sSig): ?><img src="<?= e($sSig) ?>" alt="Tanda tangan penerima" style="max-height:70px;"><?php endif; ?>
              </div>
              <strong><?= e($rec['recipient_name']) ?></strong>
            </div>
            <div>
              <span class="muted" style="font-size:12px;">Petugas Posko K3L</span>
              <div style="height:80px;display:flex;align-items:center;justify-content:center;border-bottom:1px solid #091426;margin:8px 18px;">
                <?php if ($oSig): ?><img src="<?= e($oSig) ?>" alt="Tanda tangan petugas" style="max-height:70px;"><?php endif; ?>
              </div>
              <strong><?= e($rec['officer_name']) ?></strong>
            </div>
          </div>
        </article>
      </div>
    <?php endif;

elseif ($page === 'admin'):
    $total = (int)$pdo->query('SELECT COUNT(*) FROM found_items')->fetchColumn();
    $done = (int)$pdo->query("SELECT COUNT(*) FROM found_items WHERE status = 'selesai'")->fetchColumn();
    $openClaims = (int)$pdo->query("SELECT COUNT(*) FROM claims WHERE status = 'menunggu'")->fetchColumn();
    $baps = $pdo->query('SELECT h.bap_number, h.item_id, h.recipient_name, h.officer_name, h.handed_over_at, f.title FROM handover_records h JOIN found_items f ON f.id = h.item_id ORDER BY h.handed_over_at DESC')->fetchAll();
    ?>
    <div class="stack">
      <div class="row-between">
        <div>
          <h1 style="margin:0;">Analitik Admin K3L</h1>
          <p class="muted" style="margin:2px 0 0;">Ringkasan barang, klaim, dan arsip Berita Acara.</p>
        </div>
        <a href="index.php?page=export-csv" class="btn btn-primary btn-sm">Ekspor CSV</a>
      </div>

      <div class="grid grid-3">
        <div class="card"><span class="muted">Total Barang Tercatat</span><div class="stat-num"><?= $total ?></div></div>
        <div class="card"><span class="muted">Klaim Menunggu</span><div class="stat-num" style="color:var(--blue);"><?= $openClaims ?></div></div>
        <div class="card-dark"><span style="color:#b7c4ff;font-size:13px;">Tuntas Dikembalikan</span><div class="stat-num"><?= $done ?></div></div>
      </div>

      <div class="card stack">
        <h2 style="margin:0;font-size:17px;">Arsip Berita Acara Penyerahan (BAP)</h2>
        <table>
          <thead><tr><th>No BAP</th><th>Barang</th><th>Penerima</th><th>Petugas</th><th>Cetak</th></tr></thead>
          <tbody>
            <?php foreach ($baps as $b): ?>
              <tr>
                <td class="mono"><?= e($b['bap_number']) ?></td>
                <td><?= e($b['title']) ?></td>
                <td><?= e($b['recipient_name']) ?></td>
                <td><?= e($b['officer_name']) ?></td>
                <td><a href="index.php?page=bap-print&bap=<?= rawurlencode($b['bap_number']) ?>" class="btn btn-soft btn-sm">Buka BAP</a></td>
              </tr>
            <?php endforeach; ?>
            <?php if (!$baps): ?><tr><td colspan="5" class="muted">Belum ada arsip BAP.</td></tr><?php endif; ?>
          </tbody>
        </table>
      </div>
    </div>
<?php endif;

require __DIR__ . '/includes/footer.php';
