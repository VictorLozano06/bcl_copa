<?php
require_once __DIR__ . '/president_check.php';
require_once __DIR__ . '/db.php';

if (!isset($_GET['id'])) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "ID de incidencia no proporcionado"]);
    exit;
}

$ticket_id = $_GET['id'];
$user_id = $_SESSION['user_id'];
$role = $_SESSION['role'];

try {
    // Get ticket info
    $stmt = $pdo->prepare("SELECT t.*, u.username, u.name as user_name FROM tickets t JOIN users u ON t.user_id = u.id WHERE t.id = ?");
    $stmt->execute([$ticket_id]);
    $ticket = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$ticket) {
        http_response_code(404);
        echo json_encode(["success" => false, "message" => "Incidencia no encontrada"]);
        exit;
    }

    // Check ownership if not admin
    if ($role !== 'admin' && $ticket['user_id'] != $user_id) {
        http_response_code(403);
        echo json_encode(["success" => false, "message" => "No tiene permiso para ver esta incidencia"]);
        exit;
    }

    // Get messages
    $stmt = $pdo->prepare("
        SELECT tm.*, u.username, u.name as user_name, u.role as user_role 
        FROM ticket_messages tm 
        JOIN users u ON tm.user_id = u.id 
        WHERE tm.ticket_id = ? 
        ORDER BY tm.created_at ASC
    ");
    $stmt->execute([$ticket_id]);
    $messages = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "success" => true,
        "ticket" => $ticket,
        "messages" => $messages
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
}
?>
