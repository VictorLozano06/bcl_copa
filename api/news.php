<?php
include 'db.php';
require_once 'name_normalization.php';

function news_slug(?string $title, ?int $id = null): string
{
    $base = preg_replace('/[^a-z0-9]+/i', '-', normalize_search_text($title ?? 'noticia'));
    $base = trim($base ?? 'noticia', '-');
    if ($base === '') {
        $base = 'noticia';
    }

    return $id ? $id . '-' . $base : $base;
}

function extract_news_id($rawId): int
{
    if ($rawId === null || $rawId === '') {
        return 0;
    }

    if (is_numeric($rawId)) {
        return intval($rawId);
    }

    if (preg_match('/^(\d+)/', (string) $rawId, $matches)) {
        return intval($matches[1]);
    }

    return 0;
}

function map_news_item(array $item): array
{
    $slug = news_slug($item['titulo'] ?? 'noticia', intval($item['id_noticia'] ?? 0));
    $item['slug'] = $slug;
    $item['path'] = '/news/' . $slug;
    $item['fecha_publicacion'] = $item['created_at'] ?? null;
    $item['contenido_resumen'] = mb_substr(trim(strip_tags($item['contenido'] ?? '')), 0, 180, 'UTF-8');
    return $item;
}

$action = isset($_GET['action']) ? $_GET['action'] : 'list';

try {
    if ($action === 'list') {
        $limit = isset($_GET['limit']) ? intval($_GET['limit']) : 10;
        $sql = "SELECT * FROM noticias ORDER BY created_at DESC LIMIT :limit";
        $stmt = $conn->prepare($sql);
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->execute();
        $news = array_map('map_news_item', $stmt->fetchAll(PDO::FETCH_ASSOC));
        echo json_encode($news, JSON_INVALID_UTF8_SUBSTITUTE);
    } elseif ($action === 'detail') {
        $id = extract_news_id($_GET['id'] ?? null);
        $sql = "SELECT * FROM noticias WHERE id_noticia = :id";
        $stmt = $conn->prepare($sql);
        $stmt->bindValue(':id', $id, PDO::PARAM_INT);
        $stmt->execute();
        $item = $stmt->fetch(PDO::FETCH_ASSOC);
        echo json_encode($item ? map_news_item($item) : null, JSON_INVALID_UTF8_SUBSTITUTE);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()], JSON_INVALID_UTF8_SUBSTITUTE);
}
?>
