<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['status' => 'error', 'message' => 'Netinkamas metodas']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$index = $data['index'] ?? null;
$test  = $data['test'] ?? null;

if (!$test || empty($test['title'])) {
    echo json_encode(['status' => 'error', 'message' => 'Nėra testo pavadinimo']);
    exit;
}

$testsDir = '../tests';
if (!is_dir($testsDir)) mkdir($testsDir, 0777, true);

$testsFile = $testsDir . '/tests.json';
$tests = file_exists($testsFile) ? json_decode(file_get_contents($testsFile), true) : [];

// Generuojame failo pavadinimą
$safeTitle = preg_replace('/[^A-Za-z0-9]/', '', $test['title']);
$newFileName = 'testas_' . strtolower($safeTitle) . '_' . time() . '.json';

// Jei redaguojame — išlaikome seną failo pavadinimą
if ($index !== null && isset($tests[$index]) && !empty($tests[$index]['file'])) {
    $fileName = $tests[$index]['file'];
} else {
    $fileName = $newFileName;
}

$test['file'] = $fileName;

// Išsaugome atskirą testo failą
file_put_contents($testsDir . '/' . $fileName, json_encode($test, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));

// Atnaujiname tests.json
if ($index !== null && isset($tests[$index])) {
    $tests[$index] = $test;
} else {
    $tests[] = $test;
}

file_put_contents($testsFile, json_encode($tests, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));

echo json_encode([
    'status' => 'success',
    'message' => 'Testas sėkmingai išsaugotas!',
    'file' => $fileName
]);
?>