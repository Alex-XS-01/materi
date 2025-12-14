<?php
// tools/check_user.php
// Debug helper: cek apakah user dengan email tertentu ada di DB.
// Contoh: http://localhost/si-materi-kuliah/tools/check_user.php?email=user@example.com
require_once __DIR__ . '/../api/db.php';
header('Content-Type: application/json; charset=utf-8');

$email = $_GET['email'] ?? '';
$email = $_GET['email'] ?? '';
$pdo = getDB();
if ($email) {
    $stmt = $pdo->prepare("SELECT id, nama, role, npm, nidn, email FROM users WHERE email = ?");
    $stmt->execute([$email]);
    $rows = $stmt->fetchAll();
    echo json_encode(['count' => count($rows), 'rows' => $rows]);
} else {
    // jika tidak ada parameter email, tampilkan daftar 100 user pertama untuk debugging
    $stmt = $pdo->query("SELECT id, nama, role, npm, nidn, email FROM users ORDER BY id DESC LIMIT 100");
    $rows = $stmt->fetchAll();
    echo json_encode(['count' => count($rows), 'rows' => $rows]);
}

// Menambahkan kolom created_at pada tabel password_resets
$pdo->exec("ALTER TABLE password_resets ADD COLUMN created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP");

$SEND_RESET_VIA_EMAIL = true;
$MAIL_FROM_ADDRESS = 'no-reply@example.com';
$MAIL_FROM_NAME = 'Sistem Materi Kuliah';
$SMTP_HOST = 'smtp.example.com';
$SMTP_PORT = 587;
$SMTP_USER = 'user@example.com';
$SMTP_PASS = 'smtp-password';
