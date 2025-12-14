<?php
// api/auth.php
require_once __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'POST') {
    $path = $_GET['action'] ?? '';

    $body = json_decode(file_get_contents('php://input'), true);

    if ($path === 'login') {
        handleLogin($body);
    } elseif ($path === 'check-email') {
        handleCheckEmail($body);
    } elseif ($path === 'register') {
        handleRegister($body);
    } elseif ($path === 'logout') {
        handleLogout($body);
    } elseif ($path === 'check-token') {
        handleCheckToken($body);
    } else {
        jsonResponse(['error' => 'Action not found'], 404);
    }
} else {
    jsonResponse(['error' => 'Method not allowed'], 405);
}

function handleLogin($data): void {
    $nama   = trim($data['nama'] ?? '');
    $id     = trim($data['id'] ?? '');
    $role   = $data['role'] ?? 'mahasiswa';
    $sandi  = $data['sandi'] ?? '';

    if (!$nama || !$id || !$sandi) {
        jsonResponse(['error' => 'Data tidak lengkap'], 400);
    }

    $pdo = getDB();

    if ($role === 'mahasiswa') {
        $stmt = $pdo->prepare("SELECT * FROM users WHERE role='mahasiswa' AND npm = ? AND nama = ?");
    } else {
        $stmt = $pdo->prepare("SELECT * FROM users WHERE role='dosen' AND nidn = ? AND nama = ?");
    }

    $stmt->execute([$id, $nama]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($sandi, $user['password_hash'])) {
        jsonResponse(['error' => 'Login gagal'], 401);
    }

    // buat token sesi
    $token = generateToken(16);
    $expires = (new DateTime('+24 hours'))->format('Y-m-d H:i:s');

    $stmt = $pdo->prepare("INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, ?)");
    $stmt->execute([$user['id'], $token, $expires]);

    jsonResponse([
        'message' => 'Login berhasil',
        'token'   => $token,
        'user'    => [
            'id'    => $user['id'],
            'nama'  => $user['nama'],
            'role'  => $user['role'],
            'npm'   => $user['npm'],
            'nidn'  => $user['nidn'],
            'email' => $user['email'],
        ]
    ]);
}

function handleRegister($data) {
    $nama   = trim($data['nama'] ?? '');
    $id     = trim($data['id'] ?? '');
    $email  = trim($data['email'] ?? '');
    $sandi  = $data['sandi'] ?? '';
    $role   = $data['role'] ?? 'mahasiswa';

    if (!$nama || !$id || !$email || !$sandi) {
        jsonResponse(['error' => 'Data tidak lengkap'], 400);
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        jsonResponse(['error' => 'Format email tidak valid'], 400);
    }

    if (strlen($sandi) < 8) {
        jsonResponse(['error' => 'Sandi minimal 8 karakter'], 400);
    }

    $pdo = getDB();

    // cek email
    $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        jsonResponse(['error' => 'Email sudah terdaftar'], 400);
    }

    if ($role === 'mahasiswa') {
        $stmt = $pdo->prepare("SELECT id FROM users WHERE npm = ?");
    } else {
        $stmt = $pdo->prepare("SELECT id FROM users WHERE nidn = ?");
    }
    $stmt->execute([$id]);
    if ($stmt->fetch()) {
        jsonResponse(['error' => ($role === 'mahasiswa' ? 'NPM' : 'NIDN').' sudah terdaftar'], 400);
    }

    $passwordHash = password_hash($sandi, PASSWORD_BCRYPT);

    if ($role === 'mahasiswa') {
        $stmt = $pdo->prepare("
            INSERT INTO users (nama, role, npm, email, password_hash, verified)
            VALUES (?, 'mahasiswa', ?, ?, ?, 1)
        ");
        $stmt->execute([$nama, $id, $email, $passwordHash]);
    } else {
        $stmt = $pdo->prepare("
            INSERT INTO users (nama, role, nidn, email, password_hash, verified)
            VALUES (?, 'dosen', ?, ?, ?, 1)
        ");
        $stmt->execute([$nama, $id, $email, $passwordHash]);
    }

    jsonResponse(['message' => 'Registrasi berhasil, silakan login']);
}

function handleLogout($data) {
    $token = $data['token'] ?? null;
    if (!$token) {
        jsonResponse(['error' => 'Token tidak ditemukan'], 400);
    }

    $pdo = getDB();
    $stmt = $pdo->prepare("DELETE FROM sessions WHERE token = ?");
    $stmt->execute([$token]);

    jsonResponse(['message' => 'Logout berhasil']);
}

function handleCheckToken($data) {
    $token = $data['token'] ?? null;
    if (!$token) {
        jsonResponse(['valid' => false], 200);
    }

    $pdo = getDB();
    $stmt = $pdo->prepare("
        SELECT s.*, u.nama, u.role, u.npm, u.nidn, u.email
        FROM sessions s
        JOIN users u ON s.user_id = u.id
        WHERE s.token = ? AND s.expires_at > NOW()
    ");
    $stmt->execute([$token]);
    $row = $stmt->fetch();

    if (!$row) {
        jsonResponse(['valid' => false], 200);
    }

    jsonResponse([
        'valid' => true,
        'user'  => [
            'id'    => $row['user_id'],
            'nama'  => $row['nama'],
            'role'  => $row['role'],
            'npm'   => $row['npm'],
            'nidn'  => $row['nidn'],
            'email' => $row['email']
        ]
    ]);
}

function handleCheckEmail($data) {
    $email = trim($data['email'] ?? '');
    if (!$email || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        jsonResponse(['error' => 'Email tidak valid'], 400);
    }

    $pdo = getDB();
    $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$email]);
    $exists = (bool) $stmt->fetch();

    jsonResponse(['exists' => $exists]);
}