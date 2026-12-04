// ==========================================
// COMPREHENSIVE ROLE-BASED ACCESS CONTROL (RBAC) & SYMBOLS
// ==========================================
const ALL_SYSTEM_VIEWS = [
  "dash", "acad", "stu", "adm", "att", "cls", "fee", "exp", "exm", "prc", "stf",
  "stf_att", "proxy", "pay", "tt", "hw", "not", "iep", "por", "rep", "aud", "set", "superadmin"
];

// ==========================================================================
// IES ERP: CENTRAL ROLE CONFIGURATION & DYNAMIC ROLE SYNCHRONIZATION
// ==========================================================================

const ROLE_PERMISSIONS = {
  SuperAdmin: {
    name: "Super Administrator",
    user: "Master Super Admin",
    title: "Supreme Master Control Access",
    badge: "Super Admin",
    badgeClass: "badge-danger",
    allowedViews: ALL_SYSTEM_VIEWS.concat(["superadmin"]),
    defaultView: "superadmin",
    canDeleteStudent: true,
    canCollectFee: true,
    canEditMarks: true,
    canApproveLeave: true,
    canManagePayroll: true,
    canManageSettings: true,
    canIssueTC: true,
    canExportReports: true,
    desc: "Supreme master authority: Unrestricted control over all ERP modules, configuration, security, user permissions, and custom features."
  },
  Admin: {
    name: "Administrator (Master)",
    user: "System Administrator",
    title: "Full Administrative Access",
    badge: "Admin",
    badgeClass: "badge-primary",
    allowedViews: ALL_SYSTEM_VIEWS.concat(["superadmin"]),
    defaultView: "dash",
    canDeleteStudent: true,
    canCollectFee: true,
    canEditMarks: true,
    canApproveLeave: true,
    canManagePayroll: true,
    canManageSettings: true,
    canIssueTC: true,
    canExportReports: true,
    desc: "Full operational access across school modules: Student Directory, Admissions, Fee Counter, Accounts, Payroll, Examinations, Print Centre, System Settings."
  },
  Principal: {
    name: "Principal / Headmaster",
    user: "L. Makhan Singha (Headmaster)",
    title: "Academic & Administrative Oversight",
    badge: "Principal",
    badgeClass: "badge-info",
    allowedViews: ["dash", "acad", "stu", "adm", "att", "cls", "exm", "prc", "stf", "stf_att", "proxy", "pay", "tt", "hw", "not", "iep", "por", "rep", "aud"],
    defaultView: "dash",
    canDeleteStudent: true,
    canCollectFee: false,
    canEditMarks: true,
    canApproveLeave: true,
    canManagePayroll: true,
    canManageSettings: false,
    canIssueTC: true,
    canExportReports: true,
    desc: "Academic & institutional oversight: monitors class attendance, student directory, 4-evaluation progress, marks verification, staff leave approvals."
  },
  DataOperator: {
    name: "Data Operator",
    user: "Biplab Sharma (Data Entry)",
    title: "Student, Exam & ID Card Data Workspace",
    badge: "Data Operator",
    badgeClass: "badge-warning",
    allowedViews: ["dash", "stu", "adm", "exm", "prc", "att", "fee", "stf", "not"],
    defaultView: "stu",
    canDeleteStudent: false,
    canCollectFee: false,
    canEditMarks: true,
    canApproveLeave: false,
    canManagePayroll: false,
    canManageSettings: false,
    canIssueTC: false,
    canExportReports: false,
    desc: "Operational data entry specialist: Student records view/add/edit, student admission and documents, 4-evaluation exam marks entry, marksheet & ID card generation and printing, daily attendance entry, and read-only fee dues viewing."
  },
  Accounts: {
    name: "Accounts Staff (Cashier)",
    user: "Sunita Devi (Fee Clerk)",
    title: "Fee Counter & Daily Accounts",
    badge: "Accounts Cashier",
    badgeClass: "badge-success",
    allowedViews: ["fee", "dash", "stu", "exp", "prc", "not", "rep"],
    defaultView: "fee",
    canDeleteStudent: false,
    canCollectFee: true,
    canEditMarks: false,
    canApproveLeave: false,
    canManagePayroll: false,
    canManageSettings: false,
    canIssueTC: false,
    canExportReports: true,
    desc: "Fee collection counter: records cash / UPI payments, generates official vouchers, tracks dues, and records school expenses."
  },
  Teacher: {
    name: "Class Teacher (Faculty)",
    user: "Anima Dey (Class I Teacher)",
    title: "Classroom Workspace & Academic Evaluation",
    badge: "Class Teacher",
    badgeClass: "badge-warning",
    allowedViews: ["thome", "tprof", "cls", "sub", "tt", "att", "tatt", "tproxy", "hw", "exm", "not"],
    defaultView: "thome",
    canDeleteStudent: false,
    canCollectFee: false,
    canEditMarks: true,
    canApproveLeave: false,
    canManagePayroll: false,
    canManageSettings: false,
    canIssueTC: false,
    canExportReports: false,
    desc: "Teaching faculty: assigned classes, student roll register, daily attendance, homework evaluation, and examination marks entry."
  },
  Parent: {
    name: "Student & Parent Portal",
    user: "Snehasish Dey / Prerona Paul",
    title: "Student Learning & Parent Portal",
    badge: "Student / Parent",
    badgeClass: "badge-info",
    allowedViews: ["shome", "sprof", "tt", "satt", "hw", "exm", "sfee", "sprn", "not"],
    defaultView: "shome",
    canDeleteStudent: false,
    canCollectFee: false,
    canEditMarks: false,
    canApproveLeave: false,
    canManagePayroll: false,
    canManageSettings: false,
    canIssueTC: false,
    canExportReports: false,
    desc: "Student desk & parent portal: progress cards, timetable schedule, student diary and fee receipts."
  },
  Student: {
    name: "Student Portal",
    user: "Student Account",
    title: "Student Learning Desk",
    badge: "Student",
    badgeClass: "badge-info",
    allowedViews: ["shome", "sprof", "tt", "satt", "hw", "exm", "sfee", "sprn", "not"],
    defaultView: "shome",
    canDeleteStudent: false,
    canCollectFee: false,
    canEditMarks: false,
    canApproveLeave: false,
    canManagePayroll: false,
    canManageSettings: false,
    canIssueTC: false,
    canExportReports: false,
    desc: "Personal student portal: attendance record, timetable, homework, 4-evaluation results, admit card and fee receipts."
  }
};


window.ROLE_PERMISSIONS = ROLE_PERMISSIONS;

// ==========================================================================
// SYSTEM ACCOUNTS REPOSITORY (SINGLE SOURCE OF TRUTH FOR AUTHENTICATION)
// ==========================================================================
const SYSTEM_ACCOUNTS = [
  { id: 999, username: "superadmin", password: "123", role: "SuperAdmin", name: "Supreme Master Admin", dept: "Executive Board", phone: "9862000000", status: "active" },
  { id: 1,   username: "admin",      password: "123", role: "Admin",      name: "System Administrator",  dept: "Administration",  phone: "9862000001", status: "active" },
  { id: 2,   username: "principal",  password: "123", role: "Principal",  name: "L. Makhan Singha",      dept: "Academics",       phone: "9862000002", status: "active", staffId: 1 },
  { id: 4,   username: "operator",   password: "123", role: "DataOperator", name: "Biplab Sharma",       dept: "Data Operations", phone: "9862000004", status: "active" },
  { id: 3,   username: "accounts",   password: "123", role: "Accounts",   name: "Sunita Devi (Fee Clerk)", dept: "Finance",        phone: "9862000003", status: "active", staffId: 6 },
  { id: 5,   username: "teacher",    password: "123", role: "Teacher",    name: "Ritu Das (Faculty)",    dept: "Academics",       phone: "9862000005", status: "active", staffId: 2 },
  { id: 6,   username: "parent",     password: "123", role: "Parent",     name: "Pradip Paul (Parent)",  dept: "Primary Wing",    phone: "9862000006", status: "active", studentId: 1 }
];

function syncDirectoryAccounts() {
  if (!window.S || !S.superadmin) return;
  if (!Array.isArray(S.superadmin.accounts) || S.superadmin.accounts.length === 0) {
    S.superadmin.accounts = JSON.parse(JSON.stringify(SYSTEM_ACCOUNTS));
  }
  const accounts = S.superadmin.accounts;

  // Ensure baseline institutional accounts preserve linked IDs
  SYSTEM_ACCOUNTS.forEach(sys => {
    const existing = accounts.find(a => a.username.toLowerCase() === sys.username.toLowerCase());
    if (!existing) {
      accounts.push(Object.assign({}, sys));
    } else {
      if (sys.studentId && !existing.studentId) existing.studentId = sys.studentId;
      if (sys.staffId && !existing.staffId) existing.staffId = sys.staffId;
    }
  });

  // Ensure every student in S.stu has an individual login (Admission No + DDMMYYYY DOB password)
  if (Array.isArray(S.stu)) {
    S.stu.forEach(s => {
      if (!s || !s.adm) return;
      const admLower = String(s.adm).trim().toLowerCase();
      const existing = accounts.find(a =>
        (a.studentId && Number(a.studentId) === Number(s.id)) ||
        String(a.username || "").trim().toLowerCase() === admLower
      );
      const dobPw = typeof iesFormatDobPassword === "function" ? iesFormatDobPassword(s.dob, "01012010") : "01012010";
      if (!existing) {
        accounts.push({
          id: 1000 + Number(s.id),
          username: String(s.adm).trim(),
          password: dobPw,
          role: "Student",
          name: s.name,
          dept: "Class " + s.cls,
          phone: s.phone || "",
          status: s.status === "TC" ? "disabled" : "active",
          studentId: s.id,
          staffId: null,
          mustChangePassword: true
        });
      } else {
        existing.studentId = s.id;
        existing.name = s.name;
        existing.dept = "Class " + s.cls;
      }
    });
  }

  // Ensure every staff/teacher in S.stf has an individual login (IES-EMP-XXX + DDMMYYYY DOB password)
  if (Array.isArray(S.stf)) {
    S.stf.forEach(f => {
      if (!f || !f.id) return;
      const code = typeof getStaffEmpCode === "function" ? getStaffEmpCode(f) : `IES-EMP-${String(f.id).padStart(3, "0")}`;
      const codeLower = code.toLowerCase();
      const existing = accounts.find(a =>
        (a.staffId && Number(a.staffId) === Number(f.id) && a.id >= 2000) ||
        String(a.username || "").trim().toLowerCase() === codeLower
      );
      const dobPw = typeof iesFormatDobPassword === "function" ? iesFormatDobPassword(f.dob, "01011990") : "01011990";
      const mappedRole = typeof determineStaffRole === "function" ? determineStaffRole(f) : "Teacher";
      if (!existing) {
        accounts.push({
          id: 2000 + Number(f.id),
          username: code,
          password: dobPw,
          role: mappedRole,
          name: f.name,
          dept: f.type === "Teaching" ? "Academics" : "Administration",
          phone: f.phone || "",
          status: "active",
          studentId: null,
          staffId: f.id,
          mustChangePassword: true
        });
      } else {
        existing.staffId = f.id;
        existing.name = f.name;
      }
    });
  }
}

function provisionStudentLoginAccount(s, syncServer = true) {
  if (!s || !s.adm) return null;
  if (typeof S !== "undefined" && S) window.S = S;
  if (window.S && !S.superadmin && typeof sa_initSuperAdmin === "function") sa_initSuperAdmin();

  const pw = typeof iesFormatDobPassword === "function" ? iesFormatDobPassword(s.dob, "01012010") : "01012010";
  const username = String(s.adm).trim();
  const payload = {
    id: 1000 + Number(s.id),
    username,
    password: pw,
    role: "Student",
    name: s.name,
    dept: "Class " + s.cls,
    phone: s.phone || "",
    status: "active",
    studentId: s.id,
    staffId: null,
    mustChangePassword: true
  };

  if (window.S && S.superadmin) {
    S.superadmin.accounts = S.superadmin.accounts || JSON.parse(JSON.stringify(SYSTEM_ACCOUNTS));
    const idx = S.superadmin.accounts.findIndex(a =>
      (a.studentId && Number(a.studentId) === Number(s.id)) ||
      String(a.username || "").toLowerCase() === username.toLowerCase()
    );
    if (idx >= 0) {
      S.superadmin.accounts[idx] = Object.assign({}, S.superadmin.accounts[idx], {
        username,
        name: s.name,
        dept: "Class " + s.cls,
        phone: s.phone || "",
        studentId: s.id,
        password: S.superadmin.accounts[idx].mustChangePassword !== false ? pw : S.superadmin.accounts[idx].password
      });
    } else {
      S.superadmin.accounts.push(payload);
    }
    if (typeof saveState === "function") saveState();
  }

  if (syncServer) {
    try {
      fetch("api/auth.php?action=sync_account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }).catch(() => {});
    } catch (e) {}
  }
  return { username, password: pw, role: "Student" };
}

function provisionStaffLoginAccount(f, syncServer = true) {
  if (!f || !f.id) return null;
  if (typeof S !== "undefined" && S) window.S = S;
  if (window.S && !S.superadmin && typeof sa_initSuperAdmin === "function") sa_initSuperAdmin();

  const username = typeof getStaffEmpCode === "function" ? getStaffEmpCode(f) : `IES-EMP-${String(f.id).padStart(3, "0")}`;
  const pw = typeof iesFormatDobPassword === "function" ? iesFormatDobPassword(f.dob, "01011990") : "01011990";
  const mappedRole = typeof determineStaffRole === "function" ? determineStaffRole(f) : "Teacher";
  const payload = {
    id: 2000 + Number(f.id),
    username,
    password: pw,
    role: mappedRole,
    name: f.name,
    dept: f.type === "Teaching" ? "Academics" : "Administration",
    phone: f.phone || "",
    status: "active",
    studentId: null,
    staffId: f.id,
    mustChangePassword: true
  };

  if (window.S && S.superadmin) {
    S.superadmin.accounts = S.superadmin.accounts || JSON.parse(JSON.stringify(SYSTEM_ACCOUNTS));
    const idx = S.superadmin.accounts.findIndex(a =>
      (a.staffId && Number(a.staffId) === Number(f.id) && a.id >= 2000) ||
      String(a.username || "").toLowerCase() === username.toLowerCase()
    );
    if (idx >= 0) {
      S.superadmin.accounts[idx] = Object.assign({}, S.superadmin.accounts[idx], {
        username,
        role: mappedRole,
        name: f.name,
        phone: f.phone || "",
        staffId: f.id,
        password: S.superadmin.accounts[idx].mustChangePassword !== false ? pw : S.superadmin.accounts[idx].password
      });
    } else {
      S.superadmin.accounts.push(payload);
    }
    if (typeof saveState === "function") saveState();
  }

  if (syncServer) {
    try {
      fetch("api/auth.php?action=sync_account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }).catch(() => {});
    } catch (e) {}
  }
  return { username, password: pw, role: mappedRole };
}

function sa_getSystemAccounts() {
  if (typeof S !== "undefined" && S) window.S = S;
  if (!window.S) return SYSTEM_ACCOUNTS;
  if (!S.superadmin && typeof sa_initSuperAdmin === "function") sa_initSuperAdmin();
  syncDirectoryAccounts();
  return (S.superadmin && S.superadmin.accounts) ? S.superadmin.accounts : SYSTEM_ACCOUNTS;
}



function sa_getTemplates() {
  if (typeof S !== "undefined" && S) window.S = S;
  if (!window.S) return DEFAULT_SYSTEM_TEMPLATES;
  if (!S.superadmin) sa_initSuperAdmin();
  if (!S.superadmin.templates || S.superadmin.templates.length === 0) {
    S.superadmin.templates = JSON.parse(JSON.stringify(DEFAULT_SYSTEM_TEMPLATES));
  }
  return S.superadmin.templates;
}

function sa_getActiveTemplate(category) {
  const tpls = sa_getTemplates();
  const active = tpls.find(t => t.category === category && t.status === "active");
  return active || tpls.find(t => t.category === category) || null;
}

function hasPermission(capKey) {
  const role = typeof currentRole !== "undefined" ? currentRole : (window.currentRole || "Teacher");
  if (role === "SuperAdmin") return true;
  if (window.S && S.superadmin) {
    const sa = S.superadmin;
    const roleDef = sa.roles && sa.roles[role];
    if (roleDef && (roleDef.status === "disabled" || roleDef.status === "inactive")) return false;
    if (sa.globalSettings && sa.globalSettings.emergencyLock && capKey !== "canExportReports") return false;
    const sessUser = typeof getActiveSessionUser === "function" ? getActiveSessionUser() : (window.HOSTINGER_SESSION_USER || null);
    const uid = (sessUser && sessUser.userId) || window.activeUserId || null;
    if (typeof sa_resolveUserOverride === "function") {
      const ov = sa_resolveUserOverride(sa, uid, role);
      if (ov && ov.isLocked) return false;
    }
    const capModMap = {
      canDeleteStudent: ["stu", "delete"],
      canCollectFee: ["fee", "create"],
      canEditMarks: ["exm", "edit"],
      canApproveLeave: ["stf_att", "approve"],
      canManagePayroll: ["pay", "manage"],
      canManageSettings: ["set", "manage"],
      canIssueTC: ["prc", "create"],
      canExportReports: ["rep", "export"]
    };
    if (capModMap[capKey] && typeof sa_hasPermission === "function") {
      const [modId, lvl] = capModMap[capKey];
      if (sa.permissionsMatrix && sa.permissionsMatrix[modId] && Array.isArray(sa.permissionsMatrix[modId][role])) {
        return sa_hasPermission(modId, lvl);
      }
    }
  }
  const rp = (typeof ROLE_PERMISSIONS !== "undefined" && ROLE_PERMISSIONS[role]) || null;
  return Boolean(rp && rp[capKey]);
}



// ==========================================================================
// CENTRAL PERMISSIONS, TOPBAR READ-ONLY BADGE & SIDEBAR ROUTING
// ==========================================================================

function applyRolePermissions(role = currentRole) {
  currentRole = role;
  if (typeof window !== "undefined") window.currentRole = role;
  const roleData = (window.S && S.superadmin && S.superadmin.roles && S.superadmin.roles[role]) ||
                   ROLE_PERMISSIONS[role] ||
                   ROLE_PERMISSIONS.Admin;

  // 1. Read-only Topbar Role Indicators
  let displayRoleTitle = roleData.name || role;
  let displayBadgeClass = roleData.badgeClass || "badge-primary";
  if (role === "Teacher" && typeof getTeacherClassTeacherClass === "function") {
    const clsTeacherCls = getTeacherClassTeacherClass();
    if (clsTeacherCls) {
      const clsTxt = typeof rom === "function" ? rom(clsTeacherCls) : clsTeacherCls;
      displayRoleTitle = `Class Teacher · Class ${clsTxt}`;
      displayBadgeClass = "badge-success";
    } else {
      displayRoleTitle = "Teacher (Subject Faculty)";
      displayBadgeClass = "badge-warning";
    }
  }

  const roleDisplayBadge = document.getElementById("activeRoleDisplayBadge") || document.getElementById("roleLimitBadge");
  if (roleDisplayBadge) {
    roleDisplayBadge.innerText = displayRoleTitle;
    roleDisplayBadge.className = "badge " + displayBadgeClass;
    roleDisplayBadge.title = "Authenticated Role: " + displayRoleTitle;
  }

  const roleTextLabel = document.getElementById("activeRoleTextLabel");
  if (roleTextLabel) {
    roleTextLabel.innerText = displayRoleTitle;
  }

  // 2. User Avatar & Display Name
  const userAvatar = document.getElementById("userAvatar");
  if (userAvatar) {
    const sessionStr = sessionStorage.getItem("ies_active_session");
    let initial = "U";
    if (sessionStr) {
      try {
        const sess = JSON.parse(sessionStr);
        if (sess.name) initial = sess.name.charAt(0).toUpperCase();
        else if (sess.username) initial = sess.username.charAt(0).toUpperCase();
      } catch (e) {}
    } else {
      const avatarMap = { SuperAdmin: "S", Admin: "A", Principal: "P", DataOperator: "D", Accounts: "C", Teacher: "T", Parent: "F" };
      initial = avatarMap[role] || "U";
    }
    userAvatar.innerText = initial;
  }

  const userDisplayName = document.getElementById("userDisplayName");
  if (userDisplayName) {
    const sessionStr = sessionStorage.getItem("ies_active_session");
    let dName = roleData.user || roleData.name;
    if (sessionStr) {
      try {
        const sess = JSON.parse(sessionStr);
        if (sess.name) dName = sess.name;
      } catch (e) {}
    }
    userDisplayName.innerText = dName;
  }

  // 3. Super Admin Quick Access Button in Topbar
  const btnSA = document.getElementById("btnSuperAdminMaster");
  if (btnSA) {
    const sessUser = typeof getActiveSessionUser === "function" ? getActiveSessionUser() : null;
    const activeUid = (sessUser && sessUser.userId) || window.activeUserId || null;
    const allowedList = typeof sa_getUserAllowedViews === "function"
      ? sa_getUserAllowedViews(activeUid, role)
      : (roleData.allowedViews || []);
    if (role === "SuperAdmin" || allowedList.includes("superadmin")) {
      btnSA.style.display = "inline-flex";
    } else {
      btnSA.style.display = "none";
    }
  }

  // 4. Scope mobile-portal-mode & bottom dock strictly to Teacher, Student & Parent dashboards
  const isMobilePortal = role === "Teacher" || role === "Student" || role === "Parent";
  if (document.body) {
    document.body.classList.toggle("mobile-portal-mode", isMobilePortal);
  }

  // 5. Render Role Sidebar & Mobile Bottom Dock with Authorized Modules
  if (typeof renderRoleSidebar === 'function') {
    renderRoleSidebar(role);
  }
  if (typeof renderMobileBottomNav === 'function') {
    renderMobileBottomNav(role, typeof currentView !== "undefined" ? currentView : roleData.defaultView);
  }
}


function renderAccessDenied(viewName, perm) {
  currentView = viewName;
  const titles = {
    dash: "Overview", stu: "Student Directory", adm: "Admissions & Enrollment Hub", att: "Daily Attendance",
    acad: "Academic Management Hub",
    cls: "Classes & Sections", fee: "Fee Counter", exp: "Expenses & Accounts",
    exm: "4-Evaluation Marks", prc: "Print Centre", stf: "Teacher Management",
    stf_att: "Staff Attendance", proxy: "Proxy Classes & Extra Pay", tproxy: "Proxy Classes & Extra Pay", pay: "Payroll", tt: "Timetable", hw: "Homework",
    not: "Notices", iep: "IEP Support", por: "Parent Portal", rep: "Reports",
    aud: "Audit Trail", set: "Settings & Backup"
  };
  const attemptedTitle = titles[viewName] || viewName;

  $("#headerBanner").innerHTML = `
    <div class="banner-inner">
      <div class="banner-text">
        <h1 class="banner-title" style="color: #f5365c;">Access Restricted &middot; Role Limitation</h1>
        <p class="banner-sub">Module <b>${esc(attemptedTitle)}</b> is restricted for active role: <b>${esc(perm.name)}</b></p>
      </div>
    </div>
  `;
  $("#statCards").innerHTML = "";

  const container = $("#pageContent") || $("#mainContent");
  if (container)
  container.innerHTML = `
    <div class="card" style="max-width: 680px; margin: 30px auto; text-align: center; padding: 40px 30px; border-top: 4px solid var(--danger); box-shadow: var(--shadow);">
      <div style="width: 70px; height: 70px; border-radius: 50%; background: #fde8e8; color: var(--danger); display: flex; align-items: center; justify-content: center; font-size: 32px; margin: 0 auto 20px;">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
      </div>
      <h2 style="font-size: 1.35rem; font-weight: 700; color: var(--text-main); margin-bottom: 10px;">Security Policy &middot; Access Denied</h2>
      <p style="color: var(--text-secondary); font-size: 0.95rem; line-height: 1.5; margin-bottom: 20px;">
        You are currently operating under role: <b>${esc(perm.name)}</b> (${esc(perm.user)}).<br>
        Administrative privileges are required to access <b>${esc(attemptedTitle)}</b>.
      </p>

      <div style="background: var(--bg-subtle-panel); border: 1px solid var(--border-subtle); border-radius: var(--radius); padding: 18px; margin-bottom: 25px; text-align: left; font-size: 0.88rem;">
        <div style="font-weight: 700; color: var(--primary); margin-bottom: 6px;">Authorized Scope for ${esc(perm.name)}:</div>
        <div style="color: var(--text-secondary); line-height: 1.5; margin-bottom: 10px;">${esc(perm.desc)}</div>
        <div style="font-weight: 600; color: var(--text-main);">
          Permitted Modules (${perm.allowedViews.length}): 
          <span style="color: var(--primary); font-weight: 500;">${perm.allowedViews.map(v => titles[v] || v).join(", ")}</span>
        </div>
      </div>

      <div style="display: flex; justify-content: center; gap: 12px; flex-wrap: wrap;">
        <button class="btn btn-primary" onclick="navigateTo('${perm.defaultView}')">
          Return to ${titles[perm.defaultView] || "Home"}
        </button>
        <button class="btn btn-outline" onclick="openRoleInfoModal()">
          View Role Security Matrix
        </button>
        <button class="btn btn-secondary" onclick="sa_openUserAccessRequestModal('${viewName}')" style="font-weight: 500;">
          Request access
        </button>
      </div>
    </div>
  `;
}

// Modal showing live Super Admin role matrix & active system status
function openRoleInfoModal() {
  if (typeof sa_syncRolePermissions === "function") sa_syncRolePermissions();
  const sa = (window.S && S.superadmin) ? S.superadmin : null;
  const rolesObj = (sa && sa.roles) ? sa.roles : ROLE_PERMISSIONS;
  const perm = ROLE_PERMISSIONS[currentRole] || rolesObj[currentRole] || ROLE_PERMISSIONS.Admin;
  const mods = (sa && Array.isArray(sa.modules)) ? sa.modules : [];
  const activeModCount = mods.filter(m => m.status === "active").length;
  const gs = (sa && sa.globalSettings) || {};
  const statusFlags = [];
  if (gs.maintenanceMode) statusFlags.push("Maintenance Mode");
  if (gs.emergencyLock) statusFlags.push("Emergency Write-Lock");
  if (gs.restrictSensitiveReports) statusFlags.push("Financial Masking");
  if (gs.registrationOpen === false) statusFlags.push("Admissions Closed");
  const statusSummary = statusFlags.length > 0 ? statusFlags.join(" &middot; ") : "Normal Operations";

  const roleRows = Object.keys(rolesObj).map(rk => {
    const r = rolesObj[rk] || {};
    const rp = ROLE_PERMISSIONS[rk] || r;
    const isCur = rk === currentRole;
    const isOff = r.status === "disabled" || r.status === "inactive";
    const views = Array.isArray(r.allowedViews) ? r.allowedViews : (rp.allowedViews || []);
    return `
      <tr style="${isCur ? 'background: var(--bg-subtle-panel); font-weight: 600;' : ''}">
        <td>
          <span class="badge ${r.badgeClass || rp.badgeClass || 'badge-secondary'}">${esc(r.name || rk)}</span>
          ${isCur ? '<small style="display:block;color:var(--primary);margin-top:2px;">Active Role</small>' : ''}
        </td>
        <td>${esc(r.dept || "School")}</td>
        <td>${isOff ? '<span class="badge badge-danger">Disabled</span>' : `${views.length} views`}</td>
        <td>${rp.canCollectFee ? '<span style="color:var(--success);">&#10003; Collect</span>' : '<span style="color:var(--text-muted);">Restricted</span>'}</td>
        <td>${rp.canEditMarks ? '<span style="color:var(--success);">&#10003; Entry</span>' : '<span style="color:var(--text-muted);">View Only</span>'}</td>
        <td>${rp.canManageSettings || rp.canDeleteStudent ? '<span style="color:var(--success);">&#10003; Admin</span>' : '<span style="color:var(--text-muted);">Standard</span>'}</td>
      </tr>
    `;
  }).join("");

  const modal = document.createElement("div");
  modal.className = "modal-overlay";
  modal.id = "roleInfoModal";
  modal.innerHTML = `
    <div class="modal-card" style="max-width: 860px; max-height: 90vh; overflow-y: auto; background: var(--bg-card); color: var(--text-main); border: 1px solid var(--border-subtle);">
      <div class="modal-header" style="border-bottom: 1px solid var(--border-subtle);">
        <div>
          <div class="modal-title" style="color: var(--text-main);">IES School ERP &middot; Live RBAC &amp; Security Matrix</div>
          <small style="color: var(--text-muted); font-weight: 500;">${mods.length ? `${activeModCount}/${mods.length} Modules Active` : 'Dynamic RBAC Active'} &middot; ${statusSummary}</small>
        </div>
        <button class="btn-close" onclick="closeModal('roleInfoModal')">&times;</button>
      </div>

      <div class="modal-body" style="padding: 20px;">
        <div style="background: var(--bg-subtle-panel); border: 1px solid var(--border-subtle); border-left: 4px solid var(--primary); padding: 12px 16px; border-radius: 6px; margin-bottom: 20px; font-size: 13px; color: var(--text-main);">
          <strong>Active Operating Role:</strong> <span class="badge ${perm.badgeClass || 'badge-primary'}">${esc(perm.name)}</span> &mdash; ${esc(perm.title || perm.dept || "")}<br>
          <span style="font-size: 12px; color: var(--text-muted);">${esc(perm.desc || "")}</span>
        </div>

        <h4 style="font-size: 14px; font-weight: 700; margin-bottom: 12px; color: var(--text-main);">Configured Roles &amp; Permissions (${Object.keys(rolesObj).length})</h4>
        <div class="table-responsive">
          <table class="table" style="font-size: 12px; color: var(--text-main);">
            <thead>
              <tr style="background: var(--bg-subtle-panel); color: var(--text-muted);">
                <th>Role</th>
                <th>Department</th>
                <th>Module Scope</th>
                <th>Finance</th>
                <th>Marks</th>
                <th>Control</th>
              </tr>
            </thead>
            <tbody>${roleRows}</tbody>
          </table>
        </div>

        <div style="margin-top: 20px; display: flex; justify-content: flex-end; gap: 10px;">
          <button class="btn btn-primary" onclick="closeModal('roleInfoModal')">Acknowledge</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}



