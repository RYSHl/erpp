<?php
/**
 * 4-Examination Marks & Results API
 * Exams: E1 (1ST UNIT TEST), E2 (HALF YEARLY), E3 (2ND UNIT TEST), E4 (ANNUAL EXAMINATION)
 * Endpoint: api/examinations/index.php
 */

require_once dirname(__DIR__, 2) . "/config/config.php";
require_once dirname(__DIR__, 2) . "/includes/session.php";
require_once dirname(__DIR__, 2) . "/includes/helpers.php";
require_once dirname(__DIR__, 2) . "/includes/auth.php";

$user = getAuthUser();
if (!$user) {
    iesJsonResponse(["success" => false, "message" => "Unauthorized"], 401);
}

function iesExamNormalizeSubject(string $subName): string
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

function iesExamMaxMarks(string $normSub, int $evIdx): float
{
    $scheme = [
        "ENGLISH"     => [50, 50, 50, 50],
        "MATHEMATICS" => [50, 50, 50, 50],
        "BENGALI"     => [50, 50, 50, 50],
        "HINDI"       => [50, 50, 25, 25],
        "G.K"         => [25, 25, 25, 25],
        "DRAWING"     => [25, 25, 25, 50],
        "EVS"         => [50, 50, 50, 50],
    ];
    if (isset($scheme[$normSub]) && isset($scheme[$normSub][$evIdx])) {
        return (float)$scheme[$normSub][$evIdx];
    }
    return 50.0;
}

function iesResolveTeacherSubjectPairsFromState(array $state, array $user): array
{
    $stfList = is_array($state["stf"] ?? null) ? $state["stf"] : [];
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
    if (!$matchedStaff || !is_array($matchedStaff["assigned"] ?? null)) {
        return [];
    }
    $pairs = [];
    foreach ($matchedStaff["assigned"] as $item) {
        if (!is_array($item)) continue;
        $cls = trim((string)($item["cls"] ?? ""));
        $sub = iesExamNormalizeSubject((string)($item["sub"] ?? $item["subject"] ?? ""));
        if ($cls !== "" && $sub !== "") {
            $pairs[$cls . "::" . $sub] = true;
        }
    }
    return $pairs;
}

$pdo = getDbConnection();
if (!$pdo) {
    iesJsonResponse([
        "success" => true,
        "mode"    => "client-storage",
        "module"  => "examinations",
        "data"    => [],
    ]);
}

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    try {
        $stmt = $pdo->query("SELECT * FROM evaluations ORDER BY id DESC LIMIT 500");
        iesJsonResponse([
            "success" => true,
            "mode"    => "mysql",
            "module"  => "examinations",
            "data"    => $stmt->fetchAll(),
        ]);
    } catch (Throwable $e) {
        iesJsonResponse(["success" => false, "message" => "Query error"], 500);
    }
}

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $allowedRoles = ["SuperAdmin", "Admin", "Principal", "DataOperator", "Teacher"];
    $role = (string)($user["role"] ?? "");
    if (!in_array($role, $allowedRoles, true)) {
        iesJsonResponse(["success" => false, "message" => "Forbidden: Not authorized to edit examination marks."], 403);
    }

    $input = iesReadJsonInput();
    $entries = [];
    if (isset($input["entries"]) && is_array($input["entries"])) {
        $entries = $input["entries"];
    } elseif (isset($input["studentId"])) {
        $entries = [$input];
    }

    if (empty($entries)) {
        iesJsonResponse(["success" => false, "message" => "Invalid examination marks payload."], 400);
    }

    try {
        $stStmt = $pdo->prepare("SELECT setting_value FROM settings WHERE setting_key = :k LIMIT 1");
        $stStmt->execute([":k" => "erp_shared_state"]);
        $rawSetting = $stStmt->fetchColumn();
        $decoded = is_string($rawSetting) && $rawSetting !== "" ? json_decode($rawSetting, true) : null;
        $sharedState = (is_array($decoded) && isset($decoded["state"]) && is_array($decoded["state"])) ? $decoded["state"] : null;
        $sharedVer = is_array($decoded) ? (int)($decoded["version"] ?? 0) : 0;

        $stuClassMap = [];
        if (is_array($sharedState) && is_array($sharedState["stu"] ?? null)) {
            foreach ($sharedState["stu"] as $st) {
                if (is_array($st) && isset($st["id"])) {
                    $stuClassMap[(int)$st["id"]] = trim((string)($st["cls"] ?? ""));
                }
            }
        }
        $dbStuRows = $pdo->query("SELECT id, class_name FROM students")->fetchAll();
        foreach ($dbStuRows as $sr) {
            $sid = (int)$sr["id"];
            if (!isset($stuClassMap[$sid]) || $stuClassMap[$sid] === "") {
                $stuClassMap[$sid] = trim((string)($sr["class_name"] ?? ""));
            }
        }

        $isTeacher = ($role === "Teacher");
        $teacherPairs = ($isTeacher && is_array($sharedState)) ? iesResolveTeacherSubjectPairsFromState($sharedState, $user) : [];

        $validated = [];
        foreach ($entries as $entry) {
            if (!is_array($entry)) continue;
            $sid = (int)($entry["studentId"] ?? 0);
            $normSub = iesExamNormalizeSubject((string)($entry["subject"] ?? ""));
            $evIdx = (int)($entry["evIdx"] ?? -1);
            $rawMarks = $entry["marks"] ?? "";

            if ($sid <= 0 || $normSub === "" || $evIdx < 0 || $evIdx > 3) {
                iesJsonResponse(["success" => false, "message" => "Invalid student, subject, or exam index."], 400);
            }

            if ($isTeacher) {
                $stuCls = $stuClassMap[$sid] ?? "";
                if ($stuCls === "" || !isset($teacherPairs[$stuCls . "::" . $normSub])) {
                    iesJsonResponse([
                        "success" => false,
                        "message" => "Forbidden: You are only allowed to enter marks for subjects & classes assigned to you."
                    ], 403);
                }
            }

            $maxFm = iesExamMaxMarks($normSub, $evIdx);
            $isClear = ($rawMarks === "" || $rawMarks === null);
            $numMarks = $isClear ? null : (float)$rawMarks;
            if (!$isClear && (!is_numeric($rawMarks) || $numMarks < 0 || $numMarks > $maxFm)) {
                iesJsonResponse(["success" => false, "message" => "Marks for {$normSub} must be between 0 and {$maxFm}."], 400);
            }

            $validated[] = [
                "sid"     => $sid,
                "sub"     => $normSub,
                "evIdx"   => $evIdx,
                "evalCd"  => "E" . ($evIdx + 1),
                "maxFm"   => $maxFm,
                "isClear" => $isClear,
                "marks"   => $numMarks,
            ];
        }

        $ay = defined("IES_ACADEMIC_YEAR") ? IES_ACADEMIC_YEAR : "2026-27";
        $nowStamp = date("Y-m-d H:i");
        $actorName = substr((string)($user["name"] ?? $user["username"] ?? $role), 0, 80);

        $pdo->beginTransaction();

        $upsertEval = $pdo->prepare(
            "INSERT INTO evaluations (student_id, session_year, eval_code, subject_name, marks_obtained, max_marks)
             VALUES (:sid, :ay, :code, :sub, :mo, :fm)
             ON DUPLICATE KEY UPDATE marks_obtained = VALUES(marks_obtained), max_marks = VALUES(max_marks)"
        );
        $deleteEval = $pdo->prepare(
            "DELETE FROM evaluations WHERE student_id = :sid AND session_year = :ay AND eval_code = :code AND subject_name = :sub"
        );
        $checkStu = $pdo->prepare("SELECT id FROM students WHERE id = :id LIMIT 1");

        foreach ($validated as $v) {
            $checkStu->execute([":id" => $v["sid"]]);
            if ($checkStu->fetchColumn()) {
                if ($v["isClear"]) {
                    $deleteEval->execute([
                        ":sid"  => $v["sid"],
                        ":ay"   => $ay,
                        ":code" => $v["evalCd"],
                        ":sub"  => substr($v["sub"], 0, 64),
                    ]);
                } else {
                    $upsertEval->execute([
                        ":sid"  => $v["sid"],
                        ":ay"   => $ay,
                        ":code" => $v["evalCd"],
                        ":sub"  => substr($v["sub"], 0, 64),
                        ":mo"   => $v["marks"],
                        ":fm"   => $v["maxFm"],
                    ]);
                }
            }

            if (is_array($sharedState)) {
                $sidStr = (string)$v["sid"];
                if (!isset($sharedState["ev"]) || !is_array($sharedState["ev"])) $sharedState["ev"] = [];
                if (!isset($sharedState["ev"][$sidStr]) || !is_array($sharedState["ev"][$sidStr])) $sharedState["ev"][$sidStr] = [];
                $arr = isset($sharedState["ev"][$sidStr][$v["sub"]]) && is_array($sharedState["ev"][$sidStr][$v["sub"]])
                    ? $sharedState["ev"][$sidStr][$v["sub"]]
                    : ["", "", "", ""];
                while (count($arr) < 4) $arr[] = "";
                $arr[$v["evIdx"]] = $v["isClear"] ? "" : $v["marks"];
                $sharedState["ev"][$sidStr][$v["sub"]] = $arr;

                if (!isset($sharedState["evMeta"]) || !is_array($sharedState["evMeta"])) $sharedState["evMeta"] = [];
                $sharedState["evMeta"][$sidStr . "|" . $v["sub"]] = [
                    "studentId"      => $v["sid"],
                    "sub"            => $v["sub"],
                    "lastEditedBy"   => $actorName,
                    "lastEditedRole" => $role,
                    "lastEditedAt"   => $nowStamp,
                ];
            }
        }

        $nextVersion = max((int)round(microtime(true) * 1000), $sharedVer + 1);
        $setStmt = $pdo->prepare(
            "INSERT INTO settings (setting_key, setting_value)
             VALUES (:k, :v)
             ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)"
        );
        if (is_array($sharedState)) {
            $payload = json_encode([
                "version"   => $nextVersion,
                "updatedAt" => gmdate("c"),
                "state"     => $sharedState,
            ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            $setStmt->execute([":k" => "erp_shared_state", ":v" => $payload]);
        }
        $setStmt->execute([":k" => "erp_relational_version", ":v" => (string)$nextVersion]);

        $pdo->commit();
        iesJsonResponse([
            "success" => true,
            "mode"    => "mysql",
            "module"  => "examinations",
            "saved"   => count($validated),
            "version" => $nextVersion,
        ]);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        iesJsonResponse(["success" => false, "message" => "Failed to save examination marks."], 500);
    }
}

iesJsonResponse(["success" => true, "module" => "examinations", "method" => $_SERVER["REQUEST_METHOD"]]);
