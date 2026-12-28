<?php
// ==============================================================================
// Satyarthi Solar Solution - Live Solar Pricing & Offer Management API
// ==============================================================================

require_once __DIR__ . '/config.php';
set_secure_api_headers();

$method = $_SERVER['REQUEST_METHOD'];
$dataFile = get_secure_data_dir() . '/pricing.json';

function authenticate_pricing_admin() {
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
        ss_fail(401, 'Access denied. Missing admin Bearer authorization token.');
    }

    $sessionsFile = get_secure_data_dir() . '/sessions.json';
    $sessions = ss_read_store($sessionsFile);
    $tokenHash = hash('sha256', $token);

    foreach ($sessions as $session) {
        if (isset($session['tokenHash']) && hash_equals($session['tokenHash'], $tokenHash)) {
            if (isset($session['expiresAt']) && $session['expiresAt'] > time()) {
                return true;
            }
        }
    }

    ss_fail(401, 'Session expired or invalid. Please re-authenticate.');
}

function clean_str($val, $max = 200) {
    if (!is_string($val) && !is_int($val) && !is_float($val)) return '';
    $s = trim(strip_tags((string) $val));
    return function_exists('mb_substr') ? mb_substr($s, 0, $max, 'UTF-8') : substr($s, 0, $max);
}

// GET: Publicly readable live pricing & offer config
if ($method === 'GET') {
    $saved = ss_read_store($dataFile);
    echo json_encode([
        'success' => true,
        'tiers'   => $saved['tiers'] ?? null,
        'offer'   => $saved['offer'] ?? null,
        'updatedAt' => $saved['updatedAt'] ?? null
    ]);
    exit();
}

// POST: Admin-only update of pricing tiers and offer banner
if ($method === 'POST') {
    authenticate_pricing_admin();

    $rawInput = file_get_contents('php://input', false, null, 0, 50000);
    $input = json_decode($rawInput, true);
    if (!is_array($input)) {
        ss_fail(400, 'Invalid JSON payload.');
    }

    $cleanTiers = [];
    if (isset($input['tiers']) && is_array($input['tiers'])) {
        foreach (array_slice($input['tiers'], 0, 10) as $t) {
            if (!is_array($t)) continue;
            $gross = max(0, (int) ($t['approxSystemCost'] ?? 0));
            $central = max(0, (int) ($t['centralSubsidy'] ?? 0));
            $state = max(0, (int) ($t['upStateSubsidy'] ?? 0));
            $totalSub = $central + $state;
            $net = max(0, $gross - $totalSub);

            $cleanTiers[] = [
                'capacity'         => clean_str($t['capacity'] ?? '', 40),
                'capacityHi'       => clean_str($t['capacityHi'] ?? '', 60),
                'rateBadge'        => clean_str($t['rateBadge'] ?? '', 60),
                'monthlyUnits'     => clean_str($t['monthlyUnits'] ?? '', 40),
                'idealFor'         => clean_str($t['idealFor'] ?? '', 140),
                'centralSubsidy'   => $central,
                'upStateSubsidy'   => $state,
                'totalSubsidy'     => $totalSub,
                'approxSystemCost' => $gross,
                'netPayable'       => $net,
                'monthlySaving'    => max(0, (int) ($t['monthlySaving'] ?? 0)),
                'emi'              => clean_str($t['emi'] ?? '', 30),
                'popular'          => !empty($t['popular']),
                'bestValue'        => !empty($t['bestValue']),
                'specialOffer'     => !empty($t['specialOffer']),
                'commercialGrade'  => !empty($t['commercialGrade']),
            ];
        }
    }

    $offerInput = is_array($input['offer'] ?? null) ? $input['offer'] : [];
    $cleanOffer = [
        'enabled'     => !empty($offerInput['enabled']),
        'badge'       => clean_str($offerInput['badge'] ?? 'Limited Time Offer', 60),
        'title'       => clean_str($offerInput['title'] ?? '', 140),
        'description' => clean_str($offerInput['description'] ?? '', 300),
        'validTill'   => clean_str($offerInput['validTill'] ?? '', 60),
    ];

    $payload = [
        'tiers'     => !empty($cleanTiers) ? $cleanTiers : null,
        'offer'     => $cleanOffer,
        'updatedAt' => date('c'),
    ];

    ss_lock();
    ss_write_store($dataFile, $payload);
    ss_unlock();

    echo json_encode([
        'success'   => true,
        'message'   => 'Live solar pricing and offer updated.',
        'tiers'     => $payload['tiers'],
        'offer'     => $payload['offer'],
        'updatedAt' => $payload['updatedAt']
    ]);
    exit();
}

ss_fail(405, 'Method not allowed.');
?>
