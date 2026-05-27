<?php
// Use admin check if exists, otherwise president_check and check role
require_once __DIR__ . '/../admin_check.php';
require_once __DIR__ . '/../db.php';

$data = json_decode(file_get_contents("php://input"));

if (!isset($data->ticket_id)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "ID de incidencia no proporcionado"]);
    exit;
}

$ticket_id = $data->ticket_id;
$status = $data->status ?? 'closed';

try {
    $stmt = $pdo->prepare("UPDATE tickets SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?");
    $stmt->execute([$status, $ticket_id]);

    echo json_encode(["success" => true, "message" => "Estado de la incidencia actualizado"]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
}
?>
