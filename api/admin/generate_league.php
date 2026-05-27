<?php
require_once '../admin_check.php';
require_once '../db.php';
header('Content-Type: application/json');

/*
  API Powerful para GENERAR CALENDARIO DE LIGA (Round Robin)
*/

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data['id_temporada']) || !isset($data['id_fase'])) {
    http_response_code(400); die(json_encode(['error' => 'Datos insuficientes']));
}

$seasonId = $data['id_temporada'];
$phaseId = $data['id_fase'];

try {
    $pdo->beginTransaction();

    // 1. Get all teams in this season
    $stmt = $pdo->prepare("SELECT id_equipo_temporada FROM equipo_temporada WHERE id_temporada = ?");
    $stmt->execute([$seasonId]);
    $teams = $stmt->fetchAll(PDO::FETCH_COLUMN);

    if (count($teams) < 2) {
        throw new Exception("Necesitas al menos 2 equipos para generar una liga.");
    }

    // Add 'ghost' team if number is odd
    if (count($teams) % 2 != 0) {
        array_push($teams, null); // Null means "Rest" (Descanso)
    }

    $numTeams = count($teams);
    $numRounds = $numTeams - 1; // Rounds per half (ida)
    $halfSize = $numTeams / 2;

    $matches = [];

    // Generate RR Schedule
    for ($round = 0; $round < $numRounds; $round++) {
        // Round pairings
        for ($i = 0; $i < $halfSize; $i++) {
            $t1 = $teams[$i];
            $t2 = $teams[$numTeams - 1 - $i];

            if ($t1 !== null && $t2 !== null) {
                // IDA match (Round 1 to N)
                // Swap home/away based on round to balance
                if ($round % 2 == 0) {
                     $matches[] = ['jornada' => $round + 1, 'local' => $t1, 'visit' => $t2];
                } else {
                     $matches[] = ['jornada' => $round + 1, 'local' => $t2, 'visit' => $t1];
                }

                // VUELTA match (Round N to 2N)
                // Swap local/visit from IDA
                if ($round % 2 == 0) {
                     $matches[] = ['jornada' => $round + 1 + $numRounds, 'local' => $t2, 'visit' => $t1];
                } else {
                     $matches[] = ['jornada' => $round + 1 + $numRounds, 'local' => $t1, 'visit' => $t2];
                }
            }
        }

        // Rotate teams (keep index 0 fixed)
        // Array: [0, 1, 2, 3] -> [0, 3, 1, 2]
        $last = array_pop($teams);
        array_splice($teams, 1, 0, $last);
    }

    // 2. Insert Jornadas
    $stmtJornada = $pdo->prepare("INSERT INTO jornada (numero, id_temporada) VALUES (?, ?)");
    $stmtMatch = $pdo->prepare("INSERT INTO partido (id_jornada, id_fase, id_equipo_local, id_equipo_visitante, estado, id_temporada) VALUES (?, ?, ?, ?, 'programado', ?)");
    
    // Create map of jornada_num -> jornada_id
    $totalRounds = $numRounds * 2;
    $jornadaMap = [];

    for ($j = 1; $j <= $totalRounds; $j++) {
        $stmtJornada->execute([$j, $seasonId]);
        $jornadaMap[$j] = $pdo->lastInsertId();
    }

    // 3. Insert Matches
    foreach ($matches as $m) {
        $jId = $jornadaMap[$m['jornada']];
        $stmtMatch->execute([
            $jId,
            $phaseId,
            $m['local'],
            $m['visit'],
            $seasonId
        ]);
    }

    $pdo->commit();
    echo json_encode(['message' => 'Calendario generado exitosamente con ' . count($matches) . ' partidos.']);

} catch (Exception $e) {
    $pdo->rollBack();
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>
