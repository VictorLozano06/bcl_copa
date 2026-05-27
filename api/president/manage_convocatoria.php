<?php
// api/president/manage_convocatoria.php
require_once '../president_check.php';
require_once '../db.php';

$method = $_SERVER['REQUEST_METHOD'];
$id_equipo = $_SESSION['id_equipo'];

switch ($method) {
    case 'GET':
        $id_partido = $_GET['id_partido'] ?? null;
        if (!$id_partido) {
            http_response_code(400);
            echo json_encode(["error" => "ID de partido requerido"]);
            exit;
        }

        try {
            // 1. Get the team-season ID for this team in this match's season
            // First, find which side our team is on
            $stmt = $pdo->prepare("SELECT id_equipo_local, id_equipo_visitante, id_temporada FROM partido WHERE id_partido = ?");
            $stmt->execute([$id_partido]);
            $partido = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if (!$partido) {
                 http_response_code(404);
                 echo json_encode(["error" => "Partido no encontrado"]);
                 exit;
            }

            // Find current team's JET ID for this team
            // We need to know which equipo_temporada belongs to our id_equipo
            $stmt = $pdo->prepare("SELECT id_equipo_temporada FROM equipo_temporada WHERE id_equipo = ? AND id_temporada = ?");
            $stmt->execute([$id_equipo, $partido['id_temporada']]);
            $etId = $stmt->fetchColumn();

            if (!$etId) {
                http_response_code(403);
                echo json_encode(["error" => "Tu equipo no participa en esta temporada/partido"]);
                exit;
            }

            // 2. Get all players in this team for this season, joined with convocatoria status
            $sql = "SELECT j.id_jugador, j.nombre, j.apellido, jet.id_jugador_equipo_temporada,
                           c.id_convocatoria, c.estado as convocatoria_estado
                    FROM jugador_equipo_temporada jet
                    JOIN jugador j ON jet.id_jugador = j.id_jugador
                    LEFT JOIN convocatorias c ON jet.id_jugador_equipo_temporada = c.id_jugador_equipo_temporada AND c.id_partido = ?
                    WHERE jet.id_equipo_temporada = ?
                    ORDER BY j.nombre ASC";
            
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$id_partido, $etId]);
            $players = $stmt->fetchAll(PDO::FETCH_ASSOC);

            echo json_encode($players);

        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(["error" => $e->getMessage()]);
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"), true);
        $id_partido = $data['id_partido'] ?? null;
        $players_status = $data['players'] ?? []; // Array of {id_jugador_equipo_temporada, estado}

        if (!$id_partido) {
            http_response_code(400);
            echo json_encode(["error" => "ID de partido requerido"]);
            exit;
        }

        try {
            $pdo->beginTransaction();

            foreach ($players_status as $p) {
                $jetId = $p['id_jugador_equipo_temporada'];
                $estado = $p['estado']; // 'convocado', 'descartado', 'duda', or null/false to remove

                if (!$estado) {
                    // Remove entry
                    $stmt = $pdo->prepare("DELETE FROM convocatorias WHERE id_partido = ? AND id_jugador_equipo_temporada = ?");
                    $stmt->execute([$id_partido, $jetId]);
                } else {
                    // Upsert entry
                    $stmt = $pdo->prepare("INSERT INTO convocatorias (id_partido, id_jugador_equipo_temporada, estado) 
                                           VALUES (?, ?, ?) 
                                           ON DUPLICATE KEY UPDATE estado = VALUES(estado)");
                    $stmt->execute([$id_partido, $jetId, $estado]);
                }
            }

            $pdo->commit();
            echo json_encode(["success" => true, "message" => "Convocatoria actualizada"]);

        } catch (PDOException $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            http_response_code(500);
            echo json_encode(["error" => $e->getMessage()]);
        }
        break;
}
?>
