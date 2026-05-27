<?php
$isCli = php_sapi_name() === 'cli';

if (!$isCli) {
    if (isset($_SERVER['HTTP_ORIGIN'])) {
        header("Access-Control-Allow-Origin: " . $_SERVER['HTTP_ORIGIN']);
    } else {
        header("Access-Control-Allow-Origin: *");
    }

    header("Content-Type: application/json; charset=UTF-8");
    header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE");
    header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
    header("Access-Control-Allow-Credentials: true");
}

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(200);
    exit;
}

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

$driver = $config['DB_DRIVER'] ?? 'mysql';
$host = $config['DB_HOST'] ?? 'localhost';
$port = $config['DB_PORT'] ?? '3306';
$db_name = $config['DB_NAME'] ?? '';
$username = $config['DB_USER'] ?? '';
$password = $config['DB_PASS'] ?? '';

if (
    (isset($config['DB_PORT']) && $config['DB_PORT'] == '3306') ||
    (
        isset($config['DB_HOST']) &&
        ($config['DB_HOST'] === 'localhost' || $config['DB_HOST'] === '127.0.0.1') &&
        strpos($config['DB_HOST'], 'supabase') === false
    )
) {
    $driver = 'mysql';
}

try {
    if ($db_name === '' || $username === '') {
        throw new Exception('Faltan credenciales de base de datos. Revisa api/.env.example y crea api/.env local.');
    }

    if ($driver === 'pgsql') {
        if (!extension_loaded('pdo_pgsql')) {
            throw new Exception("El driver 'pdo_pgsql' no esta habilitado.");
        }
        $dsn = "pgsql:host=$host;port=$port;dbname=$db_name;options='--client_encoding=UTF8'";
    } else {
        $dsn = "mysql:host=$host;port=$port;dbname=$db_name;charset=utf8mb4";
    }

    $pdo = new PDO($dsn, $username, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);

    $conn = $pdo;
} catch (Exception $e) {
    $errorPayload = [
        'status' => 'error',
        'message' => "Error de conexion interna ($driver): " . $e->getMessage(),
        'debug_info' => [
            'host' => $host,
            'driver_loaded' => extension_loaded($driver === 'pgsql' ? 'pdo_pgsql' : 'pdo_mysql'),
            'file_env_exists' => file_exists($envPath)
        ]
    ];

    if ($isCli) {
        $stderr = fopen('php://stderr', 'w');
        if ($stderr) {
            fwrite($stderr, json_encode($errorPayload, JSON_INVALID_UTF8_SUBSTITUTE) . PHP_EOL);
            fclose($stderr);
        }
        exit(1);
    } else {
        http_response_code(500);
        echo json_encode($errorPayload, JSON_INVALID_UTF8_SUBSTITUTE);
    }
    exit;
}
?>
