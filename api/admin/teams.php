<?php
require_once '../admin_check.php';
require_once '../db.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Helper para subir imágenes (si es necesario futuramente para escudos)
// Por ahora recibimos URL de texto.

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $stmt = $pdo->query("SELECT * FROM equipo ORDER BY nombre ASC");
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"), true);
        
        $sql = "INSERT INTO equipo (nombre, escudo_url, color_principal, instagram_url) VALUES (?, ?, ?, ?)";
        $stmt = $pdo->prepare($sql);
        try {
            $stmt->execute([
                $data['nombre'],
                $data['escudo_url'] ?? '',
                $data['color_principal'] ?? '#000000',
                $data['instagram_url'] ?? ''
            ]);
            echo json_encode(['id' => $pdo->lastInsertId(), 'message' => 'Equipo creado']);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => $e->getMessage()]);
        }
        break;

    case 'PUT':
        $data = json_decode(file_get_contents("php://input"), true);
        $sql = "UPDATE equipo SET nombre=?, escudo_url=?, color_principal=?, instagram_url=? WHERE id_equipo=?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            $data['nombre'],
            $data['escudo_url'],
            $data['color_principal'],
            $data['instagram_url'],
            $data['id_equipo']
        ]);
        echo json_encode(['message' => 'Equipo actualizado']);
        break;
        
    case 'DELETE':
        if (!isset($_GET['id'])) {
            http_response_code(400);
            exit;
        }
        $stmt = $pdo->prepare("DELETE FROM equipo WHERE id_equipo = ?");
        $stmt->execute([$_GET['id']]);
        echo json_encode(['message' => 'Equipo eliminado']);
        break;
}
?>
