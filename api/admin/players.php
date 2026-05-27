<?php
require_once '../admin_check.php';
require_once '../db.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        // Get players for a specific GLOBAL TEAM
        $teamId = $_GET['id_equipo'] ?? null;
        if (!$teamId) {
             http_response_code(400);
             echo json_encode(['error' => 'ID equipo requerido']);
             exit;
        }
        
        $sql = "SELECT * FROM jugador WHERE id_equipo = ? ORDER BY nombre ASC";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$teamId]);
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"), true);
        
        $sql = "INSERT INTO jugador (nombre, apellido, posicion, foto_url, id_equipo, fecha_nacimiento) VALUES (?, ?, ?, ?, ?, ?)";
        $stmt = $pdo->prepare($sql);
        $fechaNac = !empty($data['fecha_nacimiento']) ? $data['fecha_nacimiento'] : null;

        try {
            $stmt->execute([
                $data['nombre'],
                $data['apellido'] ?? '',
                $data['posicion'] ?? 'Jugador',
                $data['foto_url'] ?? '',
                $data['id_equipo'],
                $fechaNac
            ]);
            echo json_encode(['id' => $pdo->lastInsertId(), 'message' => 'Jugador creado']);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => $e->getMessage()]);
        }
        break;

    case 'DELETE':
        if (!isset($_GET['id'])) {
            http_response_code(400);
            exit;
        }
        $stmt = $pdo->prepare("DELETE FROM jugador WHERE id_jugador = ?");
        $stmt->execute([$_GET['id']]);
        echo json_encode(['message' => 'Jugador eliminado']);
        break;
}
?>
