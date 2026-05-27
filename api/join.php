<?php
include 'db.php';

// Handle POST request
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    
    // Validate
    if (!isset($data['nombre_completo']) || !isset($data['posicion'])) {
        echo json_encode(["status" => "error", "message" => "Faltan datos requeridos"]);
        exit;
    }

    $id_liga = 1; // Default
    // Mock User ID for guest (In a real app, this comes from Auth)
    // UUID v4 generation for PHP < 8 or sim
    $id_usuario = sprintf( '%04x%04x-%04x-%04x-%04x-%04x%04x%04x',
        mt_rand( 0, 0xffff ), mt_rand( 0, 0xffff ),
        mt_rand( 0, 0xffff ),
        mt_rand( 0, 0x0fff ) | 0x4000,
        mt_rand( 0, 0x3fff ) | 0x8000,
        mt_rand( 0, 0xffff ), mt_rand( 0, 0xffff ), mt_rand( 0, 0xffff )
    );

    $sql = "INSERT INTO jugador_solicitud (id_usuario, id_liga, nombre_completo, posicion, numero_camiseta, estado) 
            VALUES (:uid, :lid, :nombre, :pos, :num, 'pendiente')";
    
    try {
        $stmt = $conn->prepare($sql);
        $stmt->execute([
            ':uid' => $id_usuario,
            ':lid' => $id_liga,
            ':nombre' => $data['nombre_completo'],
            ':pos' => $data['posicion'],
            ':num' => $data['numero_camiseta'] ?? null
        ]);
        echo json_encode(["status" => "success", "message" => "Solicitud enviada correctamente"]);
    } catch(PDOException $e) {
         echo json_encode(["status" => "error", "message" => $e->getMessage()]);
    }
}
?>
