<?php
/**
 * Receives the Contact form and the Start a Project brief.
 *
 * Each enquiry is written to MySQL and then emailed to us. Credentials and the
 * delivery address live in enquiry-config.php, one level above the web root:
 * it is never committed, never served, and a deploy does not touch it.
 */
declare(strict_types=1);

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

const MAX_BODY = 32768;
const PER_VISITOR_PER_HOUR = 10;
const PER_DAY = 200;
const RETENTION_MONTHS = 24;

function reply(int $status, array $body): never
{
    http_response_code($status);
    echo json_encode($body);
    exit;
}

/** One line of plain text. Control characters go, so nothing can reach a mail header. */
function line(mixed $value, int $max): string
{
    if (!is_string($value) || !mb_check_encoding($value, 'UTF-8')) {
        return '';
    }
    return mb_substr(trim((string) preg_replace('/[\p{C}\s]+/u', ' ', $value)), 0, $max);
}

/** Free text that keeps its line breaks. */
function paragraph(mixed $value, int $max): string
{
    if (!is_string($value) || !mb_check_encoding($value, 'UTF-8')) {
        return '';
    }
    $value = str_replace(["\r\n", "\r"], "\n", $value);
    return mb_substr(trim((string) preg_replace('/[^\P{C}\n\t]+/u', '', $value)), 0, $max);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    reply(405, ['ok' => false, 'error' => 'method']);
}

// Requiring JSON means another site cannot post here without a CORS preflight,
// which this endpoint never grants.
if (!str_starts_with(strtolower($_SERVER['CONTENT_TYPE'] ?? ''), 'application/json')) {
    reply(415, ['ok' => false, 'error' => 'type']);
}

$raw = (string) file_get_contents('php://input', false, null, 0, MAX_BODY + 1);
if (strlen($raw) > MAX_BODY) {
    reply(413, ['ok' => false, 'error' => 'size']);
}
$in = json_decode($raw, true);
if (!is_array($in)) {
    reply(400, ['ok' => false, 'error' => 'json']);
}

// People never see this field; form-filling bots complete it. Answer as though
// it worked so they do not adapt.
if (line($in['website'] ?? '', 200) !== '') {
    reply(200, ['ok' => true]);
}

$row = [
    'form' => ($in['form'] ?? '') === 'project' ? 'project' : 'contact',
    'name' => line($in['name'] ?? '', 120),
    'email' => line($in['email'] ?? '', 190),
    'company' => line($in['company'] ?? '', 160),
    'project_type' => line($in['type'] ?? '', 80),
    'budget' => line($in['budget'] ?? '', 80),
    'timeline' => line($in['timeline'] ?? '', 80),
    'message' => paragraph($in['message'] ?? '', 5000),
];

if ($row['name'] === '' || $row['message'] === '') {
    reply(422, ['ok' => false, 'error' => 'missing']);
}
if (!filter_var($row['email'], FILTER_VALIDATE_EMAIL)) {
    reply(422, ['ok' => false, 'error' => 'email']);
}

$configFile = dirname(__DIR__, 2) . '/enquiry-config.php';
if (!is_file($configFile)) {
    error_log('enquiry: config file missing');
    reply(503, ['ok' => false, 'error' => 'unavailable']);
}
require $configFile;

$db = null;
$id = null;
try {
    $db = new PDO(
        'mysql:host=' . ENQUIRY_DB_HOST . ';dbname=' . ENQUIRY_DB_NAME . ';charset=utf8mb4',
        ENQUIRY_DB_USER,
        DB_PASSWORD,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_EMULATE_PREPARES => false, PDO::ATTR_TIMEOUT => 5],
    );
    $db->exec("SET time_zone = '+08:00'");
    $db->exec(
        'CREATE TABLE IF NOT EXISTS enquiries (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            form VARCHAR(20) NOT NULL,
            name VARCHAR(120) NOT NULL,
            email VARCHAR(190) NOT NULL,
            company VARCHAR(160) NOT NULL,
            project_type VARCHAR(80) NOT NULL,
            budget VARCHAR(80) NOT NULL,
            timeline VARCHAR(80) NOT NULL,
            message TEXT NOT NULL,
            emailed TINYINT(1) NOT NULL DEFAULT 0,
            visitor CHAR(64) NULL,
            KEY created_at (created_at),
            KEY visitor (visitor, created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4'
    );

    // The address itself is never stored, only a keyed hash, cleared below once a day has passed.
    $visitor = hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? '', ENQUIRY_HASH_KEY);

    $recent = $db->prepare('SELECT COUNT(*) FROM enquiries WHERE visitor = ? AND created_at > NOW() - INTERVAL 1 HOUR');
    $recent->execute([$visitor]);
    $today = (int) $db->query('SELECT COUNT(*) FROM enquiries WHERE created_at > NOW() - INTERVAL 1 DAY')->fetchColumn();
    if ((int) $recent->fetchColumn() >= PER_VISITOR_PER_HOUR || $today >= PER_DAY) {
        reply(429, ['ok' => false, 'error' => 'busy']);
    }

    $db->prepare(
        'INSERT INTO enquiries (form, name, email, company, project_type, budget, timeline, message, visitor)
         VALUES (:form, :name, :email, :company, :project_type, :budget, :timeline, :message, :visitor)'
    )->execute($row + ['visitor' => $visitor]);
    $id = (int) $db->lastInsertId();

    // Keep the promises in the privacy notice.
    $db->exec('UPDATE enquiries SET visitor = NULL WHERE visitor IS NOT NULL AND created_at < NOW() - INTERVAL 1 DAY');
    $db->exec('DELETE FROM enquiries WHERE created_at < NOW() - INTERVAL ' . RETENTION_MONTHS . ' MONTH');
} catch (PDOException $e) {
    // Carry on: the email alone is enough to not lose the enquiry.
    error_log('enquiry: database: ' . $e->getMessage());
}

$labels = [
    'name' => 'Name',
    'email' => 'Email',
    'company' => 'Company',
    'project_type' => 'Looking for',
    'budget' => 'Budget',
    'timeline' => 'Timeline',
];
$text = $row['form'] === 'project' ? "New project brief from the website\n\n" : "New message from the website\n\n";
foreach ($labels as $key => $label) {
    if ($row[$key] !== '') {
        $text .= "$label: {$row[$key]}\n";
    }
}
$text .= "\n{$row['message']}\n\n--\nReply to this email to answer {$row['name']} directly.\n";
$text .= $id !== null ? "Saved as enquiry #$id.\n" : "This one could NOT be saved to the database. Keep this email.\n";

$subject = ($row['form'] === 'project' ? 'Project brief: ' : 'Website enquiry: ') . $row['name'];
$sent = mail(
    ENQUIRY_TO,
    mb_encode_mimeheader($subject, 'UTF-8', 'B', "\r\n"),
    chunk_split(base64_encode($text)),
    [
        'From' => 'Art Engine website <' . ENQUIRY_FROM . '>',
        'Reply-To' => $row['email'],
        'MIME-Version' => '1.0',
        'Content-Type' => 'text/plain; charset=UTF-8',
        'Content-Transfer-Encoding' => 'base64',
    ],
    '-f' . ENQUIRY_FROM,
);
if (!$sent) {
    error_log('enquiry: mail() refused enquiry ' . ($id ?? 'unsaved'));
}

if ($id !== null && $sent) {
    try {
        $db->prepare('UPDATE enquiries SET emailed = 1 WHERE id = ?')->execute([$id]);
    } catch (PDOException $e) {
        error_log('enquiry: database: ' . $e->getMessage());
    }
}

if ($id === null && !$sent) {
    reply(502, ['ok' => false, 'error' => 'unavailable']);
}
reply(200, ['ok' => true]);
