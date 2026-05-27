<?php
include 'db.php';
require_once 'name_normalization.php';

$id_param = isset($_GET['id']) ? $_GET['id'] : null;

if (!$id_param) {
    http_response_code(400);
    echo json_encode(["error" => "ID o nombre de jugador no proporcionado"]);
    exit;
}

$id_jugador = 0;

if (is_numeric($id_param)) {
    $id_jugador = intval($id_param);
} else {
    $nombre_busqueda = normalize_search_text(str_replace('-', ' ', $id_param));
    $fullNameExpr = build_normalized_sql_expr("CONCAT(nombre, ' ', COALESCE(apellido, ''))");
    $firstNameExpr = build_normalized_sql_expr('nombre');
    $lastNameExpr = build_normalized_sql_expr('apellido');

    $sqlBusqueda = "SELECT id_jugador
                    FROM jugador
                    WHERE $fullNameExpr = :nombre
                       OR $fullNameExpr LIKE :nombre_like
                       OR $firstNameExpr = :nombre
                       OR $lastNameExpr = :nombre
                    ORDER BY CASE
                        WHEN $fullNameExpr = :nombre THEN 0
                        WHEN $firstNameExpr = :nombre THEN 1
                        WHEN $lastNameExpr = :nombre THEN 2
                        ELSE 3
                    END, nombre ASC, apellido ASC
                    LIMIT 1";
    $stmtB = $conn->prepare($sqlBusqueda);
    $stmtB->execute([
        'nombre' => $nombre_busqueda,
        'nombre_like' => '%' . $nombre_busqueda . '%'
    ]);
    $resultado = $stmtB->fetch(PDO::FETCH_ASSOC);

    if ($resultado) {
        $id_jugador = $resultado['id_jugador'];
    } else {
        http_response_code(404);
        echo json_encode(["error" => "Jugador no encontrado: " . $nombre_busqueda]);
        exit;
    }
}

try {
    $sqlJugador = "SELECT * FROM jugador WHERE id_jugador = :id";
    $stmt = $conn->prepare($sqlJugador);
    $stmt->execute(['id' => $id_jugador]);
    $jugador = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$jugador) {
        http_response_code(404);
        echo json_encode(["error" => "Jugador no encontrado"]);
        exit;
    }

    $sqlHistory = "SELECT e.nombre as equipo_nombre, e.escudo_url, t.nombre as temporada_nombre, t.id_temporada, et.id_equipo_temporada, jet.id_jugador_equipo_temporada
                   FROM jugador_equipo_temporada jet
                   JOIN equipo_temporada et ON jet.id_equipo_temporada = et.id_equipo_temporada
                   JOIN equipo e ON et.id_equipo = e.id_equipo
                   JOIN temporada t ON et.id_temporada = t.id_temporada
                   WHERE jet.id_jugador = :id
                   ORDER BY t.ano_inicio DESC";
    $stmtH = $conn->prepare($sqlHistory);
    $stmtH->execute(['id' => $id_jugador]);
    $history = $stmtH->fetchAll(PDO::FETCH_ASSOC);

    $sqlGoles = "SELECT COUNT(*) as total_goles FROM evento_partido ep
                 JOIN jugador_equipo_temporada jet ON ep.id_jugador_equipo_temporada = jet.id_jugador_equipo_temporada
                 WHERE jet.id_jugador = :id AND ep.tipo_evento = 'gol'";
    $stmtG = $conn->prepare($sqlGoles);
    $stmtG->execute(['id' => $id_jugador]);
    $jugador['total_goles'] = $stmtG->fetch(PDO::FETCH_ASSOC)['total_goles'] ?? 0;

    $sqlAmarillas = "SELECT COUNT(*) as total FROM evento_partido ep
                     JOIN jugador_equipo_temporada jet ON ep.id_jugador_equipo_temporada = jet.id_jugador_equipo_temporada
                     WHERE jet.id_jugador = :id AND ep.tipo_evento = 'tarjeta amarilla'";
    $stmtA = $conn->prepare($sqlAmarillas);
    $stmtA->execute(['id' => $id_jugador]);
    $jugador['total_amarillas'] = $stmtA->fetch(PDO::FETCH_ASSOC)['total'] ?? 0;

    $sqlRojas = "SELECT COUNT(*) as total FROM evento_partido ep
                 JOIN jugador_equipo_temporada jet ON ep.id_jugador_equipo_temporada = jet.id_jugador_equipo_temporada
                 WHERE jet.id_jugador = :id AND ep.tipo_evento = 'tarjeta roja'";
    $stmtR = $conn->prepare($sqlRojas);
    $stmtR->execute(['id' => $id_jugador]);
    $jugador['total_rojas'] = $stmtR->fetch(PDO::FETCH_ASSOC)['total'] ?? 0;

    $sqlPartidos = "SELECT COUNT(DISTINCT c.id_partido) as total_partidos
                    FROM convocatorias c
                    JOIN partido p ON c.id_partido = p.id_partido
                    JOIN jugador_equipo_temporada jet ON c.id_jugador_equipo_temporada = jet.id_jugador_equipo_temporada
                    WHERE jet.id_jugador = :id AND p.estado = 'finalizado' AND c.estado = 'convocado'";
    $stmtP = $conn->prepare($sqlPartidos);
    $stmtP->execute(['id' => $id_jugador]);
    $jugador['total_partidos'] = $stmtP->fetch(PDO::FETCH_ASSOC)['total_partidos'] ?? 0;

    echo json_encode([
        "info" => $jugador,
        "history" => $history
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
?>
