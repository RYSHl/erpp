<?php
/**
 * Ideal English School ERP v5 Pro - Main Application Entry Point
 * Institution: Ideal English School, Dholai Bazaar, Cachar, Assam
 * ESTD: 1999 | Academic Session: 2026-27
 * Platform: Hostinger Apache/LiteSpeed + PHP 8.2+ + MySQL PDO
 */

define('IES_APP_LOADED', true);

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/includes/session.php';
require_once __DIR__ . '/includes/helpers.php';
require_once __DIR__ . '/includes/permissions.php';
require_once __DIR__ . '/includes/auth.php';

$user = getAuthUser();

if (!headers_sent()) {
  header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
  header('Pragma: no-cache');
  header('X-LiteSpeed-Cache-Control: no-cache');
}

require __DIR__ . '/includes/header.php';
require __DIR__ . '/login.php';
?>
<div class="app-container" id="appMainContainer" style="display: none;">
  <?php require __DIR__ . '/includes/sidebar.php'; ?>

  <!-- Main Wrapper -->
  <div class="main-wrapper">
    <?php require __DIR__ . '/includes/navbar.php'; ?>

    <!-- Argon Header Banner Container -->
    <div class="header-banner" id="headerBanner"></div>

    <!-- Stat Cards Overlapping Banner -->
    <div class="stat-cards-container" id="statCards"></div>

    <!-- Main Page Content Target -->
    <main class="page-container" id="pageContent"></main>

    <!-- Mobile Bottom Dock (Displayed only for Teacher & Student portals on mobile) -->
    <nav class="mobile-bottom-nav" id="mobileBottomNav" aria-label="Mobile Portal Navigation"></nav>
  </div>
</div>
<?php
require __DIR__ . '/includes/footer.php';
