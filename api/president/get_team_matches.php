<?php
// api/president/get_team_matches.php
require_once '../president_check.php';
require_once '../db.php';

$id_equipo = $_SESSION['id_equipo'];

// Note: id_equipo in session refers to 'equipo' table. 
// We need to find the 'equipo_temporada' entries for this team in active seasons.
try {
    $sql = "SELECT p.*, 
            el.nombre as local_nombre, ev.nombre as visitante_nombre, 
            el.escudo_url as local_escudo, ev.escudo_url as visitante_escudo,
            j.numero as jornada_numero, t.nombre as temporada_nombre,
            ft.nombre as fase_nombre, r.nombre as ronda_nombre
            FROM partido p
            JOIN equipo_temporada etl ON p.id_equipo_local = etl.id_equipo_temporada
            JOIN equipo_temporada etv ON p.id_equipo_visitante = etv.id_equipo_temporada
            JOIN equipo el ON etl.id_equipo = el.id_equipo
            JOIN equipo ev ON etv.id_equipo = ev.id_equipo
            JOIN temporada t ON p.id_temporada = t.id_temporada
            JOIN fase_torneo ft ON p.id_fase = ft.id_fase
            LEFT JOIN jornada j ON p.id_jornada = j.id_jornada
            LEFT JOIN ronda r ON p.id_ronda = r.id_ronda
            WHERE (etl.id_equipo = ? OR etv.id_equipo = ?)
            AND p.estado != 'finalizado'
            ORDER BY t.id_temporada DESC, ft.id_fase ASC, p.fecha ASC, p.hora ASC";
            
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id_equipo, $id_equipo]);
    $matches = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($matches);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
}
?>
