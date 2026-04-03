<?php
header("Content-Type: application/json");

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require 'PHPMailer/src/PHPMailer.php';
require 'PHPMailer/src/SMTP.php';
require 'PHPMailer/src/Exception.php';

$name    = htmlspecialchars(trim($_POST['name']    ?? ''));
$email   = filter_var(trim($_POST['email']   ?? ''), FILTER_SANITIZE_EMAIL);
$subject = htmlspecialchars(trim($_POST['subject'] ?? ''));
$message = htmlspecialchars(trim($_POST['message'] ?? ''));

if (!$name || !$email || !$subject || !$message) {
    echo json_encode(["success" => false, "error" => "All fields are required."]);
    exit;
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(["success" => false, "error" => "Invalid email address."]);
    exit;
}

$mail = new PHPMailer(true);

try {
    
    $mail->isSMTP();
    $mail->Host       = 'sandbox.smtp.mailtrap.io';
    $mail->SMTPAuth   = true;
    $mail->Username   = '88610ec6323b6a';
    $mail->Password   = '31e3a728c7ed08';
    $mail->SMTPSecure = 'tls';
    $mail->Port       = 587;

    
    $mail->setFrom($email, $name);
    $mail->addAddress('hello@edenmusical.com', 'Eden Musical');
    $mail->Subject = $subject;
    $mail->isHTML(true);
    $mail->Body = "
        <div style='font-family:sans-serif;max-width:560px;margin:auto;'>
            <h2 style='color:#7c3aed;border-bottom:2px solid #7c3aed;padding-bottom:8px;'>
                New Message — Eden Musical
            </h2>
            <p><strong>Name:</strong> {$name}</p>
            <p><strong>Email:</strong> {$email}</p>
            <p><strong>Subject:</strong> {$subject}</p>
            <p><strong>Message:</strong></p>
            <p style='background:#f5f3ff;padding:16px;border-radius:8px;line-height:1.7;'>{$message}</p>
        </div>
    ";

    $mail->send();
    echo json_encode(["success" => true]);

} catch (Exception $e) {
    echo json_encode(["success" => false, "error" => $mail->ErrorInfo]);
}
?>