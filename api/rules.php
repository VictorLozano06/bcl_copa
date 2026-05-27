<?php
require_once 'db.php';

header('Content-Type: application/json; charset=UTF-8');

try {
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
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>
