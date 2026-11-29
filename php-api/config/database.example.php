<?php
declare(strict_types=1);

/**
 * Mall of Qadirabad by Riwaj — Database & Environment Configuration
 * Copy this file to php-api/config/secrets.php (gitignored) or configure .env on Hostinger.
 */
function mq_env(string $key, string $default = ''): string {
    static $loaded = false;
    if (!$loaded) {
        $envFile = dirname(__DIR__, 2) . '/.env';
        if (is_file($envFile)) {
            $lines = file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
            if ($lines !== false) {
                foreach ($lines as $line) {
                    $trimmed = trim($line);
                    if ($trimmed === '' || str_starts_with($trimmed, '#') || !str_contains($trimmed, '=')) {
                        continue;
                    }
                    [$k, $v] = explode('=', $trimmed, 2);
                    $k = trim($k);
                    $v = trim($v, " \t\n\r\0\x0B\"'");
                    if ($k !== '' && getenv($k) === false) {
                        putenv("$k=$v");
                        $_ENV[$k] = $v;
                    }
                }
            }
        }
        $loaded = true;
    }
    $val = getenv($key);
    return $val !== false ? (string)$val : $default;
}

function mq_pdo(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    $host = mq_env('DB_HOST', 'localhost');
    $port = mq_env('DB_PORT', '3306');
    $db   = mq_env('DB_NAME', 'mall_qadirabad');
    $user = mq_env('DB_USER', '');
    $pass = mq_env('DB_PASS', '');

    $dsn = "mysql:host={$host};port={$port};dbname={$db};charset=utf8mb4";
    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    return $pdo;
}
