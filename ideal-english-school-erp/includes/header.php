<?php
/**
 * Shared HTML <head>, CSS Stylesheets & Session Bootstrap
 */
if (!isset($user)) {
  $user = function_exists("getAuthUser") ? getAuthUser() : null;
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<script>
  (function() {
    var saved = localStorage.getItem('ies_theme_mode') || 'system';
    var eff = saved;
    if (saved === 'system') {
      eff = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    }
    document.documentElement.setAttribute('data-theme', eff);
    document.addEventListener('DOMContentLoaded', function() {
      document.body.classList.toggle('theme-dark', eff === 'dark');
      document.body.classList.toggle('theme-light', eff === 'light');
    });
  })();
</script>

<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Ideal English School ERP &middot; Dholai Bazaar</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Playfair+Display:wght@700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/css/variables.css?v=<?= @filemtime(__DIR__ . '/../assets/css/variables.css') ?: '5.3' ?>">
<link rel="stylesheet" href="assets/css/main.css?v=<?= @filemtime(__DIR__ . '/../assets/css/main.css') ?: '5.3' ?>">
<link rel="stylesheet" href="assets/css/layout.css?v=<?= @filemtime(__DIR__ . '/../assets/css/layout.css') ?: '5.3' ?>">
<link rel="stylesheet" href="assets/css/dashboard.css?v=<?= @filemtime(__DIR__ . '/../assets/css/dashboard.css') ?: '5.3' ?>">
<link rel="stylesheet" href="assets/css/components.css?v=<?= @filemtime(__DIR__ . '/../assets/css/components.css') ?: '5.3' ?>">
<link rel="stylesheet" href="assets/css/forms.css?v=<?= @filemtime(__DIR__ . '/../assets/css/forms.css') ?: '5.3' ?>">
<link rel="stylesheet" href="assets/css/tables.css?v=<?= @filemtime(__DIR__ . '/../assets/css/tables.css') ?: '5.3' ?>">
<link rel="stylesheet" href="assets/css/modals.css?v=<?= @filemtime(__DIR__ . '/../assets/css/modals.css') ?: '5.3' ?>">
<link rel="stylesheet" href="assets/css/print.css?v=<?= @filemtime(__DIR__ . '/../assets/css/print.css') ?: '5.3' ?>">
<link rel="stylesheet" href="assets/css/themes.css?v=<?= @filemtime(__DIR__ . '/../assets/css/themes.css') ?: '5.3' ?>">
<link rel="stylesheet" href="assets/css/responsive.css?v=<?= @filemtime(__DIR__ . '/../assets/css/responsive.css') ?: '5.3' ?>">
<script>
  window.HOSTINGER_SESSION_USER = <?= json_encode($user, JSON_UNESCAPED_UNICODE) ?>;
</script>
</head>
<body>
<script>
  (function() {
    var hasSess = !!(window.HOSTINGER_SESSION_USER && window.HOSTINGER_SESSION_USER.role);
    if (!hasSess) {
      try {
        var raw = sessionStorage.getItem('ies_active_session');
        if (raw && JSON.parse(raw).role) hasSess = true;
      } catch (e) {}
    }
    if (document.body) document.body.classList.toggle('ies-authenticated', hasSess);
  })();
</script>
