<?php
require_once __DIR__ . '/president_check.php';
require_once __DIR__ . '/db.php';

$data = json_decode(file_get_contents("php://input"));

if (!isset($data->title) || !isset($data->description)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Datos incompletos"]);
    exit;
}

$user_id = $_SESSION['user_id'];
$title = trim($data->title);
$description = trim($data->description);

if (empty($title)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "El título no puede estar vacío"]);
    exit;
}

try {
    $pdo->beginTransaction();

    $stmt = $pdo->prepare("INSERT INTO tickets (user_id, title, description, status) VALUES (?, ?, ?, 'open')");
    $stmt->execute([$user_id, $title, $description]);
    $ticket_id = $pdo->lastInsertId();

    // Optionally add the first message as the description
    if (!empty($description)) {
        $stmt = $pdo->prepare("INSERT INTO ticket_messages (ticket_id, user_id, message) VALUES (?, ?, ?)");
        $stmt->execute([$ticket_id, $user_id, $description]);
    }

    $pdo->commit();
    echo json_encode(["success" => true, "message" => "Incidencia creada correctamente", "ticket_id" => $ticket_id]);
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
}
?>
