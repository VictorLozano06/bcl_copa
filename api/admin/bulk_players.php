<?php
require_once '../admin_check.php';
require_once '../db.php';
header('Content-Type: application/json');

/**
 * API para Registro Masivo de Jugadores
 * Formato esperado en el texto: "Nombre, Apellido, Posición" (uno por línea)
 */

$data = json_decode(file_get_contents("php://input"), true);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $id_equipo_temporada = $data['id_equipo_temporada'] ?? null;
    $id_temporada = $data['id_temporada'] ?? null;
    $rawText = $data['text'] ?? '';

    if (!$id_equipo_temporada || !$id_temporada || !$rawText) {
        http_response_code(400);
        echo json_encode(['error' => 'Faltan datos requeridos (equipo, temporada o texto)']);
        exit;
    }

    $lines = explode("\n", $rawText);
    $addedCount = 0;
    $errors = [];

    try {
        $pdo->beginTransaction();

        foreach ($lines as $line) {
            $line = trim($line);
            if (empty($line)) continue;

            // Intentar separar por comas
            $parts = array_map('trim', explode(',', $line));
            
            if (count($parts) < 2) {
                $errors[] = "Línea inválida (faltan datos): $line";
                continue;
            }

            $nombre = $parts[0];
            $apellido = $parts[1];
            $posicion = $parts[2] ?? 'Desconocida';

            // 1. Insertar en tabla 'jugador'
            $stmtJ = $pdo->prepare("INSERT INTO jugador (nombre, apellido, posicion) VALUES (?, ?, ?)");
            $stmtJ->execute([$nombre, $apellido, $posicion]);
            $id_jugador = $pdo->lastInsertId();

            // 2. Vincular con 'jugador_equipo_temporada'
            $stmtJET = $pdo->prepare("INSERT INTO jugador_equipo_temporada (id_jugador, id_equipo_temporada) VALUES (?, ?)");
            $stmtJET->execute([$id_jugador, $id_equipo_temporada]);
            $id_jet = $pdo->lastInsertId();

            // 3. Crear fila de estadísticas iniciales
            $stmtStats = $pdo->prepare("INSERT INTO estadisticas_jugador (id_jugador_equipo_temporada, id_temporada) VALUES (?, ?)");
            $stmtStats->execute([$id_jet, $id_temporada]);

            $addedCount++;
        }

        $pdo->commit();
        echo json_encode([
            'message' => "Se han añadido $addedCount jugadores correctamente",
            'errors' => $errors
        ]);

    } catch (PDOException $e) {
        $pdo->rollBack();
        http_response_code(500);
        echo json_encode(['error' => 'Error de base de datos: ' . $e->getMessage()]);
    }
}
?>
