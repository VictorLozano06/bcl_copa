<?php
include 'db.php';
$stmt = $pdo->query("DESCRIBE noticias");
echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC), JSON_PRETTY_PRINT);
?>
