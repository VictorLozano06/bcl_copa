<?php
include 'db.php';

$id_temporada = isset($_GET['season_id']) ? intval($_GET['season_id']) : 0;
$limit = isset($_GET['limit']) ? max(0, intval($_GET['limit'])) : 0;

if ($id_temporada === 0) {
    echo json_encode([]);
    exit;
}

// Top Scorers - Calculated dynamically from events for 100% accuracy
$sql = "SELECT j.id_jugador, j.nombre, j.apellido, j.foto_url, e.nombre as equipo, e.escudo_url, 
               COUNT(ep.id_evento) as goles,
               (SELECT COUNT(*) FROM convocatorias c 
                JOIN partido cp ON c.id_partido = cp.id_partido 
                WHERE c.id_jugador_equipo_temporada = jet.id_jugador_equipo_temporada 
                AND cp.id_temporada = :season_id AND c.estado = 'convocado' AND cp.estado = 'finalizado') as partidos_jugados
        FROM evento_partido ep
        JOIN jugador_equipo_temporada jet ON ep.id_jugador_equipo_temporada = jet.id_jugador_equipo_temporada
        JOIN jugador j ON jet.id_jugador = j.id_jugador
        JOIN equipo_temporada et ON jet.id_equipo_temporada = et.id_equipo_temporada
        JOIN equipo e ON et.id_equipo = e.id_equipo
        JOIN partido p ON ep.id_partido = p.id_partido
        WHERE p.id_temporada = :season_id AND ep.tipo_evento = 'gol'
        GROUP BY jet.id_jugador_equipo_temporada, j.id_jugador, j.nombre, j.apellido, j.foto_url, e.nombre, e.escudo_url
        ORDER BY goles DESC";

if ($limit > 0) {
    $sql .= " LIMIT :limit";
}

try {
    $stmt = $conn->prepare($sql);
    $stmt->bindParam(':season_id', $id_temporada);
    if ($limit > 0) {
        $stmt->bindParam(':limit', $limit, PDO::PARAM_INT);
    }
    $stmt->execute();
    $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($result);
} catch(PDOException $e) {
    echo json_encode(["error" => $e->getMessage()]);
}
?>
