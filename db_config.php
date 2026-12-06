<?php

$localConfig = [];
$localConfigPath = getenv('LOCALAPPDATA') . DIRECTORY_SEPARATOR .
    'ParkingBookingMySQL' . DIRECTORY_SEPARATOR . 'app-config.php';

if (is_file($localConfigPath)) {
    $loadedConfig = require $localConfigPath;
    if (is_array($loadedConfig)) {
        $localConfig = $loadedConfig;
    }
}

$host = getenv('DB_HOST') ?: ($localConfig['host'] ?? '127.0.0.1');
$port = getenv('DB_PORT') ?: ($localConfig['port'] ?? '3306');
$database = getenv('DB_NAME') ?: ($localConfig['database'] ?? 'parking_booking');
$username = getenv('DB_USER') ?: ($localConfig['username'] ?? 'root');
$password = getenv('DB_PASSWORD') ?: ($localConfig['password'] ?? '');

mysqli_report(MYSQLI_REPORT_OFF);
$mysqli = @new mysqli($host, $username, $password, $database, (int) $port);

if ($mysqli->connect_error) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Database connection failed. Check DB_USER and DB_PASSWORD, and confirm the parking_booking database exists.',
    ]);
    exit;
}

if (!$mysqli->set_charset('utf8mb4')) {
    error_log('Could not set the MySQL connection character set: ' . $mysqli->error);
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Could not configure the database connection.',
    ]);
    exit;
}
