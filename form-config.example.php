<?php
/**
 * form-config.example.php — TEMPLATE. Copy to form-config.php on the server
 * and put the real SMTP password in. form-config.php is in .gitignore.
 */
if (!defined('MK_FORM')) {
    exit;
}

/* ======================================================================
 * SETTINGS
 * ==================================================================== */
$SMTP_HOST    = 'mail.site.uk';
$SMTP_PORT    = 25;
$SMTP_USER    = 'web@site.uk';
$SMTP_PASS    = 'YOUR_SMTP_PASSWORD';
$SMTP_TIMEOUT = 20;               // seconds
$SMTP_SECURE  = '';               // SSL/TLS off ('' = plain)

$MAIL_FROM      = 'info@mkpitstop.ca';
$MAIL_FROM_NAME = 'MK Pitstop CA';
// Envelope sender (MAIL FROM). If the SMTP server rejects it with a 5xx
// "sender" error, change this to $SMTP_USER.
$ENVELOPE_FROM  = 'info@mkpitstop.ca';

$MAIL_TO  = 'Gads@mkpitstop.ca';
$MAIL_BCC = array(
    'directly.me.official@gmail.com',
    'freelancerstudios99@gmail.com',
    'catch-all-mkpits2@site.uk',
    'gads@mkpitstop.ca',
    'signature.itcsleads@gmail.com',
);
$SUBJECT_PREFIX = 'New Lead - MK Pitstop';

// If sending fails, the lead is saved here so it is never lost.
// The file starts with "<?php exit;" so it can't be opened in a browser.
$BACKUP_FILE = __DIR__ . '/form-backup/failed-leads.php';

