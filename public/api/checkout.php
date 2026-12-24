<?php
/**
 * GET  says whether online payment is open, and where plans are managed.
 * POST opens a Stripe Checkout page for one product and returns its address.
 *
 * Only the product's slug comes from the browser. The price is read here.
 */
declare(strict_types=1);
require __DIR__ . '/_shop.php';

const CHECKOUTS_PER_HOUR = 30;

$method = $_SERVER['REQUEST_METHOD'] ?? '';
$configured = load_config();

if ($method === 'GET') {
    $open = $configured && shop_open_to($_GET['test'] ?? null);
    $portal = $configured ? setting('STRIPE_PORTAL_URL') : '';
    // Stripe marks its own test portal links; keep those off the public site.
    $showPortal = str_starts_with($portal, 'https://') && ($open || !str_contains($portal, '/test_'));
    reply(200, [
        'open' => $open,
        'test' => $open && shop_mode() === 'test',
        'portal' => $showPortal ? $portal : '',
    ]);
}

if ($method !== 'POST') {
    header('Allow: GET, POST');
    reply(405, ['error' => 'method']);
}
// Requiring JSON means another site cannot post here without a CORS preflight,
// which this endpoint never grants.
if (!str_starts_with(strtolower($_SERVER['CONTENT_TYPE'] ?? ''), 'application/json')) {
    reply(415, ['error' => 'type']);
}
$in = json_decode((string) file_get_contents('php://input', false, null, 0, 2048), true);
if (!is_array($in)) {
    reply(400, ['error' => 'json']);
}

$testCode = $in['test'] ?? null;
if (!$configured || !shop_open_to($testCode)) {
    reply(503, ['error' => 'closed']);
}

$slug = $in['slug'] ?? '';
$product = is_string($slug) ? (catalogue()[$slug] ?? null) : null;
if ($product === null) {
    reply(404, ['error' => 'product']);
}

// Slows down anyone using the shop to try out stolen cards. If the database is
// unreachable the sale still goes ahead.
try {
    $db = database();
    $db->exec(
        'CREATE TABLE IF NOT EXISTS shop_visits (
            visitor CHAR(64) NOT NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            KEY visitor (visitor, created_at)
        ) ENGINE=InnoDB'
    );
    $db->exec('DELETE FROM shop_visits WHERE created_at < NOW() - INTERVAL 1 DAY');
    $visitor = hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? '', ENQUIRY_HASH_KEY);
    $recent = $db->prepare('SELECT COUNT(*) FROM shop_visits WHERE visitor = ? AND created_at > NOW() - INTERVAL 1 HOUR');
    $recent->execute([$visitor]);
    if ((int) $recent->fetchColumn() >= CHECKOUTS_PER_HOUR) {
        reply(429, ['error' => 'busy']);
    }
    $db->prepare('INSERT INTO shop_visits (visitor) VALUES (?)')->execute([$visitor]);
} catch (PDOException $e) {
    error_log('shop: database: ' . $e->getMessage());
}

$monthly = $product['kind'] === 'subscription';
$metadata = ['product_slug' => $product['slug']];
$backQuery = shop_mode() === 'test' ? '?test=' . rawurlencode($testCode) : '';

$params = [
    'mode' => $monthly ? 'subscription' : 'payment',
    'line_items' => [[
        'quantity' => 1,
        'price_data' => [
            'currency' => 'myr',
            'unit_amount' => $product['amountSen'],
            'product_data' => ['name' => $product['name'], 'description' => $product['tagline']],
        ] + ($monthly ? ['recurring' => ['interval' => $product['interval']]] : []),
    ]],
    'success_url' => SITE . '/checkout/success/',
    'cancel_url' => SITE . "/services/$backQuery#shop",
    'metadata' => $metadata,
    'phone_number_collection' => ['enabled' => 'true'],
    'custom_text' => ['submit' => ['message' => 'By paying you agree to our [terms](' . SITE . '/terms/).']],
    'integration_identifier' => 'artengine_shop_kqvtwznb',
    // Payment methods are left out on purpose: Stripe offers whichever are
    // switched on in the Dashboard, and hides those that cannot be recurring.
];
$params += $monthly
    ? ['subscription_data' => ['metadata' => $metadata]]
    : ['customer_creation' => 'always', 'payment_intent_data' => ['metadata' => $metadata]];

$curl = curl_init((setting('STRIPE_API_BASE') ?: 'https://api.stripe.com') . '/v1/checkout/sessions');
curl_setopt_array($curl, [
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => http_build_query($params),
    CURLOPT_HTTPHEADER => [
        'Authorization: Bearer ' . setting('STRIPE_SECRET_KEY'),
        'Stripe-Version: ' . STRIPE_VERSION,
    ],
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_CONNECTTIMEOUT => 10,
    CURLOPT_TIMEOUT => 25,
]);
$body = curl_exec($curl);
$status = curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
$session = is_string($body) ? json_decode($body, true) : null;

if ($status !== 200 || !is_string($session['url'] ?? null)) {
    $error = $session['error'] ?? [];
    error_log(sprintf(
        'shop: Stripe refused a checkout: http %d, type %s, code %s, param %s, curl "%s"',
        $status,
        $error['type'] ?? '-',
        $error['code'] ?? '-',
        $error['param'] ?? '-',
        curl_error($curl),
    ));
    reply(502, ['error' => 'unavailable']);
}
reply(200, ['url' => $session['url']]);
