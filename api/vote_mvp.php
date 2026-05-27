<?php
include 'db.php';

header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["error" => "Método no permitido"]);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$id_partido = isset($input['id_partido']) ? intval($input['id_partido']) : 0;
$id_jet = isset($input['id_jugador_equipo_temporada']) ? intval($input['id_jugador_equipo_temporada']) : 0;
$ip = $_SERVER['REMOTE_ADDR'];

if (!$id_partido || !$id_jet) {
    http_response_code(400);
    echo json_encode(["error" => "Datos incompletos"]);
    exit;
}

try {
    // 1. Verificar si el partido ya terminó (opcional, pero recomendado)
    $stmtP = $pdo->prepare("SELECT estado FROM partido WHERE id_partido = ?");
    $stmtP->execute([$id_partido]);
    $estado = $stmtP->fetchColumn();

    if ($estado !== 'finalizado') {
        echo json_encode(["error" => "Las votaciones se abren cuando termina el partido"]);
        exit;
    }

    // 2. Insertar voto (la base de datos tiene una UNIQUE KEY en id_partido, ip_usuario)
    $stmt = $pdo->prepare("INSERT INTO votos_mvp (id_partido, id_jugador_equipo_temporada, ip_usuario) VALUES (?, ?, ?)");
    $stmt->execute([$id_partido, $id_jet, $ip]);

    echo json_encode(["message" => "Voto registrado correctamente"]);

} catch (PDOException $e) {
    if ($e->getCode() == 23000) { // Duplicate entry
        http_response_code(400);
        echo json_encode(["error" => "Ya has votado en este partido"]);
    } else {
        http_response_code(500);
        echo json_encode(["error" => "Error al votar: " . $e->getMessage()]);
    }
}
?>
