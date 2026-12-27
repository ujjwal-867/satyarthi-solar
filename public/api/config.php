<?php
// ==============================================================================
// Satyarthi Solar Solution - Hardened Configuration & Security Module
// ==============================================================================

// 1. Prevent Direct Web Invocation
if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === 'config.php') {
    http_response_code(403);
    header('Content-Type: application/json; charset=utf-8');
    die(json_encode(['error' => 'Direct script access is forbidden.']));
}

// 2. Settings: server environment variables first, then an optional private file
// kept OUTSIDE the web root (never served, never overwritten by a deploy):
//   <parent of public_html>/satyarthi-private.php
function ss_private_settings() {
    static $settings = null;
    if ($settings === null) {
        $settings = [];
        $docRoot = rtrim($_SERVER['DOCUMENT_ROOT'] ?? '', '/');
        if ($docRoot !== '') {
            $file = dirname($docRoot) . '/satyarthi-private.php';
            if (@is_readable($file)) {
                $loaded = include $file;
                if (is_array($loaded)) $settings = $loaded;
            }
        }
    }
    return $settings;
}

function ss_setting($key, $default = '') {
    $env = getenv($key);
    if ($env !== false && $env !== '') return $env;
    $settings = ss_private_settings();
    return !empty($settings[$key]) ? $settings[$key] : $default;
}

// Controlled Debug Mode
// WARNING: Keep APP_DEBUG false in production to prevent leaking server paths and stack traces!
define('APP_DEBUG', filter_var(ss_setting('APP_DEBUG', false), FILTER_VALIDATE_BOOLEAN));

if (!APP_DEBUG) {
    ini_set('display_errors', '0');
    ini_set('display_startup_errors', '0');
    error_reporting(0);
} else {
    ini_set('display_errors', '1');
    ini_set('display_startup_errors', '1');
    error_reporting(E_ALL);
}

// 3. Email Notification Configuration
define('NOTIFICATION_EMAIL', ss_setting('NOTIFICATION_EMAIL', 'satyarthisolarsolution@gmail.com'));

// 4. Database Credentials (Configurable via Environment Variables or cPanel)
define('DB_HOST', ss_setting('DB_HOST', 'localhost'));
define('DB_USER', ss_setting('DB_USER', ''));
define('DB_PASS', ss_setting('DB_PASS', ''));
define('DB_NAME', ss_setting('DB_NAME', ''));

// 5. Admin Authentication & Cryptographic Hashing
// Salt for SHA-256 fallback (must be configured via environment variable if used)
define('ADMIN_SALT', ss_setting('ADMIN_SALT', ''));

// Stored password hash (bcrypt starting with $2y$ or salted SHA-256)
// MUST be set via ADMIN_PASSWORD_HASH (environment variable or private file)
define('ADMIN_PASSWORD_HASH', ss_setting('ADMIN_PASSWORD_HASH', ''));

// Session Expiration Time (4 Hours)
define('SESSION_LIFETIME_SECONDS', 14400);

// Max Login Attempts Before IP Lockout
define('MAX_LOGIN_ATTEMPTS', 5);
define('LOCKOUT_WINDOW_SECONDS', 900); // 15 Minutes

// Rate Limiting for Lead Submissions
define('MAX_LEAD_SUBMISSIONS_PER_IP', 5);
define('LEAD_RATE_WINDOW_SECONDS', 600); // 10 Minutes

// 6. Security Helper Functions

/**
 * Send standard defensive security headers and validated CORS
 */
function set_secure_api_headers() {
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: SAMEORIGIN');
    header('X-XSS-Protection: 1; mode=block');
    header('Referrer-Policy: strict-origin-when-cross-origin');

    // Customer data must never be cached by a browser, proxy or CDN
    header('Cache-Control: no-store');

    // CORS: same host only (localhost only while debugging). Same-origin requests need no CORS header.
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '') {
        $originHost = parse_url($origin, PHP_URL_HOST) ?: '';
        $serverHost = explode(':', $_SERVER['HTTP_HOST'] ?? '')[0];
        $isLocalDebug = APP_DEBUG && in_array($originHost, ['localhost', '127.0.0.1'], true);
        if ($originHost === $serverHost || $isLocalDebug) {
            header('Access-Control-Allow-Origin: ' . $origin);
            header('Access-Control-Allow-Credentials: true');
            header('Vary: Origin');
        }
    }

    header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

    // Handle preflight OPTIONS request
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(200);
        exit();
    }
}

/**
 * Constant-time password verification supporting bcrypt and salted SHA-256
 */
function verify_admin_password($inputPassword) {
    if (!is_string($inputPassword) || $inputPassword === '' || strlen($inputPassword) > 200) return false;

    $storedHash = ADMIN_PASSWORD_HASH;
    if (empty($storedHash)) return false;

    // 1. Check if bcrypt
    if (strpos($storedHash, '$2') === 0) {
        return password_verify($inputPassword, $storedHash);
    }

    // 2. Salted SHA-256 with constant-time comparison (requires ADMIN_SALT)
    if (empty(ADMIN_SALT)) return false;
    $computedHash = hash('sha256', $inputPassword . ADMIN_SALT);
    return hash_equals($storedHash, $computedHash);
}

/**
 * Get Client IP Address (with proxy header protection)
 */
function get_client_ip() {
    // Only trust REMOTE_ADDR to prevent IP spoofing unless behind a trusted reverse proxy
    return $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
}

/**
 * Helper to get active session file path
 */
function get_secure_data_dir() {
    $dir = __DIR__ . '/data';
    if (!is_dir($dir)) {
        @mkdir($dir, 0700, true);
    }
    return $dir;
}

/**
 * Safe JSON storage: one lock around every read-modify-write, atomic writes,
 * and an unreadable file is set aside instead of being overwritten.
 */
function ss_fail($status, $message) {
    http_response_code($status);
    echo json_encode(['error' => $message]);
    exit();
}

function ss_lock_handle() {
    static $handle = null;
    if ($handle === null) {
        $handle = @fopen(get_secure_data_dir() . '/.lock', 'c');
        if (!$handle) ss_fail(503, 'Storage is unavailable. Please try again.');
    }
    return $handle;
}

function ss_lock() {
    if (!flock(ss_lock_handle(), LOCK_EX)) ss_fail(503, 'Service busy. Please try again.');
}

function ss_unlock() {
    flock(ss_lock_handle(), LOCK_UN);
}

function ss_read_store($path) {
    if (!file_exists($path)) return [];
    $raw = file_get_contents($path);
    if ($raw === false) ss_fail(500, 'Storage error.');
    if (trim($raw) === '') return [];
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        $backup = $path . '.corrupt-' . time();
        if (!@rename($path, $backup)) ss_fail(500, 'Storage error.');
        error_log('Unreadable data file set aside: ' . $backup);
        return [];
    }
    return $data;
}

function ss_write_store($path, $data) {
    $json = json_encode($data, JSON_PRETTY_PRINT | JSON_INVALID_UTF8_SUBSTITUTE);
    $tmp = $path . '.' . bin2hex(random_bytes(6)) . '.tmp';
    if ($json === false || @file_put_contents($tmp, $json) !== strlen($json)) {
        @unlink($tmp);
        ss_fail(500, 'Storage error.');
    }
    @chmod($tmp, 0600);
    if (!@rename($tmp, $path)) {
        @unlink($tmp);
        ss_fail(500, 'Storage error.');
    }
}
?>
