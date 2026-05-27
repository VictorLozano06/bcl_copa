<?php
require_once '../admin_check.php';
require_once '../db.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $etId = $_GET['id_equipo_temporada'] ?? null;
        if (!$etId) {
             http_response_code(400);
             echo json_encode(['error' => 'ID Equipo-Temporada requerido']);
             exit;
        }
        
        $sql = "SELECT jet.id_jugador_equipo_temporada, j.id_jugador, j.nombre, j.apellido, j.posicion, j.foto_url 
                FROM jugador_equipo_temporada jet
                JOIN jugador j ON jet.id_jugador = j.id_jugador
                WHERE jet.id_equipo_temporada = ?
                ORDER BY j.posicion ASC, j.nombre ASC";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$etId]);
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (!isset($data['id_equipo_temporada']) || !isset($data['nombre'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Datos incompletos']);
            exit;
        }

        try {
            $pdo->beginTransaction();
            
            // 1. Create Player in global table
            // TODO: check if player already exists? For now, assume new entry per season logic or new unique player.
            // Simplified: Create new player always.
            $stmt = $pdo->prepare("INSERT INTO jugador (nombre, apellido, posicion, foto_url) VALUES (?, ?, ?, ?)");
            $stmt->execute([
                $data['nombre'],
                $data['apellido'] ?? '',
                $data['posicion'] ?? 'Jugador',
                $data['foto_url'] ?? ''
            ]);
            $playerId = $pdo->lastInsertId();
            
            // 2. Link to team-season
            $stmt = $pdo->prepare("INSERT INTO jugador_equipo_temporada (id_jugador, id_equipo_temporada) VALUES (?, ?)");
            $stmt->execute([$playerId, $data['id_equipo_temporada']]);
            $jetId = $pdo->lastInsertId();
            
            // 3. Initialize stats
            $stmt = $pdo->prepare("INSERT INTO estadisticas_jugador (id_jugador_equipo_temporada, id_temporada) VALUES (?, ?)");
            // We need id_temporada. Get it from et
            $stmtEt = $pdo->prepare("SELECT id_temporada FROM equipo_temporada WHERE id_equipo_temporada = ?");
            $stmtEt->execute([$data['id_equipo_temporada']]);
            $seasonId = $stmtEt->fetchColumn();
            
            $stmt->execute([$jetId, $seasonId]);
            
            $pdo->commit();
            echo json_encode(['id' => $jetId, 'message' => 'Jugador creado y añadido']);
            
        } catch (Exception $e) {
            $pdo->rollBack();
            http_response_code(500);
            echo json_encode(['error' => $e->getMessage()]);
        }
        break;

    case 'PUT':
        $data = json_decode(file_get_contents("php://input"), true);
        if (!isset($data['id_jugador']) || !isset($data['nombre'])) {
            http_response_code(400);
            echo json_encode(['error' => 'ID de jugador y nombre son requeridos']);
            exit;
        }

        try {
            $stmt = $pdo->prepare("UPDATE jugador SET nombre = ?, apellido = ?, posicion = ?, foto_url = ? WHERE id_jugador = ?");
            $stmt->execute([
                $data['nombre'],
                $data['apellido'] ?? '',
                $data['posicion'] ?? 'Jugador',
                $data['foto_url'] ?? '',
                $data['id_jugador']
            ]);
            echo json_encode(['message' => 'Jugador actualizado correctamente']);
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
        // This only removes from season-team, keeps global player
        $stmt = $pdo->prepare("DELETE FROM jugador_equipo_temporada WHERE id_jugador_equipo_temporada = ?");
        $stmt->execute([$_GET['id']]);
        echo json_encode(['message' => 'Jugador retirado del equipo']);
        break;
}
?>
