<?php
/**
 * Authentication & User Session Resolution
 * Ideal English School ERP v5 Pro
 */

require_once __DIR__ . '/session.php';

/**
 * Converts YYYY-MM-DD DOB string to university-style DDMMYYYY password.
 */
function iesFormatDobPassword(?string $dob, string $fallback = '01012010'): string
{
    $clean = trim((string)$dob);
    if (preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $clean, $m)) {
        return $m[3] . $m[2] . $m[1];
    }
    if (preg_match('/^(\d{2})[.\/-](\d{2})[.\/-](\d{4})$/', $clean, $m)) {
        return $m[1] . $m[2] . $m[3];
    }
    return $fallback;
}

/**
 * Generates standardized employee login ID (IES-EMP-XXX).
 */
function iesFormatEmpCode(int $id, ?string $empCode = null): string
{
    $code = trim((string)$empCode);
    if ($code !== '') {
        return strtoupper($code);
    }
    return 'IES-EMP-' . str_pad((string)$id, 3, '0', STR_PAD_LEFT);
}

/**
 * Maps staff category/designation to system RBAC role.
 */
function iesDetermineStaffRole(string $staffType, string $designation): string
{
    $d = strtoupper(trim($designation));
    if (strpos($d, 'HEADMASTER') !== false || strpos($d, 'PRINCIPAL') !== false) {
        return 'Principal';
    }
    if (strpos($d, 'ACCOUNTANT') !== false || strpos($d, 'CASHIER') !== false) {
        return 'Accounts';
    }
    if (strcasecmp($staffType, 'Non-teaching') === 0 || strpos($d, 'CLERK') !== false || strpos($d, 'OPERATOR') !== false) {
        return 'DataOperator';
    }
    return 'Teacher';
}

/**
 * Default institutional + seeded student & staff accounts repository.
 */
function iesGetDefaultAccounts(): array
{
    $accounts = [
        ['userId' => 999, 'username' => 'superadmin', 'password' => '123', 'role' => 'SuperAdmin',   'name' => 'Supreme Master Admin',     'dept' => 'Executive Board', 'studentId' => null, 'staffId' => null],
        ['userId' => 1,   'username' => 'admin',      'password' => '123', 'role' => 'Admin',        'name' => 'System Administrator',     'dept' => 'Administration',  'studentId' => null, 'staffId' => null],
        ['userId' => 2,   'username' => 'principal',  'password' => '123', 'role' => 'Principal',    'name' => 'L. Makhan Singha',         'dept' => 'Academics',       'studentId' => null, 'staffId' => 1],
        ['userId' => 4,   'username' => 'operator',   'password' => '123', 'role' => 'DataOperator', 'name' => 'Biplab Sharma',            'dept' => 'Data Operations', 'studentId' => null, 'staffId' => null],
        ['userId' => 3,   'username' => 'accounts',   'password' => '123', 'role' => 'Accounts',     'name' => 'Sunita Devi (Fee Clerk)',  'dept' => 'Finance',         'studentId' => null, 'staffId' => 6],
        ['userId' => 5,   'username' => 'teacher',    'password' => '123', 'role' => 'Teacher',      'name' => 'Ritu Das (Faculty)',       'dept' => 'Academics',       'studentId' => null, 'staffId' => 2],
        ['userId' => 6,   'username' => 'parent',     'password' => '123', 'role' => 'Parent',       'name' => 'Pradip Paul (Parent)',     'dept' => 'Primary Wing',    'studentId' => 1,    'staffId' => null],
    ];

    $seedStudents = [
        [1, '771940',        'PRERONA PAUL',          '1',       '2016-04-01'],
        [2, 'IES/2026/0001', 'ANKITA DAS',            'Nursery', '2016-04-02'],
        [3, 'IES/2026/0002', 'RAHUL NATH',            'LKG',     '2016-04-03'],
        [4, 'IES/2026/0003', 'PRIYA SINHA',           'UKG',     '2016-04-04'],
        [5, 'IES/2026/0004', 'BIPLAB ROY',            '1',       '2016-04-05'],
        [6, 'IES/2026/0005', 'MITALI DEY',            '2',       '2016-04-06'],
        [7, 'IES/2026/0006', 'ARJUN PAUL',            '3',       '2016-04-07'],
        [8, 'IES/2026/0007', 'SNEHA CHOUDHURY',       '4',       '2016-04-08'],
        [9, 'IES/2026/0008', 'ROHAN BARMAN',          '5',       '2016-04-09'],
        [10, 'IES/2026/0009', 'NANDINI BHATTACHARJEE','6',       '2016-04-10'],
        [11, 'IES/2026/0010', 'IMRAN HUSSAIN',        '7',       '2016-04-11'],
        [12, 'IES/2026/0011', 'POOJA RAJBONGSHI',     '8',       '2016-04-12'],
        [13, 'IES/2026/0012', 'SUBHAM DUTTA',         '9',       '2016-04-13'],
        [14, 'IES/2026/0013', 'TANUSHREE PAUL',       '10',      '2016-04-14'],
        [15, 'IES/2026/0014', 'DEEP DAS',             '10',      '2016-04-15'],
    ];
    foreach ($seedStudents as [$sid, $adm, $name, $cls, $dob]) {
        $accounts[] = [
            'userId'    => 1000 + $sid,
            'username'  => $adm,
            'password'  => iesFormatDobPassword($dob, '01012010'),
            'role'      => 'Student',
            'name'      => $name,
            'dept'      => 'Class ' . $cls,
            'studentId' => $sid,
            'staffId'   => null,
        ];
    }

    $seedStaff = [
        [1, 'IES-EMP-001', 'L. MAKHAN SINGHA', 'Teaching',     'HEADMASTER',     '1973-02-01'],
        [2, 'IES-EMP-002', 'RITU DAS',         'Teaching',     'SENIOR TEACHER', '1985-06-14'],
        [3, 'IES-EMP-003', 'MAMONI NATH',      'Teaching',     'TEACHER',        '1990-09-21'],
        [4, 'IES-EMP-004', 'KABIR AHMED',      'Teaching',     'TEACHER',        '1989-12-05'],
        [5, 'IES-EMP-005', 'DILIP ROY',        'Non-teaching', 'OFFICE CLERK',   '1982-04-18'],
        [6, 'IES-EMP-006', 'SUNITA DEVI',      'Non-teaching', 'ACCOUNTANT',     '1987-10-30'],
    ];
    foreach ($seedStaff as [$fid, $code, $name, $type, $desig, $dob]) {
        $accounts[] = [
            'userId'    => 2000 + $fid,
            'username'  => $code,
            'password'  => iesFormatDobPassword($dob, '01011990'),
            'role'      => iesDetermineStaffRole($type, $desig),
            'name'      => $name,
            'dept'      => $type === 'Teaching' ? 'Academics' : 'Administration',
            'studentId' => null,
            'staffId'   => $fid,
        ];
    }

    return $accounts;
}

/**
 * Seeds `users` table in MySQL with properly hashed PHP bcrypt passwords if empty.
 */
function iesEnsureSeededUsers(PDO $pdo): void
{
    static $checked = false;
    if ($checked) {
        return;
    }
    $checked = true;

    try {
        $countStmt = $pdo->query('SELECT COUNT(*) FROM users');
        $userCount = (int)$countStmt->fetchColumn();
        if ($userCount > 0) {
            return;
        }

        $insert = $pdo->prepare(
            'INSERT IGNORE INTO users (username, password_hash, role, full_name, department, linked_student_id, linked_staff_id, must_change_password, status)
             VALUES (:u, :h, :r, :n, :d, :sid, :fid, :mcp, "active")'
        );

        foreach (iesGetDefaultAccounts() as $acc) {
            $insert->execute([
                ':u'   => $acc['username'],
                ':h'   => password_hash($acc['password'], PASSWORD_DEFAULT),
                ':r'   => $acc['role'],
                ':n'   => $acc['name'],
                ':d'   => $acc['dept'],
                ':sid' => $acc['studentId'],
                ':fid' => $acc['staffId'],
                ':mcp' => ($acc['studentId'] || $acc['staffId']) ? 1 : 0,
            ]);
        }

        // Also seed any additional students/staff rows present in MySQL tables
        $stuStmt = $pdo->query('SELECT id, admission_no, name, class_name, dob, phone FROM students');
        foreach ($stuStmt->fetchAll() as $s) {
            $adm = trim((string)$s['admission_no']);
            if ($adm === '') continue;
            $pw = iesFormatDobPassword($s['dob'] ?? null, '01012010');
            $insert->execute([
                ':u'   => $adm,
                ':h'   => password_hash($pw, PASSWORD_DEFAULT),
                ':r'   => 'Student',
                ':n'   => $s['name'],
                ':d'   => 'Class ' . ($s['class_name'] ?? ''),
                ':sid' => (int)$s['id'],
                ':fid' => null,
                ':mcp' => 1,
            ]);
        }

        $stfStmt = $pdo->query('SELECT id, emp_code, name, staff_type, designation, department, dob FROM staff');
        foreach ($stfStmt->fetchAll() as $f) {
            $code = iesFormatEmpCode((int)$f['id'], $f['emp_code'] ?? '');
            $pw = iesFormatDobPassword($f['dob'] ?? null, '01011990');
            $insert->execute([
                ':u'   => $code,
                ':h'   => password_hash($pw, PASSWORD_DEFAULT),
                ':r'   => iesDetermineStaffRole((string)($f['staff_type'] ?? 'Teaching'), (string)($f['designation'] ?? 'TEACHER')),
                ':n'   => $f['name'],
                ':d'   => $f['department'] ?? 'Academics',
                ':sid' => null,
                ':fid' => (int)$f['id'],
                ':mcp' => 1,
            ]);
        }
    } catch (Throwable $e) {
        // Ignore if schema tables are not yet initialized
    }
}

/**
 * Provisions or updates a single user account inside MySQL `users`.
 */
function iesProvisionUserAccount(PDO $pdo, array $data): bool
{
    $username = trim((string)($data['username'] ?? ''));
    $plainPw  = (string)($data['password'] ?? '');
    if ($username === '') {
        return false;
    }

    $statusRaw = strtolower(trim((string)($data['status'] ?? 'active')));
    $status = in_array($statusRaw, ['active', 'locked', 'disabled', 'suspended'], true) ? $statusRaw : 'active';

    $check = $pdo->prepare('SELECT id FROM users WHERE LOWER(username) = :u LIMIT 1');
    $check->execute([':u' => strtolower($username)]);
    $existingRow = $check->fetch();

    if ($existingRow) {
        $upd = $pdo->prepare(
            'UPDATE users
             SET role = :r,
                 full_name = :n,
                 department = :d,
                 phone = COALESCE(:p, phone),
                 linked_student_id = COALESCE(:sid, linked_student_id),
                 linked_staff_id = COALESCE(:fid, linked_staff_id),
                 status = :st
             WHERE id = :id'
        );
        return $upd->execute([
            ':r'   => (string)($data['role'] ?? 'Student'),
            ':n'   => (string)($data['name'] ?? $username),
            ':d'   => (string)($data['dept'] ?? 'General'),
            ':p'   => $data['phone'] ?? null,
            ':sid' => isset($data['studentId']) && $data['studentId'] ? (int)$data['studentId'] : null,
            ':fid' => isset($data['staffId']) && $data['staffId'] ? (int)$data['staffId'] : null,
            ':st'  => $status,
            ':id'  => (int)$existingRow['id'],
        ]);
    }

    if ($plainPw === '') {
        return false;
    }

    $hash = password_hash($plainPw, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare(
        'INSERT INTO users (username, password_hash, role, full_name, department, phone, linked_student_id, linked_staff_id, must_change_password, status)
         VALUES (:u, :h, :r, :n, :d, :p, :sid, :fid, 1, :st)'
    );

    return $stmt->execute([
        ':u'   => $username,
        ':h'   => $hash,
        ':r'   => (string)($data['role'] ?? 'Student'),
        ':n'   => (string)($data['name'] ?? $username),
        ':d'   => (string)($data['dept'] ?? 'General'),
        ':p'   => $data['phone'] ?? null,
        ':sid' => isset($data['studentId']) && $data['studentId'] ? (int)$data['studentId'] : null,
        ':fid' => isset($data['staffId']) && $data['staffId'] ? (int)$data['staffId'] : null,
        ':st'  => $status,
    ]);
}

/**
 * Returns the currently authenticated user array or null.
 */
function getAuthUser(): ?array
{
    iesStartSession();
    if (!empty($_SESSION['ies_user']) && is_array($_SESSION['ies_user'])) {
        return $_SESSION['ies_user'];
    }
    return null;
}

/**
 * Authenticates credentials against MySQL (if available) or default institutional accounts.
 */
function iesAuthenticateUser(string $role, string $username, string $password): ?array
{
    $normalizedUser = strtolower(trim($username));
    if ($normalizedUser === '' || $password === '') {
        return null;
    }

    $pdo = function_exists('getDbConnection') ? getDbConnection() : null;
    $saPolicy = null;
    if ($pdo instanceof PDO) {
        try {
            $sStmt = $pdo->prepare('SELECT setting_value FROM settings WHERE setting_key = :k LIMIT 1');
            $sStmt->execute([':k' => 'erp_shared_state']);
            $rawJson = $sStmt->fetchColumn();
            if ($rawJson) {
                $dec = json_decode((string)$rawJson, true);
                if (is_array($dec['state']['superadmin'] ?? null)) {
                    $saPolicy = $dec['state']['superadmin'];
                }
            }
        } catch (Throwable $e) {
            $saPolicy = null;
        }
    }

    $checkSuperAdminAllowed = static function (array $candidateUser) use ($saPolicy): bool {
        if (!is_array($saPolicy)) {
            return true;
        }
        $userRole = (string)($candidateUser['role'] ?? '');
        if ($userRole === 'SuperAdmin') {
            return true;
        }
        if (!empty($saPolicy['globalSettings']['maintenanceMode']) && !in_array($userRole, ['SuperAdmin', 'Admin'], true)) {
            return false;
        }
        $roleCfg = $saPolicy['roles'][$userRole] ?? null;
        if (is_array($roleCfg) && in_array($roleCfg['status'] ?? 'active', ['disabled', 'inactive'], true)) {
            return false;
        }
        $overrides = $saPolicy['userOverrides'] ?? [];
        if (is_array($overrides)) {
            $staffIdInt = isset($candidateUser['staffId']) ? (int)$candidateUser['staffId'] : 0;
            $studentIdInt = isset($candidateUser['studentId']) ? (int)$candidateUser['studentId'] : 0;
            $keys = array_filter([
                isset($candidateUser['userId']) ? (string)$candidateUser['userId'] : '',
                $staffIdInt > 0 ? (string)$staffIdInt : '',
                $staffIdInt > 0 ? (string)(2000 + $staffIdInt) : '',
                $studentIdInt > 0 ? (string)$studentIdInt : '',
                $studentIdInt > 0 ? (string)(1000 + $studentIdInt) : '',
            ]);
            foreach ($keys as $k) {
                if (!empty($overrides[$k]['isLocked'])) {
                    return false;
                }
            }
        }
        return true;
    };

    if ($pdo instanceof PDO) {
        try {
            iesEnsureSeededUsers($pdo);
            $stmt = $pdo->prepare(
                'SELECT id, username, password_hash, role, full_name, department, linked_student_id, linked_staff_id, must_change_password, status
                 FROM users
                 WHERE LOWER(username) = :u
                 LIMIT 1'
            );
            $stmt->execute([':u' => $normalizedUser]);
            $row = $stmt->fetch();
            if ($row) {
                if (($row['status'] ?? 'active') !== 'active') {
                    return null;
                }
                $hash = (string)($row['password_hash'] ?? '');
                $valid = password_verify($password, $hash) || ($hash !== '' && hash_equals($hash, $password));
                if (!$valid || ($role !== '' && $role !== $row['role'])) {
                    return null;
                }
                $sessionUser = [
                    'userId'             => (int)$row['id'],
                    'username'           => $row['username'],
                    'name'               => $row['full_name'],
                    'role'               => $row['role'],
                    'dept'               => $row['department'],
                    'studentId'          => !empty($row['linked_student_id']) ? (int)$row['linked_student_id'] : null,
                    'staffId'            => !empty($row['linked_staff_id']) ? (int)$row['linked_staff_id'] : null,
                    'mustChangePassword' => !empty($row['must_change_password']),
                    'timestamp'          => gmdate('c'),
                ];
                if (!$checkSuperAdminAllowed($sessionUser)) {
                    return null;
                }
                iesSetSessionUser($sessionUser);
                return $sessionUser;
            }
        } catch (Throwable $e) {
            // Fall through to default account list if table not yet seeded
        }
    }

    foreach (iesGetDefaultAccounts() as $acc) {
        if (strtolower($acc['username']) === $normalizedUser) {
            if ($role !== '' && $role !== $acc['role']) {
                return null;
            }
            if (!hash_equals($acc['password'], $password)) {
                return null;
            }
            $sessionUser = [
                'userId'             => $acc['userId'],
                'username'           => $acc['username'],
                'name'               => $acc['name'],
                'role'               => $acc['role'],
                'dept'               => $acc['dept'],
                'studentId'          => $acc['studentId'] ?? null,
                'staffId'            => $acc['staffId'] ?? null,
                'mustChangePassword' => (bool)($acc['studentId'] || $acc['staffId']),
                'timestamp'          => gmdate('c'),
            ];
            if (!$checkSuperAdminAllowed($sessionUser)) {
                return null;
            }
            iesSetSessionUser($sessionUser);
            return $sessionUser;
        }
    }

    return null;
}

function iesRequireAuth(): array
{
    $user = getAuthUser();
    if (!$user) {
        iesRedirect('login.php');
    }
    return $user;
}
