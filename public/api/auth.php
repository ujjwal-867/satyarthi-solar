<?php
// ==============================================================================
// Satyarthi Solar Solution - Hardened Admin Authentication Controller
// ==============================================================================

require_once __DIR__ . '/config.php';
set_secure_api_headers();

$action = $_GET['action'] ?? 'login';
$clientIp = get_client_ip();
$dataDir = get_secure_data_dir();
$attemptsFile = $dataDir . '/login_attempts.json';
$sessionsFile = $dataDir . '/sessions.json';

// Helper: Clean up expired sessions and old attempt records
function cleanup_expired_records($sessionsFile, $attemptsFile) {
    $now = time();

    // Clean sessions
    if (file_exists($sessionsFile)) {
        $sessions = ss_read_store($sessionsFile);
        $activeSessions = array_filter($sessions, function($s) use ($now) {
            return isset($s['expiresAt']) && $s['expiresAt'] > $now;
        });
        ss_write_store($sessionsFile, array_values($activeSessions));
    }

    // Clean login attempts older than lockout window
    if (file_exists($attemptsFile)) {
        $attempts = ss_read_store($attemptsFile);
        $activeAttempts = array_filter($attempts, function($a) use ($now) {
            return isset($a['lastAttempt']) && ($now - $a['lastAttempt']) < LOCKOUT_WINDOW_SECONDS;
        });
        ss_write_store($attemptsFile, $activeAttempts);
    }
}

// Run opportunistic cleanup
ss_lock();
cleanup_expired_records($sessionsFile, $attemptsFile);
ss_unlock();

// Helper: Extract Bearer Token
function get_bearer_token() {
    $headers = null;
    if (isset($_SERVER['Authorization'])) {
        $headers = trim($_SERVER['Authorization']);
    } else if (isset($_SERVER['HTTP_AUTHORIZATION'])) {
        $headers = trim($_SERVER['HTTP_AUTHORIZATION']);
    } else if (function_exists('apache_request_headers')) {
        $requestHeaders = apache_request_headers();
        $headers = $requestHeaders['Authorization'] ?? $requestHeaders['authorization'] ?? null;
    }

    if (!empty($headers)) {
        if (preg_match('/Bearer\s(\S+)/i', $headers, $matches)) {
            return $matches[1];
        }
    }
    return null;
}

// ==============================================================================
// 1. ACTION: LOGIN (POST)
// ==============================================================================
if ($action === 'login') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed. Use POST.']);
        exit();
    }

    // A. Parse Credentials
    $inputData = json_decode(file_get_contents('php://input'), true);
    $password = is_array($inputData) ? ($inputData['password'] ?? '') : '';

    if (!is_string($password) || $password === '' || strlen($password) > 200) {
        http_response_code(400);
        echo json_encode(['error' => 'Password / Security PIN is required.']);
        exit();
    }

    if (ADMIN_PASSWORD_HASH === '') {
        ss_fail(503, 'Admin login is not configured on this server.');
    }

    // B. Brute-force limit. The attempt is counted BEFORE the password is checked,
    // so parallel requests cannot all slip past the limit.
    ss_lock();
    $attempts = ss_read_store($attemptsFile);
    $ipRecord = $attempts[$clientIp] ?? ['count' => 0, 'lastAttempt' => 0];

    if ($ipRecord['count'] >= MAX_LOGIN_ATTEMPTS) {
        $remainingMins = max(1, ceil((LOCKOUT_WINDOW_SECONDS - (time() - $ipRecord['lastAttempt'])) / 60));
        http_response_code(429);
        echo json_encode([
            'error' => "Too many failed attempts. Access locked for security. Please try again in {$remainingMins} minute(s)."
        ]);
        exit();
    }

    $currentCount = $ipRecord['count'] + 1;
    $attempts[$clientIp] = ['count' => $currentCount, 'lastAttempt' => time()];
    ss_write_store($attemptsFile, $attempts);
    ss_unlock();

    // C. Verify Password
    if (!verify_admin_password($password)) {
        usleep(400000); // 400ms penalty

        http_response_code(401);
        echo json_encode([
            'error' => 'Invalid administrative credentials.',
            'remainingAttempts' => max(0, MAX_LOGIN_ATTEMPTS - $currentCount)
        ]);
        exit();
    }

    // D. Password Success: Clear attempts & Issue Cryptographic Token
    ss_lock();
    $attempts = ss_read_store($attemptsFile);
    unset($attempts[$clientIp]);
    ss_write_store($attemptsFile, $attempts);

    $token = bin2hex(random_bytes(32)); // 64 hex characters
    $tokenHash = hash('sha256', $token);
    $expiresAt = time() + SESSION_LIFETIME_SECONDS;

    $sessions = ss_read_store($sessionsFile);
    $sessions[] = [
        'tokenHash' => $tokenHash,
        'clientIp'  => $clientIp,
        'userAgent' => substr($_SERVER['HTTP_USER_AGENT'] ?? 'Unknown', 0, 150),
        'createdAt' => time(),
        'expiresAt' => $expiresAt
    ];
    ss_write_store($sessionsFile, $sessions);

    echo json_encode([
        'success'   => true,
        'message'   => 'Admin authenticated successfully.',
        'token'     => $token,
        'expiresAt' => $expiresAt
    ]);
    exit();
}

// ==============================================================================
// 2. ACTION: VERIFY (GET/POST)
// ==============================================================================
if ($action === 'verify') {
    $token = get_bearer_token();
    if (!$token) {
        http_response_code(401);
        echo json_encode(['valid' => false, 'error' => 'Missing authorization token.']);
        exit();
    }

    $tokenHash = hash('sha256', $token);
    $sessions = ss_read_store($sessionsFile);
    $found = false;

    foreach ($sessions as $session) {
        if (hash_equals($session['tokenHash'], $tokenHash)) {
            if ($session['expiresAt'] > time()) {
                $found = true;
                break;
            }
        }
    }

    if ($found) {
        echo json_encode(['valid' => true, 'message' => 'Token active.']);
    } else {
        http_response_code(401);
        echo json_encode(['valid' => false, 'error' => 'Session expired or invalid.']);
    }
    exit();
}

// ==============================================================================
// 3. ACTION: LOGOUT (POST)
// ==============================================================================
if ($action === 'logout') {
    $token = get_bearer_token();
    if ($token) {
        $tokenHash = hash('sha256', $token);
        ss_lock();
        $sessions = ss_read_store($sessionsFile);
        $remaining = array_filter($sessions, function($s) use ($tokenHash) {
            return !hash_equals($s['tokenHash'], $tokenHash);
        });
        ss_write_store($sessionsFile, array_values($remaining));
    }

    echo json_encode(['success' => true, 'message' => 'Session terminated.']);
    exit();
}

http_response_code(400);
echo json_encode(['error' => 'Invalid action requested.']);
?>
