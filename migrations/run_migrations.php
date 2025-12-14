<?php
// migrations/run_migrations.php
// Simple migration runner: execute all .sql files in migrations/ in alphabetical order.

// Allow running from browser when php-cli unavailable. Require a migration key when running via web.
require_once __DIR__ . '/../api/db.php';

$dir = __DIR__ . DIRECTORY_SEPARATOR;
$files = glob($dir . '*.sql');
if (!$files) {
    echo "No migration files found in migrations/\n";
    exit(0);
}

$pdo = getDB();

// If running via web (not CLI), require migration key for safety
if (PHP_SAPI !== 'cli') {
    require_once __DIR__ . '/../api/config.php';
    $key = $_GET['key'] ?? $_POST['key'] ?? '';
    if (empty($key) || !isset($MIGRATION_KEY) || $key !== $MIGRATION_KEY) {
        http_response_code(403);
        echo "Forbidden. Provide valid migration key as ?key=...\n";
        exit(1);
    }
}

// Ensure migrations table exists
$pdo->exec("CREATE TABLE IF NOT EXISTS migrations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
)");

// load applied migrations
$stmt = $pdo->query("SELECT name FROM migrations");
$applied = [];
while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
    $applied[$row['name']] = true;
}

foreach ($files as $file) {
    $name = basename($file);
    if (isset($applied[$name])) {
        echo "Skipping already applied migration: $name\n";
        continue;
    }

    echo "Running migration: $name\n";
    $sql = file_get_contents($file);
    try {
        $pdo->exec($sql);
        // mark as applied
        $i = $pdo->prepare("INSERT INTO migrations (name) VALUES (?)");
        $i->execute([$name]);
        echo "OK\n";
    } catch (PDOException $e) {
        $err = $e->errorInfo ?? null;
        $sqlState = is_array($err) ? ($err[0] ?? '') : '';
        $driverCode = is_array($err) ? ($err[1] ?? 0) : 0;

        // If duplicate column (1060 / 42S21), treat as already applied and mark migration
        if ($driverCode == 1060 || $sqlState === '42S21') {
            echo "SKIPPED (duplicate column or already exists): " . $e->getMessage() . "\n";
            // mark as applied so we don't try again
            try {
                $i = $pdo->prepare("INSERT INTO migrations (name) VALUES (?)");
                $i->execute([$name]);
            } catch (Exception $ie) {
                // ignore
            }
            continue;
        }

        echo "FAILED: " . $e->getMessage() . "\n";
        // stop on other errors to avoid partial migrations
        exit(1);
    }
}

echo "All migrations processed.\n";
