<?php
/**
 * Role-Based Access Control (RBAC) Definitions
 * Mirrors client-side ROLE_PERMISSIONS in assets/js/permissions.js
 */

function iesGetRolePermissions(): array
{
    return [
        'SuperAdmin' => [
            'name'         => 'Super Administrator',
            'defaultView'  => 'superadmin',
            'allowedViews' => IES_ALL_SYSTEM_VIEWS,
        ],
        'Admin' => [
            'name'         => 'Administrator (Master)',
            'defaultView'  => 'dash',
            'allowedViews' => IES_ALL_SYSTEM_VIEWS,
        ],
        'Principal' => [
            'name'         => 'Principal / Headmaster',
            'defaultView'  => 'dash',
            'allowedViews' => ['dash', 'acad', 'stu', 'adm', 'att', 'cls', 'exm', 'prc', 'stf', 'stf_att', 'proxy', 'pay', 'tt', 'hw', 'not', 'iep', 'por', 'rep', 'aud'],
        ],
        'DataOperator' => [
            'name'         => 'Data Operator',
            'defaultView'  => 'stu',
            'allowedViews' => ['dash', 'stu', 'adm', 'exm', 'prc', 'att', 'fee', 'stf', 'not'],
        ],
        'Accounts' => [
            'name'         => 'Accounts Staff (Cashier)',
            'defaultView'  => 'fee',
            'allowedViews' => ['fee', 'dash', 'stu', 'exp', 'prc', 'not', 'rep'],
        ],
        'Teacher' => [
            'name'         => 'Class Teacher (Faculty)',
            'defaultView'  => 'thome',
            'allowedViews' => ['thome', 'tprof', 'cls', 'sub', 'tt', 'att', 'tatt', 'tproxy', 'hw', 'exm', 'not'],
        ],
        'Parent' => [
            'name'         => 'Student & Parent Portal',
            'defaultView'  => 'shome',
            'allowedViews' => ['shome', 'sprof', 'tt', 'satt', 'hw', 'exm', 'sfee', 'sprn', 'not'],
        ],
        'Student' => [
            'name'         => 'Student Portal',
            'defaultView'  => 'shome',
            'allowedViews' => ['shome', 'sprof', 'tt', 'satt', 'hw', 'exm', 'sfee', 'sprn', 'not'],
        ],
    ];
}

function iesUserHasViewAccess(?array $user, string $view): bool
{
    if (!$user || empty($user['role'])) {
        return false;
    }
    $roles = iesGetRolePermissions();
    $role  = $user['role'];
    if (!isset($roles[$role])) {
        return false;
    }
    return in_array($view, $roles[$role]['allowedViews'], true);
}
