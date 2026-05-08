<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['error' => 'Netinkamas metodas']);
    exit;
}

if (!isset($_FILES['image']) || $_FILES['image']['error'] !== 0) {
    echo json_encode(['error' => 'Nepavyko įkelti failo']);
    exit;
}

$file = $_FILES['image'];
$allowedTypes = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
$ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));

if (!in_array($ext, $allowedTypes)) {
    echo json_encode(['error' => 'Leidžiami tik JPG, PNG, GIF, WEBP failai']);
    exit;
}

$uploadDir = '../images/';
if (!is_dir($uploadDir)) mkdir($uploadDir, 0777, true);

$newFileName = 'img_' . time() . '_' . rand(1000, 9999) . '.' . $ext;
$targetPath = $uploadDir . $newFileName;

if (move_uploaded_file($file['tmp_name'], $targetPath)) {
    echo json_encode([
        'success' => true,
        'url' => 'images/' . $newFileName
    ]);
} else {
    echo json_encode(['error' => 'Nepavyko išsaugoti failo']);
}
?>