<?php
require_once '../admin_check.php';
require_once '../db.php';
header('Content-Type: application/json');

/*
  API para Gestión de Partidos: Eventos y Estadísticas
*/

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $id = $_GET['id'] ?? null;
    if (!$id) {
        http_response_code(400); die(json_encode(['error' => 'ID de partido requerido']));
    }

    // 1. Obtener datos básicos del partido
    $sqlMatch = "
        SELECT p.*, 
               el.nombre as local_nombre, ev.nombre as visit_nombre, 
               el.escudo_url as local_escudo, ev.escudo_url as visit_escudo,
               etl.id_equipo_temporada as local_et_id, etv.id_equipo_temporada as visit_et_id,
               t.nombre as temporada_nombre
        FROM partido p
        JOIN equipo_temporada etl ON p.id_equipo_local = etl.id_equipo_temporada
        JOIN equipo el ON etl.id_equipo = el.id_equipo
        JOIN equipo_temporada etv ON p.id_equipo_visitante = etv.id_equipo_temporada
        JOIN equipo ev ON etv.id_equipo = ev.id_equipo
        JOIN temporada t ON p.id_temporada = t.id_temporada
        WHERE p.id_partido = ?
    ";
    $stmtM = $pdo->prepare($sqlMatch);
    $stmtM->execute([$id]);
    $match = $stmtM->fetch(PDO::FETCH_ASSOC);

    if (!$match) {
        http_response_code(404); die(json_encode(['error' => 'Partido no encontrado']));
    }

    // 2. Obtener plantillas de ambos equipos (para los selectores de jugadores)
    $sqlSquad = "
        SELECT jet.id_jugador_equipo_temporada, j.nombre, j.apellido, j.posicion
        FROM jugador_equipo_temporada jet
        JOIN jugador j ON jet.id_jugador = j.id_jugador
        WHERE jet.id_equipo_temporada = ?
        ORDER BY j.nombre ASC
    ";
    
    $stmtL = $pdo->prepare($sqlSquad);
    $stmtL->execute([$match['local_et_id']]);
    $match['local_squad'] = $stmtL->fetchAll(PDO::FETCH_ASSOC);

    $stmtV = $pdo->prepare($sqlSquad);
    $stmtV->execute([$match['visit_et_id']]);
    $match['visit_squad'] = $stmtV->fetchAll(PDO::FETCH_ASSOC);

    // 3. Obtener eventos del partido
    $sqlEvents = "
        SELECT ep.*, j.nombre, j.apellido, jet.id_equipo_temporada
        FROM evento_partido ep
        LEFT JOIN jugador_equipo_temporada jet ON ep.id_jugador_equipo_temporada = jet.id_jugador_equipo_temporada
        LEFT JOIN jugador j ON jet.id_jugador = j.id_jugador
        WHERE ep.id_partido = ?
        ORDER BY ep.minuto ASC
    ";
    $stmtE = $pdo->prepare($sqlEvents);
    $stmtE->execute([$id]);
    $match['eventos'] = $stmtE->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($match);
    exit;
}

if ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    $action = $data['action'] ?? '';

    if ($action === 'add_event') {
        try {
            $pdo->beginTransaction();

            // 1. Insertar evento
            $sql = "INSERT INTO evento_partido (id_partido, id_jugador_equipo_temporada, minuto, tipo_evento, descripcion) VALUES (?, ?, ?, ?, ?)";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                $data['id_partido'],
                $data['id_jugador_equipo_temporada'] ?: null,
                $data['minuto'] ?: 0,
                $data['tipo_evento'],
                $data['descripcion'] ?? ''
            ]);

            // 2. Si es GOL o AUTOGOL, actualizar marcador del partido
            if ($data['tipo_evento'] === 'gol') {
                $isLocal = $data['es_local']; 
                if ($isLocal) {
                    $pdo->prepare("UPDATE partido SET goles_local = COALESCE(goles_local, 0) + 1 WHERE id_partido = ?")->execute([$data['id_partido']]);
                } else {
                    $pdo->prepare("UPDATE partido SET goles_visitante = COALESCE(goles_visitante, 0) + 1 WHERE id_partido = ?")->execute([$data['id_partido']]);
                }
            } elseif ($data['tipo_evento'] === 'autogol') {
                $isLocal = $data['es_local'];
                // Si el jugador es local y marca autogol, gol para el visitante
                if ($isLocal) {
                    $pdo->prepare("UPDATE partido SET goles_visitante = COALESCE(goles_visitante, 0) + 1 WHERE id_partido = ?")->execute([$data['id_partido']]);
                } else {
                    $pdo->prepare("UPDATE partido SET goles_local = COALESCE(goles_local, 0) + 1 WHERE id_partido = ?")->execute([$data['id_partido']]);
                }
            }

            // 3. Actualizar estadísticas del JUGADOR (acumulativo)
            if ($data['id_jugador_equipo_temporada']) {
                // Necesitamos el id_temporada para la tabla estadisticas_jugador
                $stmtT = $pdo->prepare("SELECT id_temporada FROM partido WHERE id_partido = ?");
                $stmtT->execute([$data['id_partido']]);
                $matchTemp = $stmtT->fetch(PDO::FETCH_ASSOC);
                $seasonId = $matchTemp['id_temporada'];

                $col = '';
                $val = 0;
                if ($data['tipo_evento'] === 'gol') $col = 'goles';
                elseif ($data['tipo_evento'] === 'tarjeta amarilla') $col = 'tarjetas_amarillas';
                elseif ($data['tipo_evento'] === 'tarjeta roja') $col = 'tarjetas_rojas';

                if ($col) {
                    $sqlStats = "INSERT INTO estadisticas_jugador (id_jugador_equipo_temporada, id_temporada, $col) 
                                 VALUES (?, ?, 1) 
                                 ON CONFLICT (id_jugador_equipo_temporada, id_temporada) 
                                 DO UPDATE SET $col = estadisticas_jugador.$col + 1";
                    $pdo->prepare($sqlStats)->execute([$data['id_jugador_equipo_temporada'], $seasonId]);
                }
            }

            $pdo->commit();
            echo json_encode(['message' => 'Evento registrado y estadísticas actualizadas']);
            exit;
        } catch (Exception $e) {
            $pdo->rollBack();
            http_response_code(500);
            echo json_encode(['error' => $e->getMessage()]);
            exit;
        }
    }

    if ($action === 'delete_event') {
        $id_evento = $data['id_evento'];
        try {
            $pdo->beginTransaction();

            // 1. Get Event Details
            $stmt = $pdo->prepare("SELECT ep.*, p.id_equipo_local, p.id_equipo_visitante, jet.id_equipo_temporada 
                                   FROM evento_partido ep 
                                   JOIN partido p ON ep.id_partido = p.id_partido 
                                   LEFT JOIN jugador_equipo_temporada jet ON ep.id_jugador_equipo_temporada = jet.id_jugador_equipo_temporada
                                   WHERE ep.id_evento = ?");
            $stmt->execute([$id_evento]);
            $ev = $stmt->fetch(PDO::FETCH_ASSOC);

            if (!$ev) throw new Exception("Evento no encontrado");

            // 2. Revert Score
            if ($ev['tipo_evento'] === 'gol') {
                if ($ev['id_equipo_temporada'] == $ev['id_equipo_local']) {
                    $pdo->prepare("UPDATE partido SET goles_local = GREATEST(0, COALESCE(goles_local, 1) - 1) WHERE id_partido = ?")->execute([$ev['id_partido']]);
                } else {
                    $pdo->prepare("UPDATE partido SET goles_visitante = GREATEST(0, COALESCE(goles_visitante, 1) - 1) WHERE id_partido = ?")->execute([$ev['id_partido']]);
                }
            } elseif ($ev['tipo_evento'] === 'autogol') {
                // If local player scored autogol, revert visitor goal
                if ($ev['id_equipo_temporada'] == $ev['id_equipo_local']) {
                    $pdo->prepare("UPDATE partido SET goles_visitante = GREATEST(0, COALESCE(goles_visitante, 1) - 1) WHERE id_partido = ?")->execute([$ev['id_partido']]);
                } else {
                    $pdo->prepare("UPDATE partido SET goles_local = GREATEST(0, COALESCE(goles_local, 1) - 1) WHERE id_partido = ?")->execute([$ev['id_partido']]);
                }
            }

            // 3. Revert Player Stats
            if ($ev['id_jugador_equipo_temporada']) {
                $col = '';
                if ($ev['tipo_evento'] === 'gol') $col = 'goles = GREATEST(0, goles - 1)';
                elseif ($ev['tipo_evento'] === 'tarjeta amarilla') $col = 'tarjetas_amarillas = GREATEST(0, tarjetas_amarillas - 1)';
                elseif ($ev['tipo_evento'] === 'tarjeta roja') $col = 'tarjetas_rojas = GREATEST(0, tarjetas_rojas - 1)';

                if ($col) {
                    $pdo->prepare("UPDATE estadisticas_jugador SET $col WHERE id_jugador_equipo_temporada = ?")->execute([$ev['id_jugador_equipo_temporada']]);
                }
            }

            // 4. Delete Event
            $pdo->prepare("DELETE FROM evento_partido WHERE id_evento = ?")->execute([$id_evento]);

            $pdo->commit();
            echo json_encode(['message' => 'Evento eliminado y estadísticas revertidas']);
            exit;
        } catch (Exception $e) {
            $pdo->rollBack();
            http_response_code(500);
            echo json_encode(['error' => $e->getMessage()]);
            exit;
        }
    }

    if ($action === 'forfeit_match') {
        $id = $data['id_partido'];
        $winner = $data['winner']; // 'local' or 'visit'
        
        try {
            $pdo->beginTransaction();
            
            // 1. Check if already finished
            $stmt = $pdo->prepare("SELECT estado FROM partido WHERE id_partido = ?");
            $stmt->execute([$id]);
            $currentData = $stmt->fetch(PDO::FETCH_ASSOC);
            if ($currentData['estado'] === 'finalizado') {
                throw new Exception("El partido ya está finalizado");
            }

            // 2. Set Score
            $gLocal = ($winner === 'local') ? 3 : 0;
            $gVisit = ($winner === 'visit') ? 3 : 0;
            
            $pdo->prepare("UPDATE partido SET goles_local = ?, goles_visitante = ? WHERE id_partido = ?")
                ->execute([$gLocal, $gVisit, $id]);
                
            // 3. Trigger Finish Logic 
            $stmt = $pdo->prepare("SELECT * FROM partido WHERE id_partido = ?");
            $stmt->execute([$id]);
            $m = $stmt->fetch(PDO::FETCH_ASSOC);
            
            $seasonId = $m['id_temporada'];
            
            // Determine result stats
            $resLocal = ['p' => 1, 'v' => 0, 'e' => 0, 'd' => 0, 'pts' => 0, 'gf' => $gLocal, 'gc' => $gVisit];
            $resVisit = ['p' => 1, 'v' => 0, 'e' => 0, 'd' => 0, 'pts' => 0, 'gf' => $gVisit, 'gc' => $gLocal];

            if ($gLocal > $gVisit) {
                $resLocal['v'] = 1; $resLocal['pts'] = 3;
                $resVisit['d'] = 1;
            } else {
                $resVisit['v'] = 1; $resVisit['pts'] = 3;
                $resLocal['d'] = 1;
            } 
            
            $updateStatsQuery = "
                UPDATE estadisticas_equipo 
                SET partidos_jugados = partidos_jugados + ?,
                    victorias = victorias + ?,
                    empates = empates + ?,
                    derrotas = derrotas + ?,
                    goles_favor = goles_favor + ?,
                    goles_contra = goles_contra + ?,
                    diferencia_goles = goles_favor - goles_contra,
                    puntos = puntos + ?
                WHERE id_equipo_temporada = ?
            ";
            
            $insertStatsQuery = "
                INSERT INTO estadisticas_equipo 
                (id_equipo_temporada, id_temporada, partidos_jugados, victorias, empates, derrotas, goles_favor, goles_contra, diferencia_goles, puntos)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ";
            
            // Update Local
            $checkL = $pdo->prepare("SELECT 1 FROM estadisticas_equipo WHERE id_equipo_temporada = ?");
            $checkL->execute([$m['id_equipo_local']]);
            if ($checkL->fetch()) {
                $pdo->prepare($updateStatsQuery)->execute([$resLocal['p'], $resLocal['v'], $resLocal['e'], $resLocal['d'], $resLocal['gf'], $resLocal['gc'], $resLocal['pts'], $m['id_equipo_local']]);
            } else {
                $pdo->prepare($insertStatsQuery)->execute([$m['id_equipo_local'], $seasonId, $resLocal['p'], $resLocal['v'], $resLocal['e'], $resLocal['d'], $resLocal['gf'], $resLocal['gc'], ($resLocal['gf']-$resLocal['gc']), $resLocal['pts']]);
            }
            
            // Update Visit
            $checkV = $pdo->prepare("SELECT 1 FROM estadisticas_equipo WHERE id_equipo_temporada = ?");
            $checkV->execute([$m['id_equipo_visitante']]);
            if ($checkV->fetch()) {
                $pdo->prepare($updateStatsQuery)->execute([$resVisit['p'], $resVisit['v'], $resVisit['e'], $resVisit['d'], $resVisit['gf'], $resVisit['gc'], $resVisit['pts'], $m['id_equipo_visitante']]);
            } else {
                $pdo->prepare($insertStatsQuery)->execute([$m['id_equipo_visitante'], $seasonId, $resVisit['p'], $resVisit['v'], $resVisit['e'], $resVisit['d'], $resVisit['gf'], $resVisit['gc'], ($resVisit['gf']-$resVisit['gc']), $resVisit['pts']]);
            }
            
            // Finalize
            $pdo->prepare("UPDATE partido SET estado = 'finalizado' WHERE id_partido = ?")->execute([$id]);

            $pdo->commit();
            echo json_encode(['message' => 'Partido finalizado por incomparecencia (3-0)']);
            exit;

        } catch (Exception $e) {
            $pdo->rollBack();
            http_response_code(500);
            echo json_encode(['error' => $e->getMessage()]);
            exit;
        }
    }

    if ($action === 'finish_match') {
        $id = $data['id_partido'];
        try {
            $pdo->beginTransaction();

            // 1. Obtener resultado final del partido
            $stmt = $pdo->prepare("SELECT * FROM partido WHERE id_partido = ?");
            $stmt->execute([$id]);
            $m = $stmt->fetch(PDO::FETCH_ASSOC);

            if ($m['estado'] === 'finalizado') {
                throw new Exception("El partido ya está finalizado");
            }

            $gLocal = $m['goles_local'] ?: 0;
            $gVisit = $m['goles_visitante'] ?: 0;
            $seasonId = $m['id_temporada'];

            // 2. Determinar puntos y resultados
            $resLocal = ['p' => 1, 'v' => 0, 'e' => 0, 'd' => 0, 'pts' => 0, 'gf' => $gLocal, 'gc' => $gVisit];
            $resVisit = ['p' => 1, 'v' => 0, 'e' => 0, 'd' => 0, 'pts' => 0, 'gf' => $gVisit, 'gc' => $gLocal];

            if ($gLocal > $gVisit) {
                $resLocal['v'] = 1; $resLocal['pts'] = 3;
                $resVisit['d'] = 1;
            } elseif ($gLocal < $gVisit) {
                $resVisit['v'] = 1; $resVisit['pts'] = 3;
                $resLocal['d'] = 1;
            } else {
                $resLocal['e'] = 1; $resLocal['pts'] = 1;
                $resVisit['e'] = 1; $resVisit['pts'] = 1;
            }

            // 3. Función auxiliar para actualizar o insertar estadísticas de equipo
            $updateStats = function($pdo, $etId, $sId, $res) {
                // Verificar si existe la fila
                $stmt = $pdo->prepare("SELECT id_estadistica_equipo FROM estadisticas_equipo WHERE id_equipo_temporada = ?");
                $stmt->execute([$etId]);
                if ($stmt->fetch()) {
                    $sql = "
                        UPDATE estadisticas_equipo 
                        SET partidos_jugados = partidos_jugados + ?,
                            victorias = victorias + ?,
                            empates = empates + ?,
                            derrotas = derrotas + ?,
                            goles_favor = goles_favor + ?,
                            goles_contra = goles_contra + ?,
                            diferencia_goles = goles_favor - goles_contra,
                            puntos = puntos + ?
                        WHERE id_equipo_temporada = ?
                    ";
                    $pdo->prepare($sql)->execute([
                        $res['p'], $res['v'], $res['e'], $res['d'], $res['gf'], $res['gc'], $res['pts'], $etId
                    ]);
                } else {
                    $sql = "
                        INSERT INTO estadisticas_equipo 
                        (id_equipo_temporada, id_temporada, partidos_jugados, victorias, empates, derrotas, goles_favor, goles_contra, diferencia_goles, puntos)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ";
                    $pdo->prepare($sql)->execute([
                        $etId, $sId, $res['p'], $res['v'], $res['e'], $res['d'], $res['gf'], $res['gc'], $res['gf'] - $res['gc'], $res['pts']
                    ]);
                }
            };

            $updateStats($pdo, $m['id_equipo_local'], $seasonId, $resLocal);
            $updateStats($pdo, $m['id_equipo_visitante'], $seasonId, $resVisit);

            // 4. Marcar partido como finalizado
            $pdo->prepare("UPDATE partido SET estado = 'finalizado' WHERE id_partido = ?")->execute([$id]);

            $pdo->commit();
            echo json_encode(['message' => 'Partido finalizado y clasificación actualizada']);
            exit;
        } catch (Exception $e) {
            $pdo->rollBack();
            http_response_code(500);
            echo json_encode(['error' => $e->getMessage()]);
            exit;
        }
    }

    if ($action === 'update_match_info') {
        try {
            $sql = "UPDATE partido SET fecha = ?, hora = ?, campo = ? WHERE id_partido = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                $data['fecha'],
                $data['hora'],
                $data['campo'],
                $data['id_partido']
            ]);
            echo json_encode(['message' => 'Información del partido actualizada']);
            exit;
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['error' => $e->getMessage()]);
            exit;
        }
    }
}
?>
