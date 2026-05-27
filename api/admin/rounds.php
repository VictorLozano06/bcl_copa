<?php
require_once '../admin_check.php';
require_once '../db.php';
header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];

// GET: List rounds for a phase
if ($method === 'GET') {
    $phaseId = $_GET['id_fase'] ?? null;
    if (!$phaseId) exit(json_encode([]));
    
    // Get rounds
    $stmt = $pdo->prepare("SELECT * FROM ronda WHERE id_fase = ? ORDER BY orden ASC");
    $stmt->execute([$phaseId]);
    $rounds = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($rounds);
    exit;
}

if ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    // Create a new Round/Ronda
    if (isset($data['type']) && $data['type'] === 'ronda') {
         $stmt = $pdo->prepare("INSERT INTO ronda (nombre, id_fase, orden) VALUES (?, ?, ?)");
         $stmt->execute([$data['nombre'], $data['id_fase'], $data['orden']]);
         echo json_encode(['id' => $pdo->lastInsertId(), 'message' => 'Ronda creada']);
         exit;
    }
}

if ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;
    if (!$id) {
        http_response_code(400); die(json_encode(['error' => 'ID requerido']));
    }
    
    try {
        $stmt = $pdo->prepare("DELETE FROM ronda WHERE id_ronda = ?");
        $stmt->execute([$id]);
        echo json_encode(['message' => 'Ronda eliminada']);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}
?>
