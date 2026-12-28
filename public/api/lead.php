<?php
// ==============================================================================
// Satyarthi Solar Solution - Hardened Public Lead Submission Handler
// ==============================================================================

require_once __DIR__ . '/config.php';
set_secure_api_headers();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed. Use POST.']);
    exit();
}

$clientIp = get_client_ip();
$dataDir = get_secure_data_dir();
$rateLimitFile = $dataDir . '/ratelimit.json';

// Reads a text value from the request: rejects arrays/objects, drops control
// characters and truncates by characters (not bytes) so Hindi text survives.
function lead_text($data, $key, $max, $default = '', $multiline = false) {
    $value = $data[$key] ?? $default;
    if (!is_string($value) && !is_int($value) && !is_float($value)) $value = $default;
    $value = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', '', (string) $value);
    if (!$multiline) $value = str_replace(["\r", "\n", "\t"], ' ', $value);
    $value = trim($value);
    return function_exists('mb_substr') ? mb_substr($value, 0, $max, 'UTF-8') : substr($value, 0, $max);
}

function lead_clean($value) {
    return htmlspecialchars(strip_tags($value), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

$rawInput = file_get_contents('php://input', false, null, 0, 20001);
if (strlen($rawInput) > 20000) {
    ss_fail(413, 'Request is too large.');
}

// ==============================================================================
// 1. IP Rate Limiting (Defense against form flooding / DoS)
// ==============================================================================
ss_lock();
$now = time();
$rateRecords = ss_read_store($rateLimitFile);

// Clean old records
$activeRateRecords = [];
foreach ($rateRecords as $ip => $timestamps) {
    $validTimestamps = array_filter($timestamps, function($ts) use ($now) {
        return ($now - $ts) < LEAD_RATE_WINDOW_SECONDS;
    });
    if (!empty($validTimestamps)) {
        $activeRateRecords[$ip] = array_values($validTimestamps);
    }
}

// Check client IP
$clientSubmissions = $activeRateRecords[$clientIp] ?? [];
if (count($clientSubmissions) >= MAX_LEAD_SUBMISSIONS_PER_IP) {
    http_response_code(429);
    echo json_encode([
        'error' => 'Too many requests. For security, please wait a few minutes before submitting another inquiry, or call our 24x7 helpline directly at +91 8112991941.'
    ]);
    exit();
}

// ==============================================================================
// 2. Parse & Honeypot Spam Bot Inspection
// ==============================================================================
$data = json_decode($rawInput, true);

if (!is_array($data) || !$data) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid JSON request payload.']);
    exit();
}

// Honeypot check: If hidden bot trap fields are filled, silently drop
if (!empty($data['website']) || !empty($data['_bot_trap']) || !empty($data['fax'])) {
    // Return fake success to confuse spam scrapers
    echo json_encode(['success' => true, 'message' => 'Inquiry received.']);
    exit();
}

// ==============================================================================
// 3. Strict Input Sanitization & Validation
// ==============================================================================
$rawName = lead_text($data, 'name', 100);
$rawPhone = lead_text($data, 'phone', 20);
$rawEmail = lead_text($data, 'email', 100);

if (empty($rawName) || empty($rawPhone)) {
    http_response_code(400);
    echo json_encode(['error' => 'Name and Mobile Number are required.']);
    exit();
}

// Sanitize name: remove tags, limit length
$cleanName = lead_clean($rawName);

// Validate & clean phone number: strip non-digits
$digitsOnly = preg_replace('/\D/', '', $rawPhone);
// If 12 digits starting with 91, extract 10 digits
if (strlen($digitsOnly) === 12 && substr($digitsOnly, 0, 2) === '91') {
    $digitsOnly = substr($digitsOnly, 2);
}
// Check standard 10-digit mobile number
if (strlen($digitsOnly) !== 10 || !preg_match('/^[6-9]\d{9}$/', $digitsOnly)) {
    http_response_code(400);
    echo json_encode(['error' => 'Please provide a valid 10-digit Indian mobile number (e.g. 8112991941).']);
    exit();
}
$cleanPhone = $digitsOnly;

// Validate email if provided
$cleanEmail = '';
if (!empty($rawEmail)) {
    if (filter_var($rawEmail, FILTER_VALIDATE_EMAIL)) {
        $cleanEmail = $rawEmail; // control characters (CR/LF) already removed
    }
}

// Sanitize other optional fields
$cleanLocation = lead_clean(lead_text($data, 'location', 100, 'Gorakhpur'));
$cleanService  = lead_clean(lead_text($data, 'service', 120, 'Residential Rooftop Solar'));
$cleanBill     = lead_clean(lead_text($data, 'bill', 40));
$cleanRoofArea = lead_clean(lead_text($data, 'roofArea', 40));
$cleanMessage  = lead_clean(lead_text($data, 'message', 1000, '', true));

// Build sanitized Lead record
$lead = [
    'id'        => 'LEAD-' . time() . '-' . bin2hex(random_bytes(3)),
    'name'      => $cleanName,
    'phone'     => $cleanPhone,
    'email'     => $cleanEmail,
    'location'  => $cleanLocation,
    'service'   => $cleanService,
    'bill'      => $cleanBill,
    'roofArea'  => $cleanRoofArea,
    'message'   => $cleanMessage,
    'status'    => 'New',
    'createdAt' => date('c'),
    'ip'        => substr($clientIp, 0, 45)
];

// Record IP for rate limiting
$clientSubmissions[] = $now;
$activeRateRecords[$clientIp] = $clientSubmissions;
ss_write_store($rateLimitFile, $activeRateRecords);

// ==============================================================================
// 4. File-Based Storage with File Locking (Atomic Save)
// ==============================================================================
$dataFile = $dataDir . '/leads.json';
$leads = ss_read_store($dataFile);
array_unshift($leads, $lead);
ss_write_store($dataFile, $leads);
ss_unlock(); // do not hold the lock during database or mail calls

// ==============================================================================
// 5. Optional MySQL Insertion with Prepared Statements (Zero SQL Injection)
// ==============================================================================
if (!empty(DB_USER) && !empty(DB_NAME)) {
    try {
        $pdo = new PDO('mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4', DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false
        ]);
        $stmt = $pdo->prepare("INSERT INTO leads (lead_id, name, phone, email, location, service, bill, roof_area, message, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'New')");
        $stmt->execute([
            $lead['id'],
            $lead['name'],
            $lead['phone'],
            $lead['email'],
            $lead['location'],
            $lead['service'],
            $lead['bill'],
            $lead['roofArea'],
            $lead['message']
        ]);
    } catch (Throwable $e) {
        // Silently continue since JSON storage is already preserved
        if (APP_DEBUG) {
            error_log("Database insertion note: " . $e->getMessage());
        }
    }
}

// ==============================================================================
// 6. Email Notification with Anti-Header Injection Protection
// ==============================================================================
if (defined('NOTIFICATION_EMAIL') && !empty(NOTIFICATION_EMAIL)) {
    $to = NOTIFICATION_EMAIL;
    $subject = "☀️ New Quote / Free Site Visit: " . $lead['name'] . " (" . $lead['location'] . ")";
    $body = "New Solar & Electronics Inquiry from Website:\n\n"
          . "Name: " . $lead['name'] . "\n"
          . "Phone: " . $lead['phone'] . "\n"
          . "Email: " . ($lead['email'] ?: 'Not Provided') . "\n"
          . "Location: " . $lead['location'] . "\n"
          . "Interested Service: " . $lead['service'] . "\n"
          . "Monthly Electricity Bill: ₹" . $lead['bill'] . "\n"
          . "Roof Area: " . $lead['roofArea'] . " sq ft\n"
          . "Message: " . $lead['message'] . "\n"
          . "Received At: " . date('d-m-Y H:i:s') . "\n\n"
          . "Call Client: tel:" . $lead['phone'] . "\n"
          . "Chat WhatsApp: https://wa.me/91" . $lead['phone'];

    $safeFromHost = preg_replace('/[^a-zA-Z0-9.-]/', '', $_SERVER['SERVER_NAME'] ?? 'satyarthisolarsolution.in');
    $headers = "From: noreply@" . $safeFromHost . "\r\n"
             . "Reply-To: " . ($lead['email'] ?: NOTIFICATION_EMAIL) . "\r\n"
             . "Content-Type: text/plain; charset=UTF-8";

    @mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, $headers);
}

// Response
echo json_encode([
    'success' => true,
    'message' => 'Lead received successfully.',
    'leadId'  => $lead['id']
]);
?>
