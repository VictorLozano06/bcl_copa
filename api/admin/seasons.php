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

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $stmt = $pdo->query("SELECT * FROM temporada ORDER BY ano_inicio DESC");
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"), true);
        if (!isset($data['nombre'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Datos incompletos']);
            exit;
        }
        
        // Asimir id_liga = 1 por defecto si no se pasa
        $id_liga = $data['id_liga'] ?? 1; 

        $sql = "INSERT INTO temporada (nombre, ano_inicio, ano_fin, estado, id_liga) VALUES (?, ?, ?, ?, ?)";
        $stmt = $pdo->prepare($sql);
        try {
            $stmt->execute([
                $data['nombre'], 
                $data['ano_inicio'], 
                $data['ano_fin'], 
                $data['estado'],
                $id_liga
            ]);
            echo json_encode(['id' => $pdo->lastInsertId(), 'message' => 'Temporada creada']);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Error al crear temporada: ' . $e->getMessage()]);
        }
        break;

    case 'PUT':
        $data = json_decode(file_get_contents("php://input"), true);
        if (!isset($data['id_temporada'])) {
            http_response_code(400);
            echo json_encode(['error' => 'ID requerido']);
            exit;
        }

        $sql = "UPDATE temporada SET nombre=?, ano_inicio=?, ano_fin=?, estado=? WHERE id_temporada=?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            $data['nombre'], 
            $data['ano_inicio'], 
            $data['ano_fin'], 
            $data['estado'],
            $data['id_temporada']
        ]);
        echo json_encode(['message' => 'Temporada actualizada']);
        break;

    case 'DELETE':
        if (!isset($_GET['id'])) {
            http_response_code(400);
            echo json_encode(['error' => 'ID requerido']);
            exit;
        }
        $stmt = $pdo->prepare("DELETE FROM temporada WHERE id_temporada = ?");
        $stmt->execute([$_GET['id']]);
        echo json_encode(['message' => 'Temporada eliminada']);
        break;
}
?>
