<?php
include 'db.php';

$season_id = isset($_GET['season_id']) ? intval($_GET['season_id']) : 0;

if ($season_id > 0) {
    $sql = "SELECT e.*, et.id_equipo_temporada 
            FROM equipo e
            JOIN equipo_temporada et ON e.id_equipo = et.id_equipo
            WHERE et.id_temporada = :season_id
            ORDER BY e.nombre ASC";
} else {
    $sql = "SELECT * FROM equipo ORDER BY nombre ASC";
}

try {
    $stmt = $conn->prepare($sql);
    
    if ($season_id > 0) {
        $stmt->bindParam(':season_id', $season_id, PDO::PARAM_INT);
    }
    
    $stmt->execute();
    $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($result);
} catch(PDOException $e) {
    echo json_encode(["error" => $e->getMessage()]);
}
?>
