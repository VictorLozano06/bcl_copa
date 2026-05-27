<?php
require_once '../admin_check.php';
require_once '../db.php';
header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    $stmt = $pdo->prepare("INSERT INTO jornada (numero, id_temporada) VALUES (?, ?)");
    try {
        $stmt->execute([$data['numero'], $data['id_temporada']]);
        echo json_encode(['id' => $pdo->lastInsertId(), 'message' => 'Jornada creada']);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

if ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;
    if (!$id) {
        http_response_code(400); die(json_encode(['error' => 'ID requerido']));
    }
    
    try {
        $stmt = $pdo->prepare("DELETE FROM jornada WHERE id_jornada = ?");
        $stmt->execute([$id]);
        echo json_encode(['message' => 'Jornada eliminada']);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}
?>
