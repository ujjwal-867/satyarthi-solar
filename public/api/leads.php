<?php
// ==============================================================================
// Satyarthi Solar Solution - Protected Leads Management API
// ==============================================================================

require_once __DIR__ . '/config.php';
set_secure_api_headers();

// 1. Enforce Authentication via Bearer Token
function authenticate_admin_request() {
    $headers = null;
    if (isset($_SERVER['Authorization'])) {
        $headers = trim($_SERVER['Authorization']);
    } else if (isset($_SERVER['HTTP_AUTHORIZATION'])) {
        $headers = trim($_SERVER['HTTP_AUTHORIZATION']);
    } else if (function_exists('apache_request_headers')) {
        $requestHeaders = apache_request_headers();
        $headers = $requestHeaders['Authorization'] ?? $requestHeaders['authorization'] ?? null;
    }

    $token = null;
    if (!empty($headers) && preg_match('/Bearer\s(\S+)/i', $headers, $matches)) {
        $token = $matches[1];
    }

    if (!$token) {
        http_response_code(401);
        echo json_encode(['error' => 'Access denied. Missing admin Bearer authorization token.']);
        exit();
    }

    $sessionsFile = get_secure_data_dir() . '/sessions.json';
    if (!file_exists($sessionsFile)) {
        http_response_code(401);
        echo json_encode(['error' => 'Access denied. No active sessions found.']);
        exit();
    }

    $tokenHash = hash('sha256', $token);
    $sessions = json_decode(file_get_contents($sessionsFile), true) ?: [];
    $isValid = false;

    foreach ($sessions as $session) {
        if (isset($session['tokenHash']) && hash_equals($session['tokenHash'], $tokenHash)) {
            if (isset($session['expiresAt']) && $session['expiresAt'] > time()) {
                $isValid = true;
                break;
            }
        }
    }

    if (!$isValid) {
        http_response_code(401);
        echo json_encode(['error' => 'Session expired or invalid. Please re-authenticate.']);
        exit();
    }
}

// Authenticate request before any data processing
authenticate_admin_request();

$method = $_SERVER['REQUEST_METHOD'];
$dataFile = get_secure_data_dir() . '/leads.json';

// Changes hold the lock so a new enquiry cannot be lost while a lead is being edited
if ($method !== 'GET') ss_lock();
$leads = ss_read_store($dataFile);

// ==============================================================================
// GET: Retrieve list of leads
// ==============================================================================
if ($method === 'GET') {
    // Stored values are HTML-escaped and the admin app escapes again on display, so send plain text
    $leads = array_map(function ($lead) {
        return array_map(function ($v) {
            return is_string($v) ? html_entity_decode($v, ENT_QUOTES, 'UTF-8') : $v;
        }, $lead);
    }, $leads);
    echo json_encode([
        'success' => true,
        'count'   => count($leads),
        'leads'   => $leads
    ]);
    exit();
}

// ==============================================================================
// POST: Update lead status
// ==============================================================================
if ($method === 'POST') {
    $rawInput = file_get_contents('php://input');
    $input = json_decode($rawInput, true);

    $leadId = $input['leadId'] ?? $input['id'] ?? null;
    $newStatus = $input['status'] ?? null;
    $notes = $input['notes'] ?? null;

    if (!is_string($leadId) || !is_string($newStatus) || $leadId === '' || ($notes !== null && !is_string($notes))) {
        http_response_code(400);
        echo json_encode(['error' => 'leadId and new status are required.']);
        exit();
    }

    // Whitelist allowed statuses
    $allowedStatuses = ['New', 'Contacted', 'Site Visit', 'Converted', 'Rejected'];
    if (!in_array($newStatus, $allowedStatuses, true)) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid status value.']);
        exit();
    }

    $updated = false;
    foreach ($leads as &$l) {
        if (($l['id'] ?? null) === $leadId) {
            $l['status'] = $newStatus;
            if ($notes !== null) {
                $l['notes'] = htmlspecialchars(strip_tags($notes), ENT_QUOTES, 'UTF-8');
            }
            $l['updatedAt'] = date('c');
            $updated = true;
            break;
        }
    }

    if ($updated) {
        ss_write_store($dataFile, $leads);
        echo json_encode(['success' => true, 'message' => "Lead {$leadId} updated to {$newStatus}."]);
    } else {
        http_response_code(404);
        echo json_encode(['error' => 'Lead not found.']);
    }
    exit();
}

// ==============================================================================
// DELETE: Remove spam/junk lead
// ==============================================================================
if ($method === 'DELETE') {
    $leadId = $_GET['id'] ?? null;
    if (!is_string($leadId) || $leadId === '') {
        http_response_code(400);
        echo json_encode(['error' => 'Lead ID is required for deletion.']);
        exit();
    }

    $initialCount = count($leads);
    $leads = array_filter($leads, function($l) use ($leadId) {
        return ($l['id'] ?? null) !== $leadId;
    });

    if (count($leads) < $initialCount) {
        ss_write_store($dataFile, array_values($leads));
        echo json_encode(['success' => true, 'message' => "Lead {$leadId} deleted."]);
    } else {
        http_response_code(404);
        echo json_encode(['error' => 'Lead not found.']);
    }
    exit();
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed.']);
?>
