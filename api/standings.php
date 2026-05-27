<?php
include 'db.php';

$id_temporada = isset($_GET['id_temporada']) ? intval($_GET['id_temporada']) : 1;

$sql = "SELECT 
            et.id_equipo_temporada,
            e.nombre,
            e.escudo_url,
            e.color_principal,
            COUNT(p.id_partido) as partidos_jugados,
            COALESCE(SUM(CASE 
                WHEN (p.id_equipo_local = et.id_equipo_temporada AND p.goles_local > p.goles_visitante) OR 
                     (p.id_equipo_visitante = et.id_equipo_temporada AND p.goles_visitante > p.goles_local) THEN 1 
                ELSE 0 END), 0) as victorias,
            COALESCE(SUM(CASE WHEN p.goles_local = p.goles_visitante THEN 1 ELSE 0 END), 0) as empates,
            COALESCE(SUM(CASE 
                WHEN (p.id_equipo_local = et.id_equipo_temporada AND p.goles_local < p.goles_visitante) OR 
                     (p.id_equipo_visitante = et.id_equipo_temporada AND p.goles_visitante < p.goles_local) THEN 1 
                ELSE 0 END), 0) as derrotas,
            COALESCE(SUM(CASE WHEN p.id_equipo_local = et.id_equipo_temporada THEN p.goles_local ELSE p.goles_visitante END), 0) as goles_favor,
            COALESCE(SUM(CASE WHEN p.id_equipo_local = et.id_equipo_temporada THEN p.goles_visitante ELSE p.goles_local END), 0) as goles_contra,
            (COALESCE(SUM(CASE WHEN p.id_equipo_local = et.id_equipo_temporada THEN p.goles_local ELSE p.goles_visitante END), 0) - 
             COALESCE(SUM(CASE WHEN p.id_equipo_local = et.id_equipo_temporada THEN p.goles_visitante ELSE p.goles_local END), 0)) as diferencia_goles,
            COALESCE(SUM(CASE 
                WHEN (p.id_equipo_local = et.id_equipo_temporada AND p.goles_local > p.goles_visitante) OR 
                     (p.id_equipo_visitante = et.id_equipo_temporada AND p.goles_visitante > p.goles_local) THEN 3
                WHEN p.goles_local = p.goles_visitante THEN 1
                ELSE 0 END), 0) as puntos
        FROM equipo_temporada et
        JOIN equipo e ON et.id_equipo = e.id_equipo
        LEFT JOIN partido p ON (et.id_equipo_temporada = p.id_equipo_local OR et.id_equipo_temporada = p.id_equipo_visitante)
            AND p.estado = 'finalizado'
        LEFT JOIN fase_torneo f ON p.id_fase = f.id_fase
        WHERE et.id_temporada = :id_temporada
        AND (f.tipo IS NULL OR f.tipo = 'liga')
        GROUP BY et.id_equipo_temporada, e.nombre, e.escudo_url, e.color_principal
        ORDER BY puntos DESC, diferencia_goles DESC, goles_favor DESC
        LIMIT 36";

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
