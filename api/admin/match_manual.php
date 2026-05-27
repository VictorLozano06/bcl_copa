<?php
require_once '../admin_check.php';
require_once '../db.php';
header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    
    // Manual Match Creation
    // Required: id_fase, id_temporada, local, visit
    // Optional: id_jornada, id_ronda
    
    $jornada = $data['id_jornada'] ?? null;
    $ronda = $data['id_ronda'] ?? null;
    $fase = $data['id_fase'];
    $local = $data['local'];
    $visit = $data['visit'];
    $season = $data['id_temporada'];
    
    $fecha = !empty($data['fecha']) ? $data['fecha'] : null;
    $hora = !empty($data['hora']) ? $data['hora'] : null;
    $campo = !empty($data['campo']) ? $data['campo'] : (!empty($data['lugar']) ? $data['lugar'] : null);
    
    // Validation
    if (!$local || !$visit) {
        http_response_code(400); die(json_encode(['error' => 'Equipos requeridos']));
    }
    
    try {
        $pdo->beginTransaction();

        // 1. Partido de IDA
        $sql = "INSERT INTO partido (id_temporada, id_fase, id_jornada, id_ronda, id_equipo_local, id_equipo_visitante, fecha, hora, campo, estado, leg_number) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'programado', 1)";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$season, $fase, $jornada, $ronda, $local, $visit, $fecha, $hora, $campo]);
        $id1 = $pdo->lastInsertId();

        // Si es eliminatoria (tiene ronda), creamos el de VUELTA automáticamente
        if ($ronda) {
            // Buscamos un ID de emparejamiento (usamos el del primer partido)
            $pdo->prepare("UPDATE partido SET id_emparejamiento = ? WHERE id_partido = ?")->execute([$id1, $id1]);

            // 2. Partido de VUELTA (Equipos invertidos)
            $sqlV = "INSERT INTO partido (id_temporada, id_fase, id_jornada, id_ronda, id_equipo_local, id_equipo_visitante, estado, leg_number, id_emparejamiento) 
                     VALUES (?, ?, ?, ?, ?, ?, 'programado', 2, ?)";
            $stmtV = $pdo->prepare($sqlV);
            $stmtV->execute([$season, $fase, $jornada, $ronda, $visit, $local, $id1]);
            
            $pdo->commit();
            echo json_encode(['id' => $id1, 'message' => 'Eliminatoria (Ida y Vuelta) creada correctamente']);
        } else {
            $pdo->commit();
            echo json_encode(['id' => $id1, 'message' => 'Partido de liga creado correctamente']);
        }

    } catch (PDOException $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}
?>
