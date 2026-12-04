// ==========================================================================
// CENTRALIZED LOGIN, AUTHENTICATION & QUICK ROLE SELECTION
// ==========================================================================

function syncRoleCredentials(role) {
  // Clear any previous error box
  const alertBox = document.getElementById("loginAlertBox");
  if (alertBox) alertBox.style.display = "none";

  const uInput = document.getElementById("loginUsername");
  const pInput = document.getElementById("loginPassword");
  if (pInput) pInput.value = ""; // Never auto-fill passwords!

  const accounts = sa_getSystemAccounts();
  const acc = accounts.find(a => a.role === role && a.status === "active");
  if (uInput && acc) {
    uInput.value = acc.username;
  }
}

function selectLoginRole(roleKey) {
  const rSelect = document.getElementById("loginRoleSelect");
  if (rSelect) {
    // Check if role option exists in select, else add it dynamically
    let opt = Array.from(rSelect.options).find(o => o.value === roleKey);
    if (!opt) {
      const sa = (window.S && S.superadmin) ? S.superadmin : null;
      const roleObj = sa && sa.roles && sa.roles[roleKey] ? sa.roles[roleKey] : (ROLE_PERMISSIONS[roleKey] || { name: roleKey });
      opt = document.createElement("option");
      opt.value = roleKey;
      opt.text = roleObj.name || roleKey;
      rSelect.appendChild(opt);
    }
    rSelect.value = roleKey;
  }

  // Update visual active state on role chips
  document.querySelectorAll(".login-role-chip").forEach(btn => {
    if (btn.dataset.role === roleKey) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  // Populate username field only (never password)
  const accounts = sa_getSystemAccounts();
  const acc = accounts.find(a => a.role === roleKey && a.status === "active");
  const uInput = document.getElementById("loginUsername");
  const pInput = document.getElementById("loginPassword");
  if (uInput && acc) {
    uInput.value = acc.username;
  }
  if (pInput) {
    pInput.value = "";
    pInput.focus();
  }

  const alertBox = document.getElementById("loginAlertBox");
  if (alertBox) alertBox.style.display = "none";
}

function instantLoginRole(roleKey) {
  // Alias for backward compatibility, behaves as secure selection (no auto-auth)
  selectLoginRole(roleKey);
}

function sa_renderQuickRoleChips() {
  const container = document.querySelector(".login-role-chips");
  if (!container) return;

  if (typeof S !== "undefined" && S && !S.superadmin) {
    try { sa_initSuperAdmin(); } catch (e) {}
  }
  const sa = (window.S && S.superadmin) ? S.superadmin : null;
  const rolesObj = (sa && sa.roles) ? sa.roles : ROLE_PERMISSIONS;

  // Active roles only
  const activeRoles = Object.keys(rolesObj).filter(k => {
    const r = rolesObj[k];
    return r && r.status !== "disabled" && r.status !== "inactive";
  });

  const iconMap = {
    SuperAdmin: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg>',
    Admin: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>',
    Principal: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>',
    DataOperator: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>',
    Accounts: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>',
    Teacher: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>',
    Parent: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>',
    Student: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>'
  };

  const defaultIcon = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 14 14"></polyline></svg>';

  container.innerHTML = activeRoles.map(rKey => {
    const rObj = rolesObj[rKey];
    const icon = iconMap[rKey] || defaultIcon;
    const name = rObj.name ? (rObj.name.length > 18 ? rObj.name.slice(0, 16) + '...' : rObj.name) : rKey;
    return `
      <button type="button" class="login-role-chip" data-role="${rKey}" onclick="selectLoginRole('${rKey}')" title="Select ${rObj.name || rKey} role">
        <span class="chip-icon" style="display:inline-flex;align-items:center;margin-right:4px;">${icon}</span>
        <span>${name}</span>
      </button>
    `;
  }).join("");

  // Also sync the loginRoleSelect options
  const rSelect = document.getElementById("loginRoleSelect");
  if (rSelect) {
    const curVal = rSelect.value;
    rSelect.innerHTML = activeRoles.map(rKey => {
      const rObj = rolesObj[rKey];
      return `<option value="${rKey}" ${rKey === curVal ? 'selected' : ''}>${rObj.name || rKey}</option>`;
    }).join("");
  }
}

async function performLogin(selectedRole, username, password) {
  const alertBox = document.getElementById("loginAlertBox");
  const submitBtn = document.getElementById("loginSubmitBtn");
  const cleanUser = (username || "").trim();

  if (!cleanUser) {
    if (alertBox) {
      alertBox.style.display = "block";
      alertBox.className = "login-alert-box error";
      alertBox.innerText = "Please enter your Admission No., Employee ID, or Username.";
    }
    return;
  }

  if (!password) {
    if (alertBox) {
      alertBox.style.display = "block";
      alertBox.className = "login-alert-box error";
      alertBox.innerText = "Please enter your password.";
    }
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="login-spinner"></span><span>Signing in...</span>';
  }

  const resetBtn = () => {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<span>Login</span>';
    }
  };

  const accounts = sa_getSystemAccounts();
  let matchedUser = accounts.find(a => String(a.username || "").toLowerCase() === cleanUser.toLowerCase());

  // 1. Account active / override lock & role status checks
  if (matchedUser) {
    if (matchedUser.status === "locked" || matchedUser.status === "disabled" || matchedUser.status === "suspended") {
      resetBtn();
      if (alertBox) {
        alertBox.style.display = "block";
        alertBox.className = "login-alert-box error";
        alertBox.innerText = "This account has been suspended by the School Administrator. Access denied.";
      }
      return;
    }
    const ov = (window.S && S.superadmin && typeof sa_resolveUserOverride === "function")
      ? sa_resolveUserOverride(S.superadmin, matchedUser.id, matchedUser.role)
      : (window.S && S.superadmin && S.superadmin.userOverrides && S.superadmin.userOverrides[matchedUser.id]);
    if (ov && ov.isLocked) {
      resetBtn();
      if (alertBox) {
        alertBox.style.display = "block";
        alertBox.className = "login-alert-box error";
        alertBox.innerText = ov.lockReason ? `Account locked: ${ov.lockReason}` : "Security lock is active on this account. Please contact the Administrator.";
      }
      return;
    }
    const roleCfg = (window.S && S.superadmin && S.superadmin.roles && S.superadmin.roles[matchedUser.role]) || null;
    if (roleCfg && (roleCfg.status === "disabled" || roleCfg.status === "inactive")) {
      resetBtn();
      if (alertBox) {
        alertBox.style.display = "block";
        alertBox.className = "login-alert-box error";
        alertBox.innerText = `Role "${roleCfg.name || matchedUser.role}" is currently disabled by the Super Administrator.`;
      }
      return;
    }
    if (window.S && S.superadmin && S.superadmin.globalSettings && S.superadmin.globalSettings.maintenanceMode && !["SuperAdmin", "Admin"].includes(matchedUser.role)) {
      resetBtn();
      if (alertBox) {
        alertBox.style.display = "block";
        alertBox.className = "login-alert-box error";
        alertBox.innerText = S.superadmin.globalSettings.maintenanceMessage || "System is under scheduled maintenance. Only Super Admin / Admin may sign in.";
      }
      return;
    }
  }

  // 2. Authenticate with backend API first (Hostinger MySQL / Express Preview)
  let serverUser = null;
  let serverRejected = false;
  let serverMessage = "";

  try {
    const resp = await fetch("api/auth.php?action=login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ role: selectedRole || "", username: cleanUser, password })
    });
    const res = await resp.json().catch(() => null);
    if (resp.ok && res && res.success && res.user) {
      serverUser = res.user;
    } else if (resp.status === 401 || resp.status === 403 || (res && res.success === false)) {
      serverRejected = true;
      serverMessage = (res && res.message) ? res.message : "Invalid username or password.";
    }
  } catch (e) {
    // Offline/static fallback handled below
  }

  let sessionUser = null;

  if (serverUser) {
    sessionUser = Object.assign({}, serverUser);
    if (matchedUser) {
      if (!sessionUser.studentId && matchedUser.studentId) sessionUser.studentId = matchedUser.studentId;
      if (!sessionUser.staffId && matchedUser.staffId) sessionUser.staffId = matchedUser.staffId;
    }
  } else {
    // Fallback for client-only newly created records or offline static usage
    const localMatchValid = matchedUser && (!selectedRole || selectedRole === matchedUser.role) && matchedUser.password && password === matchedUser.password;
    if (localMatchValid && !serverRejected) {
      sessionUser = {
        userId: matchedUser.id,
        username: matchedUser.username,
        name: matchedUser.name,
        role: matchedUser.role,
        dept: matchedUser.dept,
        studentId: matchedUser.studentId || null,
        staffId: matchedUser.staffId || null,
        mustChangePassword: Boolean(matchedUser.mustChangePassword),
        timestamp: new Date().toISOString()
      };
    } else if (localMatchValid && serverRejected && matchedUser.id >= 1000) {
      // Newly created client-side student/staff whose record may not have synced to backend yet
      sessionUser = {
        userId: matchedUser.id,
        username: matchedUser.username,
        name: matchedUser.name,
        role: matchedUser.role,
        dept: matchedUser.dept,
        studentId: matchedUser.studentId || null,
        staffId: matchedUser.staffId || null,
        mustChangePassword: Boolean(matchedUser.mustChangePassword),
        timestamp: new Date().toISOString()
      };
    } else {
      resetBtn();
      if (alertBox) {
        alertBox.style.display = "block";
        alertBox.className = "login-alert-box error";
        alertBox.innerText = serverMessage || "Invalid username or password. Please verify your Login ID and password (DDMMYYYY).";
      }
      return;
    }
  }

  resetBtn();

  // Save remembered username preference
  try {
    const rememberBox = document.getElementById("loginRememberMe");
    if (rememberBox && rememberBox.checked) {
      localStorage.setItem("ies_remembered_user", sessionUser.username);
    } else {
      localStorage.removeItem("ies_remembered_user");
    }
  } catch (e) {}

  // Set Verified Authenticated Session
  const verifiedRole = sessionUser.role;
  const verifiedUserId = sessionUser.userId;
  window.activeUserId = verifiedUserId;
  window.currentRole = verifiedRole;
  window.HOSTINGER_SESSION_USER = sessionUser;

  try {
    sessionStorage.setItem("ies_active_session", JSON.stringify(sessionUser));
  } catch (e) {}

  if (typeof syncFromServerState === "function") {
    try { await syncFromServerState(true); } catch (e) {}
  }

  // Enforce server-synced locks / maintenance mode after fresh state pull
  if (window.S && S.superadmin) {
    if (typeof sa_reconcileSuperAdminCatalog === "function") sa_reconcileSuperAdminCatalog();
    if (typeof sa_syncRolePermissions === "function") sa_syncRolePermissions();
    const postOv = typeof sa_resolveUserOverride === "function" ? sa_resolveUserOverride(S.superadmin, verifiedUserId, verifiedRole) : null;
    const postAcc = typeof sa_resolveAccount === "function" ? sa_resolveAccount(verifiedUserId) : null;
    const postRoleCfg = S.superadmin.roles && S.superadmin.roles[verifiedRole];
    const blockedByLock = (postOv && postOv.isLocked) || (postAcc && ["locked", "disabled", "suspended"].includes(postAcc.status));
    const blockedByRole = verifiedRole !== "SuperAdmin" && postRoleCfg && (postRoleCfg.status === "disabled" || postRoleCfg.status === "inactive");
    const blockedByMaint = S.superadmin.globalSettings && S.superadmin.globalSettings.maintenanceMode && !["SuperAdmin", "Admin"].includes(verifiedRole);
    if (blockedByLock || blockedByRole || blockedByMaint) {
      sessionStorage.removeItem("ies_active_session");
      window.HOSTINGER_SESSION_USER = null;
      window.activeUserId = null;
      if (alertBox) {
        alertBox.style.display = "block";
        alertBox.className = "login-alert-box error";
        alertBox.innerText = blockedByMaint
          ? (S.superadmin.globalSettings.maintenanceMessage || "System is under maintenance.")
          : (blockedByRole ? `Role "${verifiedRole}" is currently disabled.` : "Your account is currently locked by the Super Administrator.");
      }
      return;
    }
  }

  const roleData = (window.S && S.superadmin && S.superadmin.roles && S.superadmin.roles[verifiedRole]) ||
                   ROLE_PERMISSIONS[verifiedRole] ||
                   ROLE_PERMISSIONS.Admin;

  // UI Transition
  const loginScreen = document.getElementById("loginScreen");
  const appContainer = document.getElementById("appMainContainer");
  if (document.body) document.body.classList.add("ies-authenticated");
  if (loginScreen) loginScreen.style.display = "none";
  if (appContainer) appContainer.style.display = "flex";

  // Apply Role Permissions (Read-only topbar badge, restricted sidebar)
  applyRolePermissions(verifiedRole);

  // Navigate to authorized landing view (or first active allowed view if defaultView was disabled)
  let targetLandingView = roleData.defaultView || "dash";
  if (verifiedRole !== "SuperAdmin" && typeof sa_getUserAllowedViews === "function") {
    const allowedList = sa_getUserAllowedViews(verifiedUserId, verifiedRole);
    if (allowedList.length > 0 && !allowedList.includes(targetLandingView)) {
      targetLandingView = allowedList[0];
    }
  }
  navigateTo(targetLandingView);
  window.scrollTo(0, 0);

  if (typeof _iesStartLiveSync === "function") {
    _iesStartLiveSync();
  }

  showToast(`Welcome, ${sessionUser.name} (${roleData.name})`, "success");
  if (typeof sa_logSecurityAction === "function") {
    sa_logSecurityAction("USER_LOGIN_SUCCESS", `User: ${sessionUser.username}`, "Logged Out", `Role: ${verifiedRole}`, `Authenticated session started.`);
  } else if (typeof logAction === "function") {
    logAction(`User logged in as ${sessionUser.name} [${verifiedRole}]`);
  }
}

function handleFormLogin(e) {
  if (e) e.preventDefault();
  const rSelect = document.getElementById("loginRoleSelect");
  const uInput = document.getElementById("loginUsername");
  const pInput = document.getElementById("loginPassword");

  const role = rSelect ? rSelect.value : "";
  const u = uInput ? uInput.value.trim() : "";
  const p = pInput ? pInput.value.trim() : "";

  performLogin(role, u, p);
}



function toggleLoginPasswordVisibility() {
  const pInput = document.getElementById("loginPassword");
  const eyeBtn = document.getElementById("togglePasswordBtn");
  if (!pInput) return;
  if (pInput.type === "password") {
    pInput.type = "text";
    if (eyeBtn) {
      eyeBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>';
      eyeBtn.setAttribute("aria-label", "Hide password");
    }
  } else {
    pInput.type = "password";
    if (eyeBtn) {
      eyeBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>';
      eyeBtn.setAttribute("aria-label", "Show password");
    }
  }
}

function handleForgotPassword() {
  const alertBox = document.getElementById("loginAlertBox");
  if (alertBox) {
    alertBox.style.display = "block";
    alertBox.className = "login-alert-box info";
    alertBox.innerHTML = '<div style="display:flex;align-items:flex-start;gap:8px;">' +
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="flex-shrink:0;margin-top:2px;"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>' +
      '<div><strong>Login Guide:</strong><br>' +
      '&bull; <b>Students:</b> Username = Admission No., Initial Password = Date of Birth (<code>DDMMYYYY</code>).<br>' +
      '&bull; <b>Teachers &amp; Staff:</b> Username = Employee ID (e.g. <code>IES-EMP-002</code>), Initial Password = Date of Birth (<code>DDMMYYYY</code>).<br>' +
      '&bull; For forgotten or custom passwords, please contact the School Admin Office.</div>' +
      '</div>';
  }
}

function openChangePasswordModal() {
  const sess = typeof getActiveSessionUser === "function" ? getActiveSessionUser() : window.HOSTINGER_SESSION_USER;
  if (!sess) return;
  showModal(`
    <div class="modal-content" style="max-width: 440px;">
      <div class="modal-header">
        <div>
          <div class="modal-title">Account &amp; Password Security</div>
          <small style="color: var(--text-muted);">Signed in as <b>${esc(sess.name)}</b> (<code>${esc(sess.username)}</code>)</small>
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body" style="padding: 20px;">
        <div id="cpAlertBox" class="login-alert-box" style="display:none;"></div>
        <form id="changePasswordForm" onsubmit="submitChangePasswordForm(event)">
          <div class="form-group">
            <label class="form-label">Current Password *</label>
            <input type="password" id="cpCurrentPw" class="form-control" required autocomplete="current-password" placeholder="Enter current password (e.g. DDMMYYYY)">
          </div>
          <div class="form-group">
            <label class="form-label">New Password *</label>
            <input type="password" id="cpNewPw" class="form-control" required minlength="4" autocomplete="new-password" placeholder="Minimum 4 characters">
          </div>
          <div class="form-group">
            <label class="form-label">Confirm New Password *</label>
            <input type="password" id="cpConfirmPw" class="form-control" required minlength="4" autocomplete="new-password" placeholder="Re-enter new password">
          </div>
          <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:18px;">
            <button type="button" class="btn btn-secondary btn-sm" onclick="closeModal()">Cancel</button>
            <button type="submit" class="btn btn-primary btn-sm" id="cpSubmitBtn">Update Password</button>
          </div>
        </form>
      </div>
    </div>
  `);
}

async function submitChangePasswordForm(e) {
  if (e) e.preventDefault();
  const cur = (document.getElementById("cpCurrentPw")?.value || "").trim();
  const nw = (document.getElementById("cpNewPw")?.value || "").trim();
  const cfm = (document.getElementById("cpConfirmPw")?.value || "").trim();
  const alertEl = document.getElementById("cpAlertBox");

  const showCpError = msg => {
    if (alertEl) {
      alertEl.style.display = "block";
      alertEl.className = "login-alert-box error";
      alertEl.innerText = msg;
    }
  };

  if (nw.length < 4) return showCpError("New password must be at least 4 characters long.");
  if (nw !== cfm) return showCpError("New password and confirmation do not match.");

  const sess = typeof getActiveSessionUser === "function" ? getActiveSessionUser() : window.HOSTINGER_SESSION_USER;
  if (!sess) return showCpError("No active session found.");

  try {
    const resp = await fetch("api/auth.php?action=change_password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ currentPassword: cur, newPassword: nw })
    });
    const res = await resp.json().catch(() => null);
    if (!resp.ok || (res && res.success === false)) {
      return showCpError((res && res.message) || "Current password is incorrect.");
    }
  } catch (err) {
    // Fallback local verification if offline
    const acc = sa_getSystemAccounts().find(a => a.username.toLowerCase() === String(sess.username).toLowerCase());
    if (acc && acc.password !== cur) {
      return showCpError("Current password is incorrect.");
    }
  }

  // Sync local account password
  if (window.S && S.superadmin && Array.isArray(S.superadmin.accounts)) {
    const acc = S.superadmin.accounts.find(a => a.username.toLowerCase() === String(sess.username).toLowerCase());
    if (acc) {
      acc.password = nw;
      acc.mustChangePassword = false;
      if (typeof saveState === "function") saveState();
    }
  }
  sess.mustChangePassword = false;
  window.HOSTINGER_SESSION_USER = sess;
  try { sessionStorage.setItem("ies_active_session", JSON.stringify(sess)); } catch (err) {}

  closeModal();
  showToast("Password updated successfully.", "success");
  if (typeof logAction === "function") logAction(`Password updated for user ${sess.username}`);
}

// Issued Login Credentials Confirmation Modal (Admissions & Staff)
function openIssuedCredentialsModal(info) {
  const safeName = esc(info && info.name ? info.name : "User");
  const safeSub = esc(info && info.subtitle ? info.subtitle : "");
  const safeUser = esc(info && info.username ? info.username : "");
  const safePass = esc(info && info.password ? info.password : "");
  const safeRole = esc(info && info.roleLabel ? info.roleLabel : "Portal Account");
  const safeTitle = esc(info && info.title ? info.title : "Portal Login Credentials Issued");

  showModal(`
    <div class="modal-content" style="max-width:480px;">
      <div class="modal-header">
        <div>
          <div class="modal-title">${safeTitle}</div>
          <small style="color:#8898aa;">Ready for immediate login &middot; Saved to Database</small>
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <div style="background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.28);border-radius:10px;padding:12px 14px;margin-bottom:16px;">
          <div style="font-size:12px;font-weight:700;color:#10b981;text-transform:uppercase;letter-spacing:.04em;">${safeRole}</div>
          <div style="font-size:16px;font-weight:800;margin-top:2px;">${safeName}</div>
          ${safeSub ? `<div style="font-size:12px;color:#8898aa;margin-top:2px;">${safeSub}</div>` : ""}
        </div>

        <div style="background:rgba(59,130,246,0.08);border:1px solid rgba(59,130,246,0.25);border-radius:10px;padding:14px 16px;margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:10px;border-bottom:1px solid rgba(148,163,184,0.2);">
            <span style="font-size:12px;color:#8898aa;font-weight:600;">Login ID / Username</span>
            <code id="issuedCredUser" style="font-size:15px;font-weight:800;color:#3b82f6;">${safeUser}</code>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding-top:10px;">
            <span style="font-size:12px;color:#8898aa;font-weight:600;">Initial Password (DOB DDMMYYYY)</span>
            <code id="issuedCredPass" style="font-size:15px;font-weight:800;color:#10b981;">${safePass}</code>
          </div>
        </div>

        <p style="font-size:12px;color:#8898aa;line-height:1.5;margin:0 0 16px;">
          Share these credentials with the user. They can sign in directly on the login screen and update their password anytime from the top navbar.
        </p>

        <div style="display:flex;gap:10px;justify-content:flex-end;">
          <button type="button" class="btn btn-outline btn-sm" id="copyIssuedCredBtn">Copy Credentials</button>
          <button type="button" class="btn btn-primary btn-sm" onclick="closeModal()">Done</button>
        </div>
      </div>
    </div>
  `);

  const copyBtn = document.getElementById("copyIssuedCredBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      const txt = `Ideal English School ERP Login\nName: ${info.name || ""}\nRole: ${info.roleLabel || ""}\nUsername: ${info.username || ""}\nPassword: ${info.password || ""}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => {
          showToast("Credentials copied to clipboard.", "success");
        }).catch(() => {
          showToast(`Username: ${info.username} | Password: ${info.password}`, "info");
        });
      } else {
        showToast(`Username: ${info.username} | Password: ${info.password}`, "info");
      }
    });
  }
}

function logoutUser() {
  if (typeof _iesStopLiveSync === "function") {
    _iesStopLiveSync();
  }
  try {
    fetch('api/auth.php?action=logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
  } catch(e) {}
  window.HOSTINGER_SESSION_USER = null;
  window.activeUserId = null;
  try {
    sessionStorage.removeItem("ies_active_session");
  } catch (e) {}

  const notifDropdown = document.getElementById("notifDropdown");
  if (notifDropdown) notifDropdown.classList.remove("show");
  const sidebarNav = document.getElementById("sidebarNav");
  const sidebarBackdrop = document.getElementById("sidebarBackdrop");
  if (sidebarNav) sidebarNav.classList.remove("show");
  if (sidebarBackdrop) sidebarBackdrop.classList.remove("show");
  if (document.body) {
    document.body.classList.remove("mobile-portal-mode");
    document.body.classList.remove("ies-authenticated");
  }
  const mobileDock = document.getElementById("mobileBottomNav");
  if (mobileDock) mobileDock.innerHTML = "";
  if (typeof closeModal === "function") closeModal();

  const pInput = document.getElementById("loginPassword");
  if (pInput) pInput.value = "";

  const loginScreen = document.getElementById("loginScreen");
  const appContainer = document.getElementById("appMainContainer");

  if (appContainer) appContainer.style.display = "none";
  if (loginScreen) {
    loginScreen.style.display = "flex";
    const alertBox = document.getElementById("loginAlertBox");
    if (alertBox) alertBox.style.display = "none";
  }
  window.scrollTo(0, 0);

  showToast("Logged out of session. Please sign in to continue.", "info");
  logAction("User signed out from ERP session");
}

function handleGlobalSearch(query) {
  globalSearchQuery = query || "";
  if (currentView === "dash") {
    if (typeof searchQuickDesk === "function") searchQuickDesk(globalSearchQuery);
    return;
  }
  if (currentView !== "stu") {
    navigateTo("stu");
  } else {
    renderStudents();
  }
}

function toggleNotifDropdown(e) {
  if (e && typeof e.stopPropagation === "function") e.stopPropagation();
  const notifDropdown = document.getElementById("notifDropdown");
  if (!notifDropdown) return;
  const willShow = !notifDropdown.classList.contains("show");
  notifDropdown.classList.toggle("show", willShow);
  if (!willShow) return;

  const list = document.getElementById("notifListContainer");
  if (!list || !window.S) return;
  const dues = (S.stu || []).filter(s => s.due > 0);
  list.innerHTML = `
    <div class="notif-item">
      <b>Session ${AY} Active</b>
      <small>${(S.stu || []).length} students enrolled across ${CLS.length} classes.</small>
    </div>
    ${dues.length ? `
      <div class="notif-item" onclick="navigateTo('fee')">
        <b style="color:var(--danger);">${dues.length} Students Have Pending Fees</b>
        <small>Total dues: ${rs(dues.reduce((a,s)=>a+s.due,0))}. Click to open Fee Counter.</small>
      </div>
    ` : ""}
    ${(S.not || []).slice(0, 3).map(n => `
      <div class="notif-item" onclick="navigateTo('not')">
        <b>${esc(n.t)}</b>
        <small>${esc(n.d || "")}</small>
      </div>
    `).join("")}
  `;
}


function initApp() {
  if (typeof sa_initSuperAdmin === 'function') {
    sa_initSuperAdmin();
  }
  if (typeof initThemeSystem === 'function') {
    initThemeSystem();
  }
  try {
    // Navigation item clicks
    $$(".nav-item").forEach(item => {
      item.addEventListener("click", () => {
        navigateTo(item.dataset.view);
      });
    });

    // Sidebar toggle is wired via onclick="toggleSidebar()" in navbar.php & mobile dock

    // Role Switching Disabled: Roles are authenticated exclusively on the login page
    if (typeof sa_renderQuickRoleChips === "function") {
      sa_renderQuickRoleChips();
    }

    // Notifications dropdown outside-click & clear handler
    const notifDropdown = $("#notifDropdown");
    const clearNotifBtn = $("#clearNotifBtn");
    if (notifDropdown) {
      document.addEventListener("click", () => {
        notifDropdown.classList.remove("show");
      });
    }
    if (clearNotifBtn && notifDropdown) {
      clearNotifBtn.addEventListener("click", e => {
        e.stopPropagation();
        const badge = document.getElementById("notifBadge");
        if (badge) badge.style.display = "none";
        notifDropdown.classList.remove("show");
      });
    }

    // Check active login session (prefer authoritative backend cookie session)
    let activeSession = null;
    if (window.HOSTINGER_SESSION_USER && window.HOSTINGER_SESSION_USER.role) {
      activeSession = window.HOSTINGER_SESSION_USER;
      try { sessionStorage.setItem("ies_active_session", JSON.stringify(activeSession)); } catch (e) {}
    } else {
      try {
        const saved = sessionStorage.getItem("ies_active_session");
        if (saved) {
          activeSession = JSON.parse(saved);
          window.HOSTINGER_SESSION_USER = activeSession;
        }
      } catch (e) {}
    }

    const loginScreen = document.getElementById("loginScreen");
    const appContainer = document.getElementById("appMainContainer");
    const activeRoleObj = activeSession && activeSession.role
      ? ((window.S && S.superadmin && S.superadmin.roles && S.superadmin.roles[activeSession.role]) || ROLE_PERMISSIONS[activeSession.role])
      : null;

    const initOv = (activeSession && window.S && S.superadmin && typeof sa_resolveUserOverride === "function")
      ? sa_resolveUserOverride(S.superadmin, activeSession.userId, activeSession.role)
      : null;
    const initRoleDisabled = activeSession && activeSession.role !== "SuperAdmin" && activeRoleObj && (activeRoleObj.status === "disabled" || activeRoleObj.status === "inactive");
    const initLocked = Boolean(initOv && initOv.isLocked);

    if (activeSession && activeRoleObj && !initLocked && !initRoleDisabled) {
      // User is authenticated: Show application interface
      window.activeUserId = activeSession.userId || null;
      if (document.body) document.body.classList.add("ies-authenticated");
      if (loginScreen) loginScreen.style.display = "none";
      if (appContainer) appContainer.style.display = "flex";
      applyRolePermissions(activeSession.role);
      let startView = activeRoleObj.defaultView || "dash";
      if (activeSession.role !== "SuperAdmin" && typeof sa_getUserAllowedViews === "function") {
        const allowedList = sa_getUserAllowedViews(activeSession.userId, activeSession.role);
        if (allowedList.length > 0 && !allowedList.includes(startView)) {
          startView = allowedList[0];
        }
      }
      navigateTo(startView);
      window.scrollTo(0, 0);
      if (typeof syncFromServerState === "function") {
        syncFromServerState(true).then(changed => {
          if (changed) {
            if (typeof sa_renderQuickRoleChips === "function") sa_renderQuickRoleChips();
            applyRolePermissions(activeSession.role);
            navigateTo(currentView || startView);
          }
        }).catch(() => {});
      }
      if (typeof _iesStartLiveSync === "function") {
        _iesStartLiveSync();
      }
    } else {
      // Not authenticated: Display Login Page first before entry
      if (document.body) document.body.classList.remove("ies-authenticated");
      if (loginScreen) loginScreen.style.display = "flex";
      if (appContainer) appContainer.style.display = "none";
      try {
        const rememberedUser = localStorage.getItem("ies_remembered_user");
        const uInput = document.getElementById("loginUsername");
        const pInput = document.getElementById("loginPassword");
        const remCheck = document.getElementById("loginRememberMe");
        if (rememberedUser && uInput) {
          uInput.value = rememberedUser;
          if (remCheck) remCheck.checked = true;
          if (pInput) pInput.focus();
        } else if (uInput) {
          uInput.focus();
        }
      } catch (e) {}
    }
  } catch (err) {
    console.error("IES ERP init error:", err);
    const container = document.getElementById("pageContent");
    if (container) {
      container.innerHTML = `
        <div style="background:#282e3c; border:1px solid #e55353; border-radius:12px; padding:24px; margin:24px; color:#fff;">
          <h3 style="color:#e55353; margin-top:0;">&#9888;&#65039; System Auto-Recovery</h3>
          <p>The system encountered a minor start error: <code>` + esc(err.message) + `</code></p>
          <button class="btn btn-primary" onclick="localStorage.removeItem('` + STORAGE_KEY + `'); location.reload();">Click to Refresh Database</button>
        </div>
      `;
    }
  }
}
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}

// Global F1-F5 Keyboard Shortcuts (controlled by Super Admin -> Dashboard Layout per role)
if (typeof document !== "undefined" && !window._iesShortcutKeydownBound) {
  window._iesShortcutKeydownBound = true;
  document.addEventListener("keydown", function (e) {
    if (!document.body || !document.body.classList.contains("ies-authenticated")) return;
    if (!window.S || !S.superadmin || !S.superadmin.dashboardConfigs) return;
    const keyMap = {
      F1: { flag: "f1", view: "adm" },
      F2: { flag: "f2", view: "fee" },
      F3: { flag: "f3", view: "att" },
      F4: { flag: "f4", view: "exm" },
      F5: { flag: "f5", view: "prc" }
    };
    const binding = keyMap[e.key];
    if (!binding) return;
    const role = window.currentRole || "Admin";
    const cfg = S.superadmin.dashboardConfigs[role];
    const shortcuts = (cfg && cfg.shortcuts) || null;
    const isEnabled = shortcuts
      ? (shortcuts[binding.flag] !== undefined ? shortcuts[binding.flag] : shortcuts[e.key])
      : undefined;
    // Only intercept if Super Admin explicitly enabled shortcut for this role (or SuperAdmin default)
    if (role !== "SuperAdmin" && !isEnabled) return;
    if (role === "SuperAdmin" && isEnabled === false) return;
    if (typeof sa_isModuleActive === "function" && !sa_isModuleActive(binding.view)) return;
    e.preventDefault();
    if (typeof navigateTo === "function") navigateTo(binding.view);
  });
}
