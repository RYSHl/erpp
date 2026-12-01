<?php
/**
 * Top Navigation Bar, Breadcrumb & Notification Dropdown
 */
?>
    <!-- Top Navbar -->
    <header class="top-navbar">
      <div class="nav-left">
        <button type="button" class="menu-toggle-btn" id="sidebarToggle" aria-label="Toggle Navigation Sidebar" onclick="toggleSidebar()">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
        </button>

        <div class="nav-search">
          <span class="nav-search-icon"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg></span>
          <input type="text" id="globalSearchInput" placeholder="Search students, staff, receipts..." oninput="handleGlobalSearch(this.value)">
          <span class="nav-search-shortcut">Ctrl /</span>
        </div>
      </div>

      <div class="nav-right">
        <div class="session-badge">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
          <span id="sessionDisplay">Session 2026-27</span>
        </div>

        <button class="nav-icon-btn" id="notifBellBtn" title="Notifications" onclick="toggleNotifDropdown(event)">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
          <span id="notifBadge" style="position: absolute; top: 6px; right: 6px; width: 8px; height: 8px; background: var(--danger); border-radius: 50%;"></span>
        </button>

                <div class="theme-switcher-pill" id="themeSwitcher" title="Switch Theme (Day / Night / Auto)">
          <button type="button" class="theme-btn" id="themeBtnLight" onclick="setThemeMode('light')" title="Day Mode (Light)">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
            <span class="theme-lbl">Day</span>
          </button>
          <button type="button" class="theme-btn" id="themeBtnDark" onclick="setThemeMode('dark')" title="Night Mode (Dark)">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
            <span class="theme-lbl">Night</span>
          </button>
          <button type="button" class="theme-btn" id="themeBtnAuto" onclick="setThemeMode('system')" title="Follow System Appearance">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
            <span class="theme-lbl">Auto</span>
          </button>
        </div>

                <div class="role-display-pill" style="display: flex; align-items: center; gap: 8px; padding: 4px 10px; background: rgba(23, 54, 93, 0.06); border: 1px solid var(--border-subtle, #e4e8ef); border-radius: 6px;">
          <button class="btn btn-secondary btn-sm" id="btnSuperAdminMaster" onclick="navigateTo('superadmin')" title="Super Admin Control Centre" style="padding: 3px 9px; font-size: 11px; font-weight: 500; display: none; align-items: center; cursor: pointer; border-radius: 4px; height: 26px;">
            <span>Super Admin</span>
          </button>
          <div style="display: flex; align-items: center; gap: 6px; cursor: default;">
            <span style="font-size: 11px; font-weight: 600; color: var(--text-muted, #64748b); text-transform: uppercase; letter-spacing: 0.5px;">Role:</span>
            <span id="activeRoleDisplayBadge" class="badge badge-primary" style="font-size: 11.5px; font-weight: 600; padding: 3px 9px; border-radius: 4px; letter-spacing: 0.2px;">Admin</span>
          </div>
          <button class="btn btn-secondary btn-sm" id="btnRoleInfo" onclick="openRoleInfoModal()" title="View Active Role Permissions &amp; Scope" style="padding: 3px 6px; font-size: 11px; display: flex; align-items: center; border-radius: 4px; height: 26px;">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
          </button>
        </div>
        <div class="user-profile-pill" onclick="openChangePasswordModal()" title="Account &amp; Password Settings">
          <div class="user-avatar" id="userAvatar">A</div>
          <span id="userDisplayName">Admin Office</span>
        </div>

        <button type="button" class="btn btn-secondary btn-sm" id="navChangePwBtn" onclick="openChangePasswordModal()" title="Change Password" aria-label="Change Password" style="height: 32px; padding: 0 9px; font-size: 11.5px; display: inline-flex; align-items: center; gap: 5px;">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
          <span class="theme-lbl">Password</span>
        </button>

        <button type="button" class="nav-logout-btn" id="logoutNavBtn" onclick="logoutUser()" title="Sign Out of Session" aria-label="Logout">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
          <span class="nav-logout-lbl">Logout</span>
        </button>
      </div>
    </header>

    <!-- Breadcrumb Bar -->
    <div class="breadcrumb-container">
      <nav class="breadcrumb-trail">
        <a href="#" onclick="navigateTo('dash'); return false;" class="bc-link">Home</a>
        <span class="bc-sep">/</span>
        <span class="bc-current" id="breadcrumbTitle">Dashboard</span>
      </nav>
    </div>

    <!-- Notification Dropdown Popover -->
    <div class="notif-dropdown" id="notifDropdown">
      <div class="notif-header">
        <span>School Notifications</span>
        <small style="cursor: pointer; color: var(--primary);" id="clearNotifBtn">Clear</small>
      </div>
      <div class="notif-list" id="notifListContainer"></div>
    </div>
