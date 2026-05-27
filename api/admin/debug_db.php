<?php
include '../db.php';
header('Content-Type: application/json');

try {
    // 1. Obtener información de las columnas de la tabla noticias
    $stmt = $pdo->query("DESCRIBE noticias");
    $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // 2. Intentar una inserción de prueba o simplemente devolver las columnas
    echo json_encode([
        "status" => "success",
        "columns" => $columns
    ]);
} catch (PDOException $e) {
    echo json_encode([
        "status" => "error",
        "message" => $e->getMessage()
    ]);
}
?>
