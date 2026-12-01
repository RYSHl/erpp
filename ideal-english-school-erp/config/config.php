<?php
/**
 * Core Application Bootstrap Configuration
 * Ideal English School ERP v5 Pro
 */

date_default_timezone_set('Asia/Kolkata');

if (!defined('IES_DEBUG')) {
    define('IES_DEBUG', false);
}

ini_set('display_errors', IES_DEBUG ? '1' : '0');

require_once __DIR__ . '/constants.php';
require_once __DIR__ . '/database.php';
