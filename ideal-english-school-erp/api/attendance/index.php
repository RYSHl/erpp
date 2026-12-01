<?php
/**
 * Daily Student Attendance API (MySQL + Shared State Sync)
 * Endpoint: api/attendance/index.php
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
        "module"  => "attendance",
        "data"    => [],
    ]);
}

function iesNormalizeCutoffTime($raw): string
{
    $str = trim((string)$raw);
    if (preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $str)) {
        return $str;
    }
    return "13:00";
}

function iesFormatCutoffTime12h(string $hhmm): string
{
    $norm = iesNormalizeCutoffTime($hhmm);
    [$hhStr, $mmStr] = explode(":", $norm, 2);
    $hh = (int)$hhStr;
    $suffix = $hh >= 12 ? "PM" : "AM";
    $h12 = $hh % 12;
    if ($h12 === 0) $h12 = 12;
    return "{$h12}:{$mmStr} {$suffix}";
}

function iesReadAttendancePolicyContext(PDO $pdo): array
{
    $cutoffTime = "13:00";
    try {
        $stmt = $pdo->prepare("SELECT setting_value FROM settings WHERE setting_key = :k LIMIT 1");
        $stmt->execute([":k" => "erp_shared_state"]);
        $raw = $stmt->fetchColumn();
        if ($raw) {
            $decoded = json_decode((string)$raw, true);
            $state = (is_array($decoded) && isset($decoded["state"]) && is_array($decoded["state"])) ? $decoded["state"] : null;
            if ($state && isset($state["cfg"]) && is_array($state["cfg"])) {
                $cutoffTime = iesNormalizeCutoffTime($state["cfg"]["attCutoffTime"] ?? "13:00");
            }
        }
    } catch (Throwable $e) {
        $cutoffTime = "13:00";
    }
    return [
        "cutoffTime"  => $cutoffTime,
        "cutoffLabel" => iesFormatCutoffTime12h($cutoffTime),
        "todayStr"    => date("Y-m-d"),
        "nowTimeStr"  => date("H:i"),
    ];
}

function iesSyncAttendanceToSharedSettings(
    PDO $pdo,
    string $key,
    array $cleanRecords,
    array $user,
    string $attDate,
    string $clsName
): int {
    $nowMs = (int)round(microtime(true) * 1000);
    $nextVer = $nowMs;
    try {
        $vStmt = $pdo->prepare("SELECT setting_value FROM settings WHERE setting_key = :k LIMIT 1");
        $vStmt->execute([":k" => "erp_relational_version"]);
        $curVer = (int)$vStmt->fetchColumn();
        $nextVer = max($nowMs, $curVer + 1);

        $upVer = $pdo->prepare(
            "INSERT INTO settings (setting_key, setting_value) VALUES (:k, :v)
             ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)"
        );
        $upVer->execute([":k" => "erp_relational_version", ":v" => (string)$nextVer]);

        $stmt = $pdo->prepare("SELECT setting_value FROM settings WHERE setting_key = :k LIMIT 1");
        $stmt->execute([":k" => "erp_shared_state"]);
        $row = $stmt->fetch();
        if (!$row || empty($row["setting_value"])) {
            return $nextVer;
        }
        $decoded = json_decode((string)$row["setting_value"], true);
        if (!is_array($decoded) || !isset($decoded["state"]) || !is_array($decoded["state"])) {
            return $nextVer;
        }
        $state = $decoded["state"];
        $state["att"] = isset($state["att"]) && is_array($state["att"]) ? $state["att"] : [];
        $state["att"][$key] = $cleanRecords;

        $state["attMeta"] = isset($state["attMeta"]) && is_array($state["attMeta"]) ? $state["attMeta"] : [];
        $prevMeta = (isset($state["attMeta"][$key]) && is_array($state["attMeta"][$key])) ? $state["attMeta"][$key] : [];
        $actorName = substr(trim((string)($user["name"] ?? $user["username"] ?? $user["role"] ?? "Staff")), 0, 80);
        $actorRole = substr(trim((string)($user["role"] ?? "Teacher")), 0, 32);
        $nowStamp = date("Y-m-d h:i A") . " IST";
        $state["attMeta"][$key] = [
            "markedBy"       => !empty($prevMeta["markedBy"]) ? (string)$prevMeta["markedBy"] : $actorName,
            "markedRole"     => !empty($prevMeta["markedRole"]) ? (string)$prevMeta["markedRole"] : $actorRole,
            "markedAt"       => !empty($prevMeta["markedAt"]) ? (string)$prevMeta["markedAt"] : $nowStamp,
            "lastEditedBy"   => $actorName,
            "lastEditedRole" => $actorRole,
            "lastEditedAt"   => $nowStamp,
            "date"           => $attDate,
            "cls"            => $clsName,
            "count"          => count($cleanRecords),
        ];

        $nextVer = max($nextVer, ((int)($decoded["version"] ?? 0)) + 1);
        $payload = json_encode([
            "version"   => $nextVer,
            "updatedAt" => gmdate("c"),
            "state"     => $state,
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

        $up = $pdo->prepare("UPDATE settings SET setting_value = :v WHERE setting_key = :k");
        $up->execute([":v" => $payload, ":k" => "erp_shared_state"]);
        $upVer->execute([":k" => "erp_relational_version", ":v" => (string)$nextVer]);
    } catch (Throwable $e) {
        // Non-fatal if shared state snapshot has not been initialized yet
    }
    return $nextVer;
}

function iesVerifyTeacherClassAttendanceAccess(PDO $pdo, array $user, string $targetCls): ?string
{
    if (($user["role"] ?? "") !== "Teacher") {
        return null;
    }
    try {
        $stmt = $pdo->prepare("SELECT setting_value FROM settings WHERE setting_key = :k LIMIT 1");
        $stmt->execute([":k" => "erp_shared_state"]);
        $raw = $stmt->fetchColumn();
        if (!$raw) {
            return null;
        }
        $decoded = json_decode((string)$raw, true);
        $state = (is_array($decoded) && isset($decoded["state"]) && is_array($decoded["state"])) ? $decoded["state"] : null;
        if (!$state) {
            return null;
        }

        $stfList = is_array($state["stf"] ?? null) ? $state["stf"] : [];
        $clsList = is_array($state["clsData"] ?? null) ? $state["clsData"] : [];
        $staffId = (int)($user["staffId"] ?? 0);
        $uname = strtolower(trim((string)($user["username"] ?? "")));
        $uNameRaw = strtolower(trim((string)($user["name"] ?? "")));

        $matchedStaff = null;
        foreach ($stfList as $f) {
            if (!is_array($f)) continue;
            $fid = (int)($f["id"] ?? 0);
            $empCode = strtolower((string)($f["empCode"] ?? ("IES-EMP-" . str_pad((string)$fid, 3, "0", STR_PAD_LEFT))));
            $fname = strtolower(trim((string)($f["name"] ?? "")));
            if (($staffId > 0 && $fid === $staffId) || ($uname !== "" && $empCode === $uname) || ($uNameRaw !== "" && $fname !== "" && $fname === $uNameRaw)) {
                $matchedStaff = $f;
                break;
            }
        }

        if (!$matchedStaff) {
            return "Forbidden: Only designated Class Teachers can mark student attendance.";
        }

        $tRole = (string)($matchedStaff["teacherRole"] ?? "");
        if ($tRole === "Teacher") {
            return "Forbidden: Subject Teachers cannot mark morning student attendance.";
        }

        $assignedCls = null;
        if ($tRole === "Class Teacher") {
            $assignedCls = trim((string)($matchedStaff["assignedClass"] ?? ""));
        } else {
            $fid = (int)($matchedStaff["id"] ?? 0);
            foreach ($clsList as $cRow) {
                if (is_array($cRow) && (int)($cRow["teacherId"] ?? 0) === $fid) {
                    $assignedCls = trim((string)($cRow["cls"] ?? ""));
                    if ($assignedCls === "1") break;
                }
            }
        }

        if ($assignedCls === null || $assignedCls === "") {
            return "Forbidden: You are not assigned as Class Teacher for any class.";
        }
        if (strcasecmp($assignedCls, trim($targetCls)) !== 0) {
            return "Forbidden: Class Teacher access is restricted to Class {$assignedCls} only.";
        }
    } catch (Throwable $e) {
        return null;
    }
    return null;
}

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $role = (string)($user["role"] ?? "");
    if (!in_array($role, ["SuperAdmin", "Admin", "Principal", "DataOperator", "Teacher"], true)) {
        iesJsonResponse(["success" => false, "message" => "Forbidden: Attendance marking privileges required."], 403);
    }

    $input = iesReadJsonInput();
    $key = trim((string)($input["key"] ?? ""));
    $rawRecords = $input["records"] ?? null;

    if ($key === "" || strpos($key, "|") === false || !is_array($rawRecords)) {
        iesJsonResponse(["success" => false, "message" => "Invalid attendance payload."], 400);
    }

    [$datePart, $clsPart] = explode("|", $key, 2);
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $datePart)) {
        iesJsonResponse(["success" => false, "message" => "Invalid attendance date in register key."], 400);
    }
    $attDate = $datePart;
    $clsName = substr(trim((string)($input["cls"] ?? $clsPart)), 0, 32);
    if ($clsName === "") {
        iesJsonResponse(["success" => false, "message" => "Invalid class in attendance payload."], 400);
    }
    $canonicalKey = $attDate . "|" . $clsName;
    $markedBy = substr(trim((string)($user["username"] ?? "Teacher")), 0, 64);

    $teacherAccessError = iesVerifyTeacherClassAttendanceAccess($pdo, $user, $clsName);
    if ($teacherAccessError !== null) {
        iesJsonResponse(["success" => false, "message" => $teacherAccessError], 403);
    }

    $isHigherPost = in_array($role, ["SuperAdmin", "Admin", "Principal"], true);
    if (!$isHigherPost) {
        $policy = iesReadAttendancePolicyContext($pdo);
        if ($attDate !== $policy["todayStr"]) {
            iesJsonResponse([
                "success" => false,
                "message" => "Forbidden: Previous and future day attendance records are locked. Only Admin or Principal can adjust other dates.",
            ], 403);
        }
        if ($policy["nowTimeStr"] >= $policy["cutoffTime"]) {
            iesJsonResponse([
                "success" => false,
                "message" => "Forbidden: Half-day edit window closed at {$policy['cutoffLabel']}. Today's register is saved & locked; ask Admin or Principal to adjust.",
            ], 403);
        }
    }

    $cleanRecords = [];
    foreach ($rawRecords as $sidKey => $val) {
        $sid = (int)$sidKey;
        if ($sid <= 0) continue;
        $status = strtoupper(trim((string)$val));
        if ($status === "T") $status = "P"; // Normalize legacy Late to Present
        if (in_array($status, ["P", "A", "L"], true)) {
            $cleanRecords[(string)$sid] = $status;
        }
    }

    try {
        $pdo->beginTransaction();
        $upsert = $pdo->prepare(
            "INSERT INTO attendance (student_id, att_date, class_name, status, marked_by)
             VALUES (:sid, :dt, :cls, :st, :by)
             ON DUPLICATE KEY UPDATE class_name = VALUES(class_name), status = VALUES(status), marked_by = VALUES(marked_by)"
        );
        $checkStu = $pdo->prepare("SELECT id FROM students WHERE id = :sid LIMIT 1");

        foreach ($cleanRecords as $sidStr => $status) {
            $sid = (int)$sidStr;
            $checkStu->execute([":sid" => $sid]);
            if ($checkStu->fetchColumn()) {
                $upsert->execute([
                    ":sid" => $sid,
                    ":dt"  => $attDate,
                    ":cls" => $clsName,
                    ":st"  => $status,
                    ":by"  => $markedBy,
                ]);
            }
        }

        $ver = iesSyncAttendanceToSharedSettings($pdo, $canonicalKey, $cleanRecords, $user, $attDate, $clsName);
        $pdo->commit();
        iesJsonResponse(["success" => true, "mode" => "mysql", "module" => "attendance", "version" => $ver]);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        iesJsonResponse(["success" => false, "message" => "Failed to save attendance in MySQL."], 500);
    }
}

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    try {
        if (in_array($user["role"] ?? "", ["Student", "Parent"], true)) {
            $sid = (int)($user["studentId"] ?? 0);
            if ($sid <= 0) {
                iesJsonResponse(["success" => true, "mode" => "mysql", "module" => "attendance", "data" => []]);
            }
            $stmt = $pdo->prepare("SELECT * FROM attendance WHERE student_id = :sid ORDER BY att_date DESC LIMIT 200");
            $stmt->execute([":sid" => $sid]);
            iesJsonResponse([
                "success" => true,
                "mode"    => "mysql",
                "module"  => "attendance",
                "data"    => $stmt->fetchAll(),
            ]);
        }

        $stmt = $pdo->query("SELECT * FROM attendance ORDER BY id DESC LIMIT 500");
        iesJsonResponse([
            "success" => true,
            "mode"    => "mysql",
            "module"  => "attendance",
            "data"    => $stmt->fetchAll(),
        ]);
    } catch (Throwable $e) {
        iesJsonResponse(["success" => false, "message" => "Query error"], 500);
    }
}

iesJsonResponse(["success" => true, "module" => "attendance", "method" => $_SERVER["REQUEST_METHOD"]]);
