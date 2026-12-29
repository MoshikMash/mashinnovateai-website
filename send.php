<?php
// Contact form handler for mashinnovateai.com. Upload next to index.html.
// Accepts POST (JSON or form-encoded): name, email, message, website (honeypot).
// Message contents are never logged or stored.
declare(strict_types=1);
ini_set('display_errors', '0');

const MAILBOX = 'moshemash@mashinnovateai.com'; // recipient and From
const HOSTS = ['mashinnovateai.com', 'www.mashinnovateai.com'];
const LIMITS = ['name' => 100, 'email' => 200, 'message' => 5000]; // characters
const MAX_BODY = 100000; // bytes
const RATE_MAX = 5;
const RATE_WINDOW = 3600; // seconds

function reply(int $status, string $error = ''): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($error === '' ? ['ok' => true] : ['ok' => false, 'error' => $error]);
    exit;
}

// RFC 2047 header text, split between whole characters so Hebrew survives folding.
function encodeHeader(string $text): string
{
    if (preg_match('/^[\x20-\x7E]*$/D', $text) && !str_contains($text, '=?') && strlen($text) < 60) {
        return $text;
    }
    preg_match_all('/./us', $text, $m);
    $parts = [''];
    foreach ($m[0] as $char) {
        if (strlen(end($parts)) + strlen($char) > 42) {
            $parts[] = '';
        }
        $parts[array_key_last($parts)] .= $char;
    }
    return implode("\r\n ", array_map(fn($p) => '=?UTF-8?B?' . base64_encode($p) . '?=', $parts));
}

// True if this address may send now. The file holds timestamps; its name is a hash of the IP.
// If the temp folder is unusable, mail is allowed rather than lost.
function underRateLimit(string $ip): bool
{
    $packed = @inet_pton($ip);
    if ($packed !== false && strlen($packed) === 16) {
        $ip = bin2hex(substr($packed, 0, 8)); // one IPv6 visitor usually owns a whole /64
    }
    $prefix = sys_get_temp_dir() . '/mashform_';
    $now = time();
    if (random_int(1, 50) === 1) {
        foreach (glob($prefix . '*') ?: [] as $old) {
            if ((int) @filemtime($old) < $now - RATE_WINDOW) {
                @unlink($old);
            }
        }
    }
    $file = @fopen($prefix . hash('sha256', __FILE__ . '|' . $ip), 'c+');
    if (!$file || !flock($file, LOCK_EX)) {
        return true;
    }
    $times = array_filter(
        array_map('intval', explode("\n", (string) stream_get_contents($file))),
        fn($t) => $t > $now - RATE_WINDOW
    );
    $allowed = count($times) < RATE_MAX;
    if ($allowed) {
        $times[] = $now;
        rewind($file);
        ftruncate($file, 0);
        fwrite($file, implode("\n", $times));
    }
    fclose($file); // also releases the lock
    return $allowed;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    reply(405, 'Use POST.');
}

foreach (['HTTP_ORIGIN', 'HTTP_REFERER'] as $key) {
    $value = $_SERVER[$key] ?? '';
    if ($value !== '' && !in_array(strtolower((string) parse_url($value, PHP_URL_HOST)), HOSTS, true)) {
        reply(403, 'This form can only be used from the website.');
    }
}

if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > MAX_BODY) {
    reply(413, 'The message is too long.');
}

if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') === 0) {
    $raw = (string) file_get_contents('php://input', false, null, 0, MAX_BODY + 1);
    if (strlen($raw) > MAX_BODY) {
        reply(413, 'The message is too long.');
    }
    $input = json_decode($raw, true, 4);
    if (!is_array($input)) {
        reply(400, 'The request could not be read.');
    }
} else {
    $input = $_POST;
}

$field = [];
foreach (['name', 'email', 'message', 'website'] as $key) {
    $value = $input[$key] ?? '';
    if (!is_string($value) || !preg_match('//u', $value)) {
        reply(400, 'The request could not be read.');
    }
    $field[$key] = trim($value);
}

if ($field['website'] !== '') {
    reply(200); // a bot filled the hidden field: say ok, send nothing
}

// Header values: no line breaks or other control characters.
$name = trim(preg_replace('/[\p{Cc}\p{Zl}\p{Zp}]+/u', ' ', $field['name']));
$email = trim(preg_replace('/[\p{Cc}\p{Zl}\p{Zp}]+/u', ' ', $field['email']));
$message = preg_replace('/\r\n?/', "\n", $field['message']);

if ($name === '' || $email === '' || $message === '') {
    reply(422, 'Please fill in your name, email and message.');
}
foreach (['name' => $name, 'email' => $email, 'message' => $message] as $key => $value) {
    if (preg_match_all('/./us', $value) > LIMITS[$key]) {
        reply(422, "The $key is too long.");
    }
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || preg_match('/[\s",;<>]/', $email)) {
    reply(422, 'Please check the email address.');
}

if (!underRateLimit($_SERVER['REMOTE_ADDR'] ?? '')) {
    header('Retry-After: ' . RATE_WINDOW);
    reply(429, 'Too many messages. Please try again later.');
}

$sent = @mail(
    MAILBOX,
    encodeHeader('Website inquiry from ' . $name),
    chunk_split(base64_encode("$message\n\n$name\n$email\n")),
    [
        'From' => MAILBOX,
        'Reply-To' => $email,
        'MIME-Version' => '1.0',
        'Content-Type' => 'text/plain; charset=UTF-8',
        'Content-Transfer-Encoding' => 'base64',
    ],
    '-f' . MAILBOX
);
$sent ? reply(200) : reply(500, 'The message could not be sent.');
