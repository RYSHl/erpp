function toggleSidebar(force) {
  const sb = document.getElementById("sidebarNav") || document.querySelector(".sidebar");
  const bd = document.getElementById("sidebarBackdrop");
  if (!sb) return;
  const nextOpen = typeof force === "boolean" ? force : !sb.classList.contains("show");
  sb.classList.toggle("show", nextOpen);
  if (bd) bd.classList.toggle("show", nextOpen);
}

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") {
    const sb = document.getElementById("sidebarNav");
    if (sb && sb.classList.contains("show")) {
      toggleSidebar(false);
    }
  }
});


// 2. UNIFIED ROLE-BASED NAVIGATION DEFINITIONS (21 Modules + Workspaces)
const ADMIN_MODULES = [
  { section: "Core Administration", items: [
    { id: "dash", label: "Overview", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>`, badge: "Live" },
    { id: "stu", label: "Student Directory", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`, badge: "Directory" },
    { id: "adm", label: "Admissions & Enrollment Hub", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><line x1="20" y1="8" x2="20" y2="14"></line><line x1="23" y1="11" x2="17" y2="11"></line></svg>`, badge: "Intake" },
    { id: "stf", label: "Teacher & Staff Management", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`, badge: "Faculty" },
    { id: "stf_att", label: "Staff Attendance & Leave", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>` },
    { id: "proxy", label: "Proxy Classes & Extra Pay", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><polyline points="17 11 19 13 23 9"></polyline></svg>`, badge: "Extra Pay" },
    { id: "acad", label: "Academic Management Hub", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>`, badge: "Flow" }
  ]},
  { section: "Academic & Evaluation", items: [
    { id: "att", label: "Daily Attendance", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>` },
    { id: "cls", label: "Classes & Sections", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>` },
    { id: "tt", label: "Timetable Schedule", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>` },
    { id: "exm", label: "Examinations & Results", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>`, badge: "4-Eval" },
    { id: "hw", label: "Homework & Assignments", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>` },
    { id: "iep", label: "IEP Management", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>`, badge: "Inclusion" }
  ]},
  { section: "Finance & Accounts", items: [
    { id: "fee", label: "Fees & Payments", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>`, badge: "Counter" },
    { id: "exp", label: "Accounts & Expenses", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>` },
    { id: "pay", label: "Payroll & Bank Annexure", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>`, badge: "Bank" }
  ]},
  { section: "Communication & System", items: [
    { id: "not", label: "Notices & Communication", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>` },
    { id: "por", label: "Parent Portal Admin", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>` },
    { id: "rep", label: "Reports & Analytics", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"></path><path d="M22 12A10 10 0 0 0 12 2v10z"></path></svg>`, badge: "Export" },
    { id: "prc", label: "Print Centre", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>` },
    { id: "aud", label: "Audit Trail", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>` },
    { id: "set", label: "Settings & Backup", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>` }
  ]},
  { section: "Master Control & Security", items: [
    { id: "superadmin", label: "Super Admin Control", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`, badge: "Master" }
  ]}
];

// TEACHER NAVIGATION (NO DASHBOARD!)
const TEACHER_NAV_SECTIONS = [
  { section: "Teacher Workspace", items: [
    { id: "thome", label: "Teacher Home & Desk", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>`, badge: "Workspace" },
    { id: "tprof", label: "My Profile & Details", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>` },
    { id: "cls", label: "My Assigned Classes", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>`, badge: "Class I" },
    { id: "sub", label: "My Subjects", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>` },
    { id: "tt", label: "My Weekly Timetable", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>` }
  ]},
  { section: "Daily Classroom Duties", items: [
    { id: "att", label: "Student Attendance", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>`, badge: "Mark" },
    { id: "tatt", label: "My Attendance & Leaves", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>` },
    { id: "tproxy", label: "Proxy Classes & Extra Pay", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><polyline points="17 11 19 13 23 9"></polyline></svg>`, badge: "Extra Pay" },
    { id: "hw", label: "Homework & Assignments", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>`, badge: "Evaluate" },
    { id: "exm", label: "Examination Marks Entry", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>`, badge: "Marks" },
    { id: "not", label: "Notices & Circulars", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>` }
  ]}
];

// STUDENT / PARENT NAVIGATION (NO DASHBOARD!)
const STUDENT_NAV_SECTIONS = [
  { section: "Student Learning Hub", items: [
    { id: "shome", label: "Student Home & Learning", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>`, badge: "My Desk" },
    { id: "sprof", label: "My Profile Dossier", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>` },
    { id: "tt", label: "Class Timetable", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>` },
    { id: "satt", label: "My Attendance Record", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>`, badge: "96%" }
  ]},
  { section: "Academic & Records", items: [
    { id: "hw", label: "My Homework & Tasks", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>` },
    { id: "exm", label: "Exam Results & Marks", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>`, badge: "CCE" },
    { id: "sfee", label: "Fee Details & Receipts", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>` },
    { id: "sprn", label: "Admit Card & ID Card", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>`, badge: "PDF" },
    { id: "not", label: "School Notices", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>` }
  ]}
];

// Dynamic Sidebar Renderer
function renderRoleSidebar(role) {
  const navContainer = document.querySelector(".sidebar-nav");
  if (!navContainer) return;

  const roleData = (window.S && S.superadmin && S.superadmin.roles && S.superadmin.roles[role]) ||
                   ROLE_PERMISSIONS[role] ||
                   ROLE_PERMISSIONS.Admin;
  const allowedViews = roleData.allowedViews || ALL_SYSTEM_VIEWS;

  let sections = ADMIN_MODULES;
  if (role === "SuperAdmin") {
    sections = ADMIN_MODULES;
  } else if (role === "Teacher") {
    const stfRec = typeof getActiveSessionStaff === "function" ? getActiveSessionStaff() : null;
    const assignedCls = typeof getTeacherClassTeacherClass === "function"
      ? getTeacherClassTeacherClass(stfRec)
      : ((window.S && Array.isArray(S.clsData) && stfRec)
          ? (S.clsData.find(c => Number(c.teacherId) === Number(stfRec.id))?.cls || null)
          : null);
    const clsText = assignedCls ? (typeof rom === "function" ? rom(assignedCls) : assignedCls) : "";
    const extraClsCount = typeof getTeacherAssignedClassesForMarks === "function" && stfRec
      ? getTeacherAssignedClassesForMarks(stfRec).length
      : 0;
    const clsBadge = assignedCls
      ? `Class ${clsText}`
      : (extraClsCount > 0 ? `${extraClsCount} Class${extraClsCount === 1 ? "" : "es"}` : "Assigned");
    const curMonth = typeof today === "function" ? today().slice(0, 7) : "";
    const myProxyCount = (window.S && Array.isArray(S.proxies) && stfRec)
      ? S.proxies.filter(p => Number(p.coveringStaffId) === Number(stfRec.id) && (!curMonth || String(p.date || "").startsWith(curMonth))).length
      : 0;
    const proxyBadge = myProxyCount > 0 ? `${myProxyCount} Logged` : "Extra Pay";
    sections = TEACHER_NAV_SECTIONS.map(sec => ({
      ...sec,
      items: sec.items
        .filter(it => it.id !== "att" || Boolean(assignedCls))
        .map(it => {
          if (it.id === "cls") return { ...it, badge: clsBadge };
          if (it.id === "att") return { ...it, badge: `Class ${clsText}` };
          if (it.id === "tproxy") return { ...it, badge: proxyBadge };
          return it;
        })
    }));
  } else if (role === "Parent" || role === "Student") {
    const stuRec = typeof getActiveSessionStudent === "function" ? getActiveSessionStudent() : null;
    let attBadge = "100%";
    if (stuRec && window.S && S.att) {
      const entries = typeof getStudentAttendanceEntries === "function"
        ? getStudentAttendanceEntries(stuRec)
        : Object.entries(S.att)
            .filter(([k, r]) => String(k || "").split("|")[1] === String(stuRec.cls) && r && (r[stuRec.id] || r[String(stuRec.id)]))
            .map(([, r]) => ({ status: (r[stuRec.id] || r[String(stuRec.id)]) === "T" ? "P" : (r[stuRec.id] || r[String(stuRec.id)]) }));
      if (entries.length > 0) {
        const present = entries.filter(e => e.status === "P").length;
        attBadge = `${Math.round((present / entries.length) * 100)}%`;
      }
    }
    sections = STUDENT_NAV_SECTIONS.map(sec => ({
      ...sec,
      items: sec.items.map(it => it.id === "satt" ? { ...it, badge: attBadge } : it)
    }));
  } else if (role === "DataOperator") {
    sections = [
      {
        section: "Operational Data",
        items: [
          { id: "dash", label: "Overview", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>` },
          { id: "stu", label: "Student Directory", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg>`, badge: "Entry" },
          { id: "adm", label: "Admissions Hub", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><line x1="20" y1="8" x2="20" y2="14"></line><line x1="23" y1="11" x2="17" y2="11"></line></svg>` },
          { id: "att", label: "Daily Attendance", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>` }
        ]
      },
      {
        section: "Examinations & Print",
        items: [
          { id: "exm", label: "4-Evaluation Marks", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>`, badge: "Marks" },
          { id: "prc", label: "Print Centre (ID / Marks)", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>`, badge: "Active" }
        ]
      },
      {
        section: "Read-Only Reference",
        items: [
          { id: "fee", label: "Fee Dues Reference", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>`, badge: "View" },
          { id: "stf", label: "Staff Directory", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`, badge: "View" },
          { id: "not", label: "Circulars & Notices", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>` }
        ]
      }
    ];
  } else if (role === "Accounts") {
    sections = [
      { section: "Accounts Counter", items: [
        { id: "fee", label: "Fee Collection Counter", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>`, badge: "Cashier" },
        { id: "stu", label: "Student Fee Dues", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg>` },
        { id: "exp", label: "Expense Vouchers", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>` },
        { id: "pay", label: "Payroll & Salary Annexure", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>`, badge: "SBI" }
      ]},
      { section: "Reports & Documents", items: [
        { id: "rep", label: "Financial Reports", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"></path><path d="M22 12A10 10 0 0 0 12 2v10z"></path></svg>` },
        { id: "prc", label: "Print Centre", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>` },
        { id: "not", label: "Notices", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>` }
      ]}
    ];
  } else {
    sections = ADMIN_MODULES.map(sec => ({
      ...sec,
      items: sec.items.filter(it => allowedViews.includes(it.id))
    })).filter(sec => sec.items.length > 0);
  }

  let html = "";
  const sessUser = typeof getActiveSessionUser === "function" ? getActiveSessionUser() : (window.HOSTINGER_SESSION_USER || null);
  const activeUid = (sessUser && sessUser.userId) || window.activeUserId || null;

  // Dynamic Super Admin additional feature integration & allowedViews enforcement
  if (window.S && S.superadmin) {
    const sa = S.superadmin;
    let extraItems = [];
    const uov = typeof sa_resolveUserOverride === "function"
      ? sa_resolveUserOverride(sa, activeUid, role)
      : (activeUid && sa.userOverrides ? sa.userOverrides[activeUid] : null);
    const uovValid = uov && !uov.isLocked && (!uov.temporaryUntil || new Date(uov.temporaryUntil).getTime() >= Date.now());
    const blockedViews = (role !== "SuperAdmin" && role !== "Admin" && uovValid && Array.isArray(uov.restrictedViews))
      ? uov.restrictedViews
      : [];

    // Intersect role navigation with Super Admin Matrix/Role allowedViews & active modules
    if (role !== "SuperAdmin") {
      const dynamicAllowed = typeof sa_getUserAllowedViews === "function"
        ? sa_getUserAllowedViews(activeUid, role)
        : allowedViews;
      sections = sections.map(sec => ({
        ...sec,
        items: sec.items.filter(it => {
          if (blockedViews.includes(it.id)) return false;
          const isExplicitOverride = uovValid && Array.isArray(uov.additionalViews) && uov.additionalViews.includes(it.id);
          if (!isExplicitOverride && !dynamicAllowed.includes(it.id)) return false;
          if (typeof sa_isModuleActive === "function" && !sa_isModuleActive(it.id)) return false;
          return true;
        })
      })).filter(sec => sec.items.length > 0);
    }

    // Assigned individual additional features & views not already present in role sections
    if (uovValid && Array.isArray(uov.additionalViews) && uov.additionalViews.length > 0) {
      uov.additionalViews.forEach(v => {
        if (blockedViews.includes(v)) return;
        const modDef = sa.modules ? sa.modules.find(m => m.id === v || m.view === v) : null;
        if (modDef && (typeof sa_isModuleActive !== "function" || sa_isModuleActive(v))) {
          const alreadyIn = sections.some(sec => sec.items && sec.items.some(it => it.id === v));
          if (!alreadyIn && !extraItems.some(it => it.id === v)) {
            extraItems.push({
              id: v,
              label: modDef.name,
              icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`,
              badge: "Assigned"
            });
          }
        }
      });
    }

    // Dynamic custom features assigned to role or user (checking expiry and restrictedViews)
    if (sa.customFeatures && Array.isArray(sa.customFeatures)) {
      const nowMs = Date.now();
      const rel = typeof sa_getRelatedUserIdsAndKeys === "function" ? sa_getRelatedUserIdsAndKeys(activeUid) : null;
      const acc = rel ? rel.acc : (typeof sa_resolveAccount === "function" ? sa_resolveAccount(activeUid) : null);
      sa.customFeatures.forEach(cf => {
        if (cf.status === "active" && cf.visibility !== "dash") {
          if (cf.expiresAt && new Date(cf.expiresAt + "T23:59:59").getTime() < nowMs) return;
          if (cf.targetView && blockedViews.includes(cf.targetView)) return;
          if (typeof sa_isModuleActive === "function" && cf.targetView && !sa_isModuleActive(cf.targetView)) return;
          const matchesRole = Array.isArray(cf.assignedRoles) && cf.assignedRoles.includes(role);
          const matchesUser = Array.isArray(cf.assignedUsers) && (
            (rel && cf.assignedUsers.some(uid => rel.relatedIds.has(Number(uid)))) ||
            (activeUid && cf.assignedUsers.includes(Number(activeUid))) ||
            (acc && acc.staffId && cf.assignedUsers.includes(2000 + Number(acc.staffId))) ||
            (acc && acc.studentId && cf.assignedUsers.includes(1000 + Number(acc.studentId)))
          );
          if (matchesRole || matchesUser) {
            extraItems.push({
              id: cf.targetView,
              label: cf.name,
              icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"></rect><path d="M9 12l2 2 4-4"></path></svg>`,
              badge: "Custom"
            });
          }
        }
      });
    }

    if (extraItems.length > 0) {
      sections = [...sections, { section: "Assigned Features", items: extraItems }];
    }
  }

  const pendingProxyCount = (window.S && Array.isArray(S.proxies))
    ? S.proxies.filter(p => p && p.status === "Pending").length
    : 0;

  sections.forEach(sec => {
    html += `<div class="nav-section-title">${sec.section}</div>`;
    sec.items.forEach(it => {
      const isActive = it.id === currentView;
      let badgeText = it.badge;
      if (it.id === "proxy") {
        badgeText = pendingProxyCount > 0 ? `${pendingProxyCount} Pending` : "Register";
      }
      html += `
        <button class="nav-item ${isActive ? 'active' : ''}" data-view="${it.id}" onclick="navigateTo('${it.id}')">
          <span class="nav-icon">${it.icon}</span>
          <span>${it.label}</span>
          ${badgeText ? `<span class="nav-badge">${badgeText}</span>` : ''}
        </button>
      `;
    });
  });

  navContainer.innerHTML = html;
}


// 5. HELPER FOR BREADCRUMBS
function updateBreadcrumbs(crumbs) {
  const container = document.querySelector(".breadcrumb-trail");
  if (!container) return;
  if (!crumbs || crumbs.length === 0) {
    container.innerHTML = `<span class="bc-current">Home</span>`;
    return;
  }
  let html = "";
  crumbs.forEach((c, idx) => {
    if (idx < crumbs.length - 1) {
      html += `<a href="#" onclick="navigateTo('${c.view || 'dash'}'); return false;" class="bc-link">${c.label}</a><span class="bc-sep">/</span>`;
    } else {
      html += `<span class="bc-current">${c.label}</span>`;
    }
  });
  container.innerHTML = html;
}

// 6. MOBILE BOTTOM DOCK (TEACHER & STUDENT/PARENT PORTALS ONLY)
function renderMobileBottomNav(role, activeView) {
  const dock = document.getElementById("mobileBottomNav");
  if (!dock) return;

  let items = [];
  if (role === "Teacher") {
    const isClassTeacher = typeof isActiveTeacherClassTeacher === "function" ? isActiveTeacherClassTeacher() : true;
    items = [
      {
        id: "thome",
        label: "Home",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>`
      },
      isClassTeacher ? {
        id: "att",
        label: "Attend.",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>`
      } : {
        id: "tproxy",
        label: "Proxy",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><polyline points="17 11 19 13 23 9"></polyline></svg>`
      },
      {
        id: "exm",
        label: "Marks",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>`
      },
      {
        id: "hw",
        label: "Tasks",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>`
      }
    ];
  } else if (role === "Student" || role === "Parent") {
    items = [
      {
        id: "shome",
        label: "Home",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>`
      },
      {
        id: "satt",
        label: "Attend.",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>`
      },
      {
        id: "exm",
        label: "Results",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>`
      },
      {
        id: "sfee",
        label: "Fees",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>`
      }
    ];
  } else {
    dock.innerHTML = "";
    return;
  }

  // Filter mobile bottom dock items against Super Admin module status & allowedViews
  const sessUser = typeof getActiveSessionUser === "function" ? getActiveSessionUser() : (window.HOSTINGER_SESSION_USER || null);
  const activeUid = (sessUser && sessUser.userId) || window.activeUserId || null;
  const allowedList = typeof sa_getUserAllowedViews === "function" ? sa_getUserAllowedViews(activeUid, role) : null;
  items = items.filter(it => {
    if (typeof sa_isModuleActive === "function" && !sa_isModuleActive(it.id)) return false;
    if (Array.isArray(allowedList) && !allowedList.includes(it.id)) return false;
    return true;
  });

  let html = items.map(it => `
    <button type="button" class="mobile-bottom-btn ${activeView === it.id ? 'active' : ''}" data-mobile-view="${it.id}" onclick="navigateTo('${it.id}')">
      ${it.icon}
      <span>${it.label}</span>
    </button>
  `).join("");

  html += `
    <button type="button" class="mobile-bottom-btn" data-mobile-view="_menu" onclick="toggleSidebar()">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
      <span>Menu</span>
    </button>
  `;

  dock.innerHTML = html;
}

function updateMobileBottomNavActive(viewName) {
  const dock = document.getElementById("mobileBottomNav");
  if (!dock) return;
  dock.querySelectorAll(".mobile-bottom-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.mobileView === viewName);
  });
}

