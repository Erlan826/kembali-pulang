<?php
declare(strict_types=1);

$user = current_user();
$flash = consume_flash();
$activePage = (string)($page ?? 'public');
$isStaffUser = is_staff();
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Kembali Pulang — Layanan Temuan Kampus (PHP)</title>
  <style>
    :root {
      --navy: #091426;
      --blue: #1d4ed8;
      --blue-soft: #f2f3ff;
      --blue-border: #eaedff;
      --blue-tint: #dce1ff;
      --green: #00a472;
      --mint: #6ffbbe;
      --red: #ba1a1a;
      --bg: #faf8ff;
      --text: #131b2e;
      --muted: #45474c;
      --white: #ffffff;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      background: var(--bg);
      color: var(--text);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      line-height: 1.5;
    }
    a { color: inherit; text-decoration: none; }
    .container { max-width: 1180px; margin: 0 auto; padding: 0 20px; width: 100%; }
    .container-narrow { max-width: 780px; margin: 0 auto; padding: 0 20px; width: 100%; }
    header.topbar {
      background: rgba(255,255,255,.95);
      border-bottom: 1px solid var(--blue-border);
      position: sticky;
      top: 0;
      z-index: 40;
      backdrop-filter: blur(8px);
    }
    .topbar-inner {
      height: 68px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .brand { display: flex; align-items: center; gap: 10px; font-weight: 800; color: var(--navy); font-size: 16px; white-space: nowrap; }
    .brand-dot { width: 28px; height: 28px; border-radius: 9px; background: var(--navy); display: inline-flex; align-items: center; justify-content: center; color: var(--mint); font-size: 14px; font-weight: 900; }
    nav.nav-pills { display: flex; flex-wrap: wrap; gap: 4px; background: var(--blue-soft); padding: 4px; border-radius: 12px; border: 1px solid var(--blue-border); }
    nav.nav-pills a { padding: 7px 12px; border-radius: 8px; font-size: 13px; font-weight: 600; color: var(--muted); white-space: nowrap; }
    nav.nav-pills a.active { background: var(--white); color: var(--navy); box-shadow: 0 1px 2px rgba(9,20,38,.08); font-weight: 700; }
    nav.nav-pills a:hover { color: var(--navy); }
    main { flex: 1; padding: 28px 0 48px; }
    .card { background: var(--white); border: 1px solid var(--blue-border); border-radius: 18px; padding: 22px; }
    .card-dark { background: var(--navy); color: var(--white); border-radius: 18px; padding: 22px; }
    .grid { display: grid; gap: 16px; }
    .grid-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .grid-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .grid-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    @media (max-width: 900px) { .grid-4, .grid-3 { grid-template-columns: repeat(2, minmax(0, 1fr)); } nav.nav-pills { display: none; } }
    @media (max-width: 600px) { .grid-4, .grid-3, .grid-2 { grid-template-columns: 1fr; } }
    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      padding: 9px 16px; border-radius: 11px; border: 1px solid transparent;
      font-size: 13px; font-weight: 700; cursor: pointer; transition: .15s ease;
    }
    .btn-primary { background: var(--navy); color: var(--white); }
    .btn-primary:hover { background: var(--blue); }
    .btn-blue { background: var(--blue); color: var(--white); }
    .btn-blue:hover { background: #1e40af; }
    .btn-green { background: var(--green); color: var(--white); }
    .btn-green:hover { background: #008c61; }
    .btn-soft { background: var(--blue-soft); color: var(--navy); border-color: var(--blue-border); }
    .btn-soft:hover { background: #e2e7ff; }
    .btn-danger { background: #ffdad6; color: var(--red); }
    .btn-sm { padding: 6px 11px; font-size: 12px; border-radius: 9px; }
    label { display: block; font-size: 12.5px; font-weight: 700; color: var(--navy); margin-bottom: 5px; }
    input[type=text], input[type=email], input[type=password], input[type=datetime-local], input[type=url], select, textarea {
      width: 100%; padding: 10px 12px; border-radius: 11px; border: 1px solid var(--blue-border);
      background: var(--blue-soft); color: var(--text); font-size: 13.5px; outline: none; font-family: inherit;
    }
    input:focus, select:focus, textarea:focus { background: var(--white); border-color: var(--blue); }
    .field { margin-bottom: 14px; }
    .badge {
      display: inline-block; padding: 3px 9px; border-radius: 999px;
      font-size: 11px; font-weight: 700; background: var(--blue-tint); color: #001551;
    }
    .badge-green { background: #00301e; color: var(--mint); }
    .badge-red { background: #ffdad6; color: var(--red); }
    .badge-muted { background: var(--blue-soft); color: var(--muted); }
    .muted { color: var(--muted); font-size: 13px; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    .flash {
      margin-bottom: 18px; padding: 12px 16px; border-radius: 12px; font-size: 13px; font-weight: 600;
      border: 1px solid var(--blue-border);
    }
    .flash-success { background: #ecfdf5; color: #065f46; border-color: #a7f3d0; }
    .flash-error { background: #fef2f2; color: #991b1b; border-color: #fecaca; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid var(--blue-border); vertical-align: middle; }
    th { font-size: 11px; text-transform: uppercase; letter-spacing: .04em; color: var(--muted); background: var(--blue-soft); }
    .thumb { width: 58px; height: 58px; border-radius: 11px; object-fit: cover; background: var(--blue-soft); border: 1px solid var(--blue-border); flex-shrink: 0; }
    .thumb-lg { width: 100%; height: 220px; border-radius: 14px; object-fit: cover; background: var(--blue-soft); border: 1px solid var(--blue-border); }
    .row-between { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    .stack { display: flex; flex-direction: column; gap: 16px; }
    .actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .stat-num { font-size: 30px; font-weight: 800; line-height: 1.1; margin: 4px 0; font-variant-numeric: tabular-nums; }
    .sig-pad { width: 100%; height: 130px; background: var(--blue-soft); border: 1px dashed #b9c5ec; border-radius: 12px; touch-action: none; cursor: crosshair; }
    footer { border-top: 1px solid var(--blue-border); background: var(--white); padding: 18px 0; font-size: 12.5px; color: var(--muted); }
    .print-hide { }
    @media print {
      header.topbar, footer, .print-hide, .flash { display: none !important; }
      body { background: #fff; }
      main { padding: 0; }
    }
  </style>
</head>
<body>
<header class="topbar">
  <div class="container topbar-inner">
    <a class="brand" href="index.php?page=<?= $user ? ($user['role'] === 'koordinator' ? 'coordinator' : ($user['role'] === 'admin' ? 'admin' : 'catalog')) : 'public' ?>">
      <span class="brand-dot">KP</span>
      <span>Kembali Pulang</span>
    </a>

    <?php if ($user): ?>
      <nav class="nav-pills" aria-label="Navigasi Utama">
        <?php if ($user['role'] === 'mahasiswa'): ?>
          <a href="index.php?page=catalog" class="<?= in_array($activePage, ['catalog', 'claim'], true) ? 'active' : '' ?>">Beranda</a>
          <a href="index.php?page=report-lost" class="<?= in_array($activePage, ['report-lost', 'smart-match'], true) ? 'active' : '' ?>">Lapor Kehilangan</a>
          <a href="index.php?page=report-found" class="<?= $activePage === 'report-found' ? 'active' : '' ?>">Lapor Penemuan</a>
          <a href="index.php?page=activity" class="<?= $activePage === 'activity' ? 'active' : '' ?>">Aktivitas</a>
        <?php elseif ($user['role'] === 'koordinator'): ?>
          <a href="index.php?page=coordinator" class="<?= $activePage === 'coordinator' ? 'active' : '' ?>">Dashboard Posko</a>
          <a href="index.php?page=handover" class="<?= $activePage === 'handover' ? 'active' : '' ?>">Serah Terima</a>
          <a href="index.php?page=report-found" class="<?= $activePage === 'report-found' ? 'active' : '' ?>">Input Temuan</a>
        <?php else: ?>
          <a href="index.php?page=admin" class="<?= $activePage === 'admin' ? 'active' : '' ?>">Analitik Admin</a>
          <a href="index.php?page=coordinator" class="<?= $activePage === 'coordinator' ? 'active' : '' ?>">Posko</a>
          <a href="index.php?page=handover" class="<?= $activePage === 'handover' ? 'active' : '' ?>">Serah Terima</a>
        <?php endif; ?>
      </nav>

      <div class="actions">
        <span class="muted" style="font-size:12px;">
          <strong><?= e($user['name']) ?></strong> · <?= e(strtoupper($user['role'])) ?>
        </span>
        <form method="post" action="index.php?page=logout" style="margin:0;">
          <?= csrf_field() ?>
          <button type="submit" class="btn btn-soft btn-sm">Keluar</button>
        </form>
      </div>
    <?php else: ?>
      <div class="actions">
        <a href="index.php?page=auth" class="btn btn-primary btn-sm">Masuk / Daftar</a>
      </div>
    <?php endif; ?>
  </div>
</header>

<main>
  <div class="container">
    <?php if ($flash): ?>
      <div class="flash <?= $flash['type'] === 'success' ? 'flash-success' : 'flash-error' ?>">
        <?= e($flash['message']) ?>
      </div>
    <?php endif; ?>
