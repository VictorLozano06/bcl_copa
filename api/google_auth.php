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

if (!isset($data->google_id) || !isset($data->email)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Datos de Google invalidos"]);
    exit;
}

$stmt = $pdo->prepare("SELECT id, username, email, google_id, role, name, picture, id_equipo FROM users WHERE google_id = ? OR email = ?");
$stmt->execute([$data->google_id, $data->email]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$user) {
    // Note: new users via Google are always 'user' role by default logic
    $insert = $pdo->prepare("INSERT INTO users (email, google_id, name, picture, role) VALUES (?, ?, ?, ?, 'user')");
    $insert->execute([$data->email, $data->google_id, $data->name, $data->picture]);

    $newId = $pdo->lastInsertId();
    $user = [
        "id" => $newId,
        "email" => $data->email,
        "google_id" => $data->google_id,
        "role" => "user",
        "name" => $data->name,
        "picture" => $data->picture,
        "username" => $data->email,
        "id_equipo" => null
    ];
} else {
    if (empty($user['google_id'])) {
        $update = $pdo->prepare("UPDATE users SET google_id = ?, name = ?, picture = ? WHERE id = ?");
        $update->execute([$data->google_id, $data->name, $data->picture, $user['id']]);
        $user['google_id'] = $data->google_id;
        $user['name'] = $data->name;
        $user['picture'] = $data->picture;
    }
}

session_regenerate_id(true);
$_SESSION['user_id'] = $user['id'];
$_SESSION['role'] = $user['role'];
$_SESSION['username'] = $user['username'] ?? $user['email'];
$_SESSION['id_equipo'] = $user['id_equipo'];

echo json_encode([
    "success" => true,
    "user" => $user,
    "role" => $user['role']
]);
?>
