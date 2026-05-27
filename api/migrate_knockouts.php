<?php
include 'db.php';

try {
    $conn->exec("ALTER TABLE partido ADD COLUMN id_emparejamiento INT DEFAULT NULL");
    echo "Columna id_emparejamiento añadida.<br>";
} catch (PDOException $e) {
    echo "Error o ya existe id_emparejamiento: " . $e->getMessage() . "<br>";
}

try {
    $conn->exec("ALTER TABLE partido ADD COLUMN leg_number INT DEFAULT 1");
    echo "Columna leg_number añadida.<br>";
} catch (PDOException $e) {
    echo "Error o ya existe leg_number: " . $e->getMessage() . "<br>";
}

echo "Migración completada.";
?>
