<?php
// api/config.php
// Only send HTTP headers and handle OPTIONS when running via web server (not CLI)
if (PHP_SAPI !== 'cli') {
    header('Content-Type: application/json; charset=utf-8');
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');

    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

$DB_HOST = 'localhost';
$DB_NAME = 'si_materi_kuliah';
$DB_USER = 'root';
$DB_PASS = ''; // sesuaikan dengan password MySQL kamu (default XAMPP: kosong)
// Pengaturan email / reset password
// Set ke true ketika kamu sudah mengkonfigurasi sistem mail di server
$SEND_RESET_VIA_EMAIL = false; // development: false -> tampilkan code di respons. production: true -> kirim email
$MAIL_FROM_ADDRESS = 'no-reply@domain.com';
$MAIL_FROM_NAME = 'Sistem Materi Kuliah';

// Debug flag: jika true, API akan menyertakan detail error pada response JSON.
// Jangan aktifkan di production kecuali diperlukan.
$DEBUG = true;

// Migration runner secret (used by migrations/run_migrations.php when running via browser)
// Change this to a strong random value before running migrations, and delete or unset afterwards.
$MIGRATION_KEY = 'change_this_migration_key';

// Jika ingin menggunakan SMTP eksternal, isi berikut (fitur tidak otomatis dipakai,
// implementasi saat ini menggunakan mail()). Contoh untuk dokumentasi saja.
$SMTP_HOST = 'smtp.example.com';
$SMTP_PORT = 587;
$SMTP_USER = 'user@example.com';
$SMTP_PASS = 'your-smtp-password';

// Menambahkan kolom created_at pada tabel password_resets
try {
    $pdo = new PDO("mysql:host=$DB_HOST;dbname=$DB_NAME", $DB_USER, $DB_PASS);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $sql = "ALTER TABLE password_resets ADD COLUMN created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP";
    $pdo->exec($sql);
} catch (PDOException $e) {
    echo "Error: " . $e->getMessage();
}
$pdo = null;