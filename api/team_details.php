<?php
include 'db.php';
require_once 'name_normalization.php';

$id_param = isset($_GET['id']) ? $_GET['id'] : 0;
$season_id = isset($_GET['season_id']) ? intval($_GET['season_id']) : 0;

$id_equipo = 0;
if (is_numeric($id_param)) {
    $id_equipo = intval($id_param);
} else {
    $nombre_busqueda = normalize_search_text(str_replace('-', ' ', $id_param));
    $teamNameExpr = build_normalized_sql_expr('nombre');

    $stmtSlug = $conn->prepare("SELECT id_equipo
                                FROM equipo
                                WHERE $teamNameExpr = :nombre
                                   OR $teamNameExpr LIKE :nombre_like
                                ORDER BY CASE
                                    WHEN $teamNameExpr = :nombre THEN 0
                                    ELSE 1
                                END, nombre ASC
                                LIMIT 1");
    $stmtSlug->execute([
        ':nombre' => $nombre_busqueda,
        ':nombre_like' => '%' . $nombre_busqueda . '%'
    ]);
    $res = $stmtSlug->fetch(PDO::FETCH_ASSOC);
    if ($res) {
        $id_equipo = $res['id_equipo'];
    } else {
        echo json_encode(["error" => "Team not found by name: " . $nombre_busqueda]);
        exit;
    }
}

$response = [];

try {
    $sql = "SELECT * FROM equipo WHERE id_equipo = :id";
    $stmt = $conn->prepare($sql);
    $stmt->execute([':id' => $id_equipo]);
    $response['info'] = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$response['info']) {
        echo json_encode(["error" => "Team not found in 'equipo' table. Searched for ID: " . $id_equipo]);
        exit;
    }

    if ($season_id == 0) {
        $season_id = 0;
    }
    $response['season_id'] = $season_id;

    $sqlHistory = "SELECT t.id_temporada, t.nombre as temporada_nombre, t.ano_inicio, t.ano_fin, et.id_equipo_temporada
                   FROM equipo_temporada et
                   JOIN temporada t ON et.id_temporada = t.id_temporada
                   WHERE et.id_equipo = :id
                   ORDER BY t.ano_inicio DESC, t.ano_fin DESC";
    $stmtH = $conn->prepare($sqlHistory);
    $stmtH->execute([':id' => $id_equipo]);
    $response['history'] = $stmtH->fetchAll(PDO::FETCH_ASSOC);

    if ($season_id) {
        $sqlPlayers = "SELECT j.*,
                              (SELECT COUNT(*) FROM evento_partido ep
                               JOIN partido p ON ep.id_partido = p.id_partido
                               WHERE ep.id_jugador_equipo_temporada = jet.id_jugador_equipo_temporada
                               AND p.id_temporada = :sid AND ep.tipo_evento = 'gol') as goles,
                              (SELECT COUNT(*) FROM evento_partido ep
                               JOIN partido p ON ep.id_partido = p.id_partido
                               WHERE ep.id_jugador_equipo_temporada = jet.id_jugador_equipo_temporada
                               AND p.id_temporada = :sid AND ep.tipo_evento = 'tarjeta amarilla') as tarjetas_amarillas,
                              (SELECT COUNT(*) FROM evento_partido ep
                               JOIN partido p ON ep.id_partido = p.id_partido
                               WHERE ep.id_jugador_equipo_temporada = jet.id_jugador_equipo_temporada
                               AND p.id_temporada = :sid AND ep.tipo_evento = 'tarjeta roja') as tarjetas_rojas
                       FROM jugador j
                       JOIN jugador_equipo_temporada jet ON j.id_jugador = jet.id_jugador
                       JOIN equipo_temporada et ON jet.id_equipo_temporada = et.id_equipo_temporada
                       WHERE et.id_equipo = :eid AND et.id_temporada = :sid
                       ORDER BY j.posicion, j.nombre";
        $stmtP = $conn->prepare($sqlPlayers);
        $stmtP->execute([':eid' => $id_equipo, ':sid' => $season_id]);
        $response['players'] = $stmtP->fetchAll(PDO::FETCH_ASSOC);
    } else {
        $response['players'] = [];
    }

    if ($season_id) {
        $sqlMatches = "SELECT p.*, el.nombre as local, ev.nombre as visit, el.escudo_url as local_escudo, ev.escudo_url as visit_escudo
                       FROM partido p
                       JOIN equipo_temporada etl ON p.id_equipo_local = etl.id_equipo_temporada
                       JOIN equipo el ON etl.id_equipo = el.id_equipo
                       JOIN equipo_temporada etv ON p.id_equipo_visitante = etv.id_equipo_temporada
                       JOIN equipo ev ON etv.id_equipo = ev.id_equipo
                       WHERE (el.id_equipo = :id OR ev.id_equipo = :id)
                       AND p.id_temporada = :sid
                       AND p.estado = 'finalizado'
                       ORDER BY p.fecha DESC
                       LIMIT 5";
        $stmtM = $conn->prepare($sqlMatches);
        $stmtM->execute([':id' => $id_equipo, ':sid' => $season_id]);
        $response['matches'] = $stmtM->fetchAll(PDO::FETCH_ASSOC);
    } else {
        $response['matches'] = [];
    }

    echo json_encode($response);
} catch (Exception $e) {
    echo json_encode(["error" => "Server Error: " . $e->getMessage()]);
}
?>
