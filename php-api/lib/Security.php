<?php
declare(strict_types=1);

function mq_json_response(array $data, int $status = 200): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function mq_apply_security_headers(): void {
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $host = $_SERVER['HTTP_X_FORWARDED_HOST'] ?? ($_SERVER['HTTP_HOST'] ?? '');
    $appUrl = mq_env('APP_URL', '');
    if ($origin !== '' && (($host !== '' && str_contains($origin, $host)) || ($appUrl !== '' && $origin === $appUrl))) {
        header("Access-Control-Allow-Origin: $origin");
        header('Vary: Origin');
    }
    header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: strict-origin-when-cross-origin');

    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

function mq_verify_csrf_for_mutations(): void {
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if (in_array($method, ['POST', 'PUT', 'PATCH', 'DELETE'], true)) {
        $xrw = $_SERVER['HTTP_X_REQUESTED_WITH'] ?? '';
        $auth = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
        if ($xrw !== 'XMLHttpRequest' && !str_starts_with($auth, 'Bearer ')) {
            mq_json_response(['error' => 'Invalid request origin or missing CSRF header.'], 403);
        }
    }
}

function mq_session_secret(): string {
    $sec = mq_env('SESSION_SECRET', '');
    if (strlen($sec) >= 16) {
        return $sec;
    }
    // Derive fallback per installation from DB credentials so tokens remain verified across PHP requests
    return hash('sha256', mq_env('DB_NAME', 'mall_qadirabad') . '|' . __FILE__);
}

function mq_sign_token(array $payload, int $ttlHours = 24): string {
    $payload['exp'] = time() + ($ttlHours * 3600);
    $encoded = rtrim(strtr(base64_encode(json_encode($payload)), '+/', '-_'), '=');
    $sig = rtrim(strtr(base64_encode(hash_hmac('sha256', $encoded, mq_session_secret(), true)), '+/', '-_'), '=');
    return "$encoded.$sig";
}

function mq_verify_token(?string $token): ?array {
    if (!$token || !str_contains($token, '.')) return null;
    [$encoded, $sig] = explode('.', $token, 2);
    $expected = rtrim(strtr(base64_encode(hash_hmac('sha256', $encoded, mq_session_secret(), true)), '+/', '-_'), '=');
    if (!hash_equals($expected, $sig)) return null;
    $json = base64_decode(strtr($encoded, '-_', '+/'), true);
    if ($json === false) return null;
    $data = json_decode($json, true);
    if (!is_array($data) || ($data['exp'] ?? 0) < time()) return null;
    return $data;
}

function mq_current_user(PDO $pdo): ?array {
    $auth = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if (!str_starts_with($auth, 'Bearer ')) return null;
    $payload = mq_verify_token(trim(substr($auth, 7)));
    if (!$payload || !isset($payload['userId'])) return null;
    $stmt = $pdo->prepare('SELECT * FROM users WHERE id = ? AND status = "active" LIMIT 1');
    $stmt->execute([(int)$payload['userId']]);
    $user = $stmt->fetch();
    if (!$user) return null;
    $user['permissions'] = json_decode((string)($user['permissions_json'] ?? '[]'), true) ?: [];
    return $user;
}

function mq_require_permission(PDO $pdo, string $perm): array {
    $user = mq_current_user($pdo);
    if (!$user || $user['account_type'] !== 'staff') {
        mq_json_response(['error' => 'Staff authorization required.'], 403);
    }
    if ($user['role'] !== 'admin' && !in_array($perm, $user['permissions'], true)) {
        mq_json_response(['error' => "Missing permission: $perm"], 403);
    }
    return $user;
}
