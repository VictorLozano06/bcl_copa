<?php
require_once __DIR__ . '/db.php';
header('Content-Type: application/json');

$seasonId = $_GET['id_temporada'] ?? null;
if (!$seasonId) {
    http_response_code(400);
    echo json_encode(['error' => 'Temporada requerida']);
    exit;
}

function getMatchWinner(array $matchup): ?int
{
    if (($matchup['estado'] ?? '') !== 'finalizado') {
        return null;
    }

    $localGoals = (int) ($matchup['goles_total_local'] ?? 0);
    $visitGoals = (int) ($matchup['goles_total_visitante'] ?? 0);

    if ($localGoals > $visitGoals) {
        return isset($matchup['local_id']) ? (int) $matchup['local_id'] : null;
    }

    if ($visitGoals > $localGoals) {
        return isset($matchup['visit_id']) ? (int) $matchup['visit_id'] : null;
    }

    return null;
}

try {
    $stmt = $pdo->prepare("SELECT * FROM fase_torneo WHERE id_temporada = ? AND tipo = 'eliminatoria' ORDER BY id_fase ASC");
    $stmt->execute([$seasonId]);
    $phases = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($phases as &$phase) {
        $stmtR = $pdo->prepare("SELECT * FROM ronda WHERE id_fase = ? ORDER BY orden ASC, id_ronda ASC");
        $stmtR->execute([$phase['id_fase']]);
        $phase['rondas'] = $stmtR->fetchAll(PDO::FETCH_ASSOC);

        foreach ($phase['rondas'] as &$round) {
            $stmtM = $pdo->prepare("
                SELECT p.*,
                       etl.id_equipo as local_id,
                       etv.id_equipo as visit_id,
                       el.nombre as local_nombre,
                       ev.nombre as visit_nombre,
                       el.escudo_url as local_escudo,
                       ev.escudo_url as visit_escudo
                FROM partido p
                LEFT JOIN equipo_temporada etl ON p.id_equipo_local = etl.id_equipo_temporada
                LEFT JOIN equipo el ON etl.id_equipo = el.id_equipo
                LEFT JOIN equipo_temporada etv ON p.id_equipo_visitante = etv.id_equipo_temporada
                LEFT JOIN equipo ev ON etv.id_equipo = ev.id_equipo
                WHERE p.id_ronda = ?
                ORDER BY
                    CASE WHEN p.id_emparejamiento IS NULL THEN p.id_partido ELSE p.id_emparejamiento END ASC,
                    p.leg_number ASC,
                    p.id_partido ASC
            ");
            $stmtM->execute([$round['id_ronda']]);
            $rawMatches = $stmtM->fetchAll(PDO::FETCH_ASSOC);

            $matchups = [];
            foreach ($rawMatches as $match) {
                $matchupId = $match['id_emparejamiento'] ?: 'single_' . $match['id_partido'];

                if (!isset($matchups[$matchupId])) {
                    $matchups[$matchupId] = [
                        'id_emparejamiento' => $matchupId,
                        'local_id' => $match['local_id'] ? (int) $match['local_id'] : null,
                        'visit_id' => $match['visit_id'] ? (int) $match['visit_id'] : null,
                        'local_nombre' => $match['local_nombre'],
                        'local_escudo' => $match['local_escudo'],
                        'visit_nombre' => $match['visit_nombre'],
                        'visit_escudo' => $match['visit_escudo'],
                        'estado' => $match['estado'],
                        'ida' => null,
                        'vuelta' => null,
                        'goles_total_local' => 0,
                        'goles_total_visitante' => 0,
                        'winner_id' => null,
                    ];
                }

                if ((int) $match['leg_number'] === 1) {
                    $matchups[$matchupId]['ida'] = $match;
                    if ($match['estado'] === 'finalizado') {
                        $matchups[$matchupId]['goles_total_local'] += (int) $match['goles_local'];
                        $matchups[$matchupId]['goles_total_visitante'] += (int) $match['goles_visitante'];
                    }
                } else {
                    $matchups[$matchupId]['vuelta'] = $match;
                    if ($match['estado'] === 'finalizado') {
                        $matchups[$matchupId]['goles_total_local'] += (int) $match['goles_visitante'];
                        $matchups[$matchupId]['goles_total_visitante'] += (int) $match['goles_local'];
                    }
                }

                if ($match['estado'] !== 'finalizado') {
                    $matchups[$matchupId]['estado'] = 'programado';
                }
            }

            $round['partidos'] = array_values($matchups);
            foreach ($round['partidos'] as &$matchup) {
                $matchup['winner_id'] = getMatchWinner($matchup);
            }
            unset($matchup);
        }
    }

    echo json_encode($phases);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>
