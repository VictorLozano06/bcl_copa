<?php
// api/admin_check.php
ini_set('session.cookie_httponly', 1);
ini_set('session.cookie_samesite', 'Lax');
if (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on') {
    ini_set('session.cookie_secure', 1);
}
session_start();

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Credentials: true");

// En producción, heredar el origen de forma dinámica o configurarlo fijamente.
if (isset($_SERVER['HTTP_ORIGIN'])) {
    header("Access-Control-Allow-Origin: {$_SERVER['HTTP_ORIGIN']}");
}

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'admin') {
    http_response_code(401);
    echo json_encode(["success" => false, "message" => "No autorizado. Inicie sesión como administrador."]);
    exit;
}
?>
