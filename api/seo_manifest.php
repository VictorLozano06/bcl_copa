<?php
include 'db.php';
require_once 'name_normalization.php';

if (php_sapi_name() !== 'cli') {
    header('Content-Type: application/json');
}

function seo_slug($text) {
    $normalized = normalize_search_text($text ?? '');
    $slug = preg_replace('/[^a-z0-9]+/u', '-', trim($normalized));
    return trim($slug ?? '', '-');
}

try {
    $site = [
        'base_url' => 'https://www.badajozchampionsleague.com',
        'generated_at' => date('c'),
        'static_routes' => [
            '/',
            '/seasons',
            '/news',
            '/rules',
            '/join',
            '/equipos',
            '/jugadores'
        ]
    ];

    $seasonsStmt = $conn->query("SELECT id_temporada, nombre, ano_inicio, ano_fin, estado FROM temporada ORDER BY ano_fin DESC, ano_inicio DESC");
    $seasons = $seasonsStmt->fetchAll(PDO::FETCH_ASSOC);

    $teamsStmt = $conn->query("SELECT e.id_equipo, e.nombre, e.escudo_url, e.color_principal, COUNT(DISTINCT et.id_temporada) AS total_temporadas
                               FROM equipo e
                               LEFT JOIN equipo_temporada et ON et.id_equipo = e.id_equipo
                               GROUP BY e.id_equipo, e.nombre, e.escudo_url, e.color_principal
                               ORDER BY e.nombre ASC");
    $teams = $teamsStmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($teams as &$team) {
        $team['slug'] = seo_slug($team['nombre']);
        $team['path'] = '/team/' . $team['slug'];
    }

    $playersStmt = $conn->query("SELECT
                                    j.id_jugador,
                                    j.nombre,
                                    j.apellido,
                                    j.posicion,
                                    j.foto_url,
                                    latest_team.equipo_nombre,
                                    latest_team.id_temporada,
                                    latest_team.temporada_nombre
                                 FROM jugador j
                                 LEFT JOIN (
                                    SELECT
                                        jet.id_jugador,
                                        e.nombre as equipo_nombre,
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
                                 ORDER BY j.nombre ASC, j.apellido ASC");
    $players = $playersStmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($players as &$player) {
        $fullName = trim(($player['nombre'] ?? '') . ' ' . ($player['apellido'] ?? ''));
        $player['slug'] = seo_slug($fullName);
        $player['path'] = '/player/' . $player['slug'];
    }

    $newsStmt = $conn->query("SELECT id_noticia, titulo, contenido, imagen_url, created_at FROM noticias ORDER BY created_at DESC");
    $news = $newsStmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($news as &$item) {
        $item['slug'] = seo_slug($item['titulo']);
        $item['path'] = '/news/' . $item['id_noticia'] . '-' . $item['slug'];
    }

    $seasonPages = array_map(function ($season) {
        return [
            'id_temporada' => $season['id_temporada'],
            'nombre' => $season['nombre'],
            'path' => '/season/' . $season['id_temporada'] . '/standings'
        ];
    }, $seasons);

    echo json_encode([
        'site' => $site,
        'seasons' => $seasons,
        'teams' => $teams,
        'players' => $players,
        'news' => $news,
        'season_pages' => $seasonPages
    ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
} catch (Throwable $e) {
    if (php_sapi_name() !== 'cli') {
        http_response_code(500);
    }
    echo json_encode([
        'error' => 'SEO manifest error',
        'message' => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
}
?>
