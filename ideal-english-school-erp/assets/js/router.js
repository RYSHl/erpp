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

  // Delegate custom views to modern handler if present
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
  // Check if module is globally disabled by Super Admin
  if (currentRole !== "SuperAdmin" && typeof sa_isModuleActive === "function" && !sa_isModuleActive(viewName)) {
    renderAccessDenied(viewName, ROLE_PERMISSIONS[currentRole] || ROLE_PERMISSIONS.Admin);
    return;
  }

  // Check if user has individual override access
  const sessUser = typeof getActiveSessionUser === "function" ? getActiveSessionUser() : null;
  const activeUid = (sessUser && sessUser.userId) || window.activeUserId || (currentRole === 'Teacher' ? 2 : (currentRole === 'Accounts' ? 3 : 1));
  let userHasOverride = false;
  if (window.S && S.superadmin && S.superadmin.userOverrides && S.superadmin.userOverrides[activeUid]) {
    const uov = S.superadmin.userOverrides[activeUid];
    if (uov.additionalViews && uov.additionalViews.includes(viewName) && !uov.isLocked) {
      userHasOverride = true;
    }
  }

  const perm = ROLE_PERMISSIONS[currentRole] || ROLE_PERMISSIONS.Admin;
  if (!userHasOverride && !perm.allowedViews.includes(viewName)) {
    renderAccessDenied(viewName, perm);
    return;
  }
  currentView = viewName;

  // Update sidebar & mobile bottom dock active classes
  $$(".nav-item").forEach(item => {
    item.classList.toggle("active", item.dataset.view === viewName);
  });
  if (typeof updateMobileBottomNavActive === "function") {
    updateMobileBottomNavActive(viewName);
  }

  // Update breadcrumb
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
    sub: "My Subjects",
    cls: "Classes & Sections",
    fee: "Fee Counter",
    exp: "Expenses & Accounts",
    exm: "4-Evaluation Marks",
    prc: "Print Centre",
    stf: "Staff Directory",
    stf_att: "Staff Attendance",
    proxy: "Proxy Classes & Extra Pay",
    tproxy: "Proxy Classes & Extra Pay",
    pay: "Payroll",
    tt: "Timetable",
    hw: "Homework",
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


