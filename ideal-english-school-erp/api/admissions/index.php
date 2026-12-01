<?php
/**
 * Admissions & Enquiries API
 * Endpoint: api/admissions/index.php
 */

require_once dirname(__DIR__, 2) . "/config/config.php";
require_once dirname(__DIR__, 2) . "/includes/session.php";
require_once dirname(__DIR__, 2) . "/includes/helpers.php";
require_once dirname(__DIR__, 2) . "/includes/auth.php";

$user = getAuthUser();
if (!$user) {
    iesJsonResponse(["success" => false, "message" => "Unauthorized"], 401);
}

$pdo = getDbConnection();
if (!$pdo) {
    iesJsonResponse([
        "success" => true,
        "mode"    => "client-storage",
        "module"  => "admissions",
        "data"    => [],
    ]);
}

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    try {
        $stmt = $pdo->query("SELECT * FROM admissions ORDER BY id DESC LIMIT 200");
        iesJsonResponse([
            "success" => true,
            "mode"    => "mysql",
            "module"  => "admissions",
            "data"    => $stmt->fetchAll(),
        ]);
    } catch (Throwable $e) {
        iesJsonResponse(["success" => false, "message" => "Query error"], 500);
    }
}

iesJsonResponse(["success" => true, "module" => "admissions", "method" => $_SERVER["REQUEST_METHOD"]]);
