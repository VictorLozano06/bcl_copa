<?php
// api/auth_status.php
ini_set('session.cookie_httponly', 1);
ini_set('session.cookie_samesite', 'Lax');
if (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on') {
    ini_set('session.cookie_secure', 1);
}
session_start();

// Configuración de CORS dinámica para permitir credenciales
if (isset($_SERVER['HTTP_ORIGIN'])) {
    header("Access-Control-Allow-Origin: " . $_SERVER['HTTP_ORIGIN']);
} else {
    header("Access-Control-Allow-Origin: *");
}
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json; charset=UTF-8");

if (isset($_SESSION['user_id'])) {
    echo json_encode([
        "authenticated" => true,
        "user_id" => $_SESSION['user_id'],
        "username" => $_SESSION['username'],
        "role" => $_SESSION['role'],
        "isAdmin" => ($_SESSION['role'] === 'admin'),
        "isPresident" => ($_SESSION['role'] === 'president'),
        "id_equipo" => $_SESSION['id_equipo'] ?? null
    ]);
} else {
    echo json_encode([
        "authenticated" => false,
        "isAdmin" => false
    ]);
}
?>
