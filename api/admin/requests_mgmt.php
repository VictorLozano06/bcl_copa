<?php
require_once '../admin_check.php';
include '../db.php';

$action = $_GET['action'] ?? 'list';

try {
    if ($action === 'list') {
        // Obtener inscripciones de equipos
        $stmtTeams = $conn->query("SELECT * FROM inscripciones ORDER BY fecha_registro DESC");
        $teams = $stmtTeams->fetchAll(PDO::FETCH_ASSOC);

        // Obtener solicitudes de patrocinio
        $stmtSponsors = $conn->query("SELECT * FROM solicitud_patrocinio ORDER BY fecha_registro DESC");
        $sponsors = $stmtSponsors->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode([
            'teams' => $teams,
            'sponsors' => $sponsors
        ]);
    } elseif ($action === 'delete_team') {
        $id = $_GET['id'];
        $stmt = $conn->prepare("DELETE FROM inscripciones WHERE id_inscripcion = ?");
        $stmt->execute([$id]);
        echo json_encode(['status' => 'success']);
    } elseif ($action === 'delete_sponsor') {
        $id = $_GET['id'];
        $stmt = $conn->prepare("DELETE FROM solicitud_patrocinio WHERE id_solicitud = ?");
        $stmt->execute([$id]);
        echo json_encode(['status' => 'success']);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>
