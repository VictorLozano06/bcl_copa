<?php
require_once '../admin_check.php';
require_once '../db.php';
header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $id = $_GET['id'] ?? null;
    if ($id) {
        $stmt = $pdo->prepare("SELECT * FROM patrocinadores WHERE id_patrocinador = ?");
        $stmt->execute([$id]);
        echo json_encode($stmt->fetch(PDO::FETCH_ASSOC));
    } else {
        $stmt = $pdo->query("SELECT * FROM patrocinadores ORDER BY nombre ASC");
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    }
}

if ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    $action = $data['action'] ?? '';

    if ($action === 'create') {
        $sql = "INSERT INTO patrocinadores (nombre, logo_url, enlace_url, activo, ubicacion) VALUES (?, ?, ?, ?, ?)";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            $data['nombre'],
            $data['logo_url'],
            $data['enlace_url'] ?? null,
            $data['activo'] ?? 1,
            $data['ubicacion'] ?? 'sidebar'
        ]);
        echo json_encode(['message' => 'Patrocinador creado correctamente']);
    }

    if ($action === 'update') {
        $sql = "UPDATE patrocinadores SET nombre = ?, logo_url = ?, enlace_url = ?, activo = ?, ubicacion = ? WHERE id_patrocinador = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            $data['nombre'],
            $data['logo_url'],
            $data['enlace_url'],
            $data['activo'],
            $data['ubicacion'],
            $data['id_patrocinador']
        ]);
        echo json_encode(['message' => 'Patrocinador actualizado correctamente']);
    }

    if ($action === 'delete') {
        $stmt = $pdo->prepare("DELETE FROM patrocinadores WHERE id_patrocinador = ?");
        $stmt->execute([$data['id_patrocinador']]);
        echo json_encode(['message' => 'Patrocinador eliminado correctamente']);
    }
}
?>
