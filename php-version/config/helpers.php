<?php
declare(strict_types=1);

function start_secure_session(): void {
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');

    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => $isHttps,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function e(?string $value): string {
    return htmlspecialchars((string)$value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function safe_url(?string $url): string {
    $raw = trim((string)$url);
    if ($raw === '') {
        return '';
    }
    if (str_starts_with($raw, '/')) {
        return $raw;
    }
    $scheme = strtolower((string)parse_url($raw, PHP_URL_SCHEME));
    if ($scheme === 'https' || $scheme === 'http') {
        return $raw;
    }
    return '';
}

function safe_signature_data_url(?string $url): string {
    $raw = trim((string)$url);
    if ($raw === '') {
        return '';
    }
    if (preg_match('/^data:image\/png;base64,[A-Za-z0-9+\/=]+$/', $raw)) {
        return $raw;
    }
    return '';
}

function csrf_token(): string {
    start_secure_session();
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return (string)$_SESSION['csrf_token'];
}

function csrf_field(): string {
    return '<input type="hidden" name="csrf_token" value="' . e(csrf_token()) . '">';
}

function verify_csrf(): bool {
    start_secure_session();
    $sent = (string)($_POST['csrf_token'] ?? '');
    $stored = (string)($_SESSION['csrf_token'] ?? '');
    return $sent !== '' && $stored !== '' && hash_equals($stored, $sent);
}

function current_user(): ?array {
    start_secure_session();
    $user = $_SESSION['user'] ?? null;
    return is_array($user) ? $user : null;
}

function is_staff(): bool {
    $user = current_user();
    return $user !== null && in_array($user['role'], ['koordinator', 'admin'], true);
}

function set_flash(string $type, string $message): void {
    start_secure_session();
    $_SESSION['flash'] = ['type' => $type, 'message' => $message];
}

function consume_flash(): ?array {
    start_secure_session();
    $flash = $_SESSION['flash'] ?? null;
    unset($_SESSION['flash']);
    return is_array($flash) ? $flash : null;
}

function redirect(string $page, array $params = []): never {
    $query = array_merge(['page' => $page], $params);
    header('Location: index.php?' . http_build_query($query));
    exit;
}

function build_whatsapp_url(string $phone, string $message): string {
    $digits = preg_replace('/\D+/', '', $phone) ?? '';
    if (str_starts_with($digits, '0')) {
        $digits = '62' . substr($digits, 1);
    }
    return 'https://wa.me/' . $digits . '?text=' . rawurlencode($message);
}

function build_mailto_url(string $email, string $subject, string $body): string {
    return 'mailto:' . rawurlencode($email)
        . '?subject=' . rawurlencode($subject)
        . '&body=' . rawurlencode($body);
}

function compute_match_score(string $registered, string $answer): int {
    $tokenize = static function (string $s): array {
        $clean = strtolower((string)preg_replace('/[^a-zA-Z0-9\s]/', ' ', $s));
        return array_values(array_filter(preg_split('/\s+/', $clean) ?: [], fn($w) => strlen($w) >= 3));
    };
    $regSet = array_flip($tokenize($registered));
    $ansWords = $tokenize($answer);
    if (count($regSet) === 0 || count($ansWords) === 0) {
        return 76;
    }
    $hits = 0;
    foreach ($ansWords as $w) {
        if (isset($regSet[$w])) {
            $hits++;
        }
    }
    $ratio = $hits / max(3, min(count($regSet), 8));
    return (int)min(98, max(72, round(72 + $ratio * 26)));
}

function posko_whatsapp(): string {
    return env_value('POSKO_WHATSAPP', '6281298765432');
}

function posko_email(): string {
    return env_value('POSKO_EMAIL', 'posko.k3l@kampus.ac.id');
}
