<?php
/**
 * Shared ERP State Synchronization API (MySQL `settings` + Relational Tables)
 * Keeps Hostinger MySQL `students`, `payments`, `attendance`, and `settings` live across all devices.
 * Endpoint: api/state_sync.php
 */

require_once dirname(__DIR__) . "/config/config.php";
require_once dirname(__DIR__) . "/includes/session.php";
require_once dirname(__DIR__) . "/includes/helpers.php";
require_once dirname(__DIR__) . "/includes/auth.php";

$user = getAuthUser();
if (!$user) {
    iesJsonResponse(["success" => false, "message" => "Unauthorized"], 401);
}

$pdo = getDbConnection();
if (!$pdo) {
    iesJsonResponse([
        "success"   => true,
        "mode"      => "client-storage",
        "version"   => 0,
        "updatedAt" => "",
        "state"     => null,
    ]);
}

function iesReadStoredSharedState(PDO $pdo): array
{
    try {
        $stmt = $pdo->prepare("SELECT setting_value, updated_at FROM settings WHERE setting_key = :k LIMIT 1");
        $stmt->execute([":k" => "erp_shared_state"]);
        $row = $stmt->fetch();
        $ver = 0;
        $updatedAt = "";
        $state = null;

        if ($row && !empty($row["setting_value"])) {
            $decoded = json_decode((string)$row["setting_value"], true);
            if (is_array($decoded)) {
                $ver = (int)($decoded["version"] ?? 0);
                $updatedAt = (string)($decoded["updatedAt"] ?? ($row["updated_at"] ?? ""));
                if (isset($decoded["state"]) && is_array($decoded["state"])) {
                    $state = $decoded["state"];
                }
            }
        }

        // Also check relational bump version (updated by fees/attendance endpoints even before full-state push)
        $vStmt = $pdo->prepare("SELECT setting_value FROM settings WHERE setting_key = :k LIMIT 1");
        $vStmt->execute([":k" => "erp_relational_version"]);
        $relVer = (int)$vStmt->fetchColumn();
        if ($relVer > $ver) {
            $ver = $relVer;
        }

        // Overlay live MySQL students dues, payments, and attendance when state snapshot exists
        if (is_array($state) && $relVer > 0) {
            $stuRows = $pdo->query("SELECT id, admission_no, due_amount FROM students")->fetchAll();
            $dueById = [];
            $dueByAdm = [];
            foreach ($stuRows as $sr) {
                $dueById[(int)$sr["id"]] = (float)$sr["due_amount"];
                $admKey = strtolower(trim((string)($sr["admission_no"] ?? "")));
                if ($admKey !== "") {
                    $dueByAdm[$admKey] = (float)$sr["due_amount"];
                }
            }
            if (isset($state["stu"]) && is_array($state["stu"])) {
                foreach ($state["stu"] as &$stu) {
                    $sid = (int)($stu["id"] ?? 0);
                    $admKey = strtolower(trim((string)($stu["adm"] ?? "")));
                    if ($admKey !== "" && array_key_exists($admKey, $dueByAdm)) {
                        $stu["due"] = $dueByAdm[$admKey];
                    } elseif ($sid > 0 && array_key_exists($sid, $dueById)) {
                        $stu["due"] = $dueById[$sid];
                    }
                }
                unset($stu);
            }

            // Overlay live attendance rows from MySQL `attendance` table
            $attRows = $pdo->query("SELECT student_id, att_date, class_name, status FROM attendance ORDER BY att_date DESC LIMIT 2000")->fetchAll();
            if (!empty($attRows)) {
                $state["att"] = isset($state["att"]) && is_array($state["att"]) ? $state["att"] : [];
                foreach ($attRows as $ar) {
                    $k = $ar["att_date"] . "|" . $ar["class_name"];
                    if (!isset($state["att"][$k]) || !is_array($state["att"][$k])) {
                        $state["att"][$k] = [];
                    }
                    $state["att"][$k][(string)$ar["student_id"]] = $ar["status"];
                }
            }

            // Overlay any newer payment rows from MySQL `payments` table
            $payRows = $pdo->query(
                "SELECT p.receipt_no, p.student_id, s.admission_no, s.roll_no, s.name, s.class_name,
                        p.payment_date, p.amount, p.payment_mode, p.collected_by, p.remarks
                 FROM payments p
                 LEFT JOIN students s ON s.id = p.student_id
                 ORDER BY p.id ASC
                 LIMIT 2000"
            )->fetchAll();
            if (!empty($payRows)) {
                $state["pays"] = isset($state["pays"]) && is_array($state["pays"]) ? $state["pays"] : [];
                $existingNos = [];
                foreach ($state["pays"] as $ep) {
                    $existingNos[(string)($ep["no"] ?? "")] = true;
                }
                foreach ($payRows as $pr) {
                    $rnoStr = (string)$pr["receipt_no"];
                    if ($rnoStr !== "" && !isset($existingNos[$rnoStr])) {
                        $state["pays"][] = [
                            "no"   => is_numeric($rnoStr) ? (int)$rnoStr : $rnoStr,
                            "date" => $pr["payment_date"],
                            "id"   => (int)$pr["student_id"],
                            "adm"  => (string)($pr["admission_no"] ?? ""),
                            "roll" => is_numeric($pr["roll_no"] ?? null) ? (int)$pr["roll_no"] : ($pr["roll_no"] ?? ""),
                            "name" => (string)($pr["name"] ?? ""),
                            "cls"  => (string)($pr["class_name"] ?? "1"),
                            "amt"  => (float)$pr["amount"],
                            "mode" => (string)$pr["payment_mode"],
                            "ref"  => (string)($pr["remarks"] ?? ""),
                            "by"   => (string)($pr["collected_by"] ?? "Cashier"),
                        ];
                        $existingNos[$rnoStr] = true;
                    }
                }
            }

            // Overlay live examination marks from MySQL `evaluations` table
            $evalRows = $pdo->query("SELECT student_id, eval_code, subject_name, marks_obtained FROM evaluations ORDER BY id ASC LIMIT 5000")->fetchAll();
            if (!empty($evalRows)) {
                $state["ev"] = isset($state["ev"]) && is_array($state["ev"]) ? $state["ev"] : [];
                $codeMap = ["E1" => 0, "E2" => 1, "E3" => 2, "E4" => 3];
                foreach ($evalRows as $er) {
                    $sidStr = (string)$er["student_id"];
                    $evIdx = $codeMap[$er["eval_code"]] ?? null;
                    $subKey = trim((string)($er["subject_name"] ?? ""));
                    if ($evIdx === null || $subKey === "") continue;
                    if (!isset($state["ev"][$sidStr]) || !is_array($state["ev"][$sidStr])) $state["ev"][$sidStr] = [];
                    if (!isset($state["ev"][$sidStr][$subKey]) || !is_array($state["ev"][$sidStr][$subKey])) {
                        $state["ev"][$sidStr][$subKey] = ["", "", "", ""];
                    }
                    while (count($state["ev"][$sidStr][$subKey]) < 4) $state["ev"][$sidStr][$subKey][] = "";
                    $state["ev"][$sidStr][$subKey][$evIdx] = (float)$er["marks_obtained"];
                }
            }
        }

        $relationalPatch = null;
        if (!is_array($state) && $relVer > 0) {
            $stuRows = $pdo->query("SELECT id, admission_no, due_amount FROM students")->fetchAll();
            $attRows = $pdo->query("SELECT student_id, att_date, class_name, status FROM attendance ORDER BY att_date DESC LIMIT 2000")->fetchAll();
            $payRows = $pdo->query(
                "SELECT p.receipt_no, p.student_id, s.admission_no, s.roll_no, s.name, s.class_name,
                        p.payment_date, p.amount, p.payment_mode, p.collected_by, p.remarks
                 FROM payments p
                 LEFT JOIN students s ON s.id = p.student_id
                 ORDER BY p.id ASC
                 LIMIT 2000"
            )->fetchAll();

            $attMap = [];
            foreach ($attRows as $ar) {
                $k = $ar["att_date"] . "|" . $ar["class_name"];
                $attMap[$k][(string)$ar["student_id"]] = $ar["status"];
            }
            $paysOut = [];
            foreach ($payRows as $pr) {
                $rnoStr = (string)$pr["receipt_no"];
                $paysOut[] = [
                    "no"   => is_numeric($rnoStr) ? (int)$rnoStr : $rnoStr,
                    "date" => $pr["payment_date"],
                    "id"   => (int)$pr["student_id"],
                    "adm"  => (string)($pr["admission_no"] ?? ""),
                    "roll" => is_numeric($pr["roll_no"] ?? null) ? (int)$pr["roll_no"] : ($pr["roll_no"] ?? ""),
                    "name" => (string)($pr["name"] ?? ""),
                    "cls"  => (string)($pr["class_name"] ?? "1"),
                    "amt"  => (float)$pr["amount"],
                    "mode" => (string)$pr["payment_mode"],
                    "ref"  => (string)($pr["remarks"] ?? ""),
                    "by"   => (string)($pr["collected_by"] ?? "Cashier"),
                ];
            }
            $relationalPatch = [
                "stuDues" => $stuRows,
                "att"     => $attMap,
                "pays"    => $paysOut,
            ];
        }

        return [
            "version"         => $ver,
            "updatedAt"       => $updatedAt,
            "state"           => $state,
            "relationalPatch" => $relationalPatch,
        ];
    } catch (Throwable $e) {
        return ["version" => 0, "updatedAt" => "", "state" => null, "relationalPatch" => null];
    }
}

function iesSyncStateToRelationalTables(PDO $pdo, array $state, string $actorUsername): void
{
    // 1. Sync students & dues
    if (!empty($state["stu"]) && is_array($state["stu"])) {
        $upsertStu = $pdo->prepare(
            "INSERT INTO students (id, admission_no, roll_no, name, class_name, section, gender, dob, blood_group, father_name, mother_name, phone, address, adm_type, funding_type, due_amount, status, session_year)
             VALUES (:id, :adm, :roll, :name, :cls, :sec, :gender, :dob, :bg, :father, :mother, :phone, :addr, :admType, :fund, :due, :st, :ay)
             ON DUPLICATE KEY UPDATE
               roll_no = VALUES(roll_no),
               name = VALUES(name),
               class_name = VALUES(class_name),
               section = VALUES(section),
               due_amount = VALUES(due_amount),
               status = VALUES(status)"
        );
        foreach ($state["stu"] as $s) {
            if (!is_array($s) || empty($s["adm"]) || empty($s["name"])) continue;
            $sid = (int)($s["id"] ?? 0);
            if ($sid <= 0) continue;
            $dob = !empty($s["dob"]) && preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)$s["dob"]) ? (string)$s["dob"] : null;
            $status = ($s["status"] ?? "active") === "TC" ? "TC" : "Active";
            $upsertStu->execute([
                ":id"      => $sid,
                ":adm"     => substr(trim((string)$s["adm"]), 0, 32),
                ":roll"    => substr((string)($s["roll"] ?? "1"), 0, 16),
                ":name"    => substr(strtoupper(trim((string)$s["name"])), 0, 120),
                ":cls"     => substr(trim((string)($s["cls"] ?? "1")), 0, 32),
                ":sec"     => substr(trim((string)($s["sec"] ?? "A")), 0, 16),
                ":gender"  => substr((string)($s["gender"] ?? "Male"), 0, 16),
                ":dob"     => $dob,
                ":bg"      => substr((string)($s["bg"] ?? ""), 0, 8),
                ":father"  => substr(strtoupper(trim((string)($s["father"] ?? ""))), 0, 120),
                ":mother"  => substr(strtoupper(trim((string)($s["mother"] ?? ""))), 0, 120),
                ":phone"   => substr(trim((string)($s["phone"] ?? "")), 0, 24),
                ":addr"    => (string)($s["addr"] ?? ""),
                ":admType" => substr((string)($s["admType"] ?? "New"), 0, 32),
                ":fund"    => ($s["fundingType"] ?? "self") === "rte" ? "rte" : "self",
                ":due"     => max(0, (float)($s["due"] ?? 0)),
                ":st"      => $status,
                ":ay"      => defined("IES_ACADEMIC_YEAR") ? IES_ACADEMIC_YEAR : "2026-27",
            ]);
            if (function_exists("iesProvisionUserAccount")) {
                $chkUser = $pdo->prepare("SELECT id FROM users WHERE LOWER(username) = :u LIMIT 1");
                $chkUser->execute([":u" => strtolower(trim((string)$s["adm"]))]);
                if (!$chkUser->fetchColumn()) {
                    iesProvisionUserAccount($pdo, [
                        "username"  => trim((string)$s["adm"]),
                        "password"  => iesFormatDobPassword($dob, "01012010"),
                        "role"      => "Student",
                        "name"      => strtoupper(trim((string)$s["name"])),
                        "dept"      => "Class " . trim((string)($s["cls"] ?? "1")),
                        "phone"     => trim((string)($s["phone"] ?? "")),
                        "studentId" => $sid,
                    ]);
                }
            }
        }
    }

    // 2. Sync attendance rows
    if (!empty($state["att"]) && is_array($state["att"])) {
        $upsertAtt = $pdo->prepare(
            "INSERT INTO attendance (student_id, att_date, class_name, status, marked_by)
             VALUES (:sid, :dt, :cls, :st, :by)
             ON DUPLICATE KEY UPDATE class_name = VALUES(class_name), status = VALUES(status), marked_by = VALUES(marked_by)"
        );
        $checkStu = $pdo->prepare("SELECT id FROM students WHERE id = :id LIMIT 1");
        foreach ($state["att"] as $key => $rec) {
            if (!is_string($key) || strpos($key, "|") === false || !is_array($rec)) continue;
            [$datePart, $clsPart] = explode("|", $key, 2);
            if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $datePart)) continue;
            $clsName = substr(trim($clsPart), 0, 32);
            foreach ($rec as $sidKey => $rawStatus) {
                $sid = (int)$sidKey;
                if ($sid <= 0) continue;
                $st = strtoupper(trim((string)$rawStatus));
                if ($st === "T") $st = "P";
                if (!in_array($st, ["P", "A", "L"], true)) continue;
                $checkStu->execute([":id" => $sid]);
                if ($checkStu->fetchColumn()) {
                    $upsertAtt->execute([
                        ":sid" => $sid,
                        ":dt"  => $datePart,
                        ":cls" => $clsName,
                        ":st"  => $st,
                        ":by"  => substr($actorUsername, 0, 64),
                    ]);
                }
            }
        }
    }

    // 3. Sync payment receipts
    if (!empty($state["pays"]) && is_array($state["pays"])) {
        $upsertPay = $pdo->prepare(
            "INSERT INTO payments (receipt_no, student_id, payment_date, fee_month, amount, payment_mode, collected_by, remarks)
             VALUES (:rno, :sid, :pdate, :fmonth, :amt, :mode, :by, :ref)
             ON DUPLICATE KEY UPDATE amount = VALUES(amount), payment_mode = VALUES(payment_mode), remarks = VALUES(remarks)"
        );
        $checkStu = $pdo->prepare("SELECT id FROM students WHERE id = :id LIMIT 1");
        foreach ($state["pays"] as $p) {
            if (!is_array($p)) continue;
            $rno = trim((string)($p["no"] ?? ""));
            $sid = (int)($p["id"] ?? 0);
            if ($rno === "" || $sid <= 0) continue;
            $checkStu->execute([":id" => $sid]);
            if (!$checkStu->fetchColumn()) continue;
            $pdate = preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)($p["date"] ?? "")) ? (string)$p["date"] : date("Y-m-d");
            $upsertPay->execute([
                ":rno"    => substr($rno, 0, 32),
                ":sid"    => $sid,
                ":pdate"  => $pdate,
                ":fmonth" => date("Y-m", strtotime($pdate)),
                ":amt"    => (float)($p["amt"] ?? 0),
                ":mode"   => substr(trim((string)($p["mode"] ?? "Cash")), 0, 32),
                ":by"     => substr(trim((string)($p["by"] ?? "Cashier")), 0, 64),
                ":ref"    => substr(trim((string)($p["ref"] ?? "")), 0, 255),
            ]);
        }
    }

    // 4. Sync evaluation marks
    if (!empty($state["ev"]) && is_array($state["ev"])) {
        $upsertEval = $pdo->prepare(
            "INSERT INTO evaluations (student_id, session_year, eval_code, subject_name, marks_obtained, max_marks)
             VALUES (:sid, :ay, :code, :sub, :mo, :fm)
             ON DUPLICATE KEY UPDATE marks_obtained = VALUES(marks_obtained), max_marks = VALUES(max_marks)"
        );
        $checkStu = $pdo->prepare("SELECT id FROM students WHERE id = :id LIMIT 1");
        $ay = defined("IES_ACADEMIC_YEAR") ? IES_ACADEMIC_YEAR : "2026-27";
        $scheme = [
            "ENGLISH"     => [50, 50, 50, 50],
            "MATHEMATICS" => [50, 50, 50, 50],
            "BENGALI"     => [50, 50, 50, 50],
            "HINDI"       => [50, 50, 25, 25],
            "G.K"         => [25, 25, 25, 25],
            "DRAWING"     => [25, 25, 25, 50],
            "EVS"         => [50, 50, 50, 50],
        ];
        foreach ($state["ev"] as $sidKey => $subMap) {
            $sid = (int)$sidKey;
            if ($sid <= 0 || !is_array($subMap)) continue;
            $checkStu->execute([":id" => $sid]);
            if (!$checkStu->fetchColumn()) continue;
            foreach ($subMap as $subName => $vals) {
                if (!is_array($vals)) continue;
                $normSub = iesSyncNormalizeSubject((string)$subName);
                if ($normSub === "") continue;
                for ($evIdx = 0; $evIdx < 4; $evIdx++) {
                    if (!isset($vals[$evIdx]) || $vals[$evIdx] === "" || !is_numeric($vals[$evIdx])) continue;
                    $fm = $scheme[$normSub][$evIdx] ?? 50;
                    $mo = max(0.0, min((float)$fm, (float)$vals[$evIdx]));
                    $upsertEval->execute([
                        ":sid"  => $sid,
                        ":ay"   => $ay,
                        ":code" => "E" . ($evIdx + 1),
                        ":sub"  => substr($normSub, 0, 64),
                        ":mo"   => $mo,
                        ":fm"   => $fm,
                    ]);
                }
            }
        }
    }
}

function iesSyncNormalizeSubject(string $subName): string
{
    $raw = strtoupper(trim(preg_replace('/\s+/', ' ', $subName) ?? ''));
    if ($raw === '') return '';
    if (in_array($raw, ["EVS / SCIENCE", "EVS/SCIENCE", "ENVIRONMENTAL STUDIES", "EVS & SCIENCE", "SCIENCE"], true)) {
        return "EVS";
    }
    if (in_array($raw, ["G.K.", "GK", "GENERAL KNOWLEDGE"], true)) {
        return "G.K";
    }
    if (in_array($raw, ["MATH", "MATHS", "MATHEMATICS"], true)) {
        return "MATHEMATICS";
    }
    if (in_array($raw, ["ENG", "ENGLISH"], true)) {
        return "ENGLISH";
    }
    if (in_array($raw, ["BEN", "BENGALI"], true)) {
        return "BENGALI";
    }
    if (in_array($raw, ["HIN", "HINDI"], true)) {
        return "HINDI";
    }
    if (in_array($raw, ["DRW", "DRAWING", "ART", "ART & DRAWING"], true)) {
        return "DRAWING";
    }
    return $raw;
}

function iesNormalizeSyncCutoffTime($raw): string
{
    $str = trim((string)$raw);
    if (preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $str)) {
        return $str;
    }
    return "13:00";
}

function iesResolveTeacherAssignedClassFromState(array $state, array $user): ?string
{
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
    if (!$matchedStaff) return null;
    $tRole = (string)($matchedStaff["teacherRole"] ?? "");
    if ($tRole === "Teacher") return null;
    if ($tRole === "Class Teacher") {
        $assigned = trim((string)($matchedStaff["assignedClass"] ?? ""));
        return $assigned !== "" ? $assigned : null;
    }
    $fid = (int)($matchedStaff["id"] ?? 0);
    $assigned = null;
    foreach ($clsList as $cRow) {
        if (is_array($cRow) && (int)($cRow["teacherId"] ?? 0) === $fid) {
            $cVal = trim((string)($cRow["cls"] ?? ""));
            if ($cVal === "1") return "1";
            if ($assigned === null && $cVal !== "") $assigned = $cVal;
        }
    }
    return $assigned;
}

function iesSanitizeAttendanceWritesForCaller(array $nextState, ?array $existingState, array $user): array
{
    if (!is_array($existingState)) {
        return $nextState;
    }

    $role = (string)($user["role"] ?? "");
    if (!in_array($role, ["SuperAdmin", "Admin"], true) && isset($existingState["superadmin"]) && is_array($existingState["superadmin"])) {
        $nextState["superadmin"] = $existingState["superadmin"];
    }
    if (in_array($role, ["SuperAdmin", "Admin", "Principal"], true)) {
        return $nextState;
    }

    // Preserve authoritative half-day cutoff setting against non-higher-post overrides
    $srvCutoff = iesNormalizeSyncCutoffTime($existingState["cfg"]["attCutoffTime"] ?? "13:00");
    if (!isset($nextState["cfg"]) || !is_array($nextState["cfg"])) {
        $nextState["cfg"] = is_array($existingState["cfg"] ?? null) ? $existingState["cfg"] : [];
    }
    $nextState["cfg"]["attCutoffTime"] = $srvCutoff;

    $srvAtt = (isset($existingState["att"]) && is_array($existingState["att"])) ? $existingState["att"] : [];
    $srvAttMeta = (isset($existingState["attMeta"]) && is_array($existingState["attMeta"])) ? $existingState["attMeta"] : [];
    $incAtt = (isset($nextState["att"]) && is_array($nextState["att"])) ? $nextState["att"] : [];
    $incAttMeta = (isset($nextState["attMeta"]) && is_array($nextState["attMeta"])) ? $nextState["attMeta"] : [];

    // Accounts cannot modify student attendance registers via state_sync
    if ($role === "Accounts") {
        $nextState["att"] = $srvAtt;
        $nextState["attMeta"] = $srvAttMeta;
        return $nextState;
    }

    $todayIst = date("Y-m-d");
    $nowTimeIst = date("H:i");
    $withinWindow = ($nowTimeIst < $srvCutoff);
    $teacherAssignedCls = ($role === "Teacher") ? iesResolveTeacherAssignedClassFromState($existingState, $user) : null;

    $isKeyEditable = static function (string $key) use ($role, $todayIst, $withinWindow, $teacherAssignedCls): bool {
        if (!$withinWindow || strpos($key, "|") === false) {
            return false;
        }
        [$datePart, $clsPart] = explode("|", $key, 2);
        if ($datePart !== $todayIst) {
            return false;
        }
        if ($role === "DataOperator") {
            return trim($clsPart) !== "";
        }
        if ($role === "Teacher") {
            return $teacherAssignedCls !== null && strcasecmp(trim($clsPart), $teacherAssignedCls) === 0;
        }
        return false;
    };

    $mergedAtt = $srvAtt;
    foreach ($incAtt as $k => $rec) {
        if (!is_string($k) || !is_array($rec)) continue;
        if ($isKeyEditable($k)) {
            $mergedAtt[$k] = $rec;
        }
    }

    $mergedAttMeta = $srvAttMeta;
    foreach ($incAttMeta as $k => $meta) {
        if (!is_string($k) || !is_array($meta)) continue;
        if ($isKeyEditable($k)) {
            $mergedAttMeta[$k] = $meta;
        }
    }

    $nextState["att"] = $mergedAtt;
    $nextState["attMeta"] = $mergedAttMeta;

    // Preserve authoritative teacher roles & class-subject assignments against non-higher-post edits
    if (isset($existingState["stf"]) && is_array($existingState["stf"])) {
        $srvStfById = [];
        foreach ($existingState["stf"] as $sf) {
            if (is_array($sf) && isset($sf["id"])) {
                $srvStfById[(int)$sf["id"]] = $sf;
            }
        }
        if (isset($nextState["stf"]) && is_array($nextState["stf"])) {
            foreach ($nextState["stf"] as &$incF) {
                if (!is_array($incF)) continue;
                $fid = (int)($incF["id"] ?? 0);
                if (isset($srvStfById[$fid])) {
                    $srvF = $srvStfById[$fid];
                    if (array_key_exists("teacherRole", $srvF)) $incF["teacherRole"] = $srvF["teacherRole"];
                    if (array_key_exists("assignedClass", $srvF)) $incF["assignedClass"] = $srvF["assignedClass"];
                    if (array_key_exists("assigned", $srvF)) $incF["assigned"] = $srvF["assigned"];
                }
            }
            unset($incF);
        } else {
            $nextState["stf"] = $existingState["stf"];
        }
    }

    // Scope examination marks writes for non-higher-post callers
    $srvEv = (isset($existingState["ev"]) && is_array($existingState["ev"])) ? $existingState["ev"] : [];
    $srvEvMeta = (isset($existingState["evMeta"]) && is_array($existingState["evMeta"])) ? $existingState["evMeta"] : [];
    if ($role === "Accounts") {
        $nextState["ev"] = $srvEv;
        $nextState["evMeta"] = $srvEvMeta;
    } elseif ($role === "Teacher") {
        $teacherPairs = [];
        $stfList = is_array($existingState["stf"] ?? null) ? $existingState["stf"] : [];
        $staffId = (int)($user["staffId"] ?? 0);
        $uname = strtolower(trim((string)($user["username"] ?? "")));
        $uNameRaw = strtolower(trim((string)($user["name"] ?? "")));
        foreach ($stfList as $sf) {
            if (!is_array($sf)) continue;
            $fid = (int)($sf["id"] ?? 0);
            $empCode = strtolower((string)($sf["empCode"] ?? ("IES-EMP-" . str_pad((string)$fid, 3, "0", STR_PAD_LEFT))));
            $fname = strtolower(trim((string)($sf["name"] ?? "")));
            if (($staffId > 0 && $fid === $staffId) || ($uname !== "" && $empCode === $uname) || ($uNameRaw !== "" && $fname !== "" && $fname === $uNameRaw)) {
                if (is_array($sf["assigned"] ?? null)) {
                    foreach ($sf["assigned"] as $pair) {
                        if (!is_array($pair)) continue;
                        $pCls = trim((string)($pair["cls"] ?? ""));
                        $pSub = iesSyncNormalizeSubject((string)($pair["sub"] ?? $pair["subject"] ?? ""));
                        if ($pCls !== "" && $pSub !== "") {
                            $teacherPairs[$pCls . "::" . $pSub] = true;
                        }
                    }
                }
                break;
            }
        }

        $stuClsMap = [];
        foreach (($existingState["stu"] ?? []) as $st) {
            if (is_array($st) && isset($st["id"])) {
                $stuClsMap[(int)$st["id"]] = trim((string)($st["cls"] ?? ""));
            }
        }

        $mergedEv = $srvEv;
        $incEv = (isset($nextState["ev"]) && is_array($nextState["ev"])) ? $nextState["ev"] : [];
        foreach ($incEv as $sidKey => $subMap) {
            $sidInt = (int)$sidKey;
            $stuCls = $stuClsMap[$sidInt] ?? "";
            if ($stuCls === "" || !is_array($subMap)) continue;
            if (!isset($mergedEv[$sidKey]) || !is_array($mergedEv[$sidKey])) {
                $mergedEv[$sidKey] = [];
            }
            foreach ($subMap as $subKey => $vals) {
                $normSub = iesSyncNormalizeSubject((string)$subKey);
                if ($normSub !== "" && isset($teacherPairs[$stuCls . "::" . $normSub])) {
                    $mergedEv[$sidKey][$normSub] = $vals;
                }
            }
        }
        $nextState["ev"] = $mergedEv;

        $mergedEvMeta = $srvEvMeta;
        $incEvMeta = (isset($nextState["evMeta"]) && is_array($nextState["evMeta"])) ? $nextState["evMeta"] : [];
        foreach ($incEvMeta as $mk => $mv) {
            if (!is_string($mk) || strpos($mk, "|") === false || !is_array($mv)) continue;
            [$mSid, $mSub] = explode("|", $mk, 2);
            $stuCls = $stuClsMap[(int)$mSid] ?? "";
            $normSub = iesSyncNormalizeSubject($mSub);
            if ($stuCls !== "" && $normSub !== "" && isset($teacherPairs[$stuCls . "::" . $normSub])) {
                $mergedEvMeta[$mk] = $mv;
            }
        }
        $nextState["evMeta"] = $mergedEvMeta;
    }

    return $nextState;
}

function iesWriteStoredSharedState(PDO $pdo, array $state, array $user): int
{
    $current = iesReadStoredSharedState($pdo);
    $existingState = is_array($current["state"] ?? null) ? $current["state"] : null;
    $sanitizedState = iesSanitizeAttendanceWritesForCaller($state, $existingState, $user);

    $actorUsername = (string)($user["username"] ?? "staff");
    $nowMs = (int)round(microtime(true) * 1000);
    $nextVersion = max($nowMs, ((int)$current["version"]) + 1);
    $updatedAt = gmdate("c");

    $pdo->beginTransaction();
    try {
        try {
            iesSyncStateToRelationalTables($pdo, $sanitizedState, $actorUsername);
        } catch (Throwable $relErr) {
            // Keep settings sync working even if an individual relational table schema lags
        }

        $payload = json_encode([
            "version"   => $nextVersion,
            "updatedAt" => $updatedAt,
            "state"     => $sanitizedState,
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

        $stmt = $pdo->prepare(
            "INSERT INTO settings (setting_key, setting_value)
             VALUES (:k, :v)
             ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)"
        );
        $stmt->execute([":k" => "erp_shared_state", ":v" => $payload]);
        $stmt->execute([":k" => "erp_relational_version", ":v" => (string)$nextVersion]);

        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }

    return $nextVersion;
}

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    if (in_array($user["role"] ?? "", ["Student", "Parent"], true)) {
        iesJsonResponse(["success" => false, "message" => "Only authorized staff/admin accounts can sync shared school state."], 403);
    }

    $input = iesReadJsonInput();
    $nextState = $input["state"] ?? null;
    if (!is_array($nextState) || !isset($nextState["stu"]) || !is_array($nextState["stu"]) || !isset($nextState["cfg"])) {
        iesJsonResponse(["success" => false, "message" => "Invalid ERP state payload."], 400);
    }

    try {
        $version = iesWriteStoredSharedState($pdo, $nextState, $user);
        iesJsonResponse([
            "success"   => true,
            "mode"      => "mysql",
            "version"   => $version,
            "updatedAt" => gmdate("c"),
        ]);
    } catch (Throwable $e) {
        iesJsonResponse(["success" => false, "message" => "Failed to save state to MySQL."], 500);
    }
}

$sinceVer = isset($_GET["since"]) && is_numeric($_GET["since"]) ? (int)$_GET["since"] : 0;
if ($sinceVer > 0) {
    try {
        $vStmt = $pdo->prepare("SELECT setting_value FROM settings WHERE setting_key = :k LIMIT 1");
        $vStmt->execute([":k" => "erp_relational_version"]);
        $relVer = (int)$vStmt->fetchColumn();
        if ($relVer > 0 && $sinceVer === $relVer) {
            iesJsonResponse([
                "success"   => true,
                "mode"      => "mysql",
                "unchanged" => true,
                "version"   => $relVer,
            ]);
        }
    } catch (Throwable $e) {
        // Fall through to full read if version check fails
    }
}

$stored = iesReadStoredSharedState($pdo);
iesJsonResponse([
    "success"         => true,
    "mode"            => "mysql",
    "version"         => $stored["version"],
    "updatedAt"       => $stored["updatedAt"],
    "state"           => $stored["state"],
    "relationalPatch" => $stored["relationalPatch"],
]);
