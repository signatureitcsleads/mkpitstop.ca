<?php
ob_start();
/**
 * MK PIT STOP — lead form handler.
 *
 * Fields:   name, phone (required), email (required), message, page_url (hidden)
 * Sends:    raw SMTP (no PHPMailer needed), AUTH PLAIN with AUTH LOGIN fallback
 * Redirect: /thank-you/ on whatever domain/subdomain the form was posted to
 * PHP:      7.0+ (no arrow functions, no typed properties)
 */

/* ======================================================================
 * SETTINGS: SMTP login, sender and recipients are in form-config.php
 * (kept out of git; copy form-config.example.php to create it).
 * ==================================================================== */
define('MK_FORM', true);
if (!is_file(__DIR__ . '/form-config.php')) {
    while (ob_get_level() > 0) {
        ob_end_clean();
    }
    header('HTTP/1.1 500 Internal Server Error');
    exit('form-config.php is missing');
}
require __DIR__ . '/form-config.php';

/* ======================================================================
 * Thank-you URL: built from the current host (works on any subdomain)
 * ==================================================================== */
$host = isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : '';
$host = preg_replace('/[^A-Za-z0-9.\-:]/', '', $host);   // header-injection safe
$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
    || (isset($_SERVER['SERVER_PORT']) && (int) $_SERVER['SERVER_PORT'] === 443)
    || (isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && strtolower($_SERVER['HTTP_X_FORWARDED_PROTO']) === 'https');
$scheme = $https ? 'https' : 'http';
$THANKYOU_URL = $scheme . '://' . $host . '/thank-you/';

@ini_set('display_errors', '0');

/* ======================================================================
 * Helpers
 * ==================================================================== */
function mk_field($key, $max)
{
    if (!isset($_POST[$key]) || is_array($_POST[$key])) {
        return '';
    }
    $v = trim((string) $_POST[$key]);
    $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $v);
    if (function_exists('mb_substr')) {
        return mb_substr($v, 0, $max, 'UTF-8');
    }
    return substr($v, 0, $max);
}

function mk_header_safe($v)
{
    return trim(preg_replace('/[\r\n\t]+/', ' ', $v));
}

function mk_encode_header($text)
{
    return '=?UTF-8?B?' . base64_encode($text) . '?=';
}

function mk_redirect($url)
{
    // Clear any buffered output before sending the redirect header.
    while (ob_get_level() > 0) {
        ob_end_clean();
    }
    header('Location: ' . $url, true, 303);
    header('Cache-Control: no-store');
    header('Content-Length: 0');
    header('Connection: close');
}

/** Read a full SMTP reply: keep reading until a line whose 4th char is a space. */
function mk_smtp_read($fp)
{
    $data = '';
    while (($line = fgets($fp, 1024)) !== false) {
        $data .= $line;
        if (strlen($line) < 4 || $line[3] === ' ') {
            break;
        }
    }
    return $data;
}

function mk_smtp_code($reply)
{
    return (int) substr($reply, 0, 3);
}

/** Send one command; returns the reply if its code is in $expect, otherwise false. */
function mk_smtp_cmd($fp, $cmd, $expect, &$log, $hide = false)
{
    fwrite($fp, $cmd . "\r\n");
    $reply = mk_smtp_read($fp);
    $log[] = '> ' . ($hide ? '[hidden]' : $cmd);
    $log[] = '< ' . trim($reply);
    $codes = is_array($expect) ? $expect : array($expect);
    return in_array(mk_smtp_code($reply), $codes, true) ? $reply : false;
}

/**
 * Deliver $message to every address in $recipients.
 * Returns true on success; on failure fills $error.
 */
function mk_smtp_send($cfg, $recipients, $message, &$error, &$log)
{
    $remote = ($cfg['secure'] === 'ssl' ? 'ssl://' : '') . $cfg['host'];
    $fp = @fsockopen($remote, $cfg['port'], $errno, $errstr, $cfg['timeout']);
    if (!$fp) {
        $error = "Connect failed: $errstr ($errno)";
        return false;
    }
    stream_set_timeout($fp, $cfg['timeout']);

    $greet = mk_smtp_read($fp);
    $log[] = '< ' . trim($greet);
    if (mk_smtp_code($greet) !== 220) {
        $error = 'Bad greeting: ' . trim($greet);
        fclose($fp);
        return false;
    }

    $helo = $cfg['helo'];
    if (!mk_smtp_cmd($fp, 'EHLO ' . $helo, 250, $log) && !mk_smtp_cmd($fp, 'HELO ' . $helo, 250, $log)) {
        $error = 'EHLO/HELO rejected';
        fclose($fp);
        return false;
    }

    if ($cfg['user'] !== '') {
        // 1) AUTH PLAIN
        $plain = base64_encode("\0" . $cfg['user'] . "\0" . $cfg['pass']);
        $ok = mk_smtp_cmd($fp, 'AUTH PLAIN ' . $plain, 235, $log, true);
        // 2) AUTH LOGIN fallback
        if (!$ok) {
            $ok = mk_smtp_cmd($fp, 'AUTH LOGIN', 334, $log)
                && mk_smtp_cmd($fp, base64_encode($cfg['user']), 334, $log, true)
                && mk_smtp_cmd($fp, base64_encode($cfg['pass']), 235, $log, true);
        }
        if (!$ok) {
            $error = 'SMTP authentication failed (PLAIN and LOGIN)';
            mk_smtp_cmd($fp, 'QUIT', 221, $log);
            fclose($fp);
            return false;
        }
    }

    if (!mk_smtp_cmd($fp, 'MAIL FROM:<' . $cfg['envelope_from'] . '>', 250, $log)) {
        $error = 'MAIL FROM rejected';
        mk_smtp_cmd($fp, 'QUIT', 221, $log);
        fclose($fp);
        return false;
    }

    $accepted = 0;
    foreach ($recipients as $rcpt) {
        if (mk_smtp_cmd($fp, 'RCPT TO:<' . $rcpt . '>', array(250, 251), $log)) {
            $accepted++;
        }
    }
    if ($accepted === 0) {
        $error = 'All recipients rejected';
        mk_smtp_cmd($fp, 'QUIT', 221, $log);
        fclose($fp);
        return false;
    }

    if (!mk_smtp_cmd($fp, 'DATA', 354, $log)) {
        $error = 'DATA rejected';
        mk_smtp_cmd($fp, 'QUIT', 221, $log);
        fclose($fp);
        return false;
    }
    // Normalise line endings and dot-stuff lines that start with "."
    $message = preg_replace("/\r\n|\r|\n/", "\r\n", $message);
    $message = preg_replace('/^\./m', '..', $message);
    fwrite($fp, $message . "\r\n.\r\n");
    $reply = mk_smtp_read($fp);
    $log[] = '< ' . trim($reply);
    if (mk_smtp_code($reply) !== 250) {
        $error = 'Message not accepted: ' . trim($reply);
        mk_smtp_cmd($fp, 'QUIT', 221, $log);
        fclose($fp);
        return false;
    }

    mk_smtp_cmd($fp, 'QUIT', 221, $log);
    fclose($fp);
    return true;
}

/* ======================================================================
 * Request handling
 * ==================================================================== */
if (!isset($_SERVER['REQUEST_METHOD']) || $_SERVER['REQUEST_METHOD'] !== 'POST') {
    mk_redirect($scheme . '://' . $host . '/');
    exit;
}

$name     = mk_field('name', 120);
$phone    = mk_field('phone', 40);
$email    = mk_field('email', 160);
$message  = mk_field('message', 5000);
$page_url = mk_field('page_url', 2000);
$honeypot = mk_field('company_website', 200);

// Extra fields some forms have (e.g. "Address"): extra[Label]
$extras = array();
if (isset($_POST['extra']) && is_array($_POST['extra'])) {
    foreach ($_POST['extra'] as $label => $value) {
        if (is_array($value)) {
            continue;
        }
        $label = substr(preg_replace('/[^A-Za-z0-9 ]/', '', (string) $label), 0, 40);
        $value = substr(trim((string) $value), 0, 1000);
        if ($label !== '' && $value !== '') {
            $extras[$label] = $value;
        }
    }
}

if ($page_url === '' && isset($_SERVER['HTTP_REFERER'])) {
    $page_url = substr($_SERVER['HTTP_REFERER'], 0, 2000);
}

$email_ok = (bool) filter_var($email, FILTER_VALIDATE_EMAIL);
$is_bot   = ($honeypot !== '');
$has_lead = ($phone !== '' || $email !== '');

// Redirect the visitor immediately, then send the email in the background.
mk_redirect($THANKYOU_URL);
ignore_user_abort(true);
@set_time_limit(90);
if (function_exists('fastcgi_finish_request')) {
    fastcgi_finish_request();
} else {
    flush();
}

if ($is_bot || !$has_lead) {
    exit;
}

/* ---------------------------------------------------------------------- build the email */
$h = function ($s) {
    return htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
};

$rows = array(
    'Name'     => $name,
    'Phone'    => $phone,
    'Email'    => $email,
    'Message'  => $message,
);
foreach ($extras as $label => $value) {
    $rows[$label] = $value;
}
$rows['Page URL']  = $page_url;
$rows['IP']        = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : '';
$rows['Browser']   = isset($_SERVER['HTTP_USER_AGENT']) ? substr($_SERVER['HTTP_USER_AGENT'], 0, 300) : '';
$rows['Submitted'] = date('Y-m-d H:i:s T');

$html_rows = '';
$text_body = '';
foreach ($rows as $label => $value) {
    $html_rows .= '<tr><td style="padding:8px 12px;border:1px solid #ddd;background:#f7f7f7;font-weight:bold;vertical-align:top;white-space:nowrap">'
        . $h($label) . '</td><td style="padding:8px 12px;border:1px solid #ddd">' . nl2br($h($value)) . '</td></tr>';
    $text_body .= $label . ': ' . $value . "\n";
}
$html_body = '<html><body style="font-family:Arial,sans-serif;font-size:14px;color:#222">'
    . '<h2 style="margin:0 0 12px">New lead from ' . $h($host) . '</h2>'
    . '<table cellpadding="0" cellspacing="0" style="border-collapse:collapse">' . $html_rows . '</table>'
    . '</body></html>';

$subject = $SUBJECT_PREFIX . ': ' . ($name !== '' ? $name : $phone) . ' - ' . $host;
$boundary = 'b' . md5(uniqid('', true));
$from_domain = substr(strrchr($MAIL_FROM, '@'), 1);

$headers = array(
    'Date: ' . date('r'),
    'From: ' . mk_encode_header($MAIL_FROM_NAME) . ' <' . $MAIL_FROM . '>',
    'To: <' . $MAIL_TO . '>',
    'Subject: ' . mk_encode_header(mk_header_safe($subject)),
    'Message-ID: <' . md5(uniqid('', true)) . '@' . $from_domain . '>',
    'MIME-Version: 1.0',
    'Content-Type: multipart/alternative; boundary="' . $boundary . '"',
    'X-Mailer: MK Pitstop Form',
);
if ($email_ok) {
    $reply_name = mk_header_safe($name);
    $headers[] = 'Reply-To: ' . ($reply_name !== '' ? mk_encode_header($reply_name) . ' ' : '') . '<' . $email . '>';
}

$data = implode("\r\n", $headers) . "\r\n\r\n"
    . '--' . $boundary . "\r\n"
    . "Content-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
    . chunk_split(base64_encode($text_body))
    . '--' . $boundary . "\r\n"
    . "Content-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
    . chunk_split(base64_encode($html_body))
    . '--' . $boundary . "--";

// To + BCC, de-duplicated (case-insensitive). BCC addresses never appear in headers.
$recipients = array();
$seen = array();
foreach (array_merge(array($MAIL_TO), $MAIL_BCC) as $addr) {
    $addr = trim($addr);
    $k = strtolower($addr);
    if ($addr !== '' && !isset($seen[$k])) {
        $seen[$k] = true;
        $recipients[] = $addr;
    }
}

$cfg = array(
    'host'          => $SMTP_HOST,
    'port'          => (int) $SMTP_PORT,
    'user'          => $SMTP_USER,
    'pass'          => $SMTP_PASS,
    'timeout'       => (int) $SMTP_TIMEOUT,
    'secure'        => $SMTP_SECURE,
    'helo'          => $host !== '' ? preg_replace('/:\d+$/', '', $host) : 'localhost',
    'envelope_from' => $ENVELOPE_FROM,
);

$error = '';
$log = array();
$sent = mk_smtp_send($cfg, $recipients, $data, $error, $log);

if (!$sent) {
    error_log('[form.php] SMTP failed: ' . $error . ' | ' . implode(' | ', array_slice($log, -6)));
    $dir = dirname($BACKUP_FILE);
    if (!is_dir($dir)) {
        @mkdir($dir, 0750, true);
    }
    if (!file_exists($BACKUP_FILE)) {
        @file_put_contents($BACKUP_FILE, "<?php exit; ?>\n");
    }
    @file_put_contents(
        $BACKUP_FILE,
        json_encode(array('time' => date('c'), 'error' => $error, 'lead' => $rows)) . "\n",
        FILE_APPEND | LOCK_EX
    );
}
exit;
