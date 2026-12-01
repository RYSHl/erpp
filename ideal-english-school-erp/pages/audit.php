<?php
/**
 * Page Module: Audit Trail
 * View Key: aud
 * Frontend Script: assets/js/modules/audit.js
 */

require_once dirname(__DIR__) . "/config/config.php";
require_once dirname(__DIR__) . "/includes/session.php";
require_once dirname(__DIR__) . "/includes/helpers.php";
require_once dirname(__DIR__) . "/includes/permissions.php";
require_once dirname(__DIR__) . "/includes/auth.php";

$currentPageView = "aud";
$currentPageTitle = "Audit Trail";

if (!defined("IES_APP_LOADED")) {
    $user = getAuthUser();
    if ($user && !iesUserHasViewAccess($user, $currentPageView)) {
        http_response_code(403);
        exit("Access denied for this role.");
    }
    iesRedirect("../index.php#" . $currentPageView);
}
