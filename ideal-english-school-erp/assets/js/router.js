// Global Navigation Router
function navigateTo(viewName) {
  // STRICT RULE: If Teacher or Student attempts to view 'dash', redirect immediately to their workspace!
  if (currentRole === "Teacher" && (viewName === "dash" || viewName === "overview")) {
    viewName = "thome";
  } else if ((currentRole === "Parent" || currentRole === "Student") && (viewName === "dash" || viewName === "overview")) {
    viewName = "shome";
  }

  const activeStaffRec = typeof getActiveSessionStaff === "function" ? getActiveSessionStaff() : null;
  const activeStuRec = typeof getActiveSessionStudent === "function" ? getActiveSessionStudent() : null;
  const targetStaffId = (activeStaffRec && activeStaffRec.id) || 2;
  const targetStuId = (activeStuRec && activeStuRec.id) || 1;

  const finishPortalRoute = (navView) => {
    currentView = navView;
    $$(".nav-item").forEach(item => {
      item.classList.toggle("active", item.dataset.view === navView);
    });
    if (typeof updateMobileBottomNavActive === "function") {
      updateMobileBottomNavActive(navView);
    }
    const sb = document.getElementById("sidebarNav");
    const bd = document.getElementById("sidebarBackdrop");
    if (sb) sb.classList.remove("show");
    if (bd) bd.classList.remove("show");
    window.scrollTo(0, 0);
  };

  // 0. Global Super Admin Maintenance Mode check for non-admin sessions
  const sa = (window.S && S.superadmin) ? S.superadmin : null;
  if (sa && sa.globalSettings && sa.globalSettings.maintenanceMode && !["SuperAdmin", "Admin"].includes(currentRole)) {
    const msg = sa.globalSettings.maintenanceMessage || "System is temporarily offline for scheduled maintenance.";
    const banner = $("#headerBanner");
    if (banner) banner.innerHTML = `<div class="banner-inner"><div class="banner-text"><h1 class="banner-title">Scheduled Maintenance</h1><p class="banner-sub">Access is temporarily paused by the Super Administrator</p></div></div>`;
    const stats = $("#statCards");
    if (stats) stats.innerHTML = "";
    const container = $("#pageContent") || $("#mainContent");
    if (container) {
      container.innerHTML = `
        <div class="card" style="max-width: 580px; margin: 40px auto; text-align: center; padding: 36px 28px; border-top: 4px solid var(--warning);">
          <h2 style="font-size: 1.3rem; font-weight: 700; color: var(--text-main); margin-bottom: 10px;">System Under Scheduled Maintenance</h2>
          <p style="color: var(--text-muted); font-size: 0.95rem; line-height: 1.6; margin-bottom: 22px;">${esc(msg)}</p>
          <button class="btn btn-primary" onclick="if (typeof logoutUser === 'function') logoutUser();">Return to Sign In</button>
        </div>
      `;
    }
    return;
  }

  // 1. Check module active status, account lock, disabled role, and Super Admin allowedViews BEFORE portal dispatch
  const perm = (typeof ROLE_PERMISSIONS !== "undefined" && ROLE_PERMISSIONS[currentRole]) || ROLE_PERMISSIONS.Admin;
  const sessUser = typeof getActiveSessionUser === "function" ? getActiveSessionUser() : (window.HOSTINGER_SESSION_USER || null);
  const activeUid = (sessUser && sessUser.userId) || window.activeUserId || null;
  const ov = (sa && typeof sa_resolveUserOverride === "function") ? sa_resolveUserOverride(sa, activeUid, currentRole) : null;
  const roleDef = (sa && sa.roles && sa.roles[currentRole]) || null;

  if (currentRole !== "SuperAdmin") {
    if (roleDef && (roleDef.status === "disabled" || roleDef.status === "inactive")) {
      renderAccessDenied(viewName, perm);
      return;
    }
    if (ov && ov.isLocked) {
      renderAccessDenied(viewName, perm);
      return;
    }
    if (typeof sa_isModuleActive === "function" && !sa_isModuleActive(viewName)) {
      renderAccessDenied(viewName, perm);
      return;
    }
    const allowedList = typeof sa_getUserAllowedViews === "function"
      ? sa_getUserAllowedViews(activeUid, currentRole)
      : (perm.allowedViews || []);
    if (!allowedList.includes(viewName)) {
      renderAccessDenied(viewName, perm);
      return;
    }
  }

  // 2. Delegate custom portal views once Super Admin & module checks pass
  if (viewName === "thome") { renderTeacherWorkspace(); finishPortalRoute("thome"); return; }
  if (viewName === "shome") { renderStudentLearning(); finishPortalRoute("shome"); return; }
  if (viewName === "tprof") {
    currentView = "tprof";
    if (typeof renderTeacherProfilePage === "function") {
      renderTeacherProfilePage();
    } else {
      openEmployeeIdCardModal(targetStaffId);
      renderTeacherWorkspace();
    }
    const bcEl = document.getElementById("breadcrumbTitle");
    if (bcEl) bcEl.innerText = "My Profile & Details";
    finishPortalRoute("tprof");
    return;
  }
  if (viewName === "sprof") { openStudent360(targetStuId); renderStudentLearning(); finishPortalRoute("shome"); return; }
  if (viewName === "tatt") { currentView = "tatt"; renderStaffAttendance(); finishPortalRoute("tatt"); return; }
  if (viewName === "tproxy") {
    currentView = "tproxy";
    if (typeof updateBreadcrumbs === "function") {
      updateBreadcrumbs([{ label: "Home", view: "thome" }, { label: "Proxy Classes & Extra Pay" }]);
    }
    const bcEl = document.getElementById("breadcrumbTitle");
    if (bcEl) bcEl.innerText = "Proxy Classes & Extra Pay";
    if (typeof renderProxyManagement === "function") renderProxyManagement("teacher");
    finishPortalRoute("tproxy");
    return;
  }
  if (viewName === "satt") { openStudentAttendanceHistory(targetStuId); renderStudentLearning(); finishPortalRoute("shome"); return; }
  if (viewName === "sfee") { openStudentFeeQuickModal(targetStuId); renderStudentLearning(); finishPortalRoute("shome"); return; }
  if (viewName === "sprn") { openStudentAdmitCard(targetStuId); renderStudentLearning(); finishPortalRoute("shome"); return; }

  currentView = viewName;

  // Update sidebar & mobile bottom dock active classes
  $$(".nav-item").forEach(item => {
    item.classList.toggle("active", item.dataset.view === viewName);
  });
  if (typeof updateMobileBottomNavActive === "function") {
    updateMobileBottomNavActive(viewName);
  }

  const isTeacherView = currentRole === "Teacher";
  const isStudentView = currentRole === "Student" || currentRole === "Parent";
  const titles = {
    dash: "Dashboard",
    thome: "Teacher Workspace",
    tprof: "My Profile & Details",
    shome: "My Learning & Portal",
    superadmin: "Super Admin Control Centre",
    stu: "Student Directory",
    adm: "Admissions",
    att: "Daily Attendance",
    acad: "Academic Management Flow Hub",
    sub: isTeacherView ? "My Subjects" : "Subject Management",
    cls: isTeacherView ? "My Assigned Classes" : "Classes & Sections",
    fee: "Fee Counter",
    exp: "Expenses & Accounts",
    exm: "4-Evaluation Marks",
    prc: "Print Centre",
    stf: "Staff Directory",
    stf_att: "Staff Attendance",
    proxy: "Proxy Classes & Extra Pay",
    tproxy: "Proxy Classes & Extra Pay",
    pay: "Payroll",
    tt: isTeacherView ? "My Weekly Timetable" : (isStudentView ? "Class Timetable" : "Timetable"),
    hw: isStudentView ? "My Homework & Tasks" : "Homework",
    not: "Notices",
    iep: "IEP Support",
    por: "Parent Portal",
    rep: "Reports",
    aud: "Audit Trail",
    set: "Settings & Backup"
  };
  const bc = document.getElementById("breadcrumbTitle");
  if (bc) bc.innerText = titles[viewName] || "Dashboard";

  // Close mobile sidebar and backdrop if open
  const sb = document.getElementById("sidebarNav");
  const bd = document.getElementById("sidebarBackdrop");
  if (sb) sb.classList.remove("show");
  if (bd) bd.classList.remove("show");

  switch(viewName) {
    case "dash": renderDashboard(); break;
    case "superadmin": renderSuperAdminControlCentre(); break;
    case "stu": renderStudents(); break;
    case "adm": renderAdmissions(); break;
    case "att":
      if (currentRole === "Teacher" && typeof getTeacherClassTeacherClass === "function") {
        const assignedCls = getTeacherClassTeacherClass();
        if (assignedCls) activeClass = assignedCls;
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(activeDate || ""))) {
        activeDate = today();
      }
      renderAttendance();
      break;
    case "acad": renderAcademicManagement(); break;
    case "sub": renderAcademicManagement("sub"); break;
    case "cls": renderClasses(); break;
    case "fee": renderFeeCounter(); break;
    case "exp": renderExpenses(); break;
    case "exm": renderExaminations(); break;
    case "prc": renderPrintCentre(); break;
    case "stf": renderStaff(); break;
    case "stf_att": renderStaffAttendance(); break;
    case "proxy": renderProxyManagement("admin"); break;
    case "pay": renderPayroll(); break;
    case "tt": renderTimetable(); break;
    case "hw": renderHomework(); break;
    case "not": renderNotices(); break;
    case "iep": renderIEP(); break;
    case "por": renderParentPortal(); break;
    case "rep": renderReports(); break;
    case "aud": renderAuditLog(); break;
    case "set": renderSettings(); break;
    default: renderDashboard();
  }

  // Update badge counters in sidebar
  const bStu = $("#badgeStuCount"); if (bStu) bStu.innerText = S.stu.length;
  const duesCount = S.stu.filter(s => s.due > 0).length;
  const bFee = $("#badgeFeeDue"); if (bFee) bFee.innerText = duesCount > 0 ? duesCount + " Dues" : "Clear";

  window.scrollTo(0, 0);
}


