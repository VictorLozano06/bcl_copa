<?php
// Configuracion de sesion segura
ini_set('session.cookie_httponly', 1);
ini_set('session.cookie_samesite', 'Lax');
if (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on') {
    ini_set('session.cookie_secure', 1);
}
session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . '/db.php';

$data = json_decode(file_get_contents("php://input"));

if (!isset($data->username) || !isset($data->password)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Faltan credenciales"]);
    exit;
}

$stmt = $pdo->prepare("SELECT id, username, password_hash, role, name, picture, id_equipo FROM users WHERE username = ?");
$stmt->execute([$data->username]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

if ($user && password_verify($data->password, $user['password_hash'])) {
    session_regenerate_id(true);

    $_SESSION['user_id'] = $user['id'];
    $_SESSION['role'] = $user['role'];
    $_SESSION['username'] = $user['username'];
    $_SESSION['id_equipo'] = $user['id_equipo'];

    unset($user['password_hash']);
    echo json_encode([
        "success" => true,
        "user" => $user,
        "role" => $user['role']
    ]);
} else {
    http_response_code(401);
    echo json_encode(["success" => false, "message" => "Credenciales incorrectas"]);
}
?>
