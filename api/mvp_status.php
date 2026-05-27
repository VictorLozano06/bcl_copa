<?php
include_once __DIR__ . '/db.php';

$id_partido = isset($_GET['id_partido']) ? intval($_GET['id_partido']) : 0;

if (!$id_partido) {
    http_response_code(400);
    echo json_encode(["error" => "ID de partido inválico"]);
    exit;
}

try {
    // 1. Obtener todos los jugadores de ambos equipos en este partido
    // Buscamos el id_equipo_local y visitante del partido
    $stmtP = $pdo->prepare("SELECT id_equipo_local, id_equipo_visitante FROM partido WHERE id_partido = ?");
    $stmtP->execute([$id_partido]);
    $partido = $stmtP->fetch(PDO::FETCH_ASSOC);

    if (!$partido) {
        http_response_code(404);
        echo json_encode(["error" => "Partido no encontrado"]);
        exit;
    }

    $id_local = $partido['id_equipo_local'];
    $id_visitante = $partido['id_equipo_visitante'];

    // Obtenemos los jugadores de ambos equipos_temporada
    // Nota: Usamos la tabla jugador_equipo_temporada vinculada a et
    $sql = "SELECT jet.id_jugador_equipo_temporada, j.nombre, j.apellido, e.nombre as equipo_nombre
            FROM jugador_equipo_temporada jet
            JOIN jugador j ON jet.id_jugador = j.id_jugador
            JOIN equipo_temporada et ON jet.id_equipo_temporada = et.id_equipo_temporada
            JOIN equipo e ON et.id_equipo = e.id_equipo
            WHERE jet.id_equipo_temporada IN (?, ?)
            ORDER BY e.nombre, j.nombre";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id_local, $id_visitante]);
    $players = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // 2. Obtener resultados actuales de votación
    $sqlVotes = "SELECT id_jugador_equipo_temporada, COUNT(*) as votos 
                  FROM votos_mvp 
                  WHERE id_partido = ? 
                  GROUP BY id_jugador_equipo_temporada";
    $stmtV = $pdo->prepare($sqlVotes);
    $stmtV->execute([$id_partido]);
    $votes = $stmtV->fetchAll(PDO::FETCH_KEY_PAIR);

    // 3. Verificar si el usuario actual ya ha votado (usando IP para local)
    $ip = $_SERVER['REMOTE_ADDR'];
    $stmtCheck = $pdo->prepare("SELECT id_jugador_equipo_temporada FROM votos_mvp WHERE id_partido = ? AND ip_usuario = ?");
    $stmtCheck->execute([$id_partido, $ip]);
    $votedFor = $stmtCheck->fetchColumn();

    echo json_encode([
        "players" => $players,
        "votes" => $votes,
        "userVotedFor" => $votedFor ? (int)$votedFor : null
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
?>
