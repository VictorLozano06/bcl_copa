<?php
require_once 'db.php';
header('Content-Type: text/plain');

try {
    $stmt = $pdo->query("DESCRIBE jugador");
    $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
    print_r($columns);
    
    // Check if FK exists
    $stmt = $pdo->query("SELECT CONSTRAINT_NAME, TABLE_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME 
    FROM information_schema.KEY_COLUMN_USAGE 
    WHERE TABLE_SCHEMA = 'BCL' AND TABLE_NAME = 'jugador' AND REFERENCED_TABLE_NAME IS NOT NULL");
    
    print_r($stmt->fetchAll(PDO::FETCH_ASSOC));

} catch (PDOException $e) {
    echo $e->getMessage();
}
?>
