<?php
include_once __DIR__ . '/db.php';
header('Content-Type: application/json');

$team1_et = $_GET['team1'] ?? null;
$team2_et = $_GET['team2'] ?? null;

if (!$team1_et || !$team2_et) {
    http_response_code(400);
    echo json_encode(['error' => 'Equipos requeridos']);
    exit;
}

// 1. Obtener los IDs globales de los equipos
$stmtID = $pdo->prepare("SELECT id_equipo FROM equipo_temporada WHERE id_equipo_temporada IN (?, ?)");
$stmtID->execute([$team1_et, $team2_et]);
$ids = $stmtID->fetchAll(PDO::FETCH_COLUMN);

if (count($ids) < 2) {
    echo json_encode(['history' => [], 'summary' => ['t1' => 0, 't2' => 0, 'draws' => 0]]);
    exit;
}

$idA = $ids[0];
$idB = $ids[1];

// 2. Buscar todos los partidos entre estos dos equipos (histórico global)
$sql = "
    SELECT p.*, 
           t1.nombre as local_nombre, t2.nombre as visit_nombre,
           temp.nombre as temporada_nombre
    FROM partido p
    JOIN equipo_temporada et1 ON p.id_equipo_local = et1.id_equipo_temporada
    JOIN equipo t1 ON et1.id_equipo = t1.id_equipo
    JOIN equipo_temporada et2 ON p.id_equipo_visitante = et2.id_equipo_temporada
    JOIN equipo t2 ON et2.id_equipo = t2.id_equipo
    JOIN temporada temp ON p.id_temporada = temp.id_temporada
    WHERE p.estado = 'finalizado'
    AND (
        (et1.id_equipo = ? AND et2.id_equipo = ?) OR 
        (et1.id_equipo = ? AND et2.id_equipo = ?)
    )
    ORDER BY p.fecha DESC, p.id_partido DESC
    LIMIT 5
";

$stmt = $pdo->prepare($sql);
$stmt->execute([$idA, $idB, $idB, $idA]);
$history = $stmt->fetchAll(PDO::FETCH_ASSOC);

// 3. Calcular resumen
$summary = ['t1' => 0, 't2' => 0, 'draws' => 0];
foreach ($history as $m) {
    if ($m['goles_local'] == $m['goles_visitante']) {
        $summary['draws']++;
    } else {
        $winner_et_id = ($m['goles_local'] > $m['goles_visitante']) ? $m['id_equipo_local'] : $m['id_equipo_visitante'];
        // Ver a qué equipo global pertenece
        $stmtW = $pdo->prepare("SELECT id_equipo FROM equipo_temporada WHERE id_equipo_temporada = ?");
        $stmtW->execute([$winner_et_id]);
        $w_id = $stmtW->fetchColumn();
        
        if ($w_id == $idA) $summary['t1']++;
        else $summary['t2']++;
    }
}

echo json_encode([
    'history' => $history,
    'summary' => $summary,
    'global_ids' => ['A' => $idA, 'B' => $idB]
]);
?>
