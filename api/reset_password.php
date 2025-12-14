<?php
// api/reset_password.php
// Disable direct error display and buffer output so we always return valid JSON
ini_set('display_errors', '0');
ob_start();

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';
$body = json_decode(file_get_contents('php://input'), true);

// Bungkus eksekusi utama agar exception selalu dikembalikan sebagai JSON
try {
	// require DB/config inside try so any warnings/exceptions are caught
	require_once __DIR__ . '/db.php';

// (Simplified) We removed the custom SMTP socket sender.
// For development we'll return the verification code in the JSON response.
// For basic email sending in production, the code below uses PHP's mail().
	if ($method === 'POST') {
		if ($action === 'request') {
			handleRequestReset($body);
		} elseif ($action === 'verify') {
			handleVerifyReset($body);
		} else {
			jsonResponse(['error' => 'Action not found'], 404);
		}
	} else {
		jsonResponse(['error' => 'Method not allowed'], 405);
	}
} catch (Throwable $e) {
	// Kembalikan JSON agar front-end tidak error saat parsing
	http_response_code(500);
	// hanya sertakan detail ketika debugging diaktifkan di config.php
	$response = ["error" => "Internal server error"];
	// dapatkan flag debug (didefinisikan di config.php)
	if (isset($DEBUG) && !empty($DEBUG)) {
		$response['details'] = $e->getMessage();
	}
	echo json_encode($response);
	exit;
}

function handleRequestReset($data) {
$email = trim($data['email'] ?? '');
$userType = $data['userType'] ?? 'mahasiswa';

if (!$email) {
jsonResponse(['error' => 'Email wajib diisi'], 400);
}

$pdo = getDB();

$stmt = $pdo->prepare("SELECT * FROM users WHERE email = ? AND role = ?");
$stmt->execute([$email, $userType]);
$user = $stmt->fetch();

if (!$user) {
jsonResponse(['error' => 'Email tidak ditemukan'], 404);
}

$kode = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);

	// Simpan kode reset. Coba masukkan kolom created_at jika ada,
	// jika gagal (schema lama), fallback tanpa created_at.
	try {
		$stmt = $pdo->prepare("INSERT INTO password_resets (email, code, user_type, created_at) VALUES (?, ?, ?, NOW())");
		$stmt->execute([$email, $kode, $userType]);
	} catch (PDOException $e) {
		// fallback: coba insert tanpa created_at (untuk schema lama)
		try {
			$stmt = $pdo->prepare("INSERT INTO password_resets (email, code, user_type) VALUES (?, ?, ?)");
			$stmt->execute([$email, $kode, $userType]);
		} catch (PDOException $e2) {
			// jika tetap gagal, lempar agar ditangani oleh try/catch global
			throw $e2;
		}
	}

	// Kirim email jika dikonfigurasi di config.php (sederhana)
	global $SEND_RESET_VIA_EMAIL, $MAIL_FROM_ADDRESS, $MAIL_FROM_NAME;
	if (!empty($SEND_RESET_VIA_EMAIL)) {
		$subject = 'Permintaan Reset Sandi - Sistem Materi Kuliah';
		$message = "Kode reset Anda: $kode\n\nKode ini berlaku 15 menit. Jika Anda tidak meminta reset, abaikan pesan ini.";
		$headers = "From: $MAIL_FROM_NAME <$MAIL_FROM_ADDRESS>\r\n" .
				   "MIME-Version: 1.0\r\n" .
				   "Content-Type: text/plain; charset=UTF-8\r\n";
		$sent = @mail($email, $subject, $message, $headers);
		if ($sent) {
			jsonResponse(['message' => 'Kode reset telah dikirim ke email Anda']);
		} else {
			jsonResponse(['error' => 'Gagal mengirim email. (Periksa konfigurasi mail server)'], 500);
		}
	} else {
		// Development mode: tampilkan kode di respons untuk memudahkan testing
		jsonResponse([
			'message' => 'Kode reset telah dibuat. (Untuk dev, lihat field code)',
			'code'    => $kode
		]);
	}
}

function handleVerifyReset($data) {
$email = trim($data['email'] ?? '');
$kode  = trim($data['code'] ?? '');
$sandiBaru = $data['password'] ?? '';

if (!$email || !$kode || !$sandiBaru) {
jsonResponse(['error' => 'Data tidak lengkap'], 400);
}

if (strlen($sandiBaru) < 8) {
jsonResponse(['error' => 'Sandi minimal 8 karakter'], 400);
}

$pdo = getDB();

// ambil reset terbaru
$stmt = $pdo->prepare("
SELECT * FROM password_resets
WHERE email = ? AND code = ?
ORDER BY created_at DESC
LIMIT 1
");
$stmt->execute([$email, $kode]);
$reset = $stmt->fetch();

if (!$reset) {
jsonResponse(['error' => 'Kode tidak valid'], 400);
}

// cek expired 15 menit
$created = new DateTime($reset['created_at']);
$now = new DateTime();
if ($now->getTimestamp() - $created->getTimestamp() > 15 * 60) {
jsonResponse(['error' => 'Kode sudah kadaluarsa'], 400);
}

// update password
$passwordHash = password_hash($sandiBaru, PASSWORD_BCRYPT);
$stmt = $pdo->prepare("UPDATE users SET password_hash = ? WHERE email = ?");
$stmt->execute([$passwordHash, $email]);

// hapus semua reset untuk email ini
$stmt = $pdo->prepare("DELETE FROM password_resets WHERE email = ?");
$stmt->execute([$email]);

jsonResponse(['message' => 'Sandi berhasil direset, silakan login kembali']);
}
