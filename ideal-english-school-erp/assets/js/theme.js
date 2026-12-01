// ==========================================================================
// IES SCHOOL ERP 5.0 - MODERN THEME ENGINE & WORKSPACE CONTROLLER
// Complete Day/Night Theme System, Role Navigation & Teacher/Student Workspaces
// ==========================================================================

// 1. THEME MANAGEMENT SYSTEM (Day / Night / System Mode)
let currentThemeMode = localStorage.getItem("ies_theme_mode") || "system";

function initThemeSystem() {
  applyThemeMode(currentThemeMode, false);

  // Listen to OS theme changes if on system mode
  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
      if (currentThemeMode === 'system') {
        applyThemeMode('system', false);
      }
    });
  }
}

function setThemeMode(mode) {
  currentThemeMode = mode;
  localStorage.setItem("ies_theme_mode", mode);
  applyThemeMode(mode, true);
}

function applyThemeMode(mode, showFeedback) {
  let effectiveTheme = mode;
  if (mode === 'system') {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      effectiveTheme = 'dark';
    } else {
      effectiveTheme = 'light';
    }
  }

  document.documentElement.setAttribute('data-theme', effectiveTheme);
  document.body.classList.toggle('theme-dark', effectiveTheme === 'dark');
  document.body.classList.toggle('theme-light', effectiveTheme === 'light');

  // Update Topbar Theme Switcher Buttons
  const btnLight = document.getElementById('themeBtnLight');
  const btnDark = document.getElementById('themeBtnDark');
  const btnAuto = document.getElementById('themeBtnAuto');

  if (btnLight) btnLight.classList.toggle('active', mode === 'light');
  if (btnDark) btnDark.classList.toggle('active', mode === 'dark');
  if (btnAuto) btnAuto.classList.toggle('active', mode === 'system');

  if (showFeedback && typeof showToast === 'function') {
    const labelMap = { light: 'Day Mode (Light)', dark: 'Night Mode (Dark)', system: 'System Adaptive Theme' };
    showToast(`Switched theme to ${labelMap[mode] || mode}`, 'info');
  }
}
