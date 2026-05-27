<?php
require 'db.php';

try {
    $sql = "
    CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(100) UNIQUE,
        email VARCHAR(255) UNIQUE,
        password_hash VARCHAR(255),
        google_id VARCHAR(255) UNIQUE,
        name VARCHAR(255),
        picture VARCHAR(255),
        role ENUM('admin', 'user') DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ";

    $pdo->exec($sql);
    echo "Tabla 'users' creada o ya existe.\n";

    $envPath = __DIR__ . '/.env';
    $config = [];

    if (file_exists($envPath)) {
        $lines = file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        foreach ($lines as $line) {
            if (strpos(trim($line), '#') === 0) {
                continue;
            }
            if (strpos($line, '=') !== false) {
                [$name, $value] = explode('=', $line, 2);
                $config[trim($name)] = trim($value);
            }
        }
    }

    $adminUsername = $config['ADMIN_USERNAME'] ?? getenv('ADMIN_USERNAME') ?? 'admin';
    $adminPasswordPlain = $config['ADMIN_INITIAL_PASSWORD'] ?? getenv('ADMIN_INITIAL_PASSWORD') ?? '';

    if ($adminPasswordPlain === '') {
        throw new Exception("Falta ADMIN_INITIAL_PASSWORD. Define ese valor en api/.env local antes de ejecutar setup_auth.php.");
    }

    $adminPassword = password_hash($adminPasswordPlain, PASSWORD_DEFAULT);

    $stmt = $pdo->prepare("SELECT id FROM users WHERE username = ?");
    $stmt->execute([$adminUsername]);

    if (!$stmt->fetch()) {
        $insert = $pdo->prepare("INSERT INTO users (username, password_hash, role, name) VALUES (?, ?, 'admin', 'Administrador')");
        $insert->execute([$adminUsername, $adminPassword]);
        echo "Administrador '$adminUsername' creado con exito.\n";
    } else {
        echo "El administrador '$adminUsername' ya existe.\n";
    }
} catch (PDOException $e) {
    echo "Error: " . $e->getMessage();
} catch (Exception $e) {
    echo "Error: " . $e->getMessage();
}
?>
