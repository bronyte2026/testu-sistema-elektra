<?php
header('Content-Type: text/html; charset=utf-8');

echo "<h2>Testų migracija</h2>";

$testsDir = '../tests';
$testsFile = $testsDir . '/tests.json';

if (!file_exists($testsFile)) {
    die("tests.json nerastas!");
}

$tests = json_decode(file_get_contents($testsFile), true);

$updated = 0;

foreach ($tests as $index => &$test) {
    // Jei testas neturi "questions" masyvo — bandome jį užkrauti iš atskiro failo
    if (empty($test['questions']) && !empty($test['file'])) {
        $testFilePath = $testsDir . '/' . $test['file'];
        
        if (file_exists($testFilePath)) {
            $fullTest = json_decode(file_get_contents($testFilePath), true);
            
            if (!empty($fullTest['questions'])) {
                $test['questions'] = $fullTest['questions'];
                $updated++;
                echo "<p style='color:green'>✓ Atnaujintas: " . htmlspecialchars($test['title']) . "</p>";
            }
        }
    }
}

file_put_contents($testsFile, json_encode($tests, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));

echo "<h3>Migracija baigta! Atnaujinta testų: $updated</h3>";
echo "<a href='../admin.html'>← Grįžti į Admin panelę</a>";
?>