<?php
require_once '../admin_check.php';
require_once '../db.php';

header('Content-Type: application/json; charset=UTF-8');

$method = $_SERVER['REQUEST_METHOD'];

try {
    if ($method === 'GET') {
        $stmt = $conn->query("SELECT id, titulo, contenido, updated_at FROM championship_rules ORDER BY id ASC LIMIT 1");
        $rule = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$rule) {
            $rule = [
                'id' => null,
                'titulo' => 'Normas del campeonato',
                'contenido' => "Proximamente se publicaran las normas oficiales del campeonato.",
                'updated_at' => null
            ];
        }

        echo json_encode($rule);
        exit;
    }

    if ($method === 'POST') {
        $data = json_decode(file_get_contents('php://input'), true);
        $titulo = trim($data['titulo'] ?? 'Normas del campeonato');
        $contenido = trim($data['contenido'] ?? '');

        $stmt = $conn->query("SELECT id FROM championship_rules ORDER BY id ASC LIMIT 1");
        $existing = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($existing) {
            $update = $conn->prepare("UPDATE championship_rules SET titulo = ?, contenido = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?");
            $update->execute([$titulo, $contenido, $existing['id']]);
            echo json_encode(['message' => 'Normas actualizadas correctamente', 'id' => $existing['id']]);
        } else {
            $insert = $conn->prepare("INSERT INTO championship_rules (titulo, contenido, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)");
            $insert->execute([$titulo, $contenido]);
            echo json_encode(['message' => 'Normas creadas correctamente', 'id' => $conn->lastInsertId()]);
        }
        exit;
    }

    http_response_code(405);
    echo json_encode(['error' => 'Metodo no permitido']);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>
