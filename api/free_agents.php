<?php
include 'db.php';

header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    try {
        $stmt = $pdo->query("SELECT * FROM jugadores_libres WHERE activo = true ORDER BY fecha_publicacion DESC");
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    } catch(PDOException $e) {
        echo json_encode(["error" => $e->getMessage()]);
    }
} 

if ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (empty($data['nombre']) || empty($data['posicion']) || empty($data['contacto'])) {
        echo json_encode(["error" => "Faltan campos obligatorios"]);
        exit;
    }

    try {
        $stmt = $pdo->prepare("INSERT INTO jugadores_libres (nombre, posicion, nivel, descripcion, contacto) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([
            $data['nombre'],
            $data['posicion'],
            $data['nivel'] ?? 'medio',
            $data['descripcion'] ?? '',
            $data['contacto']
        ]);
        echo json_encode(["success" => true, "id" => $pdo->lastInsertId()]);
    } catch(PDOException $e) {
        echo json_encode(["error" => $e->getMessage()]);
    }
}
?>
