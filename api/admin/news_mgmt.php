<?php
require_once '../admin_check.php';
require_once '../db.php';
header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $id = $_GET['id'] ?? null;
    try {
        if ($id) {
            $stmt = $pdo->prepare("SELECT * FROM noticias WHERE id_noticia = ?");
            $stmt->execute([$id]);
            echo json_encode($stmt->fetch(PDO::FETCH_ASSOC));
        } else {
            $stmt = $pdo->query("SELECT * FROM noticias ORDER BY created_at DESC");
            echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

if ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    $action = $data['action'] ?? '';

    try {
        if ($action === 'create') {
            $sql = "INSERT INTO noticias (titulo, contenido, imagen_url) VALUES (?, ?, ?)";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                $data['titulo'],
                $data['contenido'],
                $data['imagen_url']
            ]);
            echo json_encode(['message' => 'Noticia creada correctamente']);
        }

        if ($action === 'update') {
            $sql = "UPDATE noticias SET titulo = ?, contenido = ?, imagen_url = ? WHERE id_noticia = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                $data['titulo'],
                $data['contenido'],
                $data['imagen_url'],
                $data['id_noticia']
            ]);
            echo json_encode(['message' => 'Noticia actualizada correctamente']);
        }

        if ($action === 'delete') {
            $stmt = $pdo->prepare("DELETE FROM noticias WHERE id_noticia = ?");
            $stmt->execute([$data['id_noticia']]);
            echo json_encode(['message' => 'Noticia eliminada correctamente']);
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Error en la base de datos: ' . $e->getMessage()]);
    }
}
?>
