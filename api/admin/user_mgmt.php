<?php
require_once __DIR__ . '/../db.php';
header('Content-Type: application/json');

// IMPORTANTE: En producción, aquí deberías validar que quien hace la petición es ADMIN.
// Por ahora, para que puedas trabajar, lo dejamos abierto a la espera de integrar el sistema de sesiones completo.

$method = $_SERVER['REQUEST_METHOD'];

try {
    if ($method === 'GET') {
        // Listar usuarios
        $stmt = $pdo->query("SELECT id, username, email, name, role, id_equipo, created_at FROM users ORDER BY created_at DESC");
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    } 
    elseif ($method === 'POST') {
        // Actualizar rol y equipo
        $data = json_decode(file_get_contents("php://input"));
        
        if (!isset($data->id) || !isset($data->role)) {
            echo json_encode(["success" => false, "message" => "Faltan datos"]);
            exit;
        }

        $id_equipo = isset($data->id_equipo) ? $data->id_equipo : null;

        $stmt = $pdo->prepare("UPDATE users SET role = ?, id_equipo = ? WHERE id = ?");
        $stmt->execute([$data->role, $id_equipo, $data->id]);
        
        echo json_encode(["success" => true, "message" => "Usuario actualizado"]);
    }
    elseif ($method === 'DELETE') {
        // Eliminar usuario
        $id = $_GET['id'] ?? null;
        if (!$id) {
            echo json_encode(["success" => false, "message" => "ID requerido"]);
            exit;
        }

        $stmt = $pdo->prepare("DELETE FROM users WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(["success" => true, "message" => "Usuario eliminado"]);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
}
?>
