<?php
// api/materi.php
require_once __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
$semester = isset($_GET['semester']) ? (int)$_GET['semester'] : null;

if (!$semester) {
jsonResponse(['error' => 'Parameter semester wajib'], 400);
}

$pdo = getDB();

// ambil mata kuliah
$stmt = $pdo->prepare("
SELECT mk.id, mk.semester, mk.kode_mk, mk.nama_mk, mk.deskripsi, u.nama AS nama_dosen
FROM mata_kuliah mk
JOIN users u ON mk.dosen_id = u.id
WHERE mk.semester = ?
");
$stmt->execute([$semester]);
$mataKuliah = $stmt->fetchAll();

// ambil bab + subbab per mata kuliah
foreach ($mataKuliah as &$mk) {
$stmt = $pdo->prepare("SELECT * FROM bab_materi WHERE mata_kuliah_id = ?");
$stmt->execute([$mk['id']]);
$babList = $stmt->fetchAll();

foreach ($babList as &$bab) {
$stmt2 = $pdo->prepare("SELECT * FROM subbab_materi WHERE bab_id = ?");
$stmt2->execute([$bab['id']]);
$bab['subbab'] = $stmt2->fetchAll();
}

$mk['bab'] = $babList;
}

jsonResponse(['semester' => $semester, 'mata_kuliah' => $mataKuliah]);
} else {
	jsonResponse(['error' => 'Method not allowed'], 405);
}
