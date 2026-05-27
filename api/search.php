<?php
include 'db.php';
require_once 'name_normalization.php';

$query = isset($_GET['q']) ? trim($_GET['q']) : '';

if ($query === '') {
    echo json_encode(["results" => []]);
    exit;
}

$normalizedQuery = normalize_search_text($query);

if (mb_strlen($normalizedQuery, 'UTF-8') < 2) {
    echo json_encode(["results" => []]);
    exit;
}

$results = [];

try {
    $teamExpr = build_normalized_sql_expr('nombre');
    $playerNameExpr = build_normalized_sql_expr("CONCAT(nombre, ' ', COALESCE(apellido, ''))");
    $playerFirstExpr = build_normalized_sql_expr('nombre');
    $playerLastExpr = build_normalized_sql_expr('apellido');

    $teamSql = "SELECT id_equipo, nombre, escudo_url
                FROM equipo
                WHERE $teamExpr LIKE :query
                ORDER BY nombre ASC
                LIMIT 5";
    $teamStmt = $conn->prepare($teamSql);
    $teamStmt->execute(['query' => '%' . $normalizedQuery . '%']);

    foreach ($teamStmt->fetchAll(PDO::FETCH_ASSOC) as $team) {
        $results[] = [
            'id' => (int) $team['id_equipo'],
            'type' => 'team',
            'tipo' => 'team',
            'nombre' => $team['nombre'],
            'escudo_url' => $team['escudo_url'],
        ];
    }

    $playerSql = "SELECT id_jugador, nombre, apellido, foto_url
                  FROM jugador
                  WHERE $playerNameExpr LIKE :query
                     OR $playerFirstExpr LIKE :query
                     OR $playerLastExpr LIKE :query
                  ORDER BY nombre ASC, apellido ASC
                  LIMIT 8";
    $playerStmt = $conn->prepare($playerSql);
    $playerStmt->execute(['query' => '%' . $normalizedQuery . '%']);

    foreach ($playerStmt->fetchAll(PDO::FETCH_ASSOC) as $player) {
        $results[] = [
            'id' => (int) $player['id_jugador'],
            'type' => 'player',
            'tipo' => 'player',
            'nombre' => $player['nombre'],
            'apellido' => $player['apellido'],
            'foto_url' => $player['foto_url'],
        ];
    }

    echo json_encode(["results" => $results]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        "error" => "Search error",
        "message" => $e->getMessage()
    ]);
}

