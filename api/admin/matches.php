<?php
require_once '../admin_check.php';
require_once '../db.php';
header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;
    if (!$id) {
        http_response_code(400); die(json_encode(['error' => 'ID requerido']));
    }
    
    try {
        // Verificamos si es parte de una eliminatoria ida/vuelta
        $stmtCheck = $pdo->prepare("SELECT id_emparejamiento FROM partido WHERE id_partido = ?");
        $stmtCheck->execute([$id]);
        $row = $stmtCheck->fetch(PDO::FETCH_ASSOC);

        if ($row && $row['id_emparejamiento']) {
            // Borrar toda la eliminatoria
            $stmt = $pdo->prepare("DELETE FROM partido WHERE id_emparejamiento = ?");
            $stmt->execute([$row['id_emparejamiento']]);
            echo json_encode(['message' => 'Eliminatoria completa (Ida y Vuelta) eliminada']);
        } else {
            // Borrar partido individual
            $stmt = $pdo->prepare("DELETE FROM partido WHERE id_partido = ?");
            $stmt->execute([$id]);
            echo json_encode(['message' => 'Partido eliminado']);
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Error al eliminar: ' . $e->getMessage()]);
    }
}

if ($method === 'PUT') {
    // Result update logic could go here later
}
?>
