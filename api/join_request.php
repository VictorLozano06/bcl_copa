<?php
include 'db.php';

// Manejar POST
$data = json_decode(file_get_contents("php://input"), true);

if (!$data) {
    echo json_encode(["status" => "error", "message" => "No data provided"]);
    exit;
}

$tipo = $data['type']; // 'team' or 'sponsor'

try {
    if ($tipo === 'team') {
        // Tabla: inscripciones (id_inscripcion, nombre_responsable, telefono, nombre_equipo, fecha_registro)
        $stmt = $conn->prepare("INSERT INTO inscripciones (nombre_responsable, telefono, nombre_equipo) VALUES (?, ?, ?)");
        $stmt->execute([
            $data['responsable'],
            $data['telefono'],
            $data['nombre_equipo']
        ]);
    } else {
        // Tabla: solicitud_patrocinio (id_solicitud, nombre_empresa, telefono, correo, fecha_registro)
        $stmt = $conn->prepare("INSERT INTO solicitud_patrocinio (nombre_empresa, telefono, correo) VALUES (?, ?, ?)");
        $stmt->execute([
            $data['empresa'],
            $data['telefono'],
            $data['email']
        ]);
    }

    echo json_encode(["status" => "success", "message" => "Solicitud registrada correctamente"]);
} catch (PDOException $e) {
    echo json_encode(["status" => "error", "message" => "Error en la base de datos: " . $e->getMessage()]);
}
?>
