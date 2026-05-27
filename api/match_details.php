<?php
include __DIR__ . '/db.php';

$id_param = isset($_GET['id']) ? $_GET['id'] : 0;
$id_partido = 0;

if (is_numeric($id_param)) {
    $id_partido = intval($id_param);
} else if (preg_match('/^(\d+)-/', $id_param, $matches)) {
    // Nuevo formato de slug: "45-Team-A-vs-Team-B" -> el ID es 45
    $id_partido = intval($matches[1]);
} else {
    // Slug lookup legacy (sin ID): "Team-A-vs-Team-B"
    // We need to be careful with teams that have hyphens in their name, but usually -vs- is a strong separator.
    $parts = explode('-vs-', $id_param);
    if (count($parts) === 2) {
        $local_slug = $parts[0];
        $visit_slug = $parts[1];
        $local_name = str_replace('-', ' ', $local_slug);
        $visit_name = str_replace('-', ' ', $visit_slug);

        // Find the most recent match between these two
        $sqlSlug = "SELECT p.id_partido 
                    FROM partido p
                    JOIN equipo_temporada etl ON p.id_equipo_local = etl.id_equipo_temporada
                    JOIN equipo el ON etl.id_equipo = el.id_equipo
                    JOIN equipo_temporada etv ON p.id_equipo_visitante = etv.id_equipo_temporada
                    JOIN equipo ev ON etv.id_equipo = ev.id_equipo
                    WHERE el.nombre LIKE :local AND ev.nombre LIKE :visit
                    ORDER BY p.fecha DESC LIMIT 1";
        
        $stmtSlug = $conn->prepare($sqlSlug);
        $stmtSlug->execute([':local' => $local_name, ':visit' => $visit_name]);
        $res = $stmtSlug->fetch(PDO::FETCH_ASSOC);
        
        if ($res) {
            $id_partido = $res['id_partido'];
        } else {
             // Try reverse? Or just fail. Let's just fail for now to keep it simple.
             echo json_encode(["error" => "Match not found for slug: " . $id_param]);
             exit;
        }
    } else {
        echo json_encode(["error" => "Invalid slug format"]);
        exit;
    }
}

$response = [];

// 1. Match Info
$sql = "SELECT p.*, 
        el.nombre as local_nombre, el.escudo_url as local_escudo, el.id_equipo as local_id, p.id_equipo_local as local_id_et,
        ev.nombre as visit_nombre, ev.escudo_url as visit_escudo, ev.id_equipo as visit_id, p.id_equipo_visitante as visit_id_et,
        j.numero as jornada, r.nombre as ronda, t.nombre as temporada
        FROM partido p
        JOIN equipo_temporada etl ON p.id_equipo_local = etl.id_equipo_temporada
        JOIN equipo el ON etl.id_equipo = el.id_equipo
        JOIN equipo_temporada etv ON p.id_equipo_visitante = etv.id_equipo_temporada
        JOIN equipo ev ON etv.id_equipo = ev.id_equipo
        LEFT JOIN jornada j ON p.id_jornada = j.id_jornada
        LEFT JOIN ronda r ON p.id_ronda = r.id_ronda
        JOIN temporada t ON p.id_temporada = t.id_temporada
        WHERE p.id_partido = :id";

$stmt = $conn->prepare($sql);
$stmt->execute([':id' => $id_partido]);
$response['info'] = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$response['info']) {
    echo json_encode(["error" => "Match not found"]);
    exit;
}

// 2. Events (Timeline)
// We need to join with player info to show who scored/got carded
$sqlEvents = "SELECT ep.*, j.nombre as jugador_nombre, j.apellido as jugador_apellido, e.id_equipo as team_id
              FROM evento_partido ep
              LEFT JOIN jugador_equipo_temporada jet ON ep.id_jugador_equipo_temporada = jet.id_jugador_equipo_temporada
              LEFT JOIN jugador j ON jet.id_jugador = j.id_jugador
              LEFT JOIN equipo_temporada et ON jet.id_equipo_temporada = et.id_equipo_temporada
              LEFT JOIN equipo e ON et.id_equipo = e.id_equipo
              WHERE ep.id_partido = :id
              ORDER BY ep.minuto ASC";
$stmtE = $conn->prepare($sqlEvents);
$stmtE->execute([':id' => $id_partido]);
$response['events'] = $stmtE->fetchAll(PDO::FETCH_ASSOC);

echo json_encode($response);
?>
