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
        // Get teams for a specific season NOT just all teams
        // If id_temporada is passed, return teams in that season
        // Also useful to return "available teams" (not in season)
        
        $seasonId = $_GET['id_temporada'] ?? null;
        if (!$seasonId) {
             http_response_code(400);
             echo json_encode(['error' => 'ID Temporada requerido']);
             exit;
        }
        
        // Fetch teams IN this season
        $sql = "SELECT et.id_equipo_temporada, e.id_equipo, e.nombre, e.escudo_url, e.color_principal 
                FROM equipo_temporada et
                JOIN equipo e ON et.id_equipo = e.id_equipo
                WHERE et.id_temporada = ?
                ORDER BY e.nombre ASC";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$seasonId]);
        $teamsInSeason = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo json_encode($teamsInSeason);
        break;

    case 'POST':
        // Add a team to a season
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (!isset($data['id_temporada']) || !isset($data['id_equipo'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Datos incompletos']);
            exit;
        }

        // Check if already exists
        $check = $pdo->prepare("SELECT id_equipo_temporada FROM equipo_temporada WHERE id_temporada = ? AND id_equipo = ?");
        $check->execute([$data['id_temporada'], $data['id_equipo']]);
        if ($check->fetch()) {
             http_response_code(409);
             echo json_encode(['error' => 'El equipo ya está inscrito en esta temporada']);
             exit;
        }

        $sql = "INSERT INTO equipo_temporada (id_temporada, id_equipo) VALUES (?, ?)";
        $stmt = $pdo->prepare($sql);
        try {
            $stmt->execute([$data['id_temporada'], $data['id_equipo']]);
            $etId = $pdo->lastInsertId();
            
            // Initialize stats entry for team
            $pdo->prepare("INSERT INTO estadisticas_equipo (id_equipo_temporada, id_temporada) VALUES (?, ?)")
                ->execute([$etId, $data['id_temporada']]);

            // NOTE: Auto-import of players disabled because 'jugador' table does not have 'id_equipo'.
            // Players must be registered via the Bulk Loader or manually for each season.
                
            echo json_encode(['id' => $etId, 'message' => 'Equipo añadido a la temporada']);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => $e->getMessage()]);
        }
        break;

    case 'DELETE':
        // Remove team from season
        if (!isset($_GET['id'])) { // id_equipo_temporada
            http_response_code(400);
            exit;
        }
        $stmt = $pdo->prepare("DELETE FROM equipo_temporada WHERE id_equipo_temporada = ?");
        $stmt->execute([$_GET['id']]);
        echo json_encode(['message' => 'Equipo retirado de la temporada']);
        break;
}
?>
