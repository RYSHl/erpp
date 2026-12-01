<?php
/**
 * Ideal English School ERP - Authentication View & Standalone Login Entry
 */
if (!defined("IES_APP_LOADED")) {
  require_once __DIR__ . "/config/config.php";
  require_once __DIR__ . "/includes/session.php";
  require_once __DIR__ . "/includes/helpers.php";
  require_once __DIR__ . "/includes/permissions.php";
  require_once __DIR__ . "/includes/auth.php";

  $user = getAuthUser();
  if ($user) {
    header("Location: index.php");
    exit;
  }
  require __DIR__ . "/includes/header.php";
}
?>
<!-- ==========================================================================
     IDEAL ENGLISH SCHOOL ERP - UNIFIED INSTITUTIONAL LOGIN
     ========================================================================== -->
<div id="loginScreen" class="login-screen-wrap" style="display: flex;">
  <!-- Ambient Corner Capability Cards (Desktop Backdrop) -->
  <div class="login-ambient-badge pos-tl" aria-hidden="true">
    <span class="ambient-icon-circle">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>
    </span>
    <span>Online Fee Management</span>
  </div>
  <div class="login-ambient-badge pos-tr" aria-hidden="true">
    <span class="ambient-icon-circle">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
    </span>
    <span>Student &amp; Staff Management</span>
  </div>
  <div class="login-ambient-badge pos-bl" aria-hidden="true">
    <span class="ambient-icon-circle">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
    </span>
    <span>Attendance &amp; Examination Reports</span>
  </div>
  <div class="login-ambient-badge pos-br" aria-hidden="true">
    <span class="ambient-icon-circle">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
    </span>
    <span>Secure Cloud Based Access</span>
  </div>

  <div class="login-card-container">
    <!-- LEFT PANEL: Institutional Identity -->
    <div class="login-brand-panel">
      <div class="login-brand-inner">
        <div class="login-crest-badge">
          <img src="assets/images/logo/ies-crest.jpg" alt="Ideal English School Emblem" class="login-official-logo">
        </div>
        <h1 class="login-inst-name">Ideal English School ERP</h1>
        <p class="login-inst-desc">
          Manage online fees, salary slips, student records, examinations, reports, and complete school operations with one secure digital platform.
        </p>

        <ul class="login-feature-list">
          <li class="login-feature-item">
            <span class="login-check-circle" aria-hidden="true">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>
            </span>
            <span>Online Fee Management</span>
          </li>
          <li class="login-feature-item">
            <span class="login-check-circle" aria-hidden="true">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>
            </span>
            <span>Student &amp; Staff Management</span>
          </li>
          <li class="login-feature-item">
            <span class="login-check-circle" aria-hidden="true">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>
            </span>
            <span>Attendance &amp; Examination Reports</span>
          </li>
          <li class="login-feature-item">
            <span class="login-check-circle" aria-hidden="true">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>
            </span>
            <span>Secure Cloud Based Access</span>
          </li>
        </ul>
      </div>

      <div class="login-panel-footnote">
        Dholai Bazaar, Cachar, Assam &ndash; 788114 &middot; Session 2026&ndash;27
      </div>
    </div>

    <!-- RIGHT PANEL: Clean Login Form -->
    <div class="login-form-panel">
      <!-- Mobile School Header (Displayed on viewports <=768px) -->
      <div class="login-mobile-header">
        <img src="assets/images/logo/ies-crest.jpg" alt="Ideal English School Emblem" class="login-mobile-logo">
        <div class="login-mobile-title">Ideal English School ERP</div>
        <div class="login-mobile-sub">Dholai Bazaar &middot; Session 2026&ndash;27</div>
      </div>

      <div class="login-form-card">
        <div class="login-form-heading">
          <h2 class="login-welcome-title">Welcome Back</h2>
          <p class="login-welcome-sub">Login to continue to your dashboard</p>
        </div>

        <!-- Inline Alert Error / Help Message Box -->
        <div id="loginAlertBox" class="login-alert-box" style="display: none;" role="alert"></div>

        <form id="iesLoginForm" onsubmit="handleFormLogin(event)">
          <!-- Username Input -->
          <div class="login-form-group">
            <label class="login-field-label" for="loginUsername">Username</label>
            <div class="login-input-wrapper">
              <span class="login-input-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
              </span>
              <input type="text" id="loginUsername" class="login-field-control with-icon with-accent" value="" required placeholder="Admission No., Employee ID or username..." autocomplete="username">
            </div>
          </div>

          <!-- Password Input with Show/Hide Toggle -->
          <div class="login-form-group">
            <label class="login-field-label" for="loginPassword">Password</label>
            <div class="login-input-wrapper">
              <span class="login-input-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
              </span>
              <input type="password" id="loginPassword" class="login-field-control with-icon with-eye with-accent" value="" required placeholder="Enter your password..." autocomplete="current-password">
              <button type="button" class="login-eye-toggle-btn" id="togglePasswordBtn" onclick="toggleLoginPasswordVisibility()" aria-label="Toggle password visibility" title="Show/Hide password">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
              </button>
            </div>
          </div>

          <!-- Remember Username & Password Help Row -->
          <div class="login-action-row">
            <label class="login-remember-label">
              <input type="checkbox" id="loginRememberMe" class="login-checkbox" checked>
              <span>Remember username</span>
            </label>
            <a href="javascript:void(0)" class="login-forgot-password-link" onclick="handleForgotPassword()">Password Help?</a>
          </div>

          <!-- Primary Login Button -->
          <button type="submit" id="loginSubmitBtn" class="login-submit-button">
            <span>Login</span>
          </button>
        </form>
      </div>
    </div>
  </div>
</div>
<?php
if (!defined("IES_APP_LOADED")) {
  require __DIR__ . "/includes/footer.php";
}
?>
