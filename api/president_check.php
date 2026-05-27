<?php
// api/president_check.php
ini_set('session.cookie_httponly', 1);
ini_set('session.cookie_samesite', 'Lax');
if (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on') {
    ini_set('session.cookie_secure', 1);
}
session_start();

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Credentials: true");

if (isset($_SERVER['HTTP_ORIGIN'])) {
    header("Access-Control-Allow-Origin: {$_SERVER['HTTP_ORIGIN']}");
}

// Allow both admins and presidents
if (!isset($_SESSION['user_id']) || !in_array($_SESSION['role'], ['admin', 'president'])) {
    http_response_code(401);
    echo json_encode(["success" => false, "message" => "No autorizado. Inicie sesión como presidente o administrador."]);
    exit;
}

// Ensure presidents have an assigned team
if ($_SESSION['role'] === 'president' && !isset($_SESSION['id_equipo'])) {
    http_response_code(403);
    echo json_encode(["success" => false, "message" => "Error: No tiene un equipo asignado."]);
    exit;
}
?>
