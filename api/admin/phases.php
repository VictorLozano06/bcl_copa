<?php
require_once '../admin_check.php';
require_once '../db.php';
header('Content-Type: application/json');

/*
  API para gestionar FASES (Liga, Playoffs) y RONDAS
*/

$method = $_SERVER['REQUEST_METHOD'];

// Get Phases by Season
if ($method === 'GET') {
    $seasonId = $_GET['id_temporada'] ?? null;
    if (!$seasonId) {
        http_response_code(400); die(json_encode(['error' => 'ID Temporada requerido']));
        exit;
    }

    // Get Phases
    $stmt = $pdo->prepare("SELECT * FROM fase_torneo WHERE id_temporada = ? ORDER BY id_fase ASC");
    $stmt->execute([$seasonId]);
    $phases = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // For each phase, get children
    foreach ($phases as &$p) {
        if ($p['tipo'] === 'liga') {
            // For liga, we look for jornadas. In this schema, jornadas belong to season.
            // But we should probably link them to matches in this phase.
            // To simplify manual management, let's fetch ALL jornadas of the season.
            $stmtJ = $pdo->prepare("SELECT * FROM jornada WHERE id_temporada = ? ORDER BY numero ASC");
            $stmtJ->execute([$seasonId]);
            $p['children'] = $stmtJ->fetchAll(PDO::FETCH_ASSOC);
            
            // Add matches to each child
            foreach ($p['children'] as &$c) {
                $stmtM = $pdo->prepare("
                    SELECT p.*, el.nombre as local_nombre, ev.nombre as visit_nombre, el.escudo_url as local_escudo, ev.escudo_url as visit_escudo
                    FROM partido p
                    LEFT JOIN equipo_temporada etl ON p.id_equipo_local = etl.id_equipo_temporada
                    LEFT JOIN equipo el ON etl.id_equipo = el.id_equipo
                    LEFT JOIN equipo_temporada etv ON p.id_equipo_visitante = etv.id_equipo_temporada
                    LEFT JOIN equipo ev ON etv.id_equipo = ev.id_equipo
                    WHERE p.id_jornada = ? AND p.id_fase = ?
                ");
                $stmtM->execute([$c['id_jornada'], $p['id_fase']]);
                $c['matches'] = $stmtM->fetchAll(PDO::FETCH_ASSOC);
            }
        } else {
            // For eliminatoria, we use rondas
            $stmtR = $pdo->prepare("SELECT * FROM ronda WHERE id_fase = ? ORDER BY orden ASC");
            $stmtR->execute([$p['id_fase']]);
            $p['children'] = $stmtR->fetchAll(PDO::FETCH_ASSOC);
            
            // Add matches to each child
            foreach ($p['children'] as &$c) {
                $stmtM = $pdo->prepare("
                    SELECT p.*, el.nombre as local_nombre, ev.nombre as visit_nombre, el.escudo_url as local_escudo, ev.escudo_url as visit_escudo
                    FROM partido p
                    LEFT JOIN equipo_temporada etl ON p.id_equipo_local = etl.id_equipo_temporada
                    LEFT JOIN equipo el ON etl.id_equipo = el.id_equipo
                    LEFT JOIN equipo_temporada etv ON p.id_equipo_visitante = etv.id_equipo_temporada
                    LEFT JOIN equipo ev ON etv.id_equipo = ev.id_equipo
                    WHERE p.id_ronda = ? AND p.id_fase = ?
                ");
                $stmtM->execute([$c['id_ronda'], $p['id_fase']]);
                $c['matches'] = $stmtM->fetchAll(PDO::FETCH_ASSOC);
            }
        }
    }

    echo json_encode($phases);
    exit;
}

// Create new Phase
if ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    
    $sql = "INSERT INTO fase_torneo (id_temporada, nombre, tipo, estado) VALUES (?, ?, ?, 'planificada')";
    $stmt = $pdo->prepare($sql);
    
    try {
        $stmt->execute([
            $data['id_temporada'],
            $data['nombre'], // "Liga Regular", "Playoffs"
            $data['tipo'] // "liga", "eliminatoria"
        ]);
        $id = $pdo->lastInsertId();
        echo json_encode(['id' => $id, 'message' => 'Fase creada']);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

if ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;
    if (!$id) {
        http_response_code(400); die(json_encode(['error' => 'ID requerido']));
    }
    
    try {
        $pdo->beginTransaction();

        // partido.id_fase no tiene FK hacia fase_torneo, así que limpiamos manualmente
        $stmt = $pdo->prepare("DELETE FROM partido WHERE id_fase = ?");
        $stmt->execute([$id]);

        $stmt = $pdo->prepare("DELETE FROM fase_torneo WHERE id_fase = ?");
        $stmt->execute([$id]);

        $pdo->commit();
        echo json_encode(['message' => 'Fase eliminada']);
    } catch (PDOException $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}
?>
