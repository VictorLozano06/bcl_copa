<?php
require_once __DIR__ . '/db.php';

$data = json_decode(file_get_contents("php://input"));

if (!isset($data->username) || !isset($data->email) || !isset($data->password)) {
    echo json_encode(["success" => false, "message" => "Faltan datos obligatorios"]);
    exit;
}

$username = trim($data->username);
$email = trim($data->email);
$password = $data->password;
$name = isset($data->name) ? trim($data->name) : $username;

if (strlen($password) < 6) {
    echo json_encode(["success" => false, "message" => "La contraseña debe tener al menos 6 caracteres"]);
    exit;
}

try {
    // Comprobar si el usuario o email ya existe
    $check = $pdo->prepare("SELECT id FROM users WHERE username = ? OR email = ?");
    $check->execute([$username, $email]);
    if ($check->fetch()) {
        echo json_encode(["success" => false, "message" => "El usuario o email ya está registrado"]);
        exit;
    }

    $password_hash = password_hash($password, PASSWORD_DEFAULT);
    
    // Registrar siempre como 'user'
    $stmt = $pdo->prepare("INSERT INTO users (username, email, password_hash, name, role) VALUES (?, ?, ?, ?, 'user')");
    $stmt->execute([$username, $email, $password_hash, $name]);

    echo json_encode(["success" => true, "message" => "Usuario registrado con éxito"]);

} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "Error en el servidor: " . $e->getMessage()]);
}
?>
