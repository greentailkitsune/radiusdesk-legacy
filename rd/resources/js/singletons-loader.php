<?php
header('Content-Type: application/javascript; charset=utf-8');
header('Cache-Control: no-cache, must-revalidate');

$lang_map = array(
    '4_4'   => '',      // English
    '23_5'  => '_ua',   // Ukrainian
    '22_6'  => '_ru',   // Russian
    '24_7'  => '_de',   // German
    '25_8'  => '_pl',   // Polish
    '26_9'  => '_fr',   // French
    '27_10' => '_it',   // Italian
    '20_11' => '_es',   // Spanish
    '5_12'  => '_af',   // Afrikaans
);

$suffix = '';

// Check cookie (set by Settings save or DashboardController::settingsSubmit)
if (isset($_COOKIE['rd_language']) && array_key_exists($_COOKIE['rd_language'], $lang_map)) {
    $suffix = $lang_map[$_COOKIE['rd_language']];
}

$base_path = __DIR__ . '/';
$file = $base_path . 'singletons' . $suffix . '.js';
if (!file_exists($file)) {
    $file = $base_path . 'singletons.js';
}

readfile($file);
