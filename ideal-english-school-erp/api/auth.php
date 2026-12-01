<?php
/**
 * Authentication API Endpoint
 * Handles: api/auth.php?action=login | logout | session | change_password | sync_account
 */

require_once dirname(__DIR__) . '/config/config.php';
require_once dirname(__DIR__) . '/includes/session.php';
require_once dirname(__DIR__) . '/includes/helpers.php';
require_once dirname(__DIR__) . '/includes/permissions.php';
require_once dirname(__DIR__) . '/includes/auth.php';

$action = $_GET['action'] ?? 'session';

if ($action === 'login' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $input    = iesReadJsonInput();
    $role     = (string)($input['role'] ?? '');
    $username = (string)($input['username'] ?? '');
    $password = (string)($input['password'] ?? '');

    $user = iesAuthenticateUser($role, $username, $password);
    if (!$user) {
        iesJsonResponse(['success' => false, 'message' => 'Invalid username or password.'], 401);
    }

    iesJsonResponse(['success' => true, 'user' => $user]);
}

if ($action === 'logout') {
    iesClearSession();
    iesJsonResponse(['success' => true, 'message' => 'Session terminated.']);
}

if ($action === 'change_password' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $user = getAuthUser();
    if (!$user) {
        iesJsonResponse(['success' => false, 'message' => 'Unauthorized'], 401);
    }

    $input = iesReadJsonInput();
    $currentPw = (string)($input['currentPassword'] ?? '');
    $newPw     = (string)($input['newPassword'] ?? '');

    if (strlen($newPw) < 4) {
        iesJsonResponse(['success' => false, 'message' => 'New password must be at least 4 characters long.'], 400);
    }

    $pdo = function_exists('getDbConnection') ? getDbConnection() : null;
    if (!$pdo instanceof PDO) {
        iesJsonResponse(['success' => true, 'mode' => 'client-storage', 'message' => 'Password updated locally.']);
    }

    try {
        $stmt = $pdo->prepare('SELECT id, password_hash FROM users WHERE LOWER(username) = :u LIMIT 1');
        $stmt->execute([':u' => strtolower($user['username'])]);
        $row = $stmt->fetch();
        if (!$row) {
            iesJsonResponse(['success' => false, 'message' => 'Account record not found.'], 404);
        }
        $hash = (string)$row['password_hash'];
        $valid = password_verify($currentPw, $hash) || ($hash !== '' && hash_equals($hash, $currentPw));
        if (!$valid) {
            iesJsonResponse(['success' => false, 'message' => 'Current password is incorrect.'], 403);
        }
        $upd = $pdo->prepare('UPDATE users SET password_hash = :h, must_change_password = 0 WHERE id = :id');
        $upd->execute([
            ':h'  => password_hash($newPw, PASSWORD_DEFAULT),
            ':id' => (int)$row['id'],
        ]);
        $_SESSION['ies_user']['mustChangePassword'] = false;
        iesJsonResponse(['success' => true, 'mode' => 'mysql', 'message' => 'Password updated successfully.']);
    } catch (Throwable $e) {
        iesJsonResponse(['success' => false, 'message' => 'Failed to update password.'], 500);
    }
}

if ($action === 'sync_account' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $user = getAuthUser();
    if (!$user || !in_array($user['role'], ['SuperAdmin', 'Admin', 'Principal', 'DataOperator'], true)) {
        iesJsonResponse(['success' => false, 'message' => 'Forbidden'], 403);
    }
    $input = iesReadJsonInput();
    $pdo = function_exists('getDbConnection') ? getDbConnection() : null;
    if (!$pdo instanceof PDO) {
        iesJsonResponse(['success' => true, 'mode' => 'client-storage']);
    }
    try {
        $ok = iesProvisionUserAccount($pdo, $input);
        iesJsonResponse(['success' => $ok, 'mode' => 'mysql']);
    } catch (Throwable $e) {
        iesJsonResponse(['success' => false, 'message' => 'Sync failed'], 500);
    }
}

$user = getAuthUser();
iesJsonResponse([
    'success' => (bool)$user,
    'user'    => $user,
]);
