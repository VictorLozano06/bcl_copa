<?php
include 'db.php';
require_once 'name_normalization.php';

header('Content-Type: application/json');

try {
    $sql = "SELECT
                j.id_jugador,
                j.nombre,
                j.apellido,
                j.posicion,
                j.foto_url,
                latest_team.equipo_nombre,
                latest_team.id_temporada,
                latest_team.temporada_nombre,
                latest_team.escudo_url,
                COALESCE(history_stats.total_temporadas, 0) as total_temporadas
            FROM jugador j
            LEFT JOIN (
                SELECT
                    jet.id_jugador,
                    e.nombre as equipo_nombre,
                    e.escudo_url,
                    t.id_temporada,
                    t.nombre as temporada_nombre,
                    ROW_NUMBER() OVER (
                        PARTITION BY jet.id_jugador
                        ORDER BY t.ano_inicio DESC, t.ano_fin DESC, jet.id_jugador_equipo_temporada DESC
                    ) as row_num
                FROM jugador_equipo_temporada jet
                JOIN equipo_temporada et ON jet.id_equipo_temporada = et.id_equipo_temporada
                JOIN equipo e ON et.id_equipo = e.id_equipo
                JOIN temporada t ON et.id_temporada = t.id_temporada
            ) latest_team ON latest_team.id_jugador = j.id_jugador AND latest_team.row_num = 1
            LEFT JOIN (
                SELECT jet.id_jugador, COUNT(DISTINCT et.id_temporada) as total_temporadas
                FROM jugador_equipo_temporada jet
                JOIN equipo_temporada et ON jet.id_equipo_temporada = et.id_equipo_temporada
                GROUP BY jet.id_jugador
            ) history_stats ON history_stats.id_jugador = j.id_jugador
            ORDER BY j.nombre ASC, j.apellido ASC";

    $stmt = $conn->prepare($sql);
    $stmt->execute();
    $players = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($players as &$player) {
        $player['slug'] = normalize_search_text(trim(($player['nombre'] ?? '') . ' ' . ($player['apellido'] ?? '')));
        $player['slug'] = preg_replace('/[^a-z0-9]+/u', '-', $player['slug']);
        $player['slug'] = trim($player['slug'] ?? '', '-');
    }

    echo json_encode($players, JSON_INVALID_UTF8_SUBSTITUTE);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        'error' => 'Players list error',
        'message' => $e->getMessage()
    ], JSON_INVALID_UTF8_SUBSTITUTE);
}
?>
