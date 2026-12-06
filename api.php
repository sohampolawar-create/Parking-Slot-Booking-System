<?php
header("Content-Type: application/json");


$host = "127.0.0.1";
$port = 3306;           
$db   = "parking_db";
$user = "root";
$pass = "Soham@5151";              
$debug = true;          


function respond($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data);
    exit;
}

try {
    $pdo = new PDO(
        "mysql:host=$host;port=$port;dbname=$db;charset=utf8mb4",
        $user,
        $pass,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]
    );
} catch (PDOException $e) {
    respond([
        "success" => false,
        "message" => $debug ? $e->getMessage() : "Database connection failed."
    ], 500);
}

$method = $_SERVER["REQUEST_METHOD"];
$input  = json_decode(file_get_contents("php://input"), true) ?? [];

try {
    if ($method === "GET") {
        $rows = $pdo->query("SELECT * FROM bookings ORDER BY id")->fetchAll();
        respond(["success" => true, "bookings" => $rows]);
    }

    if ($method === "POST") {
        $slot  = trim($input["slot_name"] ?? "");
        $name  = trim($input["customer_name"] ?? "");
        $car   = trim($input["car_number"] ?? "");
        $hours = (int)($input["hours"] ?? 0);

        if (!preg_match('/^S\d{1,2}$/', $slot) || $name === "" || $car === "" || $hours < 1) {
            respond(["success" => false, "message" => "Invalid booking details."], 400);
        }
        if (in_array($slot, ["S3", "S7", "S11"])) {
            respond(["success" => false, "message" => "This slot is unavailable."], 400);
        }

        try {
            $stmt = $pdo->prepare(
                "INSERT INTO bookings (slot_name, customer_name, car_number, hours, amount)
                 VALUES (?, ?, ?, ?, ?)"
            );
            $stmt->execute([$slot, $name, $car, $hours, $hours * 20]);
            respond(["success" => true, "id" => $pdo->lastInsertId()]);
        } catch (PDOException $e) {
            if ($e->getCode() == 23000) {
                respond(["success" => false, "message" => "This slot is already booked."], 409);
            }
            throw $e;
        }
    }

    if ($method === "DELETE") {
        $stmt = $pdo->prepare("DELETE FROM bookings WHERE id = ?");
        $stmt->execute([(int)($input["id"] ?? 0)]);
        respond(["success" => true]);
    }

    respond(["success" => false, "message" => "Method not allowed."], 405);

} catch (PDOException $e) {
    respond([
        "success" => false,
        "message" => $debug ? $e->getMessage() : "Database error."
    ], 500);
}