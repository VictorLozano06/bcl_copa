<?php
include 'db.php';

$id_temporada = isset($_GET['id_temporada']) ? intval($_GET['id_temporada']) : 1;

$sql = "SELECT p.*,
        el.nombre as local_nombre, el.escudo_url as local_escudo,
        ev.nombre as visit_nombre, ev.escudo_url as visit_escudo,
        j.numero as jornada_numero,
        r.nombre as ronda_nombre
        FROM partido p
        LEFT JOIN equipo_temporada etl ON p.id_equipo_local = etl.id_equipo_temporada
        LEFT JOIN equipo el ON etl.id_equipo = el.id_equipo
        LEFT JOIN equipo_temporada etv ON p.id_equipo_visitante = etv.id_equipo_temporada
        LEFT JOIN equipo ev ON etv.id_equipo = ev.id_equipo
        LEFT JOIN jornada j ON p.id_jornada = j.id_jornada
        LEFT JOIN ronda r ON p.id_ronda = r.id_ronda
        WHERE p.id_temporada = :id_temporada
        ORDER BY j.numero ASC, r.orden ASC, p.fecha ASC, p.hora ASC";

try {
    $stmt = $conn->prepare($sql);
    $stmt->bindParam(':id_temporada', $id_temporada);
    $stmt->execute();
    $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($result);
} catch(PDOException $e) {
    echo json_encode(["error" => $e->getMessage()]);
}
?>
