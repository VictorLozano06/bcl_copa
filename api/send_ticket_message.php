<?php
require_once __DIR__ . '/president_check.php';
require_once __DIR__ . '/db.php';

$data = json_decode(file_get_contents("php://input"));

if (!isset($data->ticket_id) || !isset($data->message)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Datos incompletos"]);
    exit;
}

$ticket_id = $data->ticket_id;
$message = trim($data->message);
$user_id = $_SESSION['user_id'];
$role = $_SESSION['role'];

if (empty($message)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "El mensaje no puede estar vacío"]);
    exit;
}

try {
    // Check ticket exists and access
    $stmt = $pdo->prepare("SELECT user_id, status FROM tickets WHERE id = ?");
    $stmt->execute([$ticket_id]);
    $ticket = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$ticket) {
        http_response_code(404);
        echo json_encode(["success" => false, "message" => "Incidencia no encontrada"]);
        exit;
    }

    if ($role !== 'admin' && $ticket['user_id'] != $user_id) {
        http_response_code(403);
        echo json_encode(["success" => false, "message" => "No tiene permiso para comentar en esta incidencia"]);
        exit;
    }

    if ($ticket['status'] === 'closed' && $role !== 'admin') {
        http_response_code(403);
        echo json_encode(["success" => false, "message" => "La incidencia está cerrada"]);
        exit;
    }

    $stmt = $pdo->prepare("INSERT INTO ticket_messages (ticket_id, user_id, message) VALUES (?, ?, ?)");
    $stmt->execute([$ticket_id, $user_id, $message]);

    // Update ticket updated_at
    $stmt = $pdo->prepare("UPDATE tickets SET updated_at = CURRENT_TIMESTAMP WHERE id = ?");
    $stmt->execute([$ticket_id]);

    echo json_encode(["success" => true, "message" => "Mensaje enviado"]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
}
?>
