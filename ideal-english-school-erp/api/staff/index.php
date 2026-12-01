<?php
/**
 * Staff Directory & Auto-Credential Provisioning API
 * Endpoint: api/staff/index.php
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

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    if (!$pdo) {
        iesJsonResponse([
            "success" => true,
            "mode"    => "client-storage",
            "module"  => "staff",
            "data"    => [],
        ]);
    }
    try {
        if (in_array($user["role"], ["Student", "Parent"], true)) {
            iesJsonResponse(["success" => false, "message" => "Forbidden"], 403);
        }
        if ($user["role"] === "Teacher") {
            $stmt = $pdo->query("SELECT id, emp_code, name, staff_type, designation, department, qualification, phone, dob, joining_date, status FROM staff ORDER BY id ASC LIMIT 200");
        } else {
            $stmt = $pdo->query("SELECT * FROM staff ORDER BY id ASC LIMIT 200");
        }
        iesJsonResponse([
            "success" => true,
            "mode"    => "mysql",
            "module"  => "staff",
            "data"    => $stmt->fetchAll(),
        ]);
    } catch (Throwable $e) {
        iesJsonResponse(["success" => false, "message" => "Query error"], 500);
    }
}

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    if (!in_array($user["role"], ["SuperAdmin", "Admin", "Principal"], true)) {
        iesJsonResponse(["success" => false, "message" => "Forbidden: Administrative privileges required."], 403);
    }

    $input = iesReadJsonInput();
    $name  = strtoupper(trim((string)($input["name"] ?? "")));
    $type  = trim((string)($input["type"] ?? $input["staff_type"] ?? "Teaching"));
    $desig = strtoupper(trim((string)($input["desig"] ?? $input["designation"] ?? "TEACHER")));
    $dob   = trim((string)($input["dob"] ?? ""));

    if ($name === "" || $desig === "") {
        iesJsonResponse(["success" => false, "message" => "Staff name and designation are required."], 400);
    }

    $assignedRole = iesDetermineStaffRole($type, $desig);
    $initialPassword = iesFormatDobPassword($dob, "01011990");

    if (!$pdo) {
        $fallbackId = (int)($input["id"] ?? 1);
        $empCode = iesFormatEmpCode($fallbackId, $input["emp_code"] ?? $input["empCode"] ?? null);
        iesJsonResponse([
            "success"     => true,
            "mode"        => "client-storage",
            "module"      => "staff",
            "credentials" => [
                "username" => $empCode,
                "password" => $initialPassword,
                "role"     => $assignedRole,
            ],
        ]);
    }

    try {
        $pdo->beginTransaction();
        $nextStmt = $pdo->query("SELECT COALESCE(MAX(id), 0) + 1 AS next_id FROM staff");
        $nextId = (int)$nextStmt->fetchColumn();
        $empCode = iesFormatEmpCode($nextId, $input["emp_code"] ?? $input["empCode"] ?? null);

        $stmt = $pdo->prepare(
            "INSERT INTO staff (emp_code, name, staff_type, designation, department, phone, dob, joining_date, basic_salary, allowances, status)
             VALUES (:code, :name, :stype, :desig, :dept, :phone, :dob, :joinDate, :basic, :allow, 'Active')"
        );
        $stmt->execute([
            ":code"     => $empCode,
            ":name"     => $name,
            ":stype"    => $type === "Non-teaching" ? "Non-teaching" : "Teaching",
            ":desig"    => $desig,
            ":dept"     => $type === "Teaching" ? "Academics" : "Administration",
            ":phone"    => trim((string)($input["phone"] ?? "")),
            ":dob"      => $dob !== "" ? $dob : null,
            ":joinDate" => trim((string)($input["join"] ?? date("Y-m-d"))),
            ":basic"    => (float)($input["basic"] ?? 18000),
            ":allow"    => (float)($input["allow"] ?? 0),
        ]);

        $newStaffId = (int)$pdo->lastInsertId();
        iesProvisionUserAccount($pdo, [
            "username" => $empCode,
            "password" => $initialPassword,
            "role"     => $assignedRole,
            "name"     => $name,
            "dept"     => $type === "Teaching" ? "Academics" : "Administration",
            "phone"    => trim((string)($input["phone"] ?? "")),
            "staffId"  => $newStaffId,
        ]);

        $pdo->commit();
        iesJsonResponse([
            "success"     => true,
            "mode"        => "mysql",
            "module"      => "staff",
            "staffId"     => $newStaffId,
            "credentials" => [
                "username" => $empCode,
                "password" => $initialPassword,
                "role"     => $assignedRole,
            ],
        ], 201);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        iesJsonResponse(["success" => false, "message" => "Failed to save staff record."], 500);
    }
}

iesJsonResponse(["success" => true, "module" => "staff", "method" => $_SERVER["REQUEST_METHOD"]]);
