<?php
header("Content-Type: application/json; charset=UTF-8");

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

echo json_encode([
    'googleClientId' => $config['GOOGLE_CLIENT_ID'] ?? $config['VITE_GOOGLE_CLIENT_ID'] ?? ''
]);
?>
