<?php
require_once __DIR__ . '/president_check.php';
require_once __DIR__ . '/db.php';

$user_id = $_SESSION['user_id'];
$role = $_SESSION['role'];

try {
    if ($role === 'admin') {
        // Admins see all tickets with user info
        $stmt = $pdo->prepare("
            SELECT t.*, u.username, u.name as user_name 
            FROM tickets t 
            JOIN users u ON t.user_id = u.id 
            ORDER BY t.created_at DESC
        ");
        $stmt->execute();
    } else {
        // Presidents see only their tickets
        $stmt = $pdo->prepare("SELECT * FROM tickets WHERE user_id = ? ORDER BY created_at DESC");
        $stmt->execute([$user_id]);
    }
    
    $tickets = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode(["success" => true, "tickets" => $tickets]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
}
?>
