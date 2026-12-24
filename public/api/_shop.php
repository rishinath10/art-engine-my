<?php
/**
 * Shared by checkout.php and stripe-webhook.php. Not an endpoint.
 *
 * Stripe keys live in shop-config.php and the database details in
 * enquiry-config.php, both one level above the web root: never committed,
 * never served, and untouched by a deploy. See shop-config.example.php.
 */
declare(strict_types=1);

if (realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    http_response_code(404);
    exit;
}

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

const STRIPE_VERSION = '2026-12-16.endive';
const SITE = 'https://artenginemy.com';

function reply(int $status, array $body): never
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_SLASHES);
    exit;
}

/** Loads both config files. A typo in one must close the shop, not break the page. */
function load_config(): bool
{
    foreach (['enquiry-config.php', 'shop-config.php'] as $name) {
        $file = dirname(__DIR__, 2) . '/' . $name;
        try {
            if (!is_file($file)) {
                error_log("shop: $name is missing");
                return false;
            }
            ob_start();
            require_once $file;
            ob_end_clean();
        } catch (Throwable $e) {
            ob_end_clean();
            // Never the message: a parse error can quote the line holding the key.
            error_log("shop: $name could not be read, line " . $e->getLine());
            return false;
        }
    }
    return true;
}

function setting(string $name): string
{
    $value = defined($name) ? constant($name) : '';
    return is_string($value) ? trim($value) : '';
}

/** 'live', 'test', or '' when the shop is not fully set up. */
function shop_mode(): string
{
    // Without the webhook secret a payment would go through unrecorded.
    if (!str_starts_with(setting('STRIPE_WEBHOOK_SECRET'), 'whsec_')) {
        return '';
    }
    return preg_match('/^(?:sk|rk)_(live|test)_\w+$/', setting('STRIPE_SECRET_KEY'), $m) ? $m[1] : '';
}

/** With test keys in place, only someone holding the test link can reach checkout. */
function shop_open_to(mixed $code): bool
{
    $expected = setting('SHOP_TEST_CODE');
    return match (shop_mode()) {
        'live' => true,
        'test' => strlen($expected) >= 12 && is_string($code) && hash_equals($expected, $code),
        default => false,
    };
}

/** Written by the build from src/data/shop.ts, so the site and the charge cannot differ. */
function catalogue(): array
{
    static $products = null;
    return $products ??= array_column(require __DIR__ . '/_catalogue.php', null, 'slug');
}

function database(): PDO
{
    $db = new PDO(
        'mysql:host=' . ENQUIRY_DB_HOST . ';dbname=' . ENQUIRY_DB_NAME . ';charset=utf8mb4',
        ENQUIRY_DB_USER,
        DB_PASSWORD,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_EMULATE_PREPARES => false, PDO::ATTR_TIMEOUT => 5],
    );
    $db->exec("SET time_zone = '+08:00'");
    return $db;
}
