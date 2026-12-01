<?php
/**
 * Fee Collection, Concessions, Refunds & Receipts API (MySQL + Shared State Sync)
 * Endpoint: api/fees/index.php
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
        "module"  => "fees",
        "data"    => [],
    ]);
}

function iesSyncFeeChangeToSharedSettings(PDO $pdo, callable $mutator): int
{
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
        $mutator($state);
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

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    if (!in_array($user["role"] ?? "", ["SuperAdmin", "Admin", "Principal", "Accounts", "DataOperator"], true)) {
        iesJsonResponse(["success" => false, "message" => "Forbidden: Fee counter privileges required."], 403);
    }

    $input = iesReadJsonInput();
    $action = trim((string)($input["action"] ?? ""));

    try {
        $pdo->beginTransaction();

        if ($action === "collect" || $action === "concession" || $action === "refund") {
            $sid = (int)($input["studentId"] ?? 0);
            $adm = trim((string)($input["adm"] ?? ""));
            $newDue = isset($input["due"]) ? max(0, (float)$input["due"]) : null;

            // Resolve MySQL student row by id or admission_no
            $targetStudentId = $sid;
            if ($adm !== "") {
                $findStu = $pdo->prepare("SELECT id FROM students WHERE admission_no = :adm OR id = :id LIMIT 1");
                $findStu->execute([":adm" => $adm, ":id" => $sid]);
                $foundId = $findStu->fetchColumn();
                if ($foundId) {
                    $targetStudentId = (int)$foundId;
                }
            }

            if ($newDue !== null && $targetStudentId > 0) {
                $upd = $pdo->prepare("UPDATE students SET due_amount = :due WHERE id = :id");
                $upd->execute([":due" => $newDue, ":id" => $targetStudentId]);
            }

            if (!empty($input["payment"]) && is_array($input["payment"]) && $targetStudentId > 0) {
                $pay = $input["payment"];
                $rcptNo = (string)($pay["no"] ?? "");
                $payDate = preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)($pay["date"] ?? ""))
                    ? (string)$pay["date"]
                    : date("Y-m-d");
                $amt = (float)($pay["amt"] ?? 0);
                $mode = substr(trim((string)($pay["mode"] ?? "Cash")), 0, 32);
                $by = substr(trim((string)($pay["by"] ?? ($user["name"] ?? "Cashier"))), 0, 64);
                $ref = substr(trim((string)($pay["ref"] ?? "")), 0, 255);

                if ($rcptNo !== "") {
                    $ins = $pdo->prepare(
                        "INSERT INTO payments (receipt_no, student_id, payment_date, fee_month, amount, payment_mode, collected_by, remarks)
                         VALUES (:rno, :sid, :pdate, :fmonth, :amt, :mode, :by, :ref)
                         ON DUPLICATE KEY UPDATE amount = VALUES(amount), payment_mode = VALUES(payment_mode), remarks = VALUES(remarks)"
                    );
                    $ins->execute([
                        ":rno"    => $rcptNo,
                        ":sid"    => $targetStudentId,
                        ":pdate"  => $payDate,
                        ":fmonth" => date("Y-m", strtotime($payDate)),
                        ":amt"    => $amt,
                        ":mode"   => $mode,
                        ":by"     => $by,
                        ":ref"    => $ref,
                    ]);
                }
            }

            $ver = iesSyncFeeChangeToSharedSettings($pdo, function (&$state) use ($sid, $adm, $newDue, $input) {
                if (isset($state["stu"]) && is_array($state["stu"])) {
                    foreach ($state["stu"] as &$stu) {
                        $matchId = $sid > 0 && (int)($stu["id"] ?? 0) === $sid;
                        $matchAdm = $adm !== "" && strcasecmp(trim((string)($stu["adm"] ?? "")), $adm) === 0;
                        if ($matchId || $matchAdm) {
                            if ($newDue !== null) {
                                $stu["due"] = $newDue;
                            }
                            break;
                        }
                    }
                    unset($stu);
                }
                if (!empty($input["payment"]) && is_array($input["payment"])) {
                    $state["pays"] = isset($state["pays"]) && is_array($state["pays"]) ? $state["pays"] : [];
                    $payNo = (int)($input["payment"]["no"] ?? 0);
                    $exists = false;
                    foreach ($state["pays"] as $p) {
                        if ((int)($p["no"] ?? 0) === $payNo) {
                            $exists = true;
                            break;
                        }
                    }
                    if (!$exists) {
                        $state["pays"][] = $input["payment"];
                    }
                }
                if (isset($input["nextReceiptNo"]) && isset($state["cfg"]) && is_array($state["cfg"])) {
                    $state["cfg"]["rno"] = max((int)($state["cfg"]["rno"] ?? 1004), (int)$input["nextReceiptNo"]);
                }
            });

            $pdo->commit();
            iesJsonResponse(["success" => true, "mode" => "mysql", "module" => "fees", "version" => $ver]);
        }

        if ($action === "bulk_due" && !empty($input["dues"]) && is_array($input["dues"])) {
            $upd = $pdo->prepare("UPDATE students SET due_amount = :due WHERE id = :id");
            $dueMap = [];
            foreach ($input["dues"] as $item) {
                if (!is_array($item)) continue;
                $id = (int)($item["id"] ?? 0);
                $due = max(0, (float)($item["due"] ?? 0));
                if ($id > 0) {
                    $upd->execute([":due" => $due, ":id" => $id]);
                    $dueMap[$id] = $due;
                }
            }
            $ver = iesSyncFeeChangeToSharedSettings($pdo, function (&$state) use ($dueMap) {
                if (isset($state["stu"]) && is_array($state["stu"])) {
                    foreach ($state["stu"] as &$stu) {
                        $id = (int)($stu["id"] ?? 0);
                        if (isset($dueMap[$id])) {
                            $stu["due"] = $dueMap[$id];
                        }
                    }
                    unset($stu);
                }
            });
            $pdo->commit();
            iesJsonResponse(["success" => true, "mode" => "mysql", "module" => "fees", "version" => $ver]);
        }

        $pdo->commit();
        iesJsonResponse(["success" => true, "mode" => "mysql", "module" => "fees"]);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        iesJsonResponse(["success" => false, "message" => "Failed to save fee transaction in MySQL."], 500);
    }
}

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    try {
        if (in_array($user["role"] ?? "", ["Student", "Parent"], true)) {
            $sid = (int)($user["studentId"] ?? 0);
            if ($sid <= 0) {
                iesJsonResponse(["success" => true, "mode" => "mysql", "module" => "fees", "data" => []]);
            }
            $stmt = $pdo->prepare("SELECT * FROM payments WHERE student_id = :sid ORDER BY id DESC LIMIT 200");
            $stmt->execute([":sid" => $sid]);
            iesJsonResponse([
                "success" => true,
                "mode"    => "mysql",
                "module"  => "fees",
                "data"    => $stmt->fetchAll(),
            ]);
        }

        $stmt = $pdo->query("SELECT * FROM payments ORDER BY id DESC LIMIT 200");
        iesJsonResponse([
            "success" => true,
            "mode"    => "mysql",
            "module"  => "fees",
            "data"    => $stmt->fetchAll(),
        ]);
    } catch (Throwable $e) {
        iesJsonResponse(["success" => false, "message" => "Query error"], 500);
    }
}

iesJsonResponse(["success" => true, "module" => "fees", "method" => $_SERVER["REQUEST_METHOD"]]);
