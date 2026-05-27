<?php
// api/upload.php
require_once __DIR__ . '/db.php';
header('Content-Type: application/json');

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

// Basic security: check for file
if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode(['error' => 'No se subió ninguna imagen o hubo un error.']);
    exit;
}

// Allowed folders to prevent path traversal
$allowed_folders = ['equipos', 'jugadores', 'noticias', 'patrocinadores'];
$folder = $_POST['type'] ?? 'generico';

if (!in_array($folder, $allowed_folders)) {
    $folder = 'generico';
}

$file = $_FILES['image'];
$extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));

// Allow only images
$allowed_extensions = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
if (!in_array($extension, $allowed_extensions)) {
    http_response_code(400);
    echo json_encode(['error' => 'Formato de imagen no permitido. Solo JPG, PNG, GIF, WEBP.']);
    exit;
}

// Verify MIME type
$finfo = finfo_open(FILEINFO_MIME_TYPE);
$mime = finfo_file($finfo, $file['tmp_name']);
finfo_close($finfo);

$allowed_mimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
if (!in_array($mime, $allowed_mimes)) {
    http_response_code(400);
    echo json_encode(['error' => 'Archivo no es una imagen válida.']);
    exit;
}

// Create directory if it doesn't exist
$upload_dir = __DIR__ . '/uploads/' . $folder . '/';
if (!is_dir($upload_dir)) {
    mkdir($upload_dir, 0755, true);
}

// Generate unique filename
$new_filename = uniqid($folder . '_') . '.' . $extension;
$destination = $upload_dir . $new_filename;

// Move file
if (move_uploaded_file($file['tmp_name'], $destination)) {
    // Return the URL relative to the site root
    // For local dev it's /api/uploads/...
    // Note: ensure the frontend knows this is an absolute path.
    $url = '/api/uploads/' . $folder . '/' . $new_filename;
    
    echo json_encode([
        'success' => true,
        'url' => $url,
        'message' => 'Imagen subida correctamente.'
    ]);
} else {
    http_response_code(500);
    echo json_encode(['error' => 'Hubo un problema al guardar la imagen en el servidor.']);
}
?>
