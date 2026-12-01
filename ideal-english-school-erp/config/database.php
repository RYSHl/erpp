<?php
/**
 * Database Connection (MySQL PDO for Hostinger / Apache / LiteSpeed)
 * Gracefully falls back to null when running in client-storage / offline mode.
 */

define('DB_HOST', getenv('IES_DB_HOST') ?: 'localhost');
define('DB_NAME', getenv('IES_DB_NAME') ?: 'ies_school_erp');
define('DB_USER', getenv('IES_DB_USER') ?: 'root');
define('DB_PASS', getenv('IES_DB_PASS') ?: '');
define('DB_CHARSET', 'utf8mb4');

/**
 * Returns a shared PDO instance or null if database is not yet configured/available.
 */
function getDbConnection(): ?PDO
{
    static $pdo = null;
    static $attempted = false;

    if ($attempted) {
        return $pdo;
    }
    $attempted = true;

    if (!class_exists('PDO')) {
        return null;
    }

    $dsn = sprintf('mysql:host=%s;dbname=%s;charset=%s', DB_HOST, DB_NAME, DB_CHARSET);
    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];

    try {
        $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
    } catch (Throwable $e) {
        $pdo = null;
    }

    return $pdo;
}
