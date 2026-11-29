<?php
declare(strict_types=1);

/**
 * Optional SMTP / Email Notification Service for Hostinger PHP Hosting.
 * Uses configured SMTP_* environment variables or PHP mail() when SMTP_HOST is blank.
 */
function mq_send_notification_email(string $toEmail, string $subject, string $body): bool {
    if ($toEmail === '' || !filter_var($toEmail, FILTER_VALIDATE_EMAIL)) {
        return false;
    }
    $from = mq_env('SMTP_FROM', 'qadirabadmall@gmail.com');
    $smtpHost = mq_env('SMTP_HOST', '');
    if ($smtpHost === '') {
        $headers = "From: Mall of Qadirabad <{$from}>\r\nContent-Type: text/plain; charset=UTF-8\r\n";
        return @mail($toEmail, $subject, $body, $headers);
    }
    // Note: For authenticated SMTP on Hostinger, configure PHPMailer or Hostinger local sendmail via .env
    $headers = "From: Mall of Qadirabad <{$from}>\r\nReply-To: {$from}\r\nContent-Type: text/plain; charset=UTF-8\r\n";
    return @mail($toEmail, $subject, $body, $headers);
}
