<?php
/**
 * Stripe calls this when something happens to a payment. It is the only thing
 * that records an order: the thank-you page proves nothing.
 *
 * Every step is safe to repeat. Stripe resends an event until it gets a 200,
 * so if saving or emailing fails we answer 500 and get another go.
 */
declare(strict_types=1);
require __DIR__ . '/_shop.php';

const SIGNATURE_TOLERANCE = 300;

function signature_ok(string $payload, string $header, string $secret): bool
{
    $time = 0;
    $signatures = [];
    foreach (explode(',', $header) as $part) {
        [$key, $value] = explode('=', trim($part), 2) + ['', ''];
        if ($key === 't') {
            $time = (int) $value;
        } elseif ($key === 'v1') {
            $signatures[] = $value;
        }
    }
    if (abs(time() - $time) > SIGNATURE_TOLERANCE) {
        return false;
    }
    $expected = hash_hmac('sha256', "$time.$payload", $secret);
    foreach ($signatures as $signature) {
        if (hash_equals($expected, $signature)) {
            return true;
        }
    }
    return false;
}

/** One line of plain text, so nothing a customer types can reach a mail header. */
function line(mixed $value, int $max = 190): string
{
    return is_string($value) ? mb_substr(trim((string) preg_replace('/[\p{C}\s]+/u', ' ', $value)), 0, $max) : '';
}

/** Stripe gives either an id or the whole object. */
function id_of(mixed $value): ?string
{
    $id = is_array($value) ? ($value['id'] ?? null) : $value;
    return is_string($id) && $id !== '' ? $id : null;
}

function at(mixed $unix): ?string
{
    return is_int($unix) ? (new DateTime("@$unix"))->setTimezone(new DateTimeZone('Asia/Kuala_Lumpur'))->format('Y-m-d H:i:s') : null;
}

function money(int $sen, string $currency = 'myr'): string
{
    return ($currency === 'myr' ? 'RM ' : strtoupper($currency) . ' ') . number_format($sen / 100, 2);
}

function product_name(string $slug): string
{
    return catalogue()[$slug]['name'] ?? $slug;
}

function create_tables(PDO $db): void
{
    $db->exec(
        "CREATE TABLE IF NOT EXISTS shop_orders (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            live TINYINT(1) NOT NULL,
            status VARCHAR(20) NOT NULL,
            product_slug VARCHAR(80) NOT NULL,
            product_name VARCHAR(160) NOT NULL,
            kind VARCHAR(20) NOT NULL,
            amount_sen INT UNSIGNED NOT NULL,
            currency CHAR(3) NOT NULL,
            name VARCHAR(190) NOT NULL,
            email VARCHAR(190) NOT NULL,
            phone VARCHAR(40) NOT NULL,
            stripe_session VARCHAR(190) NOT NULL UNIQUE,
            stripe_customer VARCHAR(190) NULL,
            stripe_payment VARCHAR(190) NULL,
            stripe_subscription VARCHAR(190) NULL,
            KEY stripe_payment (stripe_payment),
            KEY email (email)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
    );
    $db->exec(
        "CREATE TABLE IF NOT EXISTS shop_plans (
            stripe_subscription VARCHAR(190) NOT NULL PRIMARY KEY,
            live TINYINT(1) NOT NULL,
            status VARCHAR(30) NOT NULL,
            product_slug VARCHAR(80) NOT NULL,
            product_name VARCHAR(160) NOT NULL,
            amount_sen INT UNSIGNED NOT NULL,
            stripe_customer VARCHAR(190) NULL,
            started_at DATETIME NULL,
            paid_until DATETIME NULL,
            ends_at DATETIME NULL,
            last_event INT UNSIGNED NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
    );
    $db->exec(
        "CREATE TABLE IF NOT EXISTS shop_events (
            id VARCHAR(190) NOT NULL PRIMARY KEY,
            type VARCHAR(80) NOT NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
    );
}

function save_order(PDO $db, array $s, string $status, bool $live): void
{
    $slug = $s['metadata']['product_slug'];
    $who = $s['customer_details'] ?? [];
    // An order only ever moves forward: a late or repeated event must not turn
    // a paid order back to pending, or a refunded one back to paid.
    $db->prepare(
        "INSERT INTO shop_orders (live, status, product_slug, product_name, kind, amount_sen, currency, name, email, phone,
                                  stripe_session, stripe_customer, stripe_payment, stripe_subscription)
         VALUES (:live, :status, :slug, :product, :kind, :amount, :currency, :name, :email, :phone,
                 :session, :customer, :payment, :subscription)
         ON DUPLICATE KEY UPDATE status = IF(status = 'pending' OR (status = 'failed' AND VALUES(status) = 'paid'), VALUES(status), status)"
    )->execute([
        'live' => (int) $live,
        'status' => $status,
        'slug' => line($slug, 80),
        'product' => line(product_name($slug), 160),
        'kind' => ($s['mode'] ?? '') === 'subscription' ? 'subscription' : 'one_off',
        'amount' => (int) ($s['amount_total'] ?? 0),
        'currency' => line($s['currency'] ?? 'myr', 3),
        'name' => line($who['name'] ?? ''),
        'email' => strtolower(line($who['email'] ?? '')),
        'phone' => line($who['phone'] ?? '', 40),
        'session' => $s['id'],
        'customer' => id_of($s['customer'] ?? null),
        'payment' => id_of($s['payment_intent'] ?? null),
        'subscription' => id_of($s['subscription'] ?? null),
    ]);
}

function save_plan(PDO $db, array $sub, string $type, int $time, bool $live): void
{
    $slug = $sub['metadata']['product_slug'];
    $item = $sub['items']['data'][0] ?? [];
    $paidUntil = $item['current_period_end'] ?? $sub['current_period_end'] ?? null;
    $endsAt = $sub['ended_at'] ?? $sub['cancel_at'] ?? (($sub['cancel_at_period_end'] ?? false) ? $paidUntil : null);

    $values = [
        'id' => $sub['id'],
        'status' => line($sub['status'] ?? '', 30),
        'amount' => (int) ($item['price']['unit_amount'] ?? 0),
        'until' => at($paidUntil),
        'ends' => at($endsAt),
        'time' => $time,
    ];
    $insert = $db->prepare(
        'INSERT IGNORE INTO shop_plans (stripe_subscription, live, status, product_slug, product_name, amount_sen, stripe_customer,
                                        started_at, paid_until, ends_at, last_event)
         VALUES (:id, :live, :status, :slug, :product, :amount, :customer, :started, :until, :ends, :time)'
    );
    $insert->execute($values + [
        'live' => (int) $live,
        'slug' => line($slug, 80),
        'product' => line(product_name($slug), 160),
        'customer' => id_of($sub['customer'] ?? null),
        'started' => at($sub['start_date'] ?? null),
    ]);
    // Events can arrive out of order: "created" never overwrites, an ended plan
    // stays ended, and otherwise the newest event wins.
    if ($insert->rowCount() === 0 && $type !== 'customer.subscription.created') {
        $db->prepare(
            "UPDATE shop_plans SET status = :status, amount_sen = :amount, paid_until = :until, ends_at = :ends, last_event = :time
             WHERE stripe_subscription = :id AND status <> 'canceled' AND last_event <= :newest"
        )->execute($values + ['newest' => $time]);
    }
}

function notify(string $subject, string $text, string $replyTo = ''): void
{
    $headers = [
        'From' => 'Art Engine shop <' . ENQUIRY_FROM . '>',
        'MIME-Version' => '1.0',
        'Content-Type' => 'text/plain; charset=UTF-8',
        'Content-Transfer-Encoding' => 'base64',
    ];
    if (filter_var($replyTo, FILTER_VALIDATE_EMAIL)) {
        $headers['Reply-To'] = $replyTo;
    }
    $sent = mail(
        ENQUIRY_TO,
        mb_encode_mimeheader($subject, 'UTF-8', 'B', "\r\n"),
        chunk_split(base64_encode($text)),
        $headers,
        '-f' . ENQUIRY_FROM,
    );
    if (!$sent) {
        throw new RuntimeException('mail() refused the message');
    }
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    reply(405, ['error' => 'method']);
}
if (!load_config() || setting('STRIPE_WEBHOOK_SECRET') === '') {
    reply(503, ['error' => 'closed']);
}
$payload = (string) file_get_contents('php://input');
if (!signature_ok($payload, $_SERVER['HTTP_STRIPE_SIGNATURE'] ?? '', setting('STRIPE_WEBHOOK_SECRET'))) {
    reply(400, ['error' => 'signature']);
}
$event = json_decode($payload, true);
$object = $event['data']['object'] ?? null;
if (!is_array($object) || !is_string($event['id'] ?? null) || !is_string($event['type'] ?? null)) {
    reply(400, ['error' => 'json']);
}

$type = $event['type'];
$live = ($event['livemode'] ?? false) === true;
$test = $live ? '' : '[TEST] ';
$testNote = $live ? '' : "This is a TEST. No real money has moved.\n\n";
// The Stripe account may be used for other things. Only our own checkouts carry this.
$slug = $object['metadata']['product_slug'] ?? $object['parent']['subscription_details']['metadata']['product_slug'] ?? '';
$ours = is_string($slug) && $slug !== '';

try {
    $db = database();
    create_tables($db);
    $seen = $db->prepare('SELECT 1 FROM shop_events WHERE id = ?');
    $seen->execute([$event['id']]);
    if ($seen->fetchColumn()) {
        reply(200, ['received' => true]);
    }

    switch ($type) {
        case 'checkout.session.completed':
        case 'checkout.session.async_payment_succeeded':
        case 'checkout.session.async_payment_failed':
            if (!$ours) {
                break;
            }
            $failed = $type === 'checkout.session.async_payment_failed';
            $paid = !$failed && ($object['payment_status'] ?? '') !== 'unpaid';
            save_order($db, $object, $failed ? 'failed' : ($paid ? 'paid' : 'pending'), $live);
            if (!$paid && !$failed) {
                break; // A bank payment still clearing. Stripe tells us how it ends.
            }
            $who = $object['customer_details'] ?? [];
            $email = line($who['email'] ?? '');
            $name = line($who['name'] ?? '') ?: $email;
            $monthly = ($object['mode'] ?? '') === 'subscription';
            $amount = money((int) ($object['amount_total'] ?? 0), $object['currency'] ?? 'myr') . ($monthly ? ' a month' : '');
            $text = $testNote
                . ($failed ? "This payment did not go through. No money was taken.\n\n" : ($monthly ? "New monthly plan, first payment received.\n\n" : "New order, paid in full.\n\n"))
                . 'Package: ' . product_name($slug) . "\nAmount: $amount\n\nName: $name\nEmail: $email\nPhone: " . (line($who['phone'] ?? '', 40) ?: 'not given') . "\n\n"
                . ($failed ? "You may want to ask if they need help.\n" : "The website promised a reply within one business day.\n")
                . "Reply to this email to write to them directly.\n";
            notify($test . ($failed ? 'Payment failed: ' : ($monthly ? 'New plan: ' : 'New order: ')) . product_name($slug) . " ($name)", $text, $email);
            break;

        case 'customer.subscription.created':
        case 'customer.subscription.updated':
        case 'customer.subscription.deleted':
            if (!$ours) {
                break;
            }
            save_plan($db, $object, $type, (int) ($event['created'] ?? 0), $live);

            $before = $event['data']['previous_attributes'] ?? [];
            $cancelling = $type === 'customer.subscription.updated'
                && ((($object['cancel_at_period_end'] ?? false) && ($before['cancel_at_period_end'] ?? null) === false)
                    || (isset($object['cancel_at']) && array_key_exists('cancel_at', $before) && $before['cancel_at'] === null));
            $ended = $type === 'customer.subscription.deleted' && ($object['status'] ?? '') === 'canceled';
            if ($cancelling || $ended) {
                $find = $db->prepare('SELECT name, email FROM shop_orders WHERE stripe_subscription = ? LIMIT 1');
                $find->execute([$object['id']]);
                $who = $find->fetch(PDO::FETCH_ASSOC) ?: ['name' => 'unknown', 'email' => ''];
                $last = at($object['cancel_at'] ?? $object['items']['data'][0]['current_period_end'] ?? null);
                notify(
                    $test . ($ended ? 'Plan ended: ' : 'Plan cancelled: ') . product_name($slug),
                    $testNote
                        . ($ended ? "This plan has ended and will not be charged again.\n\n" : "The customer has cancelled. The plan runs until the date below and is then not charged again.\n\n")
                        . 'Plan: ' . product_name($slug) . "\nCustomer: {$who['name']}\nEmail: {$who['email']}\n"
                        . (!$ended && $last ? 'Runs until: ' . substr($last, 0, 10) . "\n" : ''),
                    $who['email'],
                );
            }
            break;

        case 'invoice.payment_failed':
            // A declined first payment happens in front of the customer at checkout, who can just try again.
            if (!$ours || ($object['billing_reason'] ?? '') === 'subscription_create') {
                break;
            }
            $email = line($object['customer_email'] ?? '');
            notify(
                $test . 'Monthly payment failed: ' . product_name($slug),
                $testNote . "A monthly payment was declined. Stripe may try again, depending on your settings there.\n\n"
                    . 'Plan: ' . product_name($slug) . "\nAmount: " . money((int) ($object['amount_due'] ?? 0), $object['currency'] ?? 'myr')
                    . "\nCustomer: " . line($object['customer_name'] ?? '') . "\nEmail: $email\n",
                $email,
            );
            break;

        case 'charge.refunded':
            $db->prepare("UPDATE shop_orders SET status = ? WHERE stripe_payment = ? AND status <> 'refunded'")
                ->execute([($object['refunded'] ?? false) ? 'refunded' : 'part_refunded', id_of($object['payment_intent'] ?? null)]);
            break;

        case 'charge.dispute.created':
        case 'radar.early_fraud_warning.created':
            $dispute = $type === 'charge.dispute.created';
            $payment = id_of($object['payment_intent'] ?? null);
            if ($dispute) {
                $db->prepare("UPDATE shop_orders SET status = 'disputed' WHERE stripe_payment = ?")->execute([$payment]);
            }
            notify(
                $test . ($dispute ? 'Urgent: a customer has disputed a payment' : 'Warning: a payment may be fraudulent'),
                $testNote
                    . ($dispute
                        ? "A customer has asked their bank to reverse a payment. You must answer in Stripe before its deadline, or the money goes back to them.\n\nAmount: "
                            . money((int) ($object['amount'] ?? 0), $object['currency'] ?? 'myr') . "\n"
                        : "The card issuer thinks this payment may be fraudulent. Check it in Stripe before you start work, and consider refunding it.\n\n")
                    . 'Stripe payment: ' . ($payment ?? 'see your Stripe dashboard') . "\n",
            );
            break;
    }

    $db->prepare('INSERT IGNORE INTO shop_events (id, type) VALUES (?, ?)')->execute([$event['id'], line($type, 80)]);
    $db->exec('DELETE FROM shop_events WHERE created_at < NOW() - INTERVAL 90 DAY');
} catch (Throwable $e) {
    error_log("shop: $type {$event['id']}: " . $e->getMessage());
    reply(500, ['error' => 'retry']);
}
reply(200, ['received' => true]);
