<?php
require_once 'db.php';
echo json_encode([
    "status" => "success",
    "message" => "Conexión a la base de datos establecida correctamente",
    "db_name" => $db_name,
    "user" => $username
]);
?>
