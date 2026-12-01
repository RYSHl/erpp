<?php
/**
 * Student Directory CRUD & Auto-Credential Provisioning API
 * Endpoint: api/students/index.php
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
            "module"  => "students",
            "data"    => [],
        ]);
    }
    try {
        if (in_array($user["role"], ["Student", "Parent"], true)) {
            $sid = (int)($user["studentId"] ?? 0);
            if ($sid <= 0) {
                iesJsonResponse(["success" => true, "mode" => "mysql", "module" => "students", "data" => []]);
            }
            $stmt = $pdo->prepare("SELECT * FROM students WHERE id = :id LIMIT 1");
            $stmt->execute([":id" => $sid]);
            iesJsonResponse([
                "success" => true,
                "mode"    => "mysql",
                "module"  => "students",
                "data"    => $stmt->fetchAll(),
            ]);
        }

        $stmt = $pdo->query("SELECT * FROM students ORDER BY id DESC LIMIT 500");
        iesJsonResponse([
            "success" => true,
            "mode"    => "mysql",
            "module"  => "students",
            "data"    => $stmt->fetchAll(),
        ]);
    } catch (Throwable $e) {
        iesJsonResponse(["success" => false, "message" => "Query error"], 500);
    }
}

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    if (!in_array($user["role"], ["SuperAdmin", "Admin", "Principal", "DataOperator"], true)) {
        iesJsonResponse(["success" => false, "message" => "Forbidden: Administrative privileges required."], 403);
    }

    $input = iesReadJsonInput();
    $name  = strtoupper(trim((string)($input["name"] ?? "")));
    $adm   = trim((string)($input["adm"] ?? $input["admission_no"] ?? ""));
    $cls   = trim((string)($input["cls"] ?? $input["class_name"] ?? "1"));
    $dob   = trim((string)($input["dob"] ?? ""));

    if ($name === "" || $adm === "") {
        iesJsonResponse(["success" => false, "message" => "Student name and admission number are required."], 400);
    }

    $initialPassword = iesFormatDobPassword($dob, "01012010");
    $credentials = [
        "username" => $adm,
        "password" => $initialPassword,
        "role"     => "Student",
    ];

    if (!$pdo) {
        iesJsonResponse([
            "success"     => true,
            "mode"        => "client-storage",
            "module"      => "students",
            "credentials" => $credentials,
        ]);
    }

    try {
        $pdo->beginTransaction();
        $stmt = $pdo->prepare(
            "INSERT INTO students (admission_no, roll_no, name, class_name, section, gender, dob, blood_group, father_name, mother_name, phone, address, adm_type, funding_type, monthly_fee, due_amount, status, session_year)
             VALUES (:adm, :roll, :name, :cls, :sec, :gender, :dob, :bg, :father, :mother, :phone, :addr, :admType, :fund, :mfee, :due, 'Active', :ay)"
        );
        $stmt->execute([
            ":adm"     => $adm,
            ":roll"    => (string)($input["roll"] ?? "1"),
            ":name"    => $name,
            ":cls"     => $cls,
            ":sec"     => (string)($input["sec"] ?? "A"),
            ":gender"  => (string)($input["gender"] ?? "Male"),
            ":dob"     => $dob !== "" ? $dob : null,
            ":bg"      => (string)($input["bg"] ?? ""),
            ":father"  => strtoupper(trim((string)($input["father"] ?? ""))),
            ":mother"  => strtoupper(trim((string)($input["mother"] ?? ""))),
            ":phone"   => trim((string)($input["phone"] ?? "")),
            ":addr"    => trim((string)($input["addr"] ?? "Dholai Bazar, Cachar, Assam")),
            ":admType" => (string)($input["admType"] ?? "New"),
            ":fund"    => ($input["fundingType"] ?? "self") === "rte" ? "rte" : "self",
            ":mfee"    => (float)($input["monthlyFee"] ?? 0),
            ":due"     => (float)($input["due"] ?? 0),
            ":ay"      => defined("IES_ACADEMIC_YEAR") ? IES_ACADEMIC_YEAR : "2026-27",
        ]);

        $newStudentId = (int)$pdo->lastInsertId();
        iesProvisionUserAccount($pdo, [
            "username"  => $adm,
            "password"  => $initialPassword,
            "role"      => "Student",
            "name"      => $name,
            "dept"      => "Class " . $cls,
            "phone"     => trim((string)($input["phone"] ?? "")),
            "studentId" => $newStudentId,
        ]);

        $pdo->commit();
        iesJsonResponse([
            "success"     => true,
            "mode"        => "mysql",
            "module"      => "students",
            "studentId"   => $newStudentId,
            "credentials" => $credentials,
        ], 201);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        iesJsonResponse(["success" => false, "message" => "Failed to save student record."], 500);
    }
}

iesJsonResponse(["success" => true, "module" => "students", "method" => $_SERVER["REQUEST_METHOD"]]);
