<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['status' => 'error', 'message' => 'Netinkamas metodas']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$index = $data['index'] ?? null;

if ($index === null) {
    echo json_encode(['status' => 'error', 'message' => 'Nenurodytas indeksas']);
    exit;
}

$testsFile = '../tests/tests.json';

if (!file_exists($testsFile)) {
    echo json_encode(['status' => 'error', 'message' => 'Testų failas nerastas']);
    exit;
}

$tests = json_decode(file_get_contents($testsFile), true) ?? [];

if (isset($tests[$index])) {
    array_splice($tests, $index, 1);
    file_put_contents($testsFile, json_encode($tests, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
    echo json_encode(['status' => 'success', 'message' => 'Testas ištrintas']);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Testas nerastas']);
}
?>