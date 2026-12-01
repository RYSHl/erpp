<?php
/**
 * Ideal English School ERP - Logout Endpoint
 */

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/includes/session.php';
require_once __DIR__ . '/includes/helpers.php';

iesClearSession();
iesRedirect('index.php');
