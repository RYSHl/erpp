
// ==========================================================================
// SUPER ADMIN – COMPLETE POWER, ROLE & FEATURE ACCESS CONTROL SYSTEM
// Master System Controller, Dynamic RBAC, Feature Assignment & Audit Engine
// ==========================================================================

// Global state tracker for Super Admin Control Centre
let sa_activeTab = "overview";
let sa_matrixFilterRole = "Admin";
let sa_matrixFilterCat = "all";
let sa_userSearchQ = "";
let sa_userRoleFilter = "all";
let sa_userDeptFilter = "all";
let sa_userStatusFilter = "all";
let sa_auditSearchQ = "";
let sa_auditTypeFilter = "all";
let sa_selectedUserId = null;

// Helper: Escape HTML strings
function sa_esc(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// 1. Master System Initialization
function sa_initSuperAdmin() {
  if (typeof S !== "undefined" && S) window.S = S; if (typeof S !== "undefined" && S) window.S = S; if (!window.S) return;
  if (!S.superadmin) {
    S.superadmin = {};
  }
  const sa = S.superadmin;

  // 1. Master Roles Catalog (Default 11 roles + Custom roles)
  if (!sa.roles) {
    sa.roles = {
      SuperAdmin: {
        id: "SuperAdmin",
        name: "Super Administrator",
        code: "SUPER_ADMIN",
        dept: "Executive Board",
        badge: "Super Admin",
        badgeClass: "badge-danger",
        isSystem: true,
        isCustom: false,
        status: "active",
        desc: "Supreme master authority: Unrestricted control over all ERP modules, configuration, security, user permissions, and custom features.",
        allowedViews: ALL_SYSTEM_VIEWS.concat(["superadmin"]),
        defaultView: "superadmin"
      },
      Admin: {
        id: "Admin",
        name: "Administrator (Master)",
        code: "ADMIN",
        dept: "Administration",
        badge: "Admin",
        badgeClass: "badge-primary",
        isSystem: true,
        isCustom: false,
        status: "active",
        desc: "Full operational access across school modules: Student Directory, Admissions, Fee Counter, Accounts, Payroll, Examinations, Print Centre, System Settings.",
        allowedViews: ALL_SYSTEM_VIEWS.concat(["superadmin"]),
        defaultView: "dash"
      },
      Principal: {
        id: "Principal",
        name: "Principal / Headmaster",
        code: "PRINCIPAL",
        dept: "Academics",
        badge: "Principal",
        badgeClass: "badge-info",
        isSystem: true,
        isCustom: false,
        status: "active",
        desc: "Academic & institutional oversight: monitors class attendance, student directory, 4-evaluation progress, marks verification, staff leave approvals.",
        allowedViews: ["dash", "acad", "stu", "adm", "att", "cls", "exm", "prc", "stf", "stf_att", "proxy", "pay", "tt", "hw", "not", "iep", "por", "rep", "aud"],
        defaultView: "dash"
      },
      VicePrincipal: {
        id: "VicePrincipal",
        name: "Vice Principal",
        code: "VP",
        dept: "Academics",
        badge: "Vice Principal",
        badgeClass: "badge-info",
        isSystem: true,
        isCustom: false,
        status: "active",
        desc: "Academic coordination: timetable scheduling, classroom duty supervision, teacher substitute management, and student discipline records.",
        allowedViews: ["dash", "acad", "stu", "att", "cls", "exm", "tt", "hw", "not", "rep"],
        defaultView: "dash"
      },
      Accounts: {
        id: "Accounts",
        name: "Accounts Staff (Cashier)",
        code: "ACCOUNTS",
        dept: "Finance",
        badge: "Accounts Cashier",
        badgeClass: "badge-success",
        isSystem: true,
        isCustom: false,
        status: "active",
        desc: "Fee collection counter: records cash / UPI payments, generates official vouchers, tracks dues, and records school expenses.",
        allowedViews: ["fee", "dash", "stu", "exp", "prc", "not", "rep"],
        defaultView: "fee"
      },
      Teacher: {
        id: "Teacher",
        name: "Teaching Faculty",
        code: "TEACHER",
        dept: "Academics",
        badge: "Teacher",
        badgeClass: "badge-warning",
        isSystem: true,
        isCustom: false,
        status: "active",
        desc: "Teaching faculty: assigned classes, student roll register, daily attendance (Class Teachers), subject marks entry, proxy log, and homework.",
        allowedViews: ["thome", "tprof", "cls", "sub", "tt", "att", "tatt", "tproxy", "hw", "exm", "not"],
        defaultView: "thome"
      },
      ClassTeacher: {
        id: "ClassTeacher",
        name: "Class Teacher",
        code: "CLASS_TEACHER",
        dept: "Academics",
        badge: "Class Teacher",
        badgeClass: "badge-warning",
        isSystem: true,
        isCustom: false,
        status: "active",
        desc: "Class incharge: manages morning attendance registers, student diary, progress cards, parent communication, proxy classes, and evaluations.",
        allowedViews: ["thome", "tprof", "cls", "sub", "tt", "att", "tatt", "tproxy", "hw", "exm", "not"],
        defaultView: "thome"
      },
      OfficeStaff: {
        id: "OfficeStaff",
        name: "Office Staff / Clerk",
        code: "OFFICE_STAFF",
        dept: "Administration",
        badge: "Office Staff",
        badgeClass: "badge-secondary",
        isSystem: true,
        isCustom: false,
        status: "active",
        desc: "Front desk & office administration: student inquiries, admission documentation, general notices, student certificates, and registry maintenance.",
        allowedViews: ["dash", "adm", "stu", "prc", "not", "por"],
        defaultView: "adm"
      },
      Librarian: {
        id: "Librarian",
        name: "Librarian",
        code: "LIBRARIAN",
        dept: "Library & Resource",
        badge: "Librarian",
        badgeClass: "badge-info",
        isSystem: true,
        isCustom: false,
        status: "active",
        desc: "School library & book inventory manager: book lending records, book returns, accession catalog, and textbook distribution.",
        allowedViews: ["dash", "stu", "not", "prc"],
        defaultView: "dash"
      },
      Student: {
        id: "Student",
        name: "Student",
        code: "STUDENT",
        dept: "Students",
        badge: "Student",
        badgeClass: "badge-info",
        isSystem: true,
        isCustom: false,
        status: "active",
        desc: "Student learning desk: class timetable, homework tasks, attendance calendar, 4-evaluation report cards, and fee receipt history.",
        allowedViews: ["shome", "sprof", "tt", "satt", "hw", "exm", "sfee", "sprn", "not"],
        defaultView: "shome"
      },
      DataOperator: {
        id: "DataOperator",
        name: "Data Operator",
        code: "DATA_OPERATOR",
        dept: "Data Operations",
        badge: "Data Operator",
        badgeClass: "badge-warning",
        isSystem: true,
        isCustom: false,
        status: "active",
        desc: "Operational data entry specialist: Student management view/add/edit, student admission and documents, 4-evaluation exam marks entry, marksheet & ID card generation and printing, daily attendance entry, and read-only fee dues viewing.",
        allowedViews: ["dash", "stu", "adm", "exm", "prc", "att", "fee", "stf", "not"],
        defaultView: "stu"
      },
      Parent: {
        id: "Parent",
        name: "Parent / Guardian",
        code: "PARENT",
        dept: "Parents",
        badge: "Parent",
        badgeClass: "badge-info",
        isSystem: true,
        isCustom: false,
        status: "active",
        desc: "Parent portal: child's timetable, homework tasks, attendance calendar, 4-evaluation report cards, and fee receipt history.",
        allowedViews: ["shome", "sprof", "tt", "satt", "hw", "exm", "sfee", "sprn", "not"],
        defaultView: "shome"
      }
    };
  }

  // 2. Module Inventory (5 Categories)
  if (!sa.modules) {
    sa.modules = [
      // Category 1: Academic Management
      { id: "stu", name: "Student Management", code: "ACAD_STU", cat: "Academic Management", status: "active", view: "stu", desc: "Student enrollment roster, bio-data records, class promotions, and profile dossiers.", roles: ["SuperAdmin", "Admin", "Principal", "VicePrincipal", "DataOperator", "Accounts", "OfficeStaff", "Teacher", "ClassTeacher"] },
      { id: "stf", name: "Teacher Management", code: "ACAD_STF", cat: "Academic Management", status: "active", view: "stf", desc: "Faculty records, designations, qualification service books, and identity generation.", roles: ["SuperAdmin", "Admin", "Principal", "DataOperator"] },
      { id: "cls", name: "Class Management", code: "ACAD_CLS", cat: "Academic Management", status: "active", view: "cls", desc: "Class sections, classroom capacity, student strength distribution, and class teacher allotment.", roles: ["SuperAdmin", "Admin", "Principal", "VicePrincipal", "Teacher", "ClassTeacher"] },
      { id: "sub", name: "Subject Management", code: "ACAD_SUB", cat: "Academic Management", status: "active", view: "sub", desc: "Subject curriculum mapping, syllabus schedules, periods allocation, and teacher assignments.", roles: ["SuperAdmin", "Admin", "Principal", "Teacher", "ClassTeacher"] },
      { id: "att", name: "Daily Attendance", code: "ACAD_ATT", cat: "Academic Management", status: "active", view: "att", desc: "Daily morning roll-call attendance registers, half-day lock controls, and absence alerts.", roles: ["SuperAdmin", "Admin", "Principal", "VicePrincipal", "DataOperator", "Teacher", "ClassTeacher"] },
      { id: "exm", name: "Examinations & Marks", code: "ACAD_EXM", cat: "Academic Management", status: "active", view: "exm", desc: "Evaluation 1 to 4 marks recording, subject-teacher scoping, grade tabulation, and marksheets.", roles: ["SuperAdmin", "Admin", "Principal", "VicePrincipal", "DataOperator", "Teacher", "ClassTeacher", "Student", "Parent"] },
      { id: "acad", name: "Academic Management Hub", code: "ACAD_HUB", cat: "Academic Management", status: "active", view: "acad", desc: "Holistic academic flow engine: class-wise progress analytics, promotion matrices, and report cards.", roles: ["SuperAdmin", "Admin", "Principal", "VicePrincipal"] },
      { id: "tt", name: "Timetable & Schedule", code: "ACAD_TT", cat: "Academic Management", status: "active", view: "tt", desc: "Weekly period schedules, room allotments, teacher workload optimization, and conflict checks.", roles: ["SuperAdmin", "Admin", "Principal", "VicePrincipal", "Teacher", "ClassTeacher", "Student", "Parent"] },
      { id: "hw", name: "Homework & Assignments", code: "ACAD_HW", cat: "Academic Management", status: "active", view: "hw", desc: "Daily homework assignments, digital diary entries, task submission, and teacher evaluations.", roles: ["SuperAdmin", "Admin", "Principal", "VicePrincipal", "Teacher", "ClassTeacher", "Student", "Parent"] },
      { id: "iep", name: "IEP & Special Support", code: "ACAD_IEP", cat: "Academic Management", status: "active", view: "iep", desc: "Individualized Education Plans, remedial tracking, sensory accommodations, and psychologist notes.", roles: ["SuperAdmin", "Admin", "Principal"] },

      // Category 2: Administration
      { id: "adm", name: "Admission Management", code: "ADM_INTAKE", cat: "Administration", status: "active", view: "adm", desc: "New candidate intake, blank admission form generation, RTE quota verification, and enrollment numbering.", roles: ["SuperAdmin", "Admin", "Principal", "DataOperator", "OfficeStaff"] },
      { id: "prc", name: "Print Centre & ID Cards", code: "ADM_PRINT", cat: "Administration", status: "active", view: "prc", desc: "Direct production terminal for student ID cards, faculty badges, admit cards, and certificates.", roles: ["SuperAdmin", "Admin", "Principal", "DataOperator", "OfficeStaff", "Accounts"] },
      { id: "not", name: "Notice & Circular Board", code: "ADM_NOTICES", cat: "Administration", status: "active", view: "not", desc: "Official school notices, circular uploads, PDF attachments, and holiday broadcasts.", roles: ["SuperAdmin", "Admin", "Principal", "VicePrincipal", "DataOperator", "Teacher", "ClassTeacher", "OfficeStaff", "Librarian", "Student", "Parent"] },
      { id: "stf_att", name: "Staff Attendance & Leave", code: "ADM_STAFF_ATT", cat: "Administration", status: "active", view: "stf_att", desc: "Biometric and daily staff attendance registers, casual/medical leave requisitions, and approvals.", roles: ["SuperAdmin", "Admin", "Principal"] },

      // Category 3: Finance
      { id: "fee", name: "Fee Management & Counter", code: "FIN_FEE", cat: "Finance", status: "active", view: "fee", desc: "Fee collection counter, receipt generation, pending dues ledger, waiver authorizations, and reconciliation.", roles: ["SuperAdmin", "Admin", "DataOperator", "Accounts"] },
      { id: "exp", name: "Expense & Accounts Ledger", code: "FIN_EXP", cat: "Finance", status: "active", view: "exp", desc: "School operating expenditure vouchers, vendor payment ledger, petty cash records, and audit proofs.", roles: ["SuperAdmin", "Admin", "Accounts"] },
      { id: "pay", name: "Salary & Payroll Management", code: "FIN_PAY", cat: "Finance", status: "active", view: "pay", desc: "Faculty salary payroll registers, statutory allowances, proxy credits, pay slips, and SBI bank annexures.", roles: ["SuperAdmin", "Admin", "Principal", "Accounts"] },
      { id: "proxy", name: "Proxy Classes & Extra Pay", code: "FIN_PROXY", cat: "Finance", status: "active", view: "proxy", desc: "Teacher substitution register, period logs, extra pay approvals, and monthly payroll linkage.", roles: ["SuperAdmin", "Admin", "Principal"] },
      { id: "rep", name: "Reports & Financial Statements", code: "FIN_REP", cat: "Finance", status: "active", view: "rep", desc: "Annual balance sheets, profit & loss statements, attendance CSVs, defaulter matrices, and cash-flow reports.", roles: ["SuperAdmin", "Admin", "Principal", "Accounts"] },

      // Category 4: Communication
      { id: "por", name: "Parent & Community Portal", code: "COMM_PORTAL", cat: "Communication", status: "active", view: "por", desc: "Parent communication channel, feedback notes, grievance tracker, and PTA meeting circulars.", roles: ["SuperAdmin", "Admin", "Principal", "OfficeStaff"] },
      { id: "shome", name: "Student Learning Portal", code: "COMM_STUDENT", cat: "Communication", status: "active", view: "shome", desc: "Student self-service workspace, exam admit tickets, marks history, and homework status.", roles: ["Student", "Parent"] },
      { id: "thome", name: "Teacher Workspace Desk", code: "COMM_TEACHER", cat: "Communication", status: "active", view: "thome", desc: "Daily classroom operations console, attendance marking, homework diary, and subject evaluations.", roles: ["Teacher", "ClassTeacher"] },
      { id: "tprof", name: "My Profile & Details", code: "COMM_TPROF", cat: "Communication", status: "active", view: "tprof", desc: "Faculty personal dossier, assigned subjects/classes, salary summary, and printable ID card.", roles: ["Teacher", "ClassTeacher"] },
      { id: "tatt", name: "My Attendance & Leaves", code: "COMM_TATT", cat: "Communication", status: "active", view: "tatt", desc: "Personal faculty daily attendance register and casual/medical leave request portal.", roles: ["Teacher", "ClassTeacher"] },
      { id: "tproxy", name: "Teacher Proxy Log", code: "COMM_TPROXY", cat: "Communication", status: "active", view: "tproxy", desc: "Self-service teacher proxy class submission, monthly extra-pay tracker, and approval status.", roles: ["Teacher", "ClassTeacher"] },

      { id: "dash", name: "Dashboard Overview", code: "CORE_DASH", cat: "Administration", status: "active", view: "dash", desc: "Institutional telemetry dashboard, financial trends, class summaries, and quick desk actions.", roles: ["SuperAdmin", "Admin", "Principal", "VicePrincipal", "Accounts", "DataOperator", "OfficeStaff", "Librarian"] },

      // Category 5: System Management
      { id: "superadmin", name: "Super Admin Control Centre", code: "SYS_MASTER", cat: "System Management", status: "active", view: "superadmin", desc: "Supreme master console: role configurations, granular permissions, feature assignments, and security audit logs.", roles: ["SuperAdmin", "Admin"] },
      { id: "aud", name: "Security & Audit Trail", code: "SYS_AUDIT", cat: "System Management", status: "active", view: "aud", desc: "Immutable chronological log of all administrative actions, data edits, exports, and login sessions.", roles: ["SuperAdmin", "Admin", "Principal"] },
      { id: "set", name: "System Settings & Backup", code: "SYS_SETTINGS", cat: "System Management", status: "active", view: "set", desc: "Master school metadata, branding assets, database JSON export/restore, and emergency recovery.", roles: ["SuperAdmin", "Admin"] }
    ];
  }

  // 3. Granular Permission Matrix (Module -> Role -> Permissions Array)
  if (!sa.permissionsMatrix) {
    sa.permissionsMatrix = {};
    const allPermLevels = ["view", "create", "edit", "delete", "approve", "print", "download", "export", "manage", "assign"];

    // Seed default permissions for each module
    sa.modules.forEach(m => {
      sa.permissionsMatrix[m.id] = {
        SuperAdmin: [...allPermLevels],
        Admin: [...allPermLevels],
        Principal: ["view", "create", "edit", "approve", "print", "download", "export", "manage"],
        VicePrincipal: ["view", "create", "edit", "print", "download"],
        Accounts: m.cat === "Finance" ? ["view", "create", "edit", "print", "download", "export", "manage"] : ["view", "print"],
        DataOperator: ["stu", "adm", "att", "exm", "prc"].includes(m.id)
          ? ["view", "create", "edit", "print", "download"]
          : (["fee", "stf", "not", "dash"].includes(m.id) ? ["view", "print"] : []),
        Teacher: ["thome", "tprof", "att", "tatt", "tproxy", "exm", "hw"].includes(m.id)
          ? ["view", "create", "edit", "print"]
          : (["cls", "sub", "tt", "not"].includes(m.id) ? ["view", "print"] : []),
        ClassTeacher: ["thome", "tprof", "att", "tatt", "tproxy", "exm", "hw"].includes(m.id)
          ? ["view", "create", "edit", "print", "download"]
          : (["cls", "sub", "tt", "not"].includes(m.id) ? ["view", "print", "download"] : []),
        OfficeStaff: ["view", "create", "print"],
        Librarian: ["view", "create", "edit", "print"],
        Student: ["view", "download", "print"],
        Parent: ["view", "download", "print"]
      };
    });
  }

  // 4. Custom Features Registry (Section 7)
  if (!sa.customFeatures) {
    sa.customFeatures = [
      {
        id: "cf_olympiad",
        name: "Science & Math Olympiad Portal",
        desc: "National competitive exam registration, student shortlist, and mock test downloads.",
        icon: "🏆",
        cat: "Academic Management",
        targetView: "acad",
        assignedRoles: ["SuperAdmin", "Admin", "Principal"],
        assignedUsers: [],
        permissions: ["view", "create", "print", "download"],
        visibility: "both",
        status: "active",
        expiresAt: "2027-03-31",
        dependencies: ["stu", "exm"]
      },
      {
        id: "cf_bus_transport",
        name: "School Bus Transport Route Manager",
        desc: "Fleet GPS tracker, student pickup rosters, bus driver contact registry, and fee passes.",
        icon: "🚌",
        cat: "Administration",
        targetView: "stu",
        assignedRoles: ["SuperAdmin", "Admin", "OfficeStaff"],
        assignedUsers: [],
        permissions: ["view", "create", "edit", "print"],
        visibility: "both",
        status: "active",
        expiresAt: null,
        dependencies: ["stu"]
      }
    ];
  }

  // 5. Individual User Overrides & Additional Features (Section 4 & 5)
  if (!sa.userOverrides) {
    sa.userOverrides = {};
  }

  // 6. Access Requests Workflow (Section 9)
  if (!sa.accessRequests) {
    sa.accessRequests = [
      {
        id: "REQ-2026-081",
        userId: 2004,
        userName: "Kabir Ahmed (Mathematics Faculty)",
        userRole: "Teacher",
        requestedModule: "prc",
        requestedModuleName: "Print Centre & ID Cards",
        reason: "Need to print Class III student identity cards and progress card certificates for annual day.",
        duration: "30_days",
        submittedAt: "2026-11-05 10:14 AM",
        status: "pending",
        reviewedAt: null,
        reviewedBy: null,
        reviewerNote: ""
      },
      {
        id: "REQ-2026-079",
        userId: 2003,
        userName: "Mamoni Nath (Primary Teacher)",
        userRole: "Teacher",
        requestedModule: "fee",
        requestedModuleName: "Fee Management & Counter",
        reason: "Requesting view access to student fee dues ledger to cross-check sports kit collection.",
        duration: "7_days",
        submittedAt: "2026-11-02 02:40 PM",
        status: "approved",
        reviewedAt: "2026-11-03 09:30 AM",
        reviewedBy: "Super Admin",
        reviewerNote: "Granted read-only access for sports week."
      }
    ];
  }

  // 7. Dashboard Configurations per Role (Section 8)
  if (!sa.dashboardConfigs) {
    sa.dashboardConfigs = {
      Admin: {
        widgets: { statCards: true, fastDesk: true, trafficChart: true, receiptsFeed: true, noticesFeed: true, classFocus: true, calendar: true, auditStream: true },
        shortcuts: { f1: true, f2: true, f3: true, f4: true, f5: true },
        welcomeMsg: "Comprehensive administrative overview & real-time school operations telemetry."
      },
      Teacher: {
        widgets: { statCards: true, fastDesk: false, trafficChart: false, receiptsFeed: false, noticesFeed: true, classFocus: true, calendar: true, auditStream: false },
        shortcuts: { f1: false, f2: false, f3: true, f4: true, f5: false },
        welcomeMsg: "Classroom teaching workspace: student attendance, syllabus progress, and marks entry."
      },
      Student: {
        widgets: { statCards: false, fastDesk: false, trafficChart: false, receiptsFeed: false, noticesFeed: true, classFocus: false, calendar: true, auditStream: false },
        shortcuts: { f1: false, f2: false, f3: false, f4: false, f5: false },
        welcomeMsg: "Student portal: class timetable, homework diary, report cards, and notice alerts."
      }
    };
  }

  // 8. Global System Master Controls (Section 2.B & 11)
  if (!sa.globalSettings) {
    sa.globalSettings = {
      maintenanceMode: false,
      maintenanceMessage: "Ideal English School ERP is currently undergoing scheduled administrative maintenance. System will resume shortly.",
      registrationOpen: true,
      restrictSensitiveReports: false,
      sessionTimeoutMinutes: 60,
      emergencyLock: false,
      systemAnnouncements: [
        { id: "sa_ann_1", text: "Notice: Annual Evaluation marks entry open for all subject & class teachers.", type: "info", active: true }
      ]
    };
  }

  // 9. Security & Audit Logs (Section 10)
  if (!sa.securityLogs) {
    sa.securityLogs = [
      { id: "SEC-1001", time: "2026-11-08 09:12 AM", actor: "Super Admin", action: "SYSTEM_INITIALIZED", target: "Access Control Engine", oldVal: "Legacy Static RBAC", newVal: "Super Admin Control Centre v5.0", details: "Installed dynamic master permission engine with 10 granular privilege levels.", status: "success" },
      { id: "SEC-1002", time: "2026-11-08 10:05 AM", actor: "Super Admin", action: "FEATURE_ASSIGNED", target: "Teacher: Ritu Das (IES-EMP-002)", oldVal: "Default Teacher", newVal: "+Examinations, +Print Centre, +Academic Hub", details: "Delegated examination marks scheduling and marksheet printing with Class 1 & 2 restriction.", status: "success" },
      { id: "SEC-1003", time: "2026-11-07 04:32 PM", actor: "System Security", action: "SECURITY_CHECK", target: "Role Matrix Validation", oldVal: "N/A", newVal: "12 Roles Validated", details: "Periodic integrity verification passed. Zero unauthorized privilege escalations.", status: "success" }
    ];
  }

  sa_reconcileSuperAdminCatalog();
  sa_syncRolePermissions();
}

function sa_reconcileSuperAdminCatalog() {
  if (typeof S !== "undefined" && S) window.S = S;
  if (!window.S || !S.superadmin) return false;
  const sa = S.superadmin;
  let dirty = false;
  const isV2Migration = Number(sa._catalogVersion || 0) < 2;
  const isV3Migration = Number(sa._catalogVersion || 0) < 3;

  // 1. Canonical roles ensure + Accountant -> Accounts migration
  if (!sa.roles || typeof sa.roles !== "object") sa.roles = {};
  if (sa.roles.Accountant && !sa.roles.Accounts) {
    sa.roles.Accounts = Object.assign({}, sa.roles.Accountant, {
      id: "Accounts",
      code: "ACCOUNTS",
      name: sa.roles.Accountant.name === "Accountant / Cashier" ? "Accounts Staff (Cashier)" : sa.roles.Accountant.name
    });
    delete sa.roles.Accountant;
    dirty = true;
  } else if (sa.roles.Accountant && sa.roles.Accounts) {
    delete sa.roles.Accountant;
    dirty = true;
  }

  const canonicalRoles = {
    SuperAdmin: { id: "SuperAdmin", name: "Super Administrator", code: "SUPER_ADMIN", dept: "Executive Board", badge: "Super Admin", badgeClass: "badge-danger", isSystem: true, isCustom: false, status: "active", desc: "Supreme master authority: Unrestricted control over all ERP modules, configuration, security, user permissions, and custom features.", allowedViews: (typeof ALL_SYSTEM_VIEWS !== "undefined" ? ALL_SYSTEM_VIEWS : []).concat(["superadmin"]), defaultView: "superadmin" },
    Admin: { id: "Admin", name: "Administrator (Master)", code: "ADMIN", dept: "Administration", badge: "Admin", badgeClass: "badge-primary", isSystem: true, isCustom: false, status: "active", desc: "Full operational access across school modules: Student Directory, Admissions, Fee Counter, Accounts, Payroll, Examinations, Print Centre, System Settings.", allowedViews: (typeof ALL_SYSTEM_VIEWS !== "undefined" ? ALL_SYSTEM_VIEWS : []).concat(["superadmin"]), defaultView: "dash" },
    Principal: { id: "Principal", name: "Principal / Headmaster", code: "PRINCIPAL", dept: "Academics", badge: "Principal", badgeClass: "badge-info", isSystem: true, isCustom: false, status: "active", desc: "Academic & institutional oversight: monitors class attendance, student directory, 4-evaluation progress, marks verification, staff leave approvals.", allowedViews: ["dash", "acad", "stu", "adm", "att", "cls", "exm", "prc", "stf", "stf_att", "proxy", "pay", "tt", "hw", "not", "iep", "por", "rep", "aud"], defaultView: "dash" },
    VicePrincipal: { id: "VicePrincipal", name: "Vice Principal", code: "VP", dept: "Academics", badge: "Vice Principal", badgeClass: "badge-info", isSystem: true, isCustom: false, status: "active", desc: "Academic coordination: timetable scheduling, classroom duty supervision, teacher substitute management, and student discipline records.", allowedViews: ["dash", "acad", "stu", "att", "cls", "exm", "tt", "hw", "not", "rep"], defaultView: "dash" },
    Accounts: { id: "Accounts", name: "Accounts Staff (Cashier)", code: "ACCOUNTS", dept: "Finance", badge: "Accounts Cashier", badgeClass: "badge-success", isSystem: true, isCustom: false, status: "active", desc: "Fee collection counter: records cash / UPI payments, generates official vouchers, tracks dues, and records school expenses.", allowedViews: ["fee", "dash", "stu", "exp", "prc", "not", "rep"], defaultView: "fee" },
    DataOperator: { id: "DataOperator", name: "Data Operator", code: "DATA_OPERATOR", dept: "Data Operations", badge: "Data Operator", badgeClass: "badge-warning", isSystem: true, isCustom: false, status: "active", desc: "Operational data entry specialist: Student management, admissions, 4-evaluation exam marks entry, marksheet & ID card printing, daily attendance entry, and read-only fee dues viewing.", allowedViews: ["dash", "stu", "adm", "exm", "prc", "att", "fee", "stf", "not"], defaultView: "stu" },
    Teacher: { id: "Teacher", name: "Teaching Faculty", code: "TEACHER", dept: "Academics", badge: "Teacher", badgeClass: "badge-warning", isSystem: true, isCustom: false, status: "active", desc: "Teaching faculty: assigned classes, student roll register, daily attendance (Class Teachers), subject marks entry, proxy log, and homework.", allowedViews: ["thome", "tprof", "cls", "sub", "tt", "att", "tatt", "tproxy", "hw", "exm", "not"], defaultView: "thome" },
    ClassTeacher: { id: "ClassTeacher", name: "Class Teacher", code: "CLASS_TEACHER", dept: "Academics", badge: "Class Teacher", badgeClass: "badge-warning", isSystem: true, isCustom: false, status: "active", desc: "Class incharge: manages morning attendance registers, student diary, progress cards, parent communication, proxy classes, and evaluations.", allowedViews: ["thome", "tprof", "cls", "sub", "tt", "att", "tatt", "tproxy", "hw", "exm", "not"], defaultView: "thome" },
    OfficeStaff: { id: "OfficeStaff", name: "Office Staff / Clerk", code: "OFFICE_STAFF", dept: "Administration", badge: "Office Staff", badgeClass: "badge-secondary", isSystem: true, isCustom: false, status: "active", desc: "Front desk & office administration: student inquiries, admission documentation, general notices, student certificates, and registry maintenance.", allowedViews: ["dash", "adm", "stu", "prc", "not", "por"], defaultView: "adm" },
    Librarian: { id: "Librarian", name: "Librarian", code: "LIBRARIAN", dept: "Library & Resource", badge: "Librarian", badgeClass: "badge-info", isSystem: true, isCustom: false, status: "active", desc: "School library & book inventory manager: book lending records, book returns, accession catalog, and textbook distribution.", allowedViews: ["dash", "stu", "not", "prc"], defaultView: "dash" },
    Student: { id: "Student", name: "Student", code: "STUDENT", dept: "Students", badge: "Student", badgeClass: "badge-info", isSystem: true, isCustom: false, status: "active", desc: "Student learning desk: class timetable, homework tasks, attendance calendar, 4-evaluation report cards, and fee receipt history.", allowedViews: ["shome", "sprof", "tt", "satt", "hw", "exm", "sfee", "sprn", "not"], defaultView: "shome" },
    Parent: { id: "Parent", name: "Parent / Guardian", code: "PARENT", dept: "Parents", badge: "Parent", badgeClass: "badge-info", isSystem: true, isCustom: false, status: "active", desc: "Parent portal: child's timetable, homework tasks, attendance calendar, 4-evaluation report cards, and fee receipt history.", allowedViews: ["shome", "sprof", "tt", "satt", "hw", "exm", "sfee", "sprn", "not"], defaultView: "shome" }
  };

  Object.keys(canonicalRoles).forEach(rk => {
    if (!sa.roles[rk]) {
      sa.roles[rk] = JSON.parse(JSON.stringify(canonicalRoles[rk]));
      dirty = true;
    }
  });

  if (isV2Migration) {
    ["tprof", "tatt", "tproxy"].forEach(v => {
      if (sa.roles.Teacher && Array.isArray(sa.roles.Teacher.allowedViews) && !sa.roles.Teacher.allowedViews.includes(v)) {
        sa.roles.Teacher.allowedViews.push(v);
        dirty = true;
      }
      if (sa.roles.ClassTeacher && Array.isArray(sa.roles.ClassTeacher.allowedViews) && !sa.roles.ClassTeacher.allowedViews.includes(v)) {
        sa.roles.ClassTeacher.allowedViews.push(v);
        dirty = true;
      }
    });
    if (sa.roles.Principal && Array.isArray(sa.roles.Principal.allowedViews) && !sa.roles.Principal.allowedViews.includes("proxy")) {
      sa.roles.Principal.allowedViews.push("proxy");
      dirty = true;
    }
    ["SuperAdmin", "Admin"].forEach(rk => {
      if (sa.roles[rk] && Array.isArray(sa.roles[rk].allowedViews)) {
        ["proxy", "stf_att"].forEach(v => {
          if (!sa.roles[rk].allowedViews.includes(v)) {
            sa.roles[rk].allowedViews.push(v);
            dirty = true;
          }
        });
      }
    });
  }

  // 2. Canonical modules reconciliation (adds missing proxy, tprof, tatt, tproxy, migrates Accountant role tag)
  if (!Array.isArray(sa.modules)) sa.modules = [];
  const requiredModules = [
    { id: "dash", name: "Dashboard Overview", code: "CORE_DASH", cat: "Administration", status: "active", view: "dash", desc: "Institutional telemetry dashboard, financial trends, class summaries, and quick desk actions.", roles: ["SuperAdmin", "Admin", "Principal", "VicePrincipal", "Accounts", "DataOperator", "OfficeStaff", "Librarian"] },
    { id: "proxy", name: "Proxy Classes & Extra Pay", code: "FIN_PROXY", cat: "Finance", status: "active", view: "proxy", desc: "Teacher substitution register, period logs, extra pay approvals, and monthly payroll linkage.", roles: ["SuperAdmin", "Admin", "Principal"] },
    { id: "tprof", name: "My Profile & Details", code: "COMM_TPROF", cat: "Communication", status: "active", view: "tprof", desc: "Faculty personal dossier, assigned subjects/classes, salary summary, and printable ID card.", roles: ["Teacher", "ClassTeacher"] },
    { id: "tatt", name: "My Attendance & Leaves", code: "COMM_TATT", cat: "Communication", status: "active", view: "tatt", desc: "Personal faculty daily attendance register and casual/medical leave request portal.", roles: ["Teacher", "ClassTeacher"] },
    { id: "tproxy", name: "Teacher Proxy Log", code: "COMM_TPROXY", cat: "Communication", status: "active", view: "tproxy", desc: "Self-service teacher proxy class submission, monthly extra-pay tracker, and approval status.", roles: ["Teacher", "ClassTeacher"] }
  ];
  requiredModules.forEach(rm => {
    if (!sa.modules.some(m => m.id === rm.id || m.view === rm.view)) {
      sa.modules.push(rm);
      dirty = true;
    }
  });
  sa.modules.forEach(m => {
    if (Array.isArray(m.roles) && m.roles.includes("Accountant")) {
      m.roles = Array.from(new Set(m.roles.map(r => r === "Accountant" ? "Accounts" : r)));
      dirty = true;
    }
    if (m.id === "exm" && m.desc && m.desc.includes("Evaluation 1 to 4")) {
      m.desc = "1st Unit Test, Half Yearly, 2nd Unit Test & Annual Exam marks recording, subject-teacher scoping, and marksheets.";
      dirty = true;
    }
    if (m.id === "att" && m.desc && !m.desc.includes("half-day")) {
      m.desc = "Daily morning roll-call attendance registers, half-day lock controls, and absence alerts.";
      dirty = true;
    }
  });

  // 3. Permission Matrix reconciliation (migrate Accountant -> Accounts, fill any missing modules/roles)
  if (!sa.permissionsMatrix || typeof sa.permissionsMatrix !== "object") sa.permissionsMatrix = {};
  Object.keys(sa.permissionsMatrix).forEach(modKey => {
    const row = sa.permissionsMatrix[modKey];
    if (!row || typeof row !== "object") return;
    if (row.Accountant && !row.Accounts) {
      row.Accounts = [...row.Accountant];
      delete row.Accountant;
      dirty = true;
    } else if (row.Accountant && row.Accounts) {
      delete row.Accountant;
      dirty = true;
    }
  });
  const allPermLevels = ["view", "create", "edit", "delete", "approve", "print", "download", "export", "manage", "assign"];
  const allRoleKeys = Object.keys(sa.roles);
  sa.modules.forEach(m => {
    if (!sa.permissionsMatrix[m.id]) {
      sa.permissionsMatrix[m.id] = {};
      dirty = true;
    }
    const row = sa.permissionsMatrix[m.id];
    allRoleKeys.forEach(rk => {
      if (!row[rk]) {
        if (rk === "SuperAdmin" || rk === "Admin") row[rk] = [...allPermLevels];
        else if (rk === "Principal") row[rk] = ["view", "create", "edit", "approve", "print", "download", "export", "manage"];
        else if (rk === "VicePrincipal") row[rk] = ["view", "create", "edit", "print", "download"];
        else if (rk === "Accounts") row[rk] = m.cat === "Finance" ? ["view", "create", "edit", "print", "download", "export", "manage"] : ["view", "print"];
        else if (rk === "DataOperator") {
          row[rk] = ["stu", "adm", "att", "exm", "prc"].includes(m.id)
            ? ["view", "create", "edit", "print", "download"]
            : (["fee", "stf", "not", "dash"].includes(m.id) ? ["view", "print"] : []);
        } else if (rk === "Teacher" || rk === "ClassTeacher") {
          const isTMod = ["thome", "tprof", "att", "tatt", "tproxy", "exm", "hw"].includes(m.id);
          const isTView = ["cls", "sub", "tt", "not"].includes(m.id);
          row[rk] = isTMod ? ["view", "create", "edit", "print"] : (isTView ? ["view", "print"] : []);
        } else if (rk === "OfficeStaff") row[rk] = ["view", "create", "print"];
        else if (rk === "Librarian") row[rk] = ["view", "create", "edit", "print"];
        else if (rk === "Student" || rk === "Parent") {
          row[rk] = ["shome", "tt", "hw", "exm", "not"].includes(m.id) ? ["view", "download", "print"] : [];
        } else {
          row[rk] = (sa.roles[rk].allowedViews || []).includes(m.id) ? ["view"] : [];
        }
        dirty = true;
      }
    });
  });

  // 4. Custom features, dashboard configs & accounts role migration
  if (Array.isArray(sa.customFeatures)) {
    sa.customFeatures.forEach(cf => {
      if (Array.isArray(cf.assignedRoles) && cf.assignedRoles.includes("Accountant")) {
        cf.assignedRoles = Array.from(new Set(cf.assignedRoles.map(r => r === "Accountant" ? "Accounts" : r)));
        dirty = true;
      }
      if (cf.id === "cf_olympiad" && Array.isArray(cf.assignedUsers) && cf.assignedUsers.length === 1 && Number(cf.assignedUsers[0]) === 2) {
        cf.assignedUsers = [2002];
        dirty = true;
      }
    });
  }
  if (sa.dashboardConfigs && sa.dashboardConfigs.Accountant && !sa.dashboardConfigs.Accounts) {
    sa.dashboardConfigs.Accounts = sa.dashboardConfigs.Accountant;
    delete sa.dashboardConfigs.Accountant;
    dirty = true;
  }
  if (Array.isArray(sa.accounts)) {
    sa.accounts.forEach(a => {
      if (a && a.role === "Accountant") { a.role = "Accounts"; dirty = true; }
    });
  }

  // 5. Migrate legacy override key "2" (Anima Dey) -> "2002" (Ritu Das) so it never collides with Principal id=2
  if (sa.userOverrides && typeof sa.userOverrides === "object") {
    Object.values(sa.userOverrides).forEach(ov => {
      if (ov && ov.userRole === "Accountant") { ov.userRole = "Accounts"; dirty = true; }
    });
    const leg2 = sa.userOverrides["2"];
    if (leg2 && !sa.userOverrides["2002"] && (leg2.userRole === "Teacher" || String(leg2.userName || "").includes("Anima Dey"))) {
      sa.userOverrides["2002"] = Object.assign({}, leg2, {
        userId: 2002,
        staffId: 2,
        userName: String(leg2.userName || "").includes("Anima") ? "Ritu Das" : leg2.userName
      });
      delete sa.userOverrides["2"];
      dirty = true;
    }
  }

  // 6. V3 cleanup: strip legacy demo seed giving Teacher unauthorized Acad Hub / Print Centre access unless intentionally customized
  if (isV3Migration) {
    if (Array.isArray(sa.customFeatures)) {
      sa.customFeatures.forEach(cf => {
        if (cf.id === "cf_olympiad" && cf.expiresAt === "2027-03-31") {
          if (Array.isArray(cf.assignedRoles) && cf.assignedRoles.includes("Teacher")) {
            cf.assignedRoles = cf.assignedRoles.filter(r => r !== "Teacher");
            dirty = true;
          }
          if (Array.isArray(cf.assignedUsers) && cf.assignedUsers.length === 1 && [2, 2002].includes(Number(cf.assignedUsers[0]))) {
            cf.assignedUsers = [];
            dirty = true;
          }
        }
      });
    }
    if (sa.userOverrides && sa.userOverrides["2002"]) {
      const ov2002 = sa.userOverrides["2002"];
      const views = Array.isArray(ov2002.additionalViews) ? ov2002.additionalViews : [];
      if (ov2002.temporaryUntil === "2026-12-31T23:59:59.000Z" && views.includes("exm") && views.includes("prc") && views.includes("acad") && !ov2002.isLocked) {
        delete sa.userOverrides["2002"];
        dirty = true;
      }
    }
    if (sa.roles && sa.roles.Admin) {
      const fullViews = (typeof ALL_SYSTEM_VIEWS !== "undefined" ? ALL_SYSTEM_VIEWS : []).concat(["superadmin"]);
      fullViews.forEach(v => {
        if (!sa.roles.Admin.allowedViews.includes(v)) {
          sa.roles.Admin.allowedViews.push(v);
          dirty = true;
        }
      });
    }
    sa._catalogVersion = 3;
    dirty = true;
  } else if (isV2Migration) {
    sa._catalogVersion = 3;
    dirty = true;
  }

  // Ensure all DEFAULT_SYSTEM_TEMPLATES (including Character Certificate) exist in catalog
  if (typeof DEFAULT_SYSTEM_TEMPLATES !== "undefined" && Array.isArray(DEFAULT_SYSTEM_TEMPLATES)) {
    if (!Array.isArray(sa.templates)) {
      sa.templates = JSON.parse(JSON.stringify(DEFAULT_SYSTEM_TEMPLATES));
      dirty = true;
    } else {
      DEFAULT_SYSTEM_TEMPLATES.forEach(defTpl => {
        if (!sa.templates.some(t => t && (t.id === defTpl.id || t.category === defTpl.category))) {
          sa.templates.push(JSON.parse(JSON.stringify(defTpl)));
          dirty = true;
        }
      });
    }
  }
  return dirty;
}

function sa_syncRolePermissions() {
  if (typeof S === "undefined" || !S || !S.superadmin || !S.superadmin.roles || typeof ROLE_PERMISSIONS === "undefined") return;
  const sa = S.superadmin;
  const mx = sa.permissionsMatrix || {};
  const hasPermIn = (modId, roleId, list) => {
    const arr = mx[modId] && mx[modId][roleId];
    return Array.isArray(arr) ? list.some(p => arr.includes(p)) : false;
  };

  Object.keys(sa.roles).forEach(roleId => {
    const sr = sa.roles[roleId];
    if (!sr) return;
    const isDisabled = sr.status === "disabled" || sr.status === "inactive";
    const base = ROLE_PERMISSIONS[roleId] || {};
    const computedAllowed = isDisabled
      ? []
      : Array.from(new Set(Array.isArray(sr.allowedViews) ? sr.allowedViews : (base.allowedViews || ["dash"])));
    const isSuper = roleId === "SuperAdmin" || roleId === "Admin";

    ROLE_PERMISSIONS[roleId] = Object.assign({}, base, {
      name: sr.name || base.name || roleId,
      user: base.user || sr.name || roleId,
      title: sr.dept ? `${sr.dept} Workspace` : (base.title || sr.name || roleId),
      badge: sr.badge || sr.name || base.badge || roleId,
      badgeClass: sr.badgeClass || base.badgeClass || "badge-secondary",
      allowedViews: computedAllowed,
      defaultView: sr.defaultView || base.defaultView || "dash",
      desc: sr.desc || base.desc || "",
      status: sr.status || "active",
      canDeleteStudent: !isDisabled && (isSuper || hasPermIn("stu", roleId, ["delete"])),
      canCollectFee: !isDisabled && (isSuper || hasPermIn("fee", roleId, ["create", "edit", "manage"])),
      canEditMarks: !isDisabled && (isSuper || hasPermIn("exm", roleId, ["create", "edit", "manage"])),
      canApproveLeave: !isDisabled && (isSuper || hasPermIn("stf_att", roleId, ["approve", "manage"]) || hasPermIn("proxy", roleId, ["approve", "manage"])),
      canManagePayroll: !isDisabled && (isSuper || hasPermIn("pay", roleId, ["create", "edit", "manage"])),
      canManageSettings: !isDisabled && (isSuper || hasPermIn("set", roleId, ["edit", "manage"])),
      canIssueTC: !isDisabled && (isSuper || hasPermIn("prc", roleId, ["create", "manage"]) || hasPermIn("adm", roleId, ["approve", "manage"])),
      canExportReports: !isDisabled && (isSuper || hasPermIn("rep", roleId, ["export", "download"]))
    });
  });

  // Remove deleted custom roles from ROLE_PERMISSIONS
  Object.keys(ROLE_PERMISSIONS).forEach(rk => {
    if (!sa.roles[rk] && rk.startsWith("Custom_")) {
      delete ROLE_PERMISSIONS[rk];
    }
  });
}

function sa_resolveAccount(userIdOrUsername) {
  const accounts = typeof sa_getSystemAccounts === "function" ? sa_getSystemAccounts() : [];
  if (userIdOrUsername === null || userIdOrUsername === undefined || userIdOrUsername === "") return null;
  const num = Number(userIdOrUsername);
  const str = String(userIdOrUsername).trim().toLowerCase();
  if (!Number.isNaN(num)) {
    const exactId = accounts.find(a => Number(a.id) === num);
    if (exactId) return exactId;
  }
  const byUsername = accounts.find(a => String(a.username || "").trim().toLowerCase() === str);
  if (byUsername) return byUsername;
  if (!Number.isNaN(num)) {
    return accounts.find(a =>
      (a.staffId && 2000 + Number(a.staffId) === num) ||
      (a.studentId && 1000 + Number(a.studentId) === num) ||
      (a.staffId && Number(a.staffId) === num) ||
      (a.studentId && Number(a.studentId) === num)
    ) || null;
  }
  return null;
}

function sa_getRelatedUserIdsAndKeys(userId) {
  const accounts = typeof sa_getSystemAccounts === "function" ? sa_getSystemAccounts() : [];
  const sessUser = typeof getActiveSessionUser === "function" ? getActiveSessionUser() : (window.HOSTINGER_SESSION_USER || null);
  const acc = sa_resolveAccount(userId || (sessUser && sessUser.username));
  const staffId = (acc && acc.staffId) || (sessUser && (!userId || Number(sessUser.userId) === Number(userId)) && sessUser.staffId) || null;
  const studentId = (acc && acc.studentId) || (sessUser && (!userId || Number(sessUser.userId) === Number(userId)) && sessUser.studentId) || null;

  const relatedIds = new Set();
  const relatedKeys = new Set();
  const addId = (val) => {
    if (val === null || val === undefined || val === "") return;
    const n = Number(val);
    if (!Number.isNaN(n) && n > 0) relatedIds.add(n);
    relatedKeys.add(String(val));
  };

  addId(userId);
  if (acc) addId(acc.id);
  if (staffId) {
    addId(staffId);
    addId(2000 + Number(staffId));
  }
  if (studentId) {
    addId(studentId);
    addId(1000 + Number(studentId));
  }
  accounts.forEach(a => {
    if ((staffId && Number(a.staffId) === Number(staffId)) || (studentId && Number(a.studentId) === Number(studentId))) {
      addId(a.id);
    }
  });

  const canonicalKey = acc ? Number(acc.id) : Number(userId);
  return { canonicalKey, relatedKeys, relatedIds, acc, staffId, studentId };
}

function sa_resolveUserOverride(sa, userId, role) {
  if (!sa || !sa.userOverrides) return null;
  const rel = sa_getRelatedUserIdsAndKeys(userId);
  const candidates = Array.from(rel.relatedKeys);
  const acc = rel.acc;

  for (const key of candidates) {
    const ov = sa.userOverrides[key];
    if (ov && (!role || !ov.userRole || ov.userRole === role || ov.isLocked || rel.relatedIds.has(Number(ov.userId)) || (rel.staffId && Number(ov.staffId) === Number(rel.staffId)) || (rel.studentId && Number(ov.studentId) === Number(rel.studentId)))) {
      return ov;
    }
  }
  const byLink = Object.values(sa.userOverrides).find(ov =>
    ov && (
      (rel.staffId && Number(ov.staffId) === Number(rel.staffId)) ||
      (rel.studentId && Number(ov.studentId) === Number(rel.studentId)) ||
      (acc && Number(ov.userId) === Number(acc.id))
    )
  );
  return byLink || null;
}

// 2. Persistence and Security Logging Helpers
function sa_save() {
  if (typeof saveState === "function") {
    saveState();
  } else if (window.S) {
    try {
      localStorage.setItem("ies_erp_v4_store", JSON.stringify(S));
    } catch (e) {
      console.warn("Storage save error:", e);
    }
  }
}

function sa_logSecurityAction(action, target, oldVal, newVal, details, status = "success") {
  if (typeof S !== "undefined" && S) window.S = S; if (!window.S || !S.superadmin) sa_initSuperAdmin();
  if (!S.superadmin.securityLogs) S.superadmin.securityLogs = [];

  const now = new Date();
  const timeStr = now.getFullYear() + "-" +
    String(now.getMonth() + 1).padStart(2, "0") + "-" +
    String(now.getDate()).padStart(2, "0") + " " +
    now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const actor = (window.currentRole === "SuperAdmin" || window.currentRole === "Admin") ? "Super Admin" : (window.currentRole || "System");

  const logEntry = {
    id: "SEC-" + (1000 + S.superadmin.securityLogs.length + 1),
    time: timeStr,
    actor: actor,
    action: action,
    target: target,
    oldVal: String(oldVal || "None"),
    newVal: String(newVal || "Updated"),
    details: details,
    status: status
  };

  S.superadmin.securityLogs.unshift(logEntry);
  if (S.superadmin.securityLogs.length > 500) {
    S.superadmin.securityLogs.pop();
  }

  // Also mirror into S.log if available
  if (typeof logAction === "function") {
    logAction(`[SUPER_ADMIN] ${action} on ${target}: ${details}`, actor);
  }

  sa_save();
}

// 3. Runtime Access Control Engine
const SA_SUBVIEW_PARENT_MAP = {
  sprof: "shome",
  satt: "att",
  sfee: "fee",
  sprn: "prc"
};

function sa_isModuleActive(viewId) {
  if (typeof S !== "undefined" && S) window.S = S;
  if (!window.S || !S.superadmin || !S.superadmin.modules) return true;
  const check = (vid) => {
    const mod = S.superadmin.modules.find(m => m.view === vid || m.id === vid);
    return !mod || mod.status === "active";
  };
  if (!check(viewId)) return false;
  const parentMod = SA_SUBVIEW_PARENT_MAP[viewId];
  if (parentMod && !check(parentMod)) return false;
  return true;
}

function sa_getUserAllowedViews(userId, role) {
  if (typeof S !== "undefined" && S) window.S = S;
  if (!window.S || !S.superadmin) sa_initSuperAdmin();
  const sa = S.superadmin;

  if (role === "SuperAdmin") {
    return (typeof ALL_SYSTEM_VIEWS !== "undefined" ? ALL_SYSTEM_VIEWS : []).concat(["superadmin", "thome", "tprof", "tatt", "tproxy", "shome", "sprof", "satt", "sfee", "sprn"]);
  }

  const roleDef = (sa.roles && sa.roles[role]) || (window.ROLE_PERMISSIONS && ROLE_PERMISSIONS[role]);
  if (roleDef && (roleDef.status === "disabled" || roleDef.status === "inactive")) {
    return [];
  }

  const acc = sa_resolveAccount(userId);
  if (acc && (acc.status === "locked" || acc.status === "disabled" || acc.status === "suspended")) {
    return [];
  }

  const ov = sa_resolveUserOverride(sa, userId, role);
  if (ov && ov.isLocked) {
    return [];
  }

  let allowed = roleDef ? [...(roleDef.allowedViews || ["dash"])] : ["dash"];
  if (role === "Admin" && !allowed.includes("superadmin")) allowed.push("superadmin");

  // Respect permissionsMatrix "view" checkboxes if configured for this role
  if (role !== "Admin" && sa.permissionsMatrix) {
    allowed = allowed.filter(v => {
      const mxKey = SA_SUBVIEW_PARENT_MAP[v] || v;
      if (v === "sprof") return sa.permissionsMatrix.shome?.[role]?.includes("view") !== false;
      const row = sa.permissionsMatrix[mxKey];
      if (!row || !Array.isArray(row[role])) return true;
      return row[role].includes("view");
    });
  }

  // Add individual user overrides if active and not expired
  const rel = sa_getRelatedUserIdsAndKeys(userId);
  const matchUserIds = rel.relatedIds;
  let restrictedViewsSet = new Set();

  if (ov && !ov.isLocked) {
    const expired = Boolean(ov.temporaryUntil && new Date(ov.temporaryUntil).getTime() < Date.now());
    if (!expired) {
      if (Array.isArray(ov.restrictedViews)) {
        ov.restrictedViews.forEach(rv => restrictedViewsSet.add(rv));
      }
      if (Array.isArray(ov.additionalViews)) {
        ov.additionalViews.forEach(v => {
          if (!allowed.includes(v) && !restrictedViewsSet.has(v)) allowed.push(v);
        });
      }
    }
  }

  // Add custom features assigned to user or role (matching userId, sibling staff/student accounts, 2000+staffId, 1000+studentId)
  if (Array.isArray(sa.customFeatures)) {
    const nowMs = Date.now();
    sa.customFeatures.forEach(cf => {
      if (cf.status === "active") {
        if (cf.expiresAt && new Date(cf.expiresAt + "T23:59:59").getTime() < nowMs) return;
        const matchesRole = Array.isArray(cf.assignedRoles) && cf.assignedRoles.includes(role);
        const matchesUser = Array.isArray(cf.assignedUsers) && cf.assignedUsers.some(uid => matchUserIds.has(Number(uid)));
        if ((matchesRole || matchesUser) && cf.targetView && !restrictedViewsSet.has(cf.targetView) && !allowed.includes(cf.targetView)) {
          allowed.push(cf.targetView);
        }
      }
    });
  }

  // Apply per-user restrictedViews blocklist and filter out globally disabled modules
  if (restrictedViewsSet.size > 0 && role !== "Admin") {
    allowed = allowed.filter(v => !restrictedViewsSet.has(v));
  }
  allowed = allowed.filter(v => sa_isModuleActive(v));
  return allowed;
}

function sa_hasPermission(moduleKey, permLevel = "view", classId = null) {
  if (window.currentRole === "SuperAdmin") return true;

  if (typeof S !== "undefined" && S) window.S = S;
  if (!window.S || !S.superadmin) sa_initSuperAdmin();
  const sa = S.superadmin;
  const role = window.currentRole || "Teacher";

  // Disabled role check
  const roleDef = sa.roles && sa.roles[role];
  if (roleDef && (roleDef.status === "disabled" || roleDef.status === "inactive")) {
    return false;
  }

  // Global Emergency Lock blocks all state-mutating operations for non-SuperAdmins
  const readOnlyPerms = ["view", "print", "download", "export"];
  if (sa.globalSettings && sa.globalSettings.emergencyLock && !readOnlyPerms.includes(permLevel)) {
    return false;
  }

  // Module active check (including parent module if portal subview)
  const checkModKey = SA_SUBVIEW_PARENT_MAP[moduleKey] || moduleKey;
  if (!sa_isModuleActive(moduleKey) || !sa_isModuleActive(checkModKey)) {
    return false;
  }

  const sessUser = typeof getActiveSessionUser === "function" ? getActiveSessionUser() : (window.HOSTINGER_SESSION_USER || null);
  const userId = (sessUser && sessUser.userId) || window.activeUserId || null;

  // Check account status & individual user override
  const acc = sa_resolveAccount(userId || (sessUser && sessUser.username));
  if (acc && (acc.status === "locked" || acc.status === "disabled" || acc.status === "suspended")) {
    return false;
  }

  const ov = sa_resolveUserOverride(sa, userId, role);
  if (ov) {
    if (ov.isLocked) return false;

    const expired = Boolean(ov.temporaryUntil && new Date(ov.temporaryUntil).getTime() < Date.now());
    if (!expired) {
      if (role !== "Admin" && Array.isArray(ov.restrictedViews) && (ov.restrictedViews.includes(moduleKey) || ov.restrictedViews.includes(checkModKey))) {
        return false;
      }

      // Check class restrictions when a specific class is targeted
      if (classId && Array.isArray(ov.restrictedClasses) && ov.restrictedClasses.length > 0 && ov.restrictedClasses !== "all") {
        if (!ov.restrictedClasses.includes(String(classId))) {
          return false;
        }
      }

      // Check specific module custom permission
      if (ov.customPermissions && Array.isArray(ov.customPermissions[checkModKey]) && ov.customPermissions[checkModKey].length > 0) {
        if (ov.customPermissions[checkModKey].includes(permLevel)) return true;
      }

      // Check additional view delegation
      if (Array.isArray(ov.additionalViews) && (ov.additionalViews.includes(moduleKey) || ov.additionalViews.includes(checkModKey))) {
        if (["view", "print", "download"].includes(permLevel)) return true;
      }
    }
  }

  // Check permissions matrix
  if (sa.permissionsMatrix && sa.permissionsMatrix[checkModKey] && Array.isArray(sa.permissionsMatrix[checkModKey][role])) {
    return sa.permissionsMatrix[checkModKey][role].includes(permLevel);
  }

  if (role === "Admin") return true;
  return permLevel === "view";
}

// ==========================================================================
// SUPER ADMIN UI CONTROLLERS & 11 TABS IMPLEMENTATION (UNSLOPPED)
// Clean, deliberate, institutional design. Zero emoji clutter, quiet chrome.
// ==========================================================================

function renderSuperAdminControlCentre() {
  if (typeof S !== "undefined" && S) window.S = S;
  if (!window.S || !S.superadmin) sa_initSuperAdmin();
  else {
    sa_reconcileSuperAdminCatalog();
    sa_syncRolePermissions();
  }
  const sa = S.superadmin;

  // Header Banner - Quiet, authoritative, institutional
  const pendingCount = (sa.accessRequests || []).filter(r => r.status === "pending").length;
  $("#headerBanner").innerHTML = `
    <div class="banner-top" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px; padding: 4px 0 12px 0;">
      <div>
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 4px;">
          <h1 class="banner-title" style="margin: 0; font-size: 20px; font-weight: 600; letter-spacing: -0.01em;">Super Admin Control Centre</h1>
          <span class="badge badge-secondary" style="font-size: 11px; padding: 3px 8px; font-weight: 500; letter-spacing: 0.02em;">Executive Access</span>
          ${sa.globalSettings && sa.globalSettings.maintenanceMode ? `<span class="badge badge-warning" style="font-size: 11px; padding: 3px 8px; font-weight: 500;">Maintenance Mode Active</span>` : ""}
          ${sa.globalSettings && sa.globalSettings.emergencyLock ? `<span class="badge badge-danger" style="font-size: 11px; padding: 3px 8px; font-weight: 500;">Emergency Write-Lock</span>` : ""}
        </div>
        <p class="banner-sub" style="margin: 0; color: var(--text-muted); font-size: 12px;">Institutional RBAC, 10-level privilege matrix, feature delegation, module lifecycle and security audit trail</p>
      </div>
      <div style="display: flex; align-items: center; gap: 8px;">
        <button class="btn btn-secondary btn-sm" onclick="sa_exportAuditCSV()" style="font-weight: 500; font-size: 12px; height: 32px; padding: 0 12px;">
          Export Audit (CSV)
        </button>
        <button class="btn btn-primary btn-sm" onclick="sa_openAssignFeatureModal()" style="font-weight: 500; font-size: 12px; height: 32px; padding: 0 12px;">
          Assign Feature
        </button>
      </div>
    </div>
  `;

  const statContainer = $("#statCards");
  if (statContainer) statContainer.innerHTML = "";

  // 11 Clean Tabs Navigation - Plain text labels, quiet badges, 4px grid spacing
  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "users", label: "User Access" },
    { id: "roles", label: "Roles" },
    { id: "matrix", label: "Permission Matrix" },
    { id: "features", label: "Feature Assignment" },
    { id: "modules", label: "Modules" },
    { id: "custom_features", label: "Custom Features" },
    { id: "templates", label: "Templates Manager", badge: "Design", badgeClass: "badge-info" },
    { id: "dash_config", label: "Dashboard Layout" },
    { id: "requests", label: "Access Requests", badge: pendingCount > 0 ? pendingCount : null, badgeClass: "badge-danger" },
    { id: "audit", label: "Security & Audit" },
    { id: "settings", label: "Settings" }
  ];

  let tabsHtml = tabs.map(t => `
    <button class="btn ${sa_activeTab === t.id ? 'btn-primary' : 'btn-secondary'} btn-sm sa-tab-btn" 
            onclick="sa_switchTab('${t.id}')" 
            style="padding: 6px 14px; font-size: 12px; font-weight: ${sa_activeTab === t.id ? '600' : '400'}; border-radius: 6px; display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; height: 32px; transition: background 0.15s ease, border-color 0.15s ease;">
      <span>${t.label}</span>
      ${t.badge ? `<span class="badge ${t.badgeClass || 'badge-primary'}" style="font-size: 10px; padding: 1px 6px; border-radius: 10px;">${t.badge}</span>` : ""}
    </button>
  `).join("");

  $("#pageContent").innerHTML = `
    <div style="margin-bottom: 20px; overflow-x: auto; padding-bottom: 4px; display: flex; gap: 6px; border-bottom: 1px solid var(--border-subtle);">
      ${tabsHtml}
    </div>
    <div id="sa_tab_content"></div>
  `;

  sa_renderActiveTab();
}

function sa_switchTab(tabId) {
  sa_activeTab = tabId;
  renderSuperAdminControlCentre();
}

// ==========================================================================
// SUPER ADMIN: DOCUMENT & TEMPLATE MANAGEMENT TAB & MODALS
// ==========================================================================

function sa_renderTemplatesTab(container) {
  if (typeof S !== "undefined" && S) window.S = S;
  const tpls = sa_getTemplates();

  const categories = [
    { id: "all", name: "All Categories" },
    { id: "marksheet", name: "Student Marksheets" },
    { id: "student_id", name: "Student ID Cards" },
    { id: "employee_id", name: "Employee ID Cards" },
    { id: "admit_card", name: "Examination Admit Cards" },
    { id: "character", name: "Character Certificates" },
    { id: "bonafide", name: "Bonafide Certificates" },
    { id: "transfer_cert", name: "Transfer Certificates (TC)" },
    { id: "fee_receipt", name: "Fee Receipts & Vouchers" },
    { id: "custom_doc", name: "Custom Documents" }
  ];

  let filtered = tpls;
  if (window.sa_tplFilterCat && window.sa_tplFilterCat !== "all") {
    filtered = tpls.filter(t => t.category === window.sa_tplFilterCat);
  }

  container.innerHTML = `
    <div class="card" style="padding: 20px; border: 1px solid var(--border-subtle);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
        <div>
          <h2 style="font-size: 15px; font-weight: 600; margin: 0; color: var(--text-main);">Document & Template Management</h2>
          <small style="color: var(--text-muted); font-size: 12px;">Upload, preview, activate and map official institutional document templates (PNG, PDF, PSD)</small>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-primary btn-sm" onclick="sa_openUploadTemplateModal()" style="font-weight: 500; font-size: 12px; height: 32px; padding: 0 14px; display: inline-flex; align-items: center; gap: 6px;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
            <span>Upload New Template</span>
          </button>
        </div>
      </div>

      <!-- Category Filter Pills -->
      <div style="display: flex; gap: 6px; overflow-x: auto; padding-bottom: 8px; margin-bottom: 16px;">
        ${categories.map(c => `
          <button class="btn btn-sm ${(!window.sa_tplFilterCat && c.id === 'all') || window.sa_tplFilterCat === c.id ? 'btn-primary' : 'btn-secondary'}" 
                  onclick="window.sa_tplFilterCat = '${c.id}'; sa_renderTemplatesTab(document.getElementById('sa_tab_content'));"
                  style="font-size: 11px; padding: 4px 10px; border-radius: 6px; white-space: nowrap;">
            ${c.name} (${c.id === 'all' ? tpls.length : tpls.filter(t => t.category === c.id).length})
          </button>
        `).join("")}
      </div>

      <!-- Templates Grid -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px;">
        ${filtered.map(t => `
          <div class="template-item-card" style="border: 1px solid var(--border-subtle); border-radius: 8px; background: var(--bg-card, #ffffff); overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 2px 6px rgba(0,0,0,0.03);">
            <div style="padding: 16px;">
              <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10px;">
                <div>
                  <span class="badge ${t.format === 'PDF' ? 'badge-danger' : (t.format === 'PSD' ? 'badge-info' : 'badge-primary')}" style="font-size: 10px; margin-bottom: 4px;">${t.format}</span>
                  <h3 style="font-size: 14px; font-weight: 600; margin: 0; color: var(--text-main);">${sa_esc(t.name)}</h3>
                  <small style="color: var(--text-muted); font-size: 11px;">Category: <b>${sa_esc(t.category)}</b> &middot; v${sa_esc(t.version)}</small>
                </div>
                <div>
                  <span class="badge ${t.status === 'active' ? 'badge-success' : (t.status === 'draft' ? 'badge-warning' : 'badge-secondary')}" style="font-size: 10px;">${t.status.toUpperCase()}</span>
                </div>
              </div>

              <p style="font-size: 12px; color: var(--text-muted); margin: 8px 0 12px 0; line-height: 1.4;">${sa_esc(t.description || "Official document template for school operations.")}</p>

              <!-- Thumbnail or format preview -->
              <div style="height: 120px; background: var(--bg-subtle-panel); border-radius: 6px; border: 1px dashed var(--border-subtle); display: flex; align-items: center; justify-content: center; overflow: hidden; margin-bottom: 12px;">
                ${t.fileData ? (t.format === 'PDF' ? `<div style="text-align:center;color:var(--danger);"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg><div style="font-size:11px;font-weight:600;margin-top:4px;">Multi-page PDF Document</div></div>` : `<img src="${t.fileData}" style="max-height: 100%; max-width: 100%; object-fit: contain;">`) : `<div style="text-align:center;color:var(--text-muted);"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg><div style="font-size:11px;margin-top:4px;">Standard SVG Layout Active</div></div>`}
              </div>

              <div style="font-size: 11px; color: var(--text-muted); display: flex; justify-content: space-between;">
                <span>Uploaded: ${t.uploadedDate || '2026-11-15'}</span>
                <span>By: ${t.uploadedBy || 'Super Admin'}</span>
              </div>
            </div>

            <div style="border-top: 1px solid var(--border-subtle); padding: 10px 16px; background: var(--bg-subtle-panel); display: flex; justify-content: space-between; align-items: center; gap: 6px;">
              <div style="display: flex; gap: 6px;">
                ${t.status !== 'active' ? `
                  <button class="btn btn-success btn-sm" onclick="sa_activateTemplate('${t.id}')" style="font-size: 11px; height: 26px; padding: 0 8px;">
                    Activate
                  </button>
                ` : `<span style="font-size: 11px; color: var(--success); font-weight: 600; display: inline-flex; align-items: center; gap: 4px;">✓ Active in ERP</span>`}
                <button class="btn btn-secondary btn-sm" onclick="sa_previewTemplateModal('${t.id}')" style="font-size: 11px; height: 26px; padding: 0 8px;">
                  Preview
                </button>
                <button class="btn btn-secondary btn-sm" onclick="sa_mapTemplateFieldsModal('${t.id}')" style="font-size: 11px; height: 26px; padding: 0 8px;" title="Configure Dynamic Data Fields">
                  Map Fields
                </button>
              </div>

              <div style="display: flex; gap: 4px;">
                <button class="btn btn-secondary btn-sm" onclick="sa_openUploadTemplateModal('${t.id}')" style="font-size: 11px; height: 26px; padding: 0 6px;" title="Replace file">
                  Replace
                </button>
                ${!t.id.endsWith('_default') ? `
                  <button class="btn btn-danger btn-sm" onclick="sa_deleteTemplate('${t.id}')" style="font-size: 11px; height: 26px; padding: 0 6px;" title="Delete">
                    &times;
                  </button>
                ` : ""}
              </div>
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

function sa_openUploadTemplateModal(replaceTargetId = null) {
  const replaceTpl = replaceTargetId ? sa_getTemplates().find(t => t.id === replaceTargetId) : null;

  const modalHtml = `
    <div class="modal-card" style="max-width: 540px; border: 1px solid var(--border-subtle);">
      <div class="modal-header" style="border-bottom: 1px solid var(--border-subtle); padding: 16px 20px;">
        <div class="modal-title" style="font-size: 15px; font-weight: 600; color: var(--text-main);">
          ${replaceTpl ? 'Replace Template: ' + sa_esc(replaceTpl.name) : 'Upload Official Document Template'}
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>

      <div class="modal-body" style="padding: 20px; display: flex; flex-direction: column; gap: 14px;">
        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Template Name *</label>
          <input type="text" id="tpl_upload_name" class="form-control" placeholder="e.g. Annual Progress Report 2026–27" value="${replaceTpl ? sa_esc(replaceTpl.name) : ''}" style="font-size: 12px; height: 32px;">
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <div>
            <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Document Category *</label>
            <select id="tpl_upload_cat" class="form-control" style="font-size: 12px; height: 32px;" ${replaceTpl ? 'disabled' : ''}>
              <option value="marksheet" ${replaceTpl?.category === 'marksheet' ? 'selected' : ''}>Student Marksheet</option>
              <option value="student_id" ${replaceTpl?.category === 'student_id' ? 'selected' : ''}>Student ID Card</option>
              <option value="employee_id" ${replaceTpl?.category === 'employee_id' ? 'selected' : ''}>Employee ID Card</option>
              <option value="admit_card" ${replaceTpl?.category === 'admit_card' ? 'selected' : ''}>Examination Admit Card</option>
              <option value="character" ${replaceTpl?.category === 'character' ? 'selected' : ''}>Character Certificate</option>
              <option value="bonafide" ${replaceTpl?.category === 'bonafide' ? 'selected' : ''}>Bonafide Certificate</option>
              <option value="transfer_cert" ${replaceTpl?.category === 'transfer_cert' ? 'selected' : ''}>Transfer Certificate (TC)</option>
              <option value="fee_receipt" ${replaceTpl?.category === 'fee_receipt' ? 'selected' : ''}>Fee Receipt Voucher</option>
              <option value="custom_doc" ${replaceTpl?.category === 'custom_doc' ? 'selected' : ''}>Custom Document</option>
            </select>
          </div>
          <div>
            <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Version *</label>
            <input type="text" id="tpl_upload_ver" class="form-control" placeholder="e.g. 1.1" value="${replaceTpl ? (parseFloat(replaceTpl.version || '1.0') + 0.1).toFixed(1) : '1.0'}" style="font-size: 12px; height: 32px;">
          </div>
        </div>

        <!-- Drag-and-Drop Area -->
        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Template File (PNG, PDF, PSD) *</label>
          <div id="tpl_drop_zone" style="border: 2px dashed var(--border-subtle); border-radius: 8px; padding: 24px 16px; text-align: center; background: var(--bg-subtle-panel); cursor: pointer; transition: border-color 0.2s ease;" onclick="document.getElementById('tpl_file_input').click()">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="1.8" style="margin: 0 auto 8px;"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
            <div style="font-size: 13px; font-weight: 600; color: var(--text-main);">Drag &amp; drop design file here, or click to browse</div>
            <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">Supports high-resolution PNG, Vector PDF, and original Photoshop PSD files (up to 25MB)</div>
            <div id="tpl_file_name_display" style="font-size: 12px; font-weight: 600; color: var(--success); margin-top: 8px; display: none;"></div>
          </div>
          <input type="file" id="tpl_file_input" style="display: none;" accept=".png,.jpg,.jpeg,.pdf,.psd" onchange="sa_handleTemplateFileSelected(this)">
        </div>

        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Description &amp; Design Notes</label>
          <textarea id="tpl_upload_desc" class="form-control" rows="2" placeholder="e.g. Approved layout for session 2026–27..." style="font-size: 12px;">${replaceTpl ? sa_esc(replaceTpl.description) : ''}</textarea>
        </div>

        <div style="display: flex; align-items: center; gap: 8px;">
          <input type="checkbox" id="tpl_upload_activate" checked style="cursor: pointer;">
          <label for="tpl_upload_activate" style="font-size: 12px; font-weight: 500; color: var(--text-main); cursor: pointer;">Set as active institutional template immediately</label>
        </div>
      </div>

      <div class="modal-footer" style="border-top: 1px solid var(--border-subtle); padding: 14px 20px; display: flex; justify-content: space-between; align-items: center;">
        <button class="btn btn-secondary" onclick="closeModal()" style="font-size: 12px; height: 32px;">Cancel</button>
        <button class="btn btn-primary" onclick="sa_saveUploadedTemplate('${replaceTargetId || ''}')" style="font-weight: 500; font-size: 12px; height: 32px; padding: 0 16px;">
          ${replaceTpl ? 'Save Replacement' : 'Register Template'}
        </button>
      </div>
    </div>
  `;

  showModal(modalHtml);
}

let sa_stagedTemplateFile = null;

function sa_handleTemplateFileSelected(input) {
  if (!input.files || input.files.length === 0) return;
  const file = input.files[0];
  const ext = file.name.split('.').pop().toUpperCase();
  const nameDisplay = document.getElementById("tpl_file_name_display");
  if (nameDisplay) {
    nameDisplay.style.display = "block";
    nameDisplay.innerText = `Selected: ${file.name} (${(file.size / (1024*1024)).toFixed(2)} MB, ${ext})`;
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    sa_stagedTemplateFile = {
      name: file.name,
      size: file.size,
      format: ext === "JPG" || ext === "JPEG" ? "PNG" : ext,
      data: e.target.result
    };
  };
  reader.readAsDataURL(file);
}

function sa_saveUploadedTemplate(replaceId = "") {
  const name = document.getElementById("tpl_upload_name")?.value.trim();
  const cat = document.getElementById("tpl_upload_cat")?.value;
  const ver = document.getElementById("tpl_upload_ver")?.value.trim() || "1.0";
  const desc = document.getElementById("tpl_upload_desc")?.value.trim();
  const shouldActivate = document.getElementById("tpl_upload_activate")?.checked;

  if (!name) {
    showToast("Please enter a template name.", "warning");
    return;
  }

  const tpls = sa_getTemplates();

  if (replaceId) {
    const target = tpls.find(t => t.id === replaceId);
    if (target) {
      target.name = name;
      target.version = ver;
      target.description = desc;
      if (sa_stagedTemplateFile) {
        target.format = sa_stagedTemplateFile.format;
        target.fileData = sa_stagedTemplateFile.data;
      }
      if (shouldActivate) {
        tpls.filter(t => t.category === target.category).forEach(t => t.status = "archived");
        target.status = "active";
      }
      sa_logSecurityAction("TEMPLATE_REPLACED", `Template: ${name}`, replaceId, target.version, `Replaced design file for ${target.category}.`);
    }
  } else {
    const newId = "tpl_" + Date.now();
    const newTpl = {
      id: newId,
      name: name,
      category: cat,
      format: sa_stagedTemplateFile ? sa_stagedTemplateFile.format : "PNG",
      fileData: sa_stagedTemplateFile ? sa_stagedTemplateFile.data : null,
      version: ver,
      status: shouldActivate ? "active" : "draft",
      uploadedBy: "Super Admin",
      uploadedDate: new Date().toISOString().split("T")[0],
      description: desc || "Uploaded template design.",
      mappings: {}
    };

    if (shouldActivate) {
      tpls.filter(t => t.category === cat).forEach(t => t.status = "archived");
    }

    tpls.push(newTpl);
    sa_logSecurityAction("TEMPLATE_UPLOADED", `Template: ${name} (${newTpl.format})`, "None", `v${ver}`, `New template uploaded under ${cat}.`);
  }

  sa_stagedTemplateFile = null;
  closeModal();
  sa_save();
  sa_renderActiveTab();
  showToast(`Template "${name}" saved and synchronized across ERP document engines!`, "success");
}

function sa_activateTemplate(tplId) {
  const tpls = sa_getTemplates();
  const target = tpls.find(t => t.id === tplId);
  if (!target) return;

  tpls.filter(t => t.category === target.category).forEach(t => t.status = "archived");
  target.status = "active";

  sa_logSecurityAction("TEMPLATE_ACTIVATED", `Template: ${target.name}`, "Archived", "Active", `Activated as default generator design for ${target.category}.`);
  sa_save();
  sa_renderActiveTab();
  showToast(`Template "${target.name}" activated! Connected generators will now use this design.`, "success");
}

function sa_deleteTemplate(tplId) {
  const tpls = sa_getTemplates();
  const idx = tpls.findIndex(t => t.id === tplId);
  if (idx < 0) return;
  const target = tpls[idx];

  openConfirmModal({
    title: "Delete Template",
    message: `Delete template "${target.name}"?`,
    confirmLabel: "Delete",
    confirmClass: "btn-danger"
  }, () => {
    tpls.splice(idx, 1);
    sa_logSecurityAction("TEMPLATE_DELETED", `Template: ${target.name}`, target.id, "Deleted", `Template removed from catalog.`);
    sa_save();
    sa_renderActiveTab();
    showToast(`Template "${sa_esc(target.name)}" removed.`, "info");
  });
}

function sa_previewTemplateModal(tplId) {
  const tpl = sa_getTemplates().find(t => t.id === tplId);
  if (!tpl) return;

  const sampleStudent = (S.stu && S.stu[0]) || {
    id: 1, name: "Snehasish Dey", adm: "IES/2026/001", roll: 1, cls: "I", father: "Swapan Dey", phone: "9862111111", dob: "2018-04-12"
  };

  let previewBodyHtml = "";
  if (tpl.fileData) {
    if (tpl.format === "PDF") {
      previewBodyHtml = `
        <div style="text-align: center; padding: 30px;">
          <iframe src="${tpl.fileData}" style="width: 100%; height: 500px; border: 1px solid var(--border-subtle); border-radius: 6px;"></iframe>
        </div>
      `;
    } else {
      const rendered = sa_interpolateTemplate(tpl, {
        school_name: SCHOOL_NAME,
        student_name: sampleStudent.name.toUpperCase(),
        admission_number: sampleStudent.adm,
        roll_number: sampleStudent.roll,
        class: rom(sampleStudent.cls),
        father_name: sampleStudent.father,
        academic_session: AY,
        total_marks: "1200",
        percentage: "94.50%"
      });
      previewBodyHtml = rendered || `<img src="${tpl.fileData}" style="max-width: 100%; height: auto; display: block; margin: 0 auto;">`;
    }
  } else {
    const sampleStaff = (S.stf && S.stf[0]) || { id: 1, name: "L. MAKHAN SINGHA", desig: "HEADMASTER", phone: "6000366839", dob: "1973-02-01" };
    let liveHtml = "";
    if (tpl.category === "marksheet" && typeof buildProgressReportHtml === "function") {
      liveHtml = buildProgressReportHtml(sampleStudent, 1, 1);
    } else if (tpl.category === "character" && typeof buildCharacterCertificateHtml === "function") {
      liveHtml = buildCharacterCertificateHtml(sampleStudent, { fromClass: "I", toClass: rom(sampleStudent.cls || "6"), fromYear: "2021", toYear: "2026", conductGrade: "good" });
    } else if (tpl.category === "bonafide" && typeof buildBonafideCertificateHtml === "function") {
      liveHtml = buildBonafideCertificateHtml(sampleStudent, { purpose: "scholarship application" });
    } else if (tpl.category === "transfer_cert" && typeof buildTransferCertificateHtml === "function") {
      liveHtml = buildTransferCertificateHtml(sampleStudent);
    } else if (tpl.category === "student_id" && typeof buildStudentIdCardHtml === "function") {
      liveHtml = buildStudentIdCardHtml(sampleStudent);
    } else if (tpl.category === "employee_id" && typeof buildEmployeeIdCardHtml === "function") {
      liveHtml = buildEmployeeIdCardHtml(sampleStaff);
    } else if (tpl.category === "admit_card" && typeof buildAdmitCardHtml === "function") {
      liveHtml = buildAdmitCardHtml(sampleStudent);
    } else {
      liveHtml = `<div style="padding:40px;">Standard institutional template for ${sa_esc(tpl.name)}</div>`;
    }

    previewBodyHtml = `
      <div style="padding: 12px; text-align: center;">
        <div style="font-size: 13px; font-weight: 600; color: var(--text-main); margin-bottom: 12px;">Official Institutional Document Live Preview</div>
        <div class="ies-doc-preview-wrap" id="saTplLivePreviewWrap">
          ${liveHtml}
        </div>
      </div>
    `;
  }

  showModal(`
    <div class="modal-card modal-xl" style="border: 1px solid var(--border-subtle);">
      <div class="modal-header" style="border-bottom: 1px solid var(--border-subtle); padding: 14px 20px;">
        <div class="modal-title" style="font-size: 15px; font-weight: 600; color: var(--text-main);">
          Template Preview &middot; ${sa_esc(tpl.name)} (${tpl.format})
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body" id="saTplPreviewModalBody" style="padding: 16px; background: #cbd5e1; max-height: 75vh; overflow: auto;">
        ${previewBodyHtml}
      </div>
      <div class="modal-footer" style="border-top: 1px solid var(--border-subtle); padding: 12px 20px; display: flex; justify-content: space-between;">
        <button class="btn btn-secondary" onclick="closeModal()">Close</button>
        <button class="btn btn-primary" onclick="printElementHtml((document.getElementById('saTplLivePreviewWrap') || document.getElementById('saTplPreviewModalBody')).innerHTML, '${sa_esc(tpl.name)}')">
          Test Print Output
        </button>
      </div>
    </div>
  `);
}

function sa_mapTemplateFieldsModal(tplId) {
  const tpl = sa_getTemplates().find(t => t.id === tplId);
  if (!tpl) return;
  tpl.mappings = tpl.mappings || {};

  const standardFields = [
    { key: "school_name", label: "School Name" },
    { key: "student_name", label: "Student Full Name" },
    { key: "admission_number", label: "Admission Number" },
    { key: "roll_number", label: "Roll Number" },
    { key: "class", label: "Class & Section" },
    { key: "father_name", label: "Father / Guardian Name" },
    { key: "date_of_birth", label: "Date of Birth (DOB)" },
    { key: "academic_session", label: "Academic Session" },
    { key: "total_marks", label: "Total Exam Marks" },
    { key: "percentage", label: "Aggregate Percentage (%)" },
    { key: "grade", label: "Result Grade" },
    { key: "issue_date", label: "Date of Issuance" }
  ];

  showModal(`
    <div class="modal-card" style="max-width: 680px; border: 1px solid var(--border-subtle);">
      <div class="modal-header" style="border-bottom: 1px solid var(--border-subtle); padding: 16px 20px;">
        <div class="modal-title" style="font-size: 15px; font-weight: 600; color: var(--text-main);">
          Configure Dynamic Data Field Coordinates &middot; ${sa_esc(tpl.name)}
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body" style="padding: 20px; max-height: 65vh; overflow-y: auto;">
        <p style="font-size: 12px; color: var(--text-muted); margin-bottom: 16px;">
          Position dynamic ERP placeholders over uploaded image/PSD background designs. Specify pixel offsets from top-left corner.
        </p>

        <table class="table" style="font-size: 12px; width: 100%;">
          <thead>
            <tr>
              <th>Field Name</th>
              <th>X (px)</th>
              <th>Y (px)</th>
              <th>Font Size</th>
              <th>Style</th>
            </tr>
          </thead>
          <tbody>
            ${standardFields.map(f => {
              const cur = tpl.mappings[f.key] || { x: 0, y: 0, fontSize: 13, bold: false };
              return `
                <tr data-field="${f.key}">
                  <td><b>{{${f.key}}}</b><br><small style="color:var(--text-muted);">${f.label}</small></td>
                  <td><input type="number" class="form-control tpl-map-x" value="${cur.x || 0}" style="width: 70px; height: 28px; font-size: 11px;"></td>
                  <td><input type="number" class="form-control tpl-map-y" value="${cur.y || 0}" style="width: 70px; height: 28px; font-size: 11px;"></td>
                  <td><input type="number" class="form-control tpl-map-size" value="${cur.fontSize || 13}" style="width: 65px; height: 28px; font-size: 11px;"></td>
                  <td>
                    <label style="font-size: 11px;"><input type="checkbox" class="tpl-map-bold" ${cur.bold ? 'checked' : ''}> Bold</label>
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
      <div class="modal-footer" style="border-top: 1px solid var(--border-subtle); padding: 14px 20px; display: flex; justify-content: space-between;">
        <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="sa_saveFieldMappings('${tpl.id}')">Save Field Coordinates</button>
      </div>
    </div>
  `);
}

function sa_saveFieldMappings(tplId) {
  const tpl = sa_getTemplates().find(t => t.id === tplId);
  if (!tpl) return;
  tpl.mappings = tpl.mappings || {};

  document.querySelectorAll(".modal-body tr[data-field]").forEach(tr => {
    const fKey = tr.dataset.field;
    const x = parseInt(tr.querySelector(".tpl-map-x").value, 10) || 0;
    const y = parseInt(tr.querySelector(".tpl-map-y").value, 10) || 0;
    const sz = parseInt(tr.querySelector(".tpl-map-size").value, 10) || 13;
    const bold = tr.querySelector(".tpl-map-bold").checked;

    if (x > 0 || y > 0) {
      tpl.mappings[fKey] = { x: x, y: y, fontSize: sz, bold: bold };
    } else {
      delete tpl.mappings[fKey];
    }
  });

  sa_logSecurityAction("TEMPLATE_MAPPINGS_UPDATED", `Template: ${tpl.name}`, "Old coordinates", "Saved coordinates", `Updated dynamic field coordinates.`);
  sa_save();
  closeModal();
  showToast(`Field mappings saved for ${tpl.name}!`, "success");
}


// ==========================================================================
// ROLE CREATION, EDITING & USER MANAGEMENT WITH DATA OPERATOR SUPPORT
// ==========================================================================

function sa_openCreateUserModal() {
  const sa = S.superadmin;
  const roles = Object.values(sa.roles || {});

  const modalHtml = `
    <div class="modal-card" style="max-width: 520px; border: 1px solid var(--border-subtle);">
      <div class="modal-header" style="border-bottom: 1px solid var(--border-subtle); padding: 16px 20px;">
        <div class="modal-title" style="font-size: 15px; font-weight: 600; color: var(--text-main);">
          Create New User Account
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>

      <div class="modal-body" style="padding: 20px; display: flex; flex-direction: column; gap: 12px;">
        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Full Name *</label>
          <input type="text" id="sa_new_user_name" class="form-control" placeholder="e.g. Biplab Sharma" style="font-size: 12px; height: 32px;">
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <div>
            <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Username / School ID *</label>
            <input type="text" id="sa_new_user_uname" class="form-control" placeholder="e.g. operator1" style="font-size: 12px; height: 32px;">
          </div>
          <div>
            <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Initial Password *</label>
            <input type="password" id="sa_new_user_pwd" class="form-control" value="123" style="font-size: 12px; height: 32px;">
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <div>
            <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Assigned Role *</label>
            <select id="sa_new_user_role" class="form-control" style="font-size: 12px; height: 32px;">
              <option value="DataOperator" selected>Data Operator</option>
              <option value="Teacher">Teaching Faculty</option>
              <option value="Accounts">Accounts Staff</option>
              <option value="Principal">Principal / Headmaster</option>
              <option value="Admin">Administrator</option>
              ${roles.filter(r => r.isCustom).map(r => `<option value="${r.id}">${sa_esc(r.name)} (Custom)</option>`).join("")}
            </select>
          </div>
          <div>
            <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Department</label>
            <input type="text" id="sa_new_user_dept" class="form-control" value="Data Operations" style="font-size: 12px; height: 32px;">
          </div>
        </div>

        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Phone Number</label>
          <input type="text" id="sa_new_user_phone" class="form-control" placeholder="e.g. 9862000000" style="font-size: 12px; height: 32px;">
        </div>
      </div>

      <div class="modal-footer" style="border-top: 1px solid var(--border-subtle); padding: 14px 20px; display: flex; justify-content: space-between;">
        <button class="btn btn-secondary" onclick="closeModal()" style="font-size: 12px; height: 32px;">Cancel</button>
        <button class="btn btn-primary" onclick="sa_saveNewUserAccount()" style="font-weight: 500; font-size: 12px; height: 32px; padding: 0 16px;">Create Account</button>
      </div>
    </div>
  `;

  showModal(modalHtml);
}

function sa_saveNewUserAccount() {
  const name = document.getElementById("sa_new_user_name")?.value.trim();
  const uname = document.getElementById("sa_new_user_uname")?.value.trim().toLowerCase();
  const pwd = document.getElementById("sa_new_user_pwd")?.value.trim() || "123";
  const role = document.getElementById("sa_new_user_role")?.value;
  const dept = document.getElementById("sa_new_user_dept")?.value.trim() || "Data Operations";
  const phone = document.getElementById("sa_new_user_phone")?.value.trim() || "9862000000";

  if (!name || !uname) {
    showToast("Please fill in Full Name and Username.", "warning");
    return;
  }

  const accounts = sa_getSystemAccounts();
  if (accounts.some(a => a.username.toLowerCase() === uname)) {
    showToast(`Username "${sa_esc(uname)}" already exists. Please choose a different username.`, "warning");
    return;
  }

  const newId = 100 + accounts.length + 1;
  const newAccount = {
    id: newId,
    username: uname,
    password: pwd,
    role: role,
    name: name,
    dept: dept,
    phone: phone,
    status: "active"
  };

  accounts.push(newAccount);
  sa_logSecurityAction("USER_ACCOUNT_CREATED", `User: ${uname} (${name})`, "None", `Role: ${role}`, `Account created under ${dept}.`);
  sa_save();
  try {
    fetch("api/auth.php?action=sync_account", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(newAccount)
    }).catch(() => {});
  } catch (e) {}
  closeModal();
  sa_renderActiveTab();
  showToast(`Account "${uname}" created successfully with role: ${role}!`, "success");
}



function sa_openEditRoleModal(roleId) {
  const sa = S.superadmin;
  const role = sa.roles[roleId];
  if (!role) return;

  const landingOptions = [
    { id: "dash", label: "Dashboard Overview (dash)" },
    { id: "stu", label: "Student Directory (stu)" },
    { id: "adm", label: "Admissions Hub (adm)" },
    { id: "att", label: "Daily Attendance (att)" },
    { id: "fee", label: "Fee Counter (fee)" },
    { id: "exm", label: "Examinations & Marks (exm)" },
    { id: "prc", label: "Print Centre (prc)" },
    { id: "proxy", label: "Proxy Classes & Extra Pay (proxy)" },
    { id: "thome", label: "Teacher Workspace (thome)" },
    { id: "shome", label: "Student Portal (shome)" },
    { id: "superadmin", label: "Super Admin Centre (superadmin)" }
  ];

  const modalHtml = `
    <div class="modal-card" style="max-width: 580px; border: 1px solid var(--border-subtle);">
      <div class="modal-header" style="border-bottom: 1px solid var(--border-subtle); padding: 16px 20px;">
        <div class="modal-title" style="font-size: 15px; font-weight: 600; color: var(--text-main);">
          Edit Role: ${sa_esc(role.name)}
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>

      <div class="modal-body" style="padding: 20px; display: flex; flex-direction: column; gap: 14px;">
        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Role Name *</label>
          <input type="text" id="sa_edit_role_name" class="form-control" value="${sa_esc(role.name)}" style="font-size: 12px; height: 32px;">
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <div>
            <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Department</label>
            <input type="text" id="sa_edit_role_dept" class="form-control" value="${sa_esc(role.dept || 'Administration')}" style="font-size: 12px; height: 32px;">
          </div>
          <div>
            <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Role Status</label>
            <select id="sa_edit_role_status" class="form-control" style="font-size: 12px; height: 32px;" ${role.id === 'SuperAdmin' ? 'disabled' : ''}>
              <option value="active" ${role.status === 'active' ? 'selected' : ''}>Active</option>
              <option value="inactive" ${role.status === 'inactive' || role.status === 'disabled' ? 'selected' : ''}>Inactive / Disabled</option>
            </select>
          </div>
        </div>

        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Role Description</label>
          <textarea id="sa_edit_role_desc" class="form-control" rows="2" style="font-size: 12px;">${sa_esc(role.desc || '')}</textarea>
        </div>

        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Default Landing Module</label>
          <select id="sa_edit_role_default_view" class="form-control" style="font-size: 12px; height: 32px;">
            ${landingOptions.map(opt => `<option value="${opt.id}" ${role.defaultView === opt.id ? 'selected' : ''}>${sa_esc(opt.label)}</option>`).join("")}
          </select>
        </div>
      </div>

      <div class="modal-footer" style="border-top: 1px solid var(--border-subtle); padding: 14px 20px; display: flex; justify-content: space-between;">
        <button class="btn btn-secondary" onclick="closeModal()" style="font-size: 12px; height: 32px;">Cancel</button>
        <button class="btn btn-primary" onclick="sa_saveEditRole('${role.id}')" style="font-weight: 500; font-size: 12px; height: 32px; padding: 0 16px;">Save Changes</button>
      </div>
    </div>
  `;

  showModal(modalHtml);
}

function sa_saveEditRole(roleId) {
  const sa = S.superadmin;
  const role = sa.roles[roleId];
  if (!role) return;

  const oldName = role.name;
  role.name = document.getElementById("sa_edit_role_name")?.value.trim() || role.name;
  role.dept = document.getElementById("sa_edit_role_dept")?.value.trim() || role.dept;
  role.status = document.getElementById("sa_edit_role_status")?.value || "active";
  role.desc = document.getElementById("sa_edit_role_desc")?.value.trim() || role.desc;
  role.defaultView = document.getElementById("sa_edit_role_default_view")?.value || role.defaultView;

  sa_syncRolePermissions();
  sa_logSecurityAction("ROLE_MODIFIED", `Role: ${role.name}`, oldName, role.name, `Updated name, department, status (${role.status}) and default view.`);
  sa_save();
  closeModal();
  sa_renderActiveTab();
  if (typeof sa_renderQuickRoleChips === "function") sa_renderQuickRoleChips();
  if (typeof applyRolePermissions === "function" && window.currentRole) applyRolePermissions(window.currentRole);
  showToast(`Role "${role.name}" updated successfully!`, "success");
}

function sa_deleteRoleSafe(roleId) {
  const sa = S.superadmin;
  const role = sa.roles[roleId];
  if (!role) return;

  if (role.isSystem && roleId !== "DataOperator") {
    showToast("System-protected core roles cannot be deleted.", "warning");
    return;
  }

  // Check if any active user depends on this role
  const accounts = sa_getSystemAccounts();
  const dependentUsers = accounts.filter(a => a.role === roleId && a.status === "active");
  if (dependentUsers.length > 0) {
    showToast(`Cannot delete role "${sa_esc(role.name)}": ${dependentUsers.length} active account(s) assigned (${dependentUsers.map(u => sa_esc(u.username)).join(", ")}).`, "warning");
    return;
  }

  openConfirmModal({
    title: "Delete Role",
    message: `Are you sure you want to delete role "${role.name}"? This action cannot be undone.`,
    confirmLabel: "Delete Role",
    confirmClass: "btn-danger"
  }, () => {
    delete sa.roles[roleId];
    if (sa.permissionsMatrix) {
      Object.keys(sa.permissionsMatrix).forEach(m => {
        delete sa.permissionsMatrix[m][roleId];
      });
    }

    sa_syncRolePermissions();
    sa_logSecurityAction("ROLE_DELETED", `Role: ${role.name}`, roleId, "Deleted", `Role removed from system.`);
    sa_save();
    sa_renderActiveTab();
    if (typeof sa_renderQuickRoleChips === "function") sa_renderQuickRoleChips();
    if (typeof applyRolePermissions === "function" && window.currentRole) applyRolePermissions(window.currentRole);
    showToast(`Role "${sa_esc(role.name)}" removed from the system.`, "info");
  });
}

function sa_renderActiveTab() {
  const container = document.getElementById("sa_tab_content");
  if (!container) return;

  switch (sa_activeTab) {
    case "overview":
      sa_renderOverviewTab(container);
      break;
    case "users":
      sa_renderUsersTab(container);
      break;
    case "roles":
      sa_renderRolesTab(container);
      break;
    case "matrix":
      sa_renderMatrixTab(container);
      break;
    case "features":
      sa_renderFeaturesTab(container);
      break;
    case "modules":
      sa_renderModulesTab(container);
      break;
    case "custom_features":
      sa_renderCustomBuilderTab(container);
      break;
    case "templates":
      sa_renderTemplatesTab(container);
      break;
    case "dash_config":
      sa_renderDashboardConfigTab(container);
      break;
    case "requests":
      sa_renderRequestsTab(container);
      break;
    case "audit":
      sa_renderAuditTab(container);
      break;
    case "settings":
      sa_renderSettingsTab(container);
      break;
    default:
      sa_renderOverviewTab(container);
  }
}

// --------------------------------------------------------------------------
// TAB 1: OVERVIEW & GLOBAL SYSTEM CONTROLS (UNSLOPPED)
// --------------------------------------------------------------------------
function sa_renderOverviewTab(container) {
  if (typeof S !== "undefined" && S) window.S = S;
  const sa = S.superadmin;
  const totalStudents = (S.stu || []).length;
  const totalStaff = (S.stf || []).length;
  const totalModules = (sa.modules || []).length;
  const activeModules = (sa.modules || []).filter(m => m.status === "active").length;
  const totalRoles = Object.keys(sa.roles || {}).length;
  const totalCustomFeatures = (sa.customFeatures || []).length;
  const pendingRequests = (sa.accessRequests || []).filter(r => r.status === "pending").length;
  const lockedAccounts = Object.values(sa.userOverrides || {}).filter(u => u.isLocked).length;

  container.innerHTML = `
    <!-- Metric Stat Cards: Quiet neutral borders, tabular numbers, zero rainbow borders -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-bottom: 24px;">
      <div class="card" style="padding: 16px; border: 1px solid var(--border-subtle);">
        <div style="font-size: 11px; font-weight: 500; color: var(--text-muted);">Total students</div>
        <div style="font-size: 22px; font-weight: 600; margin-top: 4px; font-variant-numeric: tabular-nums; color: var(--text-main);">${totalStudents}</div>
        <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">Enrolled roster</div>
      </div>
      <div class="card" style="padding: 16px; border: 1px solid var(--border-subtle);">
        <div style="font-size: 11px; font-weight: 500; color: var(--text-muted);">Faculty and staff</div>
        <div style="font-size: 22px; font-weight: 600; margin-top: 4px; font-variant-numeric: tabular-nums; color: var(--text-main);">${totalStaff}</div>
        <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">Teaching and support</div>
      </div>
      <div class="card" style="padding: 16px; border: 1px solid var(--border-subtle);">
        <div style="font-size: 11px; font-weight: 500; color: var(--text-muted);">System modules</div>
        <div style="font-size: 22px; font-weight: 600; margin-top: 4px; font-variant-numeric: tabular-nums; color: var(--text-main);">${activeModules} <span style="font-size: 13px; font-weight: 400; color: var(--text-muted);">/ ${totalModules}</span></div>
        <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${totalModules - activeModules} disabled</div>
      </div>
      <div class="card" style="padding: 16px; border: 1px solid var(--border-subtle);">
        <div style="font-size: 11px; font-weight: 500; color: var(--text-muted);">Configured roles</div>
        <div style="font-size: 22px; font-weight: 600; margin-top: 4px; font-variant-numeric: tabular-nums; color: var(--text-main);">${totalRoles}</div>
        <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">11 default + custom</div>
      </div>
      <div class="card" style="padding: 16px; border: 1px solid var(--border-subtle);">
        <div style="font-size: 11px; font-weight: 500; color: var(--text-muted);">Custom features</div>
        <div style="font-size: 22px; font-weight: 600; margin-top: 4px; font-variant-numeric: tabular-nums; color: var(--text-main);">${totalCustomFeatures}</div>
        <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">Dynamic modules</div>
      </div>
      <div class="card" style="padding: 16px; border: 1px solid var(--border-subtle);">
        <div style="font-size: 11px; font-weight: 500; color: var(--text-muted);">Pending requests</div>
        <div style="font-size: 22px; font-weight: 600; margin-top: 4px; font-variant-numeric: tabular-nums; color: ${pendingRequests > 0 ? '#ef4444' : 'var(--text-main)'};">${pendingRequests}</div>
        <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${pendingRequests > 0 ? 'Awaiting review' : 'Queue clear'}</div>
      </div>
      <div class="card" style="padding: 16px; border: 1px solid var(--border-subtle);">
        <div style="font-size: 11px; font-weight: 500; color: var(--text-muted);">Locked accounts</div>
        <div style="font-size: 22px; font-weight: 600; margin-top: 4px; font-variant-numeric: tabular-nums; color: var(--text-main);">${lockedAccounts}</div>
        <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${lockedAccounts > 0 ? 'Temporarily restricted' : 'Zero locked'}</div>
      </div>
    </div>

    <!-- Master Global Controls: Clean layout, quiet switches -->
    <div class="card" style="margin-bottom: 24px; padding: 20px; border: 1px solid var(--border-subtle);">
      <div style="margin-bottom: 16px; border-bottom: 1px solid var(--border-subtle); padding-bottom: 12px;">
        <h2 style="font-size: 14px; font-weight: 600; margin: 0; color: var(--text-main);">Master System Controls</h2>
        <small style="color: var(--text-muted); font-size: 12px;">Global switches applied immediately across all active user sessions</small>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px;">
        <!-- Maintenance Mode -->
        <div style="border: 1px solid var(--border-subtle); border-radius: 6px; padding: 14px; display: flex; justify-content: space-between; align-items: center;">
          <div>
            <div style="font-weight: 500; font-size: 13px; color: var(--text-main);">Maintenance mode</div>
            <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">Restricts non-admins to a notice screen</div>
          </div>
          <div>
            <input type="checkbox" id="sw_maint_mode" onchange="sa_toggleMaintenanceMode(this.checked)" ${sa.globalSettings && sa.globalSettings.maintenanceMode ? "checked" : ""} style="cursor: pointer; width: 16px; height: 16px;">
          </div>
        </div>

        <!-- Student Registration -->
        <div style="border: 1px solid var(--border-subtle); border-radius: 6px; padding: 14px; display: flex; justify-content: space-between; align-items: center;">
          <div>
            <div style="font-weight: 500; font-size: 13px; color: var(--text-main);">Online registration</div>
            <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">Controls public admission intake forms</div>
          </div>
          <div>
            <input type="checkbox" id="sw_reg_open" onchange="sa_toggleRegistrationOpen(this.checked)" ${sa.globalSettings && sa.globalSettings.registrationOpen ? "checked" : ""} style="cursor: pointer; width: 16px; height: 16px;">
          </div>
        </div>

        <!-- Mask Sensitive Reports -->
        <div style="border: 1px solid var(--border-subtle); border-radius: 6px; padding: 14px; display: flex; justify-content: space-between; align-items: center;">
          <div>
            <div style="font-weight: 500; font-size: 13px; color: var(--text-main);">Mask financial statements</div>
            <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">Restricts balance sheet details from non-officers</div>
          </div>
          <div>
            <input type="checkbox" id="sw_mask_rep" onchange="sa_toggleSensitiveMasking(this.checked)" ${sa.globalSettings && sa.globalSettings.restrictSensitiveReports ? "checked" : ""} style="cursor: pointer; width: 16px; height: 16px;">
          </div>
        </div>

        <!-- Emergency Write Lock -->
        <div style="border: 1px solid var(--border-subtle); border-radius: 6px; padding: 14px; display: flex; justify-content: space-between; align-items: center;">
          <div>
            <div style="font-weight: 500; font-size: 13px; color: var(--text-main);">Emergency write-lock</div>
            <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">Blocks all create and edit operations</div>
          </div>
          <div>
            <input type="checkbox" id="sw_emerg_lock" onchange="sa_toggleEmergencyLock(this.checked)" ${sa.globalSettings && sa.globalSettings.emergencyLock ? "checked" : ""} style="cursor: pointer; width: 16px; height: 16px;">
          </div>
        </div>
      </div>

      <!-- System-Wide Broadcast Announcement Input -->
      <div style="margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--border-subtle);">
        <label style="font-weight: 500; font-size: 12px; margin-bottom: 6px; display: block; color: var(--text-main);">Broadcast announcement banner</label>
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <input type="text" id="sa_broadcast_input" class="form-control" placeholder="Announcement message displayed across user dashboards..." value="${sa.globalSettings && sa.globalSettings.systemAnnouncements && sa.globalSettings.systemAnnouncements[0] && sa.globalSettings.systemAnnouncements[0].active !== false ? sa_esc(sa.globalSettings.systemAnnouncements[0].text) : ''}" style="flex: 1; min-width: 240px; font-size: 13px;">
          <button class="btn btn-primary btn-sm" onclick="sa_publishAnnouncement()" style="font-weight: 500; font-size: 12px; padding: 0 16px;">Publish</button>
          <button class="btn btn-secondary btn-sm" onclick="sa_clearAnnouncement()" style="font-weight: 500; font-size: 12px; padding: 0 12px;">Clear Banner</button>
        </div>
      </div>
    </div>

    <!-- Shortcuts & Recent Activity -->
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
      <!-- Navigation Shortcuts -->
      <div class="card" style="padding: 16px; border: 1px solid var(--border-subtle);">
        <h3 style="font-size: 13px; font-weight: 600; margin: 0 0 12px 0; color: var(--text-main);">Quick Actions</h3>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
          <button class="btn btn-secondary btn-sm" onclick="sa_switchTab('users')" style="text-align: left; padding: 10px; display: flex; flex-direction: column; gap: 2px;">
            <span style="font-size: 13px; font-weight: 500;">User directory</span>
            <small style="color: var(--text-muted); font-size: 11px;">Manage overrides</small>
          </button>
          <button class="btn btn-secondary btn-sm" onclick="sa_switchTab('matrix')" style="text-align: left; padding: 10px; display: flex; flex-direction: column; gap: 2px;">
            <span style="font-size: 13px; font-weight: 500;">Permission matrix</span>
            <small style="color: var(--text-muted); font-size: 11px;">Configure role levels</small>
          </button>
          <button class="btn btn-secondary btn-sm" onclick="sa_openAssignFeatureModal()" style="text-align: left; padding: 10px; display: flex; flex-direction: column; gap: 2px;">
            <span style="font-size: 13px; font-weight: 500;">Feature assignment</span>
            <small style="color: var(--text-muted); font-size: 11px;">Delegate to user or class</small>
          </button>
          <button class="btn btn-secondary btn-sm" onclick="sa_openCustomFeatureModal()" style="text-align: left; padding: 10px; display: flex; flex-direction: column; gap: 2px;">
            <span style="font-size: 13px; font-weight: 500;">Custom feature builder</span>
            <small style="color: var(--text-muted); font-size: 11px;">Create config feature</small>
          </button>
          <button class="btn btn-secondary btn-sm" onclick="sa_switchTab('requests')" style="text-align: left; padding: 10px; display: flex; flex-direction: column; gap: 2px;">
            <span style="font-size: 13px; font-weight: 500;">Access requests (${pendingRequests})</span>
            <small style="color: var(--text-muted); font-size: 11px;">Review pending queue</small>
          </button>
          <button class="btn btn-secondary btn-sm" onclick="sa_switchTab('audit')" style="text-align: left; padding: 10px; display: flex; flex-direction: column; gap: 2px;">
            <span style="font-size: 13px; font-weight: 500;">Security audit log</span>
            <small style="color: var(--text-muted); font-size: 11px;">View activity records</small>
          </button>
        </div>
      </div>

      <!-- Recent Security Stream -->
      <div class="card" style="padding: 16px; border: 1px solid var(--border-subtle);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
          <h3 style="font-size: 13px; font-weight: 600; margin: 0; color: var(--text-main);">Recent Audit Events</h3>
          <button class="btn btn-secondary btn-sm" onclick="sa_switchTab('audit')" style="font-size: 11px; padding: 2px 8px; height: 24px;">View all</button>
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${(sa.securityLogs || []).slice(0, 4).map(lg => `
            <div style="padding: 8px 10px; border-radius: 4px; border: 1px solid var(--border-subtle); font-size: 12px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
                <span class="badge badge-secondary" style="font-size: 10px; font-weight: 500; font-family: monospace;">${sa_esc(lg.action)}</span>
                <small style="color: var(--text-muted); font-size: 10px; font-variant-numeric: tabular-nums;">${sa_esc(lg.time)}</small>
              </div>
              <div style="font-weight: 500; color: var(--text-main); font-size: 12px;">${sa_esc(lg.target)}</div>
              <div style="color: var(--text-muted); font-size: 11px; margin-top: 1px;">${sa_esc(lg.details)}</div>
            </div>
          `).join("")}
        </div>
      </div>
    </div>
  `;
}

// ==========================================================================
// SUPER ADMIN UI: TABS 2 TO 6 (UNSLOPPED)
// User Directory, Roles, 10-Level Matrix, Feature Assignment, Module Management
// ==========================================================================

// --------------------------------------------------------------------------
// TAB 2: USER ACCESS & ACCOUNT DIRECTORY (UNSLOPPED)
// --------------------------------------------------------------------------
function sa_renderUsersTab(container) {
  if (typeof S !== "undefined" && S) window.S = S;
  const sa = S.superadmin;
  const nowMs = Date.now();
  const customFeatures = Array.isArray(sa.customFeatures) ? sa.customFeatures : [];

  const systemAccounts = typeof sa_getSystemAccounts === 'function' ? sa_getSystemAccounts() : [];
  const allUsers = systemAccounts.map(acc => {
    const ov = sa_resolveUserOverride(sa, acc.id, acc.role);
    const rel = sa_getRelatedUserIdsAndKeys(acc.id);
    const matchedCustom = customFeatures.filter(cf => {
      if (cf.status !== "active") return false;
      if (cf.expiresAt && new Date(cf.expiresAt + "T23:59:59").getTime() < nowMs) return false;
      const byRole = Array.isArray(cf.assignedRoles) && cf.assignedRoles.includes(acc.role);
      const byUser = Array.isArray(cf.assignedUsers) && cf.assignedUsers.some(uid => rel.relatedIds.has(Number(uid)));
      return byRole || byUser;
    });
    const isLocked = Boolean((ov && ov.isLocked) || acc.status === "locked" || acc.status === "disabled" || acc.status === "suspended");
    return {
      id: acc.id,
      name: acc.name,
      username: acc.username || "",
      role: acc.role,
      dept: acc.dept || "School Workspace",
      phone: acc.phone || "9862000000",
      status: isLocked ? "locked" : "active",
      overrides: ov,
      matchedCustom: matchedCustom
    };
  });

  let filtered = allUsers.filter(u => {
    if (sa_userRoleFilter !== "all" && u.role !== sa_userRoleFilter) return false;
    if (sa_userDeptFilter !== "all" && u.dept !== sa_userDeptFilter) return false;
    if (sa_userStatusFilter !== "all") {
      if (sa_userStatusFilter === "locked" && u.status !== "locked") return false;
      if (sa_userStatusFilter === "active" && u.status !== "active") return false;
      const hasOv = Boolean(
        (u.overrides && (
          (u.overrides.additionalFeatures && u.overrides.additionalFeatures.length > 0) ||
          (u.overrides.additionalViews && u.overrides.additionalViews.length > 0) ||
          (u.overrides.restrictedViews && u.overrides.restrictedViews.length > 0)
        )) ||
        u.matchedCustom.length > 0
      );
      if (sa_userStatusFilter === "has_overrides" && !hasOv) return false;
    }
    if (sa_userSearchQ) {
      const q = sa_userSearchQ.toLowerCase();
      return u.name.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        String(u.id).includes(q) ||
        u.role.toLowerCase().includes(q) ||
        u.phone.toLowerCase().includes(q);
    }
    return true;
  });

  const rolesList = Object.keys(sa.roles || {});

  container.innerHTML = `
    <div class="card" style="padding: 20px; border: 1px solid var(--border-subtle);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 12px;">
        <div>
          <h2 style="font-size: 14px; font-weight: 600; margin: 0; color: var(--text-main);">User Access Directory</h2>
          <small style="color: var(--text-muted); font-size: 12px;">Individual user permission overrides, module blocks, class restrictions and access expiration</small>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-primary btn-sm" onclick="sa_openCreateUserModal()" style="font-weight: 500; font-size: 12px; height: 32px; padding: 0 12px; display: inline-flex; align-items: center; gap: 5px;">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            <span>Create User Account</span>
          </button>
          <button class="btn btn-secondary btn-sm" onclick="sa_openAssignFeatureModal()" style="font-weight: 500; font-size: 12px; height: 32px; padding: 0 12px;">
            Assign feature
          </button>
        </div>
      </div>

      <!-- Filters Bar: 4px grid -->
      <div style="display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap: 8px; margin-bottom: 16px;">
        <input type="text" class="form-control" placeholder="Search by name, @username, ID or phone..." value="${sa_esc(sa_userSearchQ)}" oninput="sa_userSearchQ = this.value; sa_renderUsersTab(document.getElementById('sa_tab_content'));" style="font-size: 12px; height: 32px;">
        <select class="form-control" onchange="sa_userRoleFilter = this.value; sa_renderUsersTab(document.getElementById('sa_tab_content'));" style="font-size: 12px; height: 32px;">
          <option value="all">All roles</option>
          ${rolesList.map(r => `<option value="${r}" ${sa_userRoleFilter === r ? 'selected' : ''}>${r}</option>`).join("")}
        </select>
        <select class="form-control" onchange="sa_userDeptFilter = this.value; sa_renderUsersTab(document.getElementById('sa_tab_content'));" style="font-size: 12px; height: 32px;">
          <option value="all">All departments</option>
          <option value="Academics" ${sa_userDeptFilter === "Academics" ? 'selected' : ''}>Academics</option>
          <option value="Administration" ${sa_userDeptFilter === "Administration" ? 'selected' : ''}>Administration</option>
          <option value="Finance" ${sa_userDeptFilter === "Finance" ? 'selected' : ''}>Finance</option>
          <option value="Library & Resource" ${sa_userDeptFilter === "Library & Resource" ? 'selected' : ''}>Library &amp; Resource</option>
          <option value="Primary Wing" ${sa_userDeptFilter === "Primary Wing" ? 'selected' : ''}>Primary Wing</option>
        </select>
        <select class="form-control" onchange="sa_userStatusFilter = this.value; sa_renderUsersTab(document.getElementById('sa_tab_content'));" style="font-size: 12px; height: 32px;">
          <option value="all">All accounts</option>
          <option value="active" ${sa_userStatusFilter === "active" ? 'selected' : ''}>Active only</option>
          <option value="locked" ${sa_userStatusFilter === "locked" ? 'selected' : ''}>Locked only</option>
          <option value="has_overrides" ${sa_userStatusFilter === "has_overrides" ? 'selected' : ''}>With extra / blocked access</option>
        </select>
      </div>

      <!-- Users Table -->
      <div style="overflow-x: auto;">
        <table class="table" style="width: 100%; border-collapse: collapse; font-size: 12px;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border-subtle); text-align: left; color: var(--text-muted); font-size: 11px; font-weight: 500;">
              <th style="padding: 10px 8px;">User</th>
              <th style="padding: 10px 8px;">Role</th>
              <th style="padding: 10px 8px;">Department</th>
              <th style="padding: 10px 8px;">Assigned / Blocked Access</th>
              <th style="padding: 10px 8px;">Status</th>
              <th style="padding: 10px 8px; text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.map(u => {
              const extraFeats = u.overrides && Array.isArray(u.overrides.additionalFeatures) ? u.overrides.additionalFeatures : [];
              const extraViews = u.overrides && Array.isArray(u.overrides.additionalViews) ? u.overrides.additionalViews : [];
              const restrictedViews = u.overrides && Array.isArray(u.overrides.restrictedViews) ? u.overrides.restrictedViews : [];
              const isLocked = u.status === "locked";
              const hasAnyOverride = extraFeats.length > 0 || extraViews.length > 0 || restrictedViews.length > 0 || u.matchedCustom.length > 0;
              return `
                <tr style="border-bottom: 1px solid var(--border-subtle);">
                  <td style="padding: 10px 8px;">
                    <div style="font-weight: 500; color: var(--text-main); font-size: 13px;">${sa_esc(u.name)}</div>
                    <small style="color: var(--text-muted); font-variant-numeric: tabular-nums;">@${sa_esc(u.username || String(u.id))} &middot; ID: ${u.id} &middot; ${sa_esc(u.phone)}</small>
                  </td>
                  <td style="padding: 10px 8px;">
                    <span class="badge ${u.role === 'Admin' || u.role === 'SuperAdmin' ? 'badge-primary' : 'badge-secondary'}" style="font-size: 11px; font-weight: 400;">${sa_esc(u.role)}</span>
                  </td>
                  <td style="padding: 10px 8px; color: var(--text-muted);">${sa_esc(u.dept)}</td>
                  <td style="padding: 10px 8px;">
                    ${!hasAnyOverride ? `<span style="color: var(--text-muted); font-size: 11px;">Default</span>` : ""}
                    ${extraFeats.map(f => `<span class="badge badge-secondary" style="font-size: 10px; margin-right: 4px; margin-bottom: 2px; display: inline-block; border: 1px solid var(--border-subtle);">${sa_esc(f)}</span>`).join("")}
                    ${extraViews.map(v => `<span class="badge badge-info" style="font-size: 10px; margin-right: 4px; margin-bottom: 2px; display: inline-block;">+${sa_esc(v)}</span>`).join("")}
                    ${u.matchedCustom.map(cf => `<span class="badge badge-primary" style="font-size: 10px; margin-right: 4px; margin-bottom: 2px; display: inline-block;">Custom: ${sa_esc(cf.name)}</span>`).join("")}
                    ${restrictedViews.length > 0 ? `<span class="badge badge-danger" style="font-size: 10px; margin-right: 4px; margin-bottom: 2px; display: inline-block;">Blocked: ${restrictedViews.map(v => sa_esc(v)).join(", ")}</span>` : ""}
                    ${u.overrides && Array.isArray(u.overrides.restrictedClasses) && u.overrides.restrictedClasses.length > 0 ? `<div style="font-size: 10px; color: var(--text-muted); margin-top: 2px;">Classes: ${u.overrides.restrictedClasses.join(", ")}</div>` : ""}
                  </td>
                  <td style="padding: 10px 8px;">
                    ${isLocked ? `<span class="badge badge-danger" style="font-size: 10px;">Locked</span>` : `<span class="badge badge-success" style="font-size: 10px;">Active</span>`}
                  </td>
                  <td style="padding: 10px 8px; text-align: right; white-space: nowrap;">
                    <button class="btn btn-secondary btn-sm" onclick="sa_openIndividualPermissionModal(${u.id})" style="font-size: 11px; padding: 3px 8px; height: 26px; margin-right: 4px;">
                      Manage
                    </button>
                    <button class="btn ${isLocked ? 'btn-secondary' : 'btn-danger'} btn-sm" onclick="sa_toggleAccountLock(${u.id}, '${isLocked ? 'unlocked' : 'locked'}')" style="font-size: 11px; padding: 3px 8px; height: 26px;">
                      ${isLocked ? 'Unlock' : 'Lock'}
                    </button>
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// --------------------------------------------------------------------------
// TAB 3: ROLE MANAGEMENT (UNSLOPPED)
// --------------------------------------------------------------------------
function sa_renderRolesTab(container) {
  if (typeof S !== "undefined" && S) window.S = S;
  const sa = S.superadmin;
  const roles = Object.values(sa.roles || {});

  container.innerHTML = `
    <div class="card" style="padding: 20px; border: 1px solid var(--border-subtle);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
        <div>
          <h2 style="font-size: 14px; font-weight: 600; margin: 0; color: var(--text-main);">Role Catalog and Scopes</h2>
          <small style="color: var(--text-muted); font-size: 12px;">${roles.length} configured institutional &amp; custom roles</small>
        </div>
        <button class="btn btn-primary btn-sm" onclick="sa_openCreateRoleModal()" style="font-weight: 500; font-size: 12px; height: 32px; padding: 0 12px;">
          Create custom role
        </button>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 12px;">
        ${roles.map(r => `
          <div style="border: 1px solid var(--border-subtle); border-radius: 6px; padding: 16px; display: flex; flex-direction: column; justify-content: space-between;">
            <div>
              <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 6px;">
                <div>
                  <h3 style="font-size: 13px; font-weight: 600; margin: 0; color: var(--text-main);">${sa_esc(r.name)}</h3>
                  <small style="color: var(--text-muted); font-family: monospace; font-size: 11px;">Code: ${sa_esc(r.code)} &middot; ${sa_esc(r.dept)}</small>
                </div>
                <div>
                  <span class="badge ${r.isSystem ? 'badge-secondary' : 'badge-info'}" style="font-size: 10px;">${r.isSystem ? 'System' : 'Custom'}</span>
                </div>
              </div>
              <p style="font-size: 12px; color: var(--text-muted); line-height: 1.4; margin: 6px 0 10px 0;">${sa_esc(r.desc)}</p>
              <div style="font-size: 11px; color: var(--text-muted); margin-bottom: 12px;">
                Allowed views: ${r.allowedViews ? r.allowedViews.slice(0, 5).join(", ") + (r.allowedViews.length > 5 ? ` +${r.allowedViews.length - 5} more` : "") : "None"}
              </div>
            </div>

            <div style="border-top: 1px solid var(--border-subtle); padding-top: 10px; display: flex; justify-content: space-between; align-items: center;">
              <span class="badge ${r.status === 'active' ? 'badge-secondary' : 'badge-danger'}" style="font-size: 10px;">${r.status === 'active' ? 'Active' : 'Disabled'}</span>
              <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                <button class="btn btn-secondary btn-sm" onclick="sa_openEditRoleModal('${r.id}')" style="font-size: 11px; padding: 2px 8px; height: 26px;" title="Edit Role Name, Department &amp; Landing">
                  Edit
                </button>
                <button class="btn btn-secondary btn-sm" onclick="sa_matrixFilterRole = '${r.id}'; sa_switchTab('matrix');" style="font-size: 11px; padding: 2px 8px; height: 26px;">
                  Matrix
                </button>
                <button class="btn btn-secondary btn-sm" onclick="sa_openCloneRoleModal('${r.id}')" style="font-size: 11px; padding: 2px 8px; height: 26px;">
                  Clone
                </button>
                ${(!r.isSystem || r.id === 'DataOperator') ? `
                  <button class="btn btn-danger btn-sm" onclick="sa_deleteRoleSafe('${r.id}')" style="font-size: 11px; padding: 2px 8px; height: 26px;" title="Delete Role Safely">
                    Delete
                  </button>
                ` : ""}
              </div>
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

// --------------------------------------------------------------------------
// TAB 4: PERMISSION MATRIX (UNSLOPPED)
// --------------------------------------------------------------------------
function sa_renderMatrixTab(container) {
  if (typeof S !== "undefined" && S) window.S = S;
  const sa = S.superadmin;
  const roles = Object.values(sa.roles || {});
  const activeRole = sa.roles?.[sa_matrixFilterRole] || roles[0];
  if (activeRole) sa_matrixFilterRole = activeRole.id;
  const modules = sa.modules || [];
  
  const categories = ["all", "Academic Management", "Administration", "Finance", "Communication", "System Management"];
  const permLevels = ["view", "create", "edit", "delete", "approve", "print", "download", "export", "manage", "assign"];

  let filteredMods = modules;
  if (sa_matrixFilterCat !== "all") {
    filteredMods = modules.filter(m => m.cat === sa_matrixFilterCat);
  }
  const isExecutiveFull = activeRole && (activeRole.id === "SuperAdmin" || activeRole.id === "Admin");

  container.innerHTML = `
    <div class="card" style="padding: 20px; border: 1px solid var(--border-subtle);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 12px;">
        <div>
          <h2 style="font-size: 14px; font-weight: 600; margin: 0; color: var(--text-main);">Permission Matrix</h2>
          <small style="color: var(--text-muted); font-size: 12px;">Granular 10-level access configuration across all modules for Principal, Teacher, Data Operator, Accounts and custom roles</small>
        </div>
        <button class="btn btn-primary btn-sm" onclick="sa_saveMatrixChanges()" style="font-weight: 500; font-size: 12px; height: 32px; padding: 0 16px;">
          Save matrix changes
        </button>
      </div>

      <!-- Matrix Controls -->
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 12px; padding: 10px 12px; border-radius: 6px; border: 1px solid var(--border-subtle);">
        <div style="display: flex; align-items: center; gap: 12px;">
          <div>
            <label style="font-size: 11px; font-weight: 500; color: var(--text-muted); display: block; margin-bottom: 2px;">Role:</label>
            <select class="form-control" style="font-size: 12px; height: 30px; font-weight: 500;" onchange="sa_matrixFilterRole = this.value; sa_renderMatrixTab(document.getElementById('sa_tab_content'));">
              ${roles.map(r => `<option value="${r.id}" ${activeRole && r.id === activeRole.id ? 'selected' : ''}>${sa_esc(r.name)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label style="font-size: 11px; font-weight: 500; color: var(--text-muted); display: block; margin-bottom: 2px;">Category:</label>
            <select class="form-control" style="font-size: 12px; height: 30px;" onchange="sa_matrixFilterCat = this.value; sa_renderMatrixTab(document.getElementById('sa_tab_content'));">
              ${categories.map(c => `<option value="${c}" ${sa_matrixFilterCat === c ? 'selected' : ''}>${c === 'all' ? 'All categories' : c}</option>`).join("")}
            </select>
          </div>
        </div>

        <div style="display: flex; align-items: center; gap: 6px;">
          <span style="font-size: 11px; color: var(--text-muted);">Presets:</span>
          <button class="btn btn-secondary btn-sm" onclick="sa_setMatrixPreset('all')" style="font-size: 11px; padding: 2px 8px; height: 26px;">All</button>
          <button class="btn btn-secondary btn-sm" onclick="sa_setMatrixPreset('none')" style="font-size: 11px; padding: 2px 8px; height: 26px;">None</button>
          <button class="btn btn-secondary btn-sm" onclick="sa_setMatrixPreset('readonly')" style="font-size: 11px; padding: 2px 8px; height: 26px;">Read-only</button>
          <button class="btn btn-secondary btn-sm" onclick="sa_setMatrixPreset('operator')" style="font-size: 11px; padding: 2px 8px; height: 26px;">Operator</button>
          <button class="btn btn-secondary btn-sm" onclick="sa_setMatrixPreset('manager')" style="font-size: 11px; padding: 2px 8px; height: 26px;">Manager</button>
        </div>
      </div>

      ${isExecutiveFull ? `
        <div style="margin-bottom: 12px; padding: 10px 12px; border-radius: 6px; border: 1px solid var(--border-subtle); background: var(--bg-subtle-panel); font-size: 12px; color: var(--text-main);">
          <b>${sa_esc(activeRole.name)}</b> holds full administrative &amp; Super Admin Control Centre authority. Select <b>Principal</b>, <b>Teacher</b>, <b>Data Operator</b>, <b>Accounts</b>, or a custom role above to customize or restrict their access.
        </div>
      ` : ""}

      <!-- Matrix Table -->
      <div style="overflow-x: auto;">
        <table class="table" style="width: 100%; border-collapse: collapse; font-size: 12px;" id="sa_matrix_table">
          <thead>
            <tr style="border-bottom: 1px solid var(--border-subtle); text-align: center; color: var(--text-muted); font-size: 11px; font-weight: 500;">
              <th style="padding: 8px; text-align: left; min-width: 180px;">Module</th>
              <th style="padding: 8px;">Category</th>
              ${permLevels.map(p => `<th style="padding: 6px; width: 54px; font-weight: 500;">${p}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${filteredMods.map(m => {
              const currentPerms = (activeRole && sa.permissionsMatrix?.[m.id]?.[activeRole.id]) || [];
              return `
                <tr style="border-bottom: 1px solid var(--border-subtle); text-align: center;" data-module="${m.id}">
                  <td style="padding: 8px; text-align: left;">
                    <div style="font-weight: 500; color: var(--text-main); font-size: 13px;">${sa_esc(m.name)}</div>
                    <small style="color: var(--text-muted); font-family: monospace; font-size: 10px;">${sa_esc(m.code)}</small>
                  </td>
                  <td style="padding: 8px; color: var(--text-muted); font-size: 11px;">${sa_esc(m.cat)}</td>
                  ${permLevels.map(p => `
                    <td style="padding: 6px;">
                      <input type="checkbox" class="sa-perm-chk" data-mod="${m.id}" data-perm="${p}" ${currentPerms.includes(p) ? 'checked' : ''} style="width: 15px; height: 15px; cursor: pointer;">
                    </td>
                  `).join("")}
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// --------------------------------------------------------------------------
// TAB 5: FEATURE ASSIGNMENT CENTRE (UNSLOPPED)
// --------------------------------------------------------------------------
function sa_renderFeaturesTab(container) {
  if (typeof S !== "undefined" && S) window.S = S;
  const sa = S.superadmin;
  const overrides = Object.values(sa.userOverrides || {}).filter(ov =>
    ov && (
      (ov.additionalFeatures && ov.additionalFeatures.length > 0) ||
      (ov.additionalViews && ov.additionalViews.length > 0) ||
      (ov.restrictedViews && ov.restrictedViews.length > 0) ||
      ov.isLocked
    )
  );

  container.innerHTML = `
    <div class="card" style="padding: 20px; border: 1px solid var(--border-subtle);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 12px;">
        <div>
          <h2 style="font-size: 14px; font-weight: 600; margin: 0; color: var(--text-main);">Feature Assignment Centre</h2>
          <small style="color: var(--text-muted); font-size: 12px;">Delegate or restrict modules for individual faculty or classes without role modification</small>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-primary btn-sm" onclick="sa_openCreateUserModal()" style="font-weight: 500; font-size: 12px; height: 32px; padding: 0 12px; display: inline-flex; align-items: center; gap: 5px;">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            <span>Create User Account</span>
          </button>
          <button class="btn btn-secondary btn-sm" onclick="sa_openAssignFeatureModal()" style="font-weight: 500; font-size: 12px; height: 32px; padding: 0 12px;">
            Assign feature
          </button>
        </div>
      </div>

      <div style="overflow-x: auto;">
        <table class="table" style="width: 100%; border-collapse: collapse; font-size: 12px;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border-subtle); text-align: left; color: var(--text-muted); font-size: 11px; font-weight: 500;">
              <th style="padding: 10px 8px;">User</th>
              <th style="padding: 10px 8px;">Assigned / Blocked Features</th>
              <th style="padding: 10px 8px;">Unlocked / Blocked Modules</th>
              <th style="padding: 10px 8px;">Class scope</th>
              <th style="padding: 10px 8px;">Expiration</th>
              <th style="padding: 10px 8px; text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${overrides.length === 0 ? `
              <tr><td colspan="6" style="padding: 20px; text-align: center; color: var(--text-muted);">No individual overrides or extra features assigned. Use "Assign feature" above or User Access &rarr; Manage.</td></tr>
            ` : overrides.map(ov => `
              <tr style="border-bottom: 1px solid var(--border-subtle);">
                <td style="padding: 10px 8px;">
                  <div style="font-weight: 500; color: var(--text-main); font-size: 13px;">${sa_esc(ov.userName)}</div>
                  <small style="color: var(--text-muted);">ID: ${ov.userId} &middot; Role: ${sa_esc(ov.userRole)}</small>
                </td>
                <td style="padding: 10px 8px;">
                  ${(ov.additionalFeatures || []).map(f => `<span class="badge badge-secondary" style="font-size: 11px; margin-right: 4px; display: inline-block; border: 1px solid var(--border-subtle);">${sa_esc(f)}</span>`).join("")}
                  ${ov.isLocked ? `<span class="badge badge-danger" style="font-size: 10px;">Account Locked</span>` : ""}
                  ${(!ov.additionalFeatures || ov.additionalFeatures.length === 0) && !ov.isLocked ? `<span style="color: var(--text-muted); font-size: 11px;">Module override</span>` : ""}
                </td>
                <td style="padding: 10px 8px; font-family: monospace; font-size: 11px; color: var(--text-main);">
                  ${(ov.additionalViews && ov.additionalViews.length > 0) ? `<div>+ ${ov.additionalViews.map(v => sa_esc(v)).join(", ")}</div>` : ""}
                  ${(ov.restrictedViews && ov.restrictedViews.length > 0) ? `<div style="color: var(--danger);">Blocked: ${ov.restrictedViews.map(v => sa_esc(v)).join(", ")}</div>` : ""}
                  ${(!ov.additionalViews || ov.additionalViews.length === 0) && (!ov.restrictedViews || ov.restrictedViews.length === 0) ? "None" : ""}
                </td>
                <td style="padding: 10px 8px;">
                  ${ov.restrictedClasses && ov.restrictedClasses.length > 0 && ov.restrictedClasses !== 'all' ? `<span class="badge badge-secondary" style="font-size: 10px;">Classes: ${ov.restrictedClasses.join(", ")}</span>` : `<span style="color: var(--text-muted); font-size: 11px;">All classes</span>`}
                </td>
                <td style="padding: 10px 8px; font-size: 11px; color: var(--text-muted); font-variant-numeric: tabular-nums;">
                  ${ov.temporaryUntil ? new Date(ov.temporaryUntil).toLocaleDateString() : 'Permanent'}
                </td>
                <td style="padding: 10px 8px; text-align: right; white-space: nowrap;">
                  <button class="btn btn-secondary btn-sm" onclick="sa_openIndividualPermissionModal(${ov.userId})" style="font-size: 11px; padding: 2px 8px; height: 26px; margin-right: 4px;">
                    Edit
                  </button>
                  <button class="btn btn-danger btn-sm" onclick="sa_revokeFeatureAssignment(${ov.userId})" style="font-size: 11px; padding: 2px 8px; height: 26px;">
                    Revoke
                  </button>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// --------------------------------------------------------------------------
// TAB 6: MODULE MANAGEMENT CENTRE (UNSLOPPED)
// --------------------------------------------------------------------------
function sa_renderModulesTab(container) {
  if (typeof S !== "undefined" && S) window.S = S;
  const sa = S.superadmin;
  const modules = sa.modules || [];
  const categories = ["Academic Management", "Administration", "Finance", "Communication", "System Management"];

  container.innerHTML = `
    <div class="card" style="padding: 20px; border: 1px solid var(--border-subtle);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
        <div>
          <h2 style="font-size: 14px; font-weight: 600; margin: 0; color: var(--text-main);">System Modules</h2>
          <small style="color: var(--text-muted); font-size: 12px;">Activate, deactivate or restrict access across the ${modules.length} ERP modules</small>
        </div>
        <span class="badge badge-secondary" style="font-size: 11px;">${modules.length} total modules</span>
      </div>

      <div style="display: flex; flex-direction: column; gap: 20px;">
        ${categories.map(cat => {
          const catMods = modules.filter(m => m.cat === cat);
          return `
            <div>
              <div style="font-size: 13px; font-weight: 600; color: var(--text-main); margin-bottom: 10px; border-bottom: 1px solid var(--border-subtle); padding-bottom: 4px; display: flex; align-items: center; justify-content: space-between;">
                <span>${cat}</span>
                <small style="color: var(--text-muted); font-size: 11px; font-weight: 400;">${catMods.length} modules</small>
              </div>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 10px;">
                ${catMods.map(m => {
                  const isActive = m.status === "active";
                  return `
                    <div style="border: 1px solid var(--border-subtle); border-radius: 6px; padding: 14px; display: flex; flex-direction: column; justify-content: space-between; opacity: ${isActive ? '1' : '0.65'};">
                      <div>
                        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 6px;">
                          <div>
                            <h3 style="font-size: 13px; font-weight: 600; margin: 0; color: var(--text-main);">${sa_esc(m.name)}</h3>
                            <small style="color: var(--text-muted); font-family: monospace; font-size: 10px;">${sa_esc(m.code)} &middot; ${sa_esc(m.view)}</small>
                          </div>
                          <div>
                            <input type="checkbox" onchange="sa_toggleModuleStatus('${m.id}', this.checked)" ${isActive ? 'checked' : ''} style="cursor: pointer; width: 16px; height: 16px;" title="Enable/disable module">
                          </div>
                        </div>
                        <p style="font-size: 11px; color: var(--text-muted); line-height: 1.4; margin: 4px 0 10px 0;">${sa_esc(m.desc)}</p>
                      </div>

                      <div style="border-top: 1px solid var(--border-subtle); padding-top: 8px; display: flex; justify-content: space-between; align-items: center;">
                        <span class="badge ${isActive ? 'badge-secondary' : 'badge-danger'}" style="font-size: 10px;">${isActive ? 'Active' : 'Disabled'}</span>
                        <button class="btn btn-secondary btn-sm" onclick="sa_matrixFilterRole = 'Admin'; sa_matrixFilterCat = '${cat}'; sa_switchTab('matrix');" style="font-size: 11px; padding: 2px 8px; height: 24px;">
                          Privileges
                        </button>
                      </div>
                    </div>
                  `;
                }).join("")}
              </div>
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;
}

// ==========================================================================
// SUPER ADMIN UI: TABS 7 TO 11 (UNSLOPPED)
// Custom Builder, Dashboard Layout, Access Requests, Audit Trail, Settings
// ==========================================================================

// --------------------------------------------------------------------------
// TAB 7: CUSTOM FEATURE BUILDER (UNSLOPPED)
// --------------------------------------------------------------------------
function sa_renderCustomBuilderTab(container) {
  if (typeof S !== "undefined" && S) window.S = S;
  const sa = S.superadmin;
  const customFeatures = sa.customFeatures || [];

  container.innerHTML = `
    <div class="card" style="padding: 20px; border: 1px solid var(--border-subtle);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 12px;">
        <div>
          <h2 style="font-size: 14px; font-weight: 600; margin: 0; color: var(--text-main);">Custom Feature Builder</h2>
          <small style="color: var(--text-muted); font-size: 12px;">Define configuration-based modules with role assignments, visibility and expiration</small>
        </div>
        <button class="btn btn-primary btn-sm" onclick="sa_openCustomFeatureModal()" style="font-weight: 500; font-size: 12px; height: 32px; padding: 0 12px;">
          Build feature
        </button>
      </div>

      <div style="overflow-x: auto;">
        <table class="table" style="width: 100%; border-collapse: collapse; font-size: 12px;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border-subtle); text-align: left; color: var(--text-muted); font-size: 11px; font-weight: 500;">
              <th style="padding: 10px 8px;">Feature</th>
              <th style="padding: 10px 8px;">Category</th>
              <th style="padding: 10px 8px;">Target view</th>
              <th style="padding: 10px 8px;">Assigned roles</th>
              <th style="padding: 10px 8px;">Assigned users</th>
              <th style="padding: 10px 8px;">Status</th>
              <th style="padding: 10px 8px; text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${customFeatures.length === 0 ? `
              <tr><td colspan="7" style="padding: 20px; text-align: center; color: var(--text-muted);">No custom features created yet.</td></tr>
            ` : customFeatures.map(cf => `
              <tr style="border-bottom: 1px solid var(--border-subtle);">
                <td style="padding: 10px 8px;">
                  <div style="font-weight: 500; color: var(--text-main); font-size: 13px;">${sa_esc(cf.name)}</div>
                  <small style="color: var(--text-muted); font-size: 11px;">${sa_esc(cf.desc)}</small>
                </td>
                <td style="padding: 10px 8px; color: var(--text-muted);">${sa_esc(cf.cat)}</td>
                <td style="padding: 10px 8px; font-family: monospace; font-size: 11px;">${sa_esc(cf.targetView)}</td>
                <td style="padding: 10px 8px;">
                  ${(cf.assignedRoles || []).map(r => `<span class="badge badge-secondary" style="font-size: 10px; margin-right: 4px; display: inline-block;">${sa_esc(r)}</span>`).join("") || "None"}
                </td>
                <td style="padding: 10px 8px; font-size: 11px; color: var(--text-muted);">
                  ${(cf.assignedUsers && cf.assignedUsers.length > 0) ? `${cf.assignedUsers.length} users` : "Role-wide"}
                </td>
                <td style="padding: 10px 8px;">
                  <span class="badge ${cf.status === 'active' ? 'badge-secondary' : 'badge-danger'}" style="font-size: 10px;">${cf.status === 'active' ? 'Active' : 'Disabled'}</span>
                </td>
                <td style="padding: 10px 8px; text-align: right; white-space: nowrap;">
                  <button class="btn ${cf.status === 'active' ? 'btn-outline' : 'btn-success'} btn-sm" onclick="sa_toggleCustomFeatureStatus('${cf.id}')" style="font-size: 11px; padding: 2px 8px; height: 26px; margin-right: 4px;">
                    ${cf.status === 'active' ? 'Disable' : 'Enable'}
                  </button>
                  <button class="btn btn-secondary btn-sm" onclick="sa_openCustomFeatureModal('${cf.id}')" style="font-size: 11px; padding: 2px 8px; height: 26px; margin-right: 4px;">
                    Edit
                  </button>
                  <button class="btn btn-danger btn-sm" onclick="sa_deleteCustomFeature('${cf.id}')" style="font-size: 11px; padding: 2px 8px; height: 26px;">
                    Delete
                  </button>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// --------------------------------------------------------------------------
// TAB 8: USER DASHBOARD LAYOUT (UNSLOPPED)
// --------------------------------------------------------------------------
function sa_renderDashboardConfigTab(container) {
  if (typeof S !== "undefined" && S) window.S = S;
  const sa = S.superadmin;
  const roles = Object.keys(sa.roles || {});
  const selectedRole = window.sa_dashRoleFilter || "Teacher";
  const cfg = (sa.dashboardConfigs && sa.dashboardConfigs[selectedRole]) || {
    widgets: { statCards: true, fastDesk: true, trafficChart: true, receiptsFeed: true, noticesFeed: true, classFocus: true, calendar: true, auditStream: true },
    shortcuts: { f1: true, f2: true, f3: true, f4: true, f5: true },
    welcomeMsg: "Welcome to Ideal English School ERP."
  };

  container.innerHTML = `
    <div class="card" style="padding: 20px; border: 1px solid var(--border-subtle);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
        <div>
          <h2 style="font-size: 14px; font-weight: 600; margin: 0; color: var(--text-main);">Dashboard Layout Customization</h2>
          <small style="color: var(--text-muted); font-size: 12px;">Control visible widgets, announcements and keyboard shortcuts per role</small>
        </div>
        <div style="display: flex; align-items: center; gap: 8px;">
          <label style="font-weight: 500; font-size: 12px; margin: 0; color: var(--text-muted);">Role:</label>
          <select class="form-control" style="font-size: 12px; height: 32px; font-weight: 500;" onchange="window.sa_dashRoleFilter = this.value; sa_renderDashboardConfigTab(document.getElementById('sa_tab_content'));">
            ${roles.map(r => `<option value="${r}" ${r === selectedRole ? 'selected' : ''}>${r}</option>`).join("")}
          </select>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 20px;">
        <!-- Left: Widgets Toggles -->
        <div>
          <h3 style="font-size: 13px; font-weight: 600; margin: 0 0 12px 0; color: var(--text-main);">Visible widgets for ${sa_esc(selectedRole)}</h3>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            ${[
              { key: "statCards", label: "Metric summary cards", desc: "Student, staff, dues and attendance figures" },
              { key: "fastDesk", label: "Fast desk shortcuts", desc: "Primary operational actions" },
              { key: "trafficChart", label: "Fee and intake trend chart", desc: "Monthly performance telemetry" },
              { key: "receiptsFeed", label: "Recent fee collection entries", desc: "Live cashier register feed" },
              { key: "noticesFeed", label: "School circulars and notices", desc: "Official broadcast stream" },
              { key: "classFocus", label: "Class strength and attendance", desc: "Classroom breakdown register" },
              { key: "calendar", label: "Academic calendar", desc: "Events, holidays and exam dates" },
              { key: "auditStream", label: "Audit activity stream", desc: "Recent system log entries" }
            ].map(w => `
              <div style="border: 1px solid var(--border-subtle); border-radius: 6px; padding: 12px; display: flex; justify-content: space-between; align-items: center;">
                <div>
                  <div style="font-weight: 500; font-size: 12px; color: var(--text-main);">${w.label}</div>
                  <div style="font-size: 10px; color: var(--text-muted); margin-top: 2px;">${w.desc}</div>
                </div>
                <input type="checkbox" id="sa_w_${w.key}" ${cfg.widgets && cfg.widgets[w.key] ? 'checked' : ''} style="cursor: pointer; width: 16px; height: 16px;">
              </div>
            `).join("")}
          </div>

          <div style="margin-top: 16px;">
            <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Custom announcement for ${sa_esc(selectedRole)}</label>
            <input type="text" id="sa_dash_welcome_msg" class="form-control" value="${sa_esc(cfg.welcomeMsg || '')}" placeholder="Message shown at top of dashboard..." style="font-size: 12px; height: 32px;">
          </div>
        </div>

        <!-- Right: Keyboard Shortcuts & Save -->
        <div style="border: 1px solid var(--border-subtle); border-radius: 6px; padding: 16px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <h3 style="font-size: 13px; font-weight: 600; margin: 0 0 12px 0; color: var(--text-main);">Keyboard Shortcuts</h3>
            <div style="display: flex; flex-direction: column; gap: 8px; font-size: 12px;">
              ${[
                { key: "f1", label: "F1: Quick admissions" },
                { key: "f2", label: "F2: Fee counter" },
                { key: "f3", label: "F3: Attendance register" },
                { key: "f4", label: "F4: Marks entry" },
                { key: "f5", label: "F5: Print centre" }
              ].map(s => `
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <span style="color: var(--text-main);">${s.label}</span>
                  <input type="checkbox" id="sa_sc_${s.key}" ${cfg.shortcuts && cfg.shortcuts[s.key] ? 'checked' : ''} style="cursor: pointer;">
                </div>
              `).join("")}
            </div>
          </div>

          <div style="margin-top: 20px; border-top: 1px solid var(--border-subtle); padding-top: 12px;">
            <button class="btn btn-primary" onclick="sa_saveDashboardConfig('${selectedRole}')" style="width: 100%; font-weight: 500; font-size: 12px; height: 32px;">
              Save dashboard layout
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// --------------------------------------------------------------------------
// TAB 9: ACCESS REQUESTS (UNSLOPPED)
// --------------------------------------------------------------------------
function sa_renderRequestsTab(container) {
  if (typeof S !== "undefined" && S) window.S = S;
  const sa = S.superadmin;
  const requests = sa.accessRequests || [];

  container.innerHTML = `
    <div class="card" style="padding: 20px; border: 1px solid var(--border-subtle);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 12px;">
        <div>
          <h2 style="font-size: 14px; font-weight: 600; margin: 0; color: var(--text-main);">Access Requests Workflow</h2>
          <small style="color: var(--text-muted); font-size: 12px;">Review, approve with class and time limits, or reject privilege escalations</small>
        </div>
        <button class="btn btn-secondary btn-sm" onclick="sa_openUserAccessRequestModal()" style="font-weight: 500; font-size: 12px; height: 32px; padding: 0 12px;">
          Simulate request
        </button>
      </div>

      <div style="overflow-x: auto;">
        <table class="table" style="width: 100%; border-collapse: collapse; font-size: 12px;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border-subtle); text-align: left; color: var(--text-muted); font-size: 11px; font-weight: 500;">
              <th style="padding: 10px 8px;">Request ID and user</th>
              <th style="padding: 10px 8px;">Requested module</th>
              <th style="padding: 10px 8px;">Justification</th>
              <th style="padding: 10px 8px;">Duration</th>
              <th style="padding: 10px 8px;">Status</th>
              <th style="padding: 10px 8px; text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${requests.length === 0 ? `
              <tr><td colspan="6" style="padding: 20px; text-align: center; color: var(--text-muted);">No access requests in queue.</td></tr>
            ` : requests.map(r => {
              const isPending = r.status === "pending";
              const isApproved = r.status === "approved";
              return `
                <tr style="border-bottom: 1px solid var(--border-subtle);">
                  <td style="padding: 10px 8px;">
                    <div style="font-weight: 500; color: var(--text-main); font-size: 13px;">${sa_esc(r.userName)}</div>
                    <small style="color: var(--text-muted); font-family: monospace; font-size: 10px;">${sa_esc(r.id)} &middot; ${sa_esc(r.userRole)}</small>
                  </td>
                  <td style="padding: 10px 8px;">
                    <span class="badge badge-secondary" style="font-size: 11px;">${sa_esc(r.requestedModuleName || r.requestedModule)}</span>
                  </td>
                  <td style="padding: 10px 8px; max-width: 260px; font-size: 11px; color: var(--text-muted);">
                    ${sa_esc(r.reason)}
                  </td>
                  <td style="padding: 10px 8px; font-size: 11px; color: var(--text-muted);">
                    ${sa_esc(r.duration || "Session")}
                  </td>
                  <td style="padding: 10px 8px;">
                    <span class="badge ${r.status === 'approved' ? 'badge-success' : (r.status === 'pending' ? 'badge-danger' : 'badge-secondary')}" style="font-size: 10px;">
                      ${r.status === 'pending' ? 'Pending review' : (r.status === 'approved' ? 'Approved' : r.status)}
                    </span>
                  </td>
                  <td style="padding: 10px 8px; text-align: right; white-space: nowrap;">
                    ${isPending ? `
                      <button class="btn btn-primary btn-sm" onclick="sa_openApproveRequestModal('${r.id}')" style="font-size: 11px; padding: 2px 8px; height: 26px; margin-right: 4px;">
                        Approve
                      </button>
                      <button class="btn btn-danger btn-sm" onclick="sa_rejectRequest('${r.id}')" style="font-size: 11px; padding: 2px 8px; height: 26px;">
                        Reject
                      </button>
                    ` : (isApproved ? `
                      <button class="btn btn-danger btn-sm" onclick="sa_revokeRequest('${r.id}')" style="font-size: 11px; padding: 2px 8px; height: 26px;">
                        Revoke
                      </button>
                    ` : `<span style="color: var(--text-muted); font-size: 11px;">Completed</span>`)}
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// --------------------------------------------------------------------------
// TAB 10: SECURITY & AUDIT TRAIL (UNSLOPPED)
// --------------------------------------------------------------------------
function sa_renderAuditTab(container) {
  if (typeof S !== "undefined" && S) window.S = S;
  const sa = S.superadmin;
  const logs = sa.securityLogs || [];

  let filtered = logs.filter(l => {
    if (sa_auditTypeFilter !== "all" && l.action !== sa_auditTypeFilter) return false;
    if (sa_auditSearchQ) {
      const q = sa_auditSearchQ.toLowerCase();
      return l.actor.toLowerCase().includes(q) || l.target.toLowerCase().includes(q) || l.details.toLowerCase().includes(q) || l.action.toLowerCase().includes(q);
    }
    return true;
  });

  const actionsList = Array.from(new Set(logs.map(l => l.action)));

  container.innerHTML = `
    <div class="card" style="padding: 20px; border: 1px solid var(--border-subtle);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 12px;">
        <div>
          <h2 style="font-size: 14px; font-weight: 600; margin: 0; color: var(--text-main);">Security Audit Log</h2>
          <small style="color: var(--text-muted); font-size: 12px;">Immutable chronological records of privilege changes, feature grants and account locks</small>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-secondary btn-sm" onclick="sa_exportAuditCSV()" style="font-weight: 500; font-size: 12px; height: 32px; padding: 0 12px;">
            Export CSV
          </button>
          <button class="btn btn-secondary btn-sm" onclick="sa_printAuditLog()" style="font-weight: 500; font-size: 12px; height: 32px; padding: 0 12px;">
            Print sheet
          </button>
        </div>
      </div>

      <!-- Audit Filters -->
      <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 8px; margin-bottom: 16px;">
        <input type="text" class="form-control" placeholder="Search logs by actor, target or detail..." value="${sa_esc(sa_auditSearchQ)}" oninput="sa_auditSearchQ = this.value; sa_renderAuditTab(document.getElementById('sa_tab_content'));" style="font-size: 12px; height: 32px;">
        <select class="form-control" onchange="sa_auditTypeFilter = this.value; sa_renderAuditTab(document.getElementById('sa_tab_content'));" style="font-size: 12px; height: 32px;">
          <option value="all">All action types</option>
          ${actionsList.map(a => `<option value="${a}" ${sa_auditTypeFilter === a ? 'selected' : ''}>${a}</option>`).join("")}
        </select>
      </div>

      <!-- Audit Table -->
      <div style="overflow-x: auto;">
        <table class="table" style="width: 100%; border-collapse: collapse; font-size: 12px;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border-subtle); text-align: left; color: var(--text-muted); font-size: 11px; font-weight: 500;">
              <th style="padding: 8px;">Log ID and time</th>
              <th style="padding: 8px;">Actor</th>
              <th style="padding: 8px;">Action</th>
              <th style="padding: 8px;">Target</th>
              <th style="padding: 8px;">Changes</th>
              <th style="padding: 8px;">Details</th>
              <th style="padding: 8px;">Status</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.length === 0 ? `
              <tr><td colspan="7" style="padding: 20px; text-align: center; color: var(--text-muted);">No audit records matching query.</td></tr>
            ` : filtered.map(l => `
              <tr style="border-bottom: 1px solid var(--border-subtle);">
                <td style="padding: 8px; white-space: nowrap;">
                  <div style="font-family: monospace; font-size: 11px; color: var(--text-main);">${sa_esc(l.id)}</div>
                  <small style="color: var(--text-muted); font-variant-numeric: tabular-nums; font-size: 10px;">${sa_esc(l.time)}</small>
                </td>
                <td style="padding: 8px; font-weight: 500; color: var(--text-main);">${sa_esc(l.actor)}</td>
                <td style="padding: 8px;">
                  <span class="badge badge-secondary" style="font-size: 10px; font-family: monospace;">${sa_esc(l.action)}</span>
                </td>
                <td style="padding: 8px; color: var(--text-main);">${sa_esc(l.target)}</td>
                <td style="padding: 8px; font-size: 11px; font-family: monospace; color: var(--text-muted);">
                  ${sa_esc(l.oldVal)} &rarr; ${sa_esc(l.newVal)}
                </td>
                <td style="padding: 8px; color: var(--text-muted); max-width: 240px; font-size: 11px;">${sa_esc(l.details)}</td>
                <td style="padding: 8px;">
                  <span class="badge badge-success" style="font-size: 10px;">Success</span>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// --------------------------------------------------------------------------
// TAB 11: SYSTEM SETTINGS (UNSLOPPED)
// --------------------------------------------------------------------------
function sa_renderSettingsTab(container) {
  if (typeof S !== "undefined" && S) window.S = S;
  const sa = S.superadmin;
  const gs = sa.globalSettings || {};

  container.innerHTML = `
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
      <!-- System Policy & Settings -->
      <div class="card" style="padding: 20px; border: 1px solid var(--border-subtle);">
        <h3 style="font-size: 14px; font-weight: 600; margin: 0 0 16px 0; color: var(--text-main);">Security and Session Policy</h3>
        <div style="display: flex; flex-direction: column; gap: 14px;">
          <div>
            <label style="font-weight: 500; font-size: 12px; display: block; margin-bottom: 4px; color: var(--text-main);">Session inactivity timeout</label>
            <select class="form-control" id="sa_session_timeout" onchange="sa.globalSettings.sessionTimeoutMinutes = Number(this.value); sa_save();" style="font-size: 12px; height: 32px;">
              <option value="15" ${gs.sessionTimeoutMinutes === 15 ? 'selected' : ''}>15 minutes</option>
              <option value="30" ${gs.sessionTimeoutMinutes === 30 ? 'selected' : ''}>30 minutes</option>
              <option value="60" ${gs.sessionTimeoutMinutes === 60 ? 'selected' : ''}>60 minutes</option>
              <option value="120" ${gs.sessionTimeoutMinutes === 120 ? 'selected' : ''}>2 hours</option>
              <option value="0" ${gs.sessionTimeoutMinutes === 0 ? 'selected' : ''}>Disabled</option>
            </select>
          </div>

          <div>
            <label style="font-weight: 500; font-size: 12px; display: block; margin-bottom: 4px; color: var(--text-main);">Maintenance notice message</label>
            <textarea id="sa_maint_msg" class="form-control" rows="3" style="font-size: 12px;">${sa_esc(gs.maintenanceMessage || '')}</textarea>
            <button class="btn btn-secondary btn-sm" onclick="sa.globalSettings.maintenanceMessage = document.getElementById('sa_maint_msg').value; sa_save();" style="margin-top: 6px; font-weight: 500; font-size: 11px; height: 26px;">Update message</button>
          </div>

          <div style="border-top: 1px solid var(--border-subtle); padding-top: 14px;">
            <div style="font-weight: 500; font-size: 12px; margin-bottom: 8px; color: var(--text-main);">Integrity verification</div>
            <button class="btn btn-secondary" onclick="sa_runIntegrityCheck()" style="width: 100%; font-weight: 500; font-size: 12px; height: 32px;">
              Run permission integrity audit
            </button>
          </div>
        </div>
      </div>

      <!-- Database Backup & State Recovery -->
      <div class="card" style="padding: 20px; border: 1px solid var(--border-subtle);">
        <h3 style="font-size: 14px; font-weight: 600; margin: 0 0 16px 0; color: var(--text-main);">Data State and Recovery</h3>
        <p style="font-size: 12px; color: var(--text-muted); line-height: 1.5; margin-bottom: 16px;">
          Export full database snapshot including student rosters, staff service books, fee receipts and RBAC configuration.
        </p>

        <div style="display: flex; flex-direction: column; gap: 12px;">
          <button class="btn btn-primary" onclick="sa_exportDatabaseBackup()" style="font-weight: 500; font-size: 12px; height: 34px;">
            Download complete database (JSON)
          </button>

          <div style="border: 1px solid var(--border-subtle); border-radius: 6px; padding: 14px; text-align: center; margin-top: 4px;">
            <div style="font-weight: 500; font-size: 12px; margin-bottom: 6px; color: var(--text-main);">Restore database from JSON file</div>
            <input type="file" id="sa_restore_file" accept=".json" onchange="sa_restoreDatabaseBackup(event)" style="font-size: 11px;">
            <small style="display: block; color: var(--text-muted); margin-top: 6px;">Overwrites state with validated backup snapshot</small>
          </div>

          <div style="border-top: 1px solid var(--border-subtle); padding-top: 14px; margin-top: 6px;">
            <button class="btn btn-secondary btn-sm" onclick="sa_factoryResetSuperAdmin()" style="width: 100%; font-weight: 500; font-size: 11px; height: 28px; color: var(--text-muted);">
              Reset Super Admin configuration to defaults
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ==========================================================================
// SUPER ADMIN MODALS & ACTION HANDLERS (UNSLOPPED)
// Deliberate, institutional dialogs. Zero emoji, quiet chrome, 4px grid.
// ==========================================================================

// --------------------------------------------------------------------------
// 1. INDIVIDUAL USER ACCESS MODAL (UNSLOPPED)
// --------------------------------------------------------------------------
function sa_openIndividualPermissionModal(userId) {
  if (typeof S !== "undefined" && S) window.S = S;
  if (!window.S || !S.superadmin) sa_initSuperAdmin();
  const sa = S.superadmin;

  const rel = sa_getRelatedUserIdsAndKeys(userId);
  const acc = rel.acc || sa_resolveAccount(userId);
  const staffMatch = (S.stf || []).find(s => Number(s.id) === Number(userId) || (acc && acc.staffId && Number(s.id) === Number(acc.staffId)) || (rel.staffId && Number(s.id) === Number(rel.staffId)));
  const stuMatch = (S.stu || []).find(s => (acc && acc.studentId && Number(s.id) === Number(acc.studentId)) || Number(userId) === 1000 + Number(s.id));
  const user = acc
    ? { id: acc.id, username: acc.username || String(acc.id), name: acc.name, role: acc.role, dept: acc.dept || (staffMatch ? staffMatch.dept : "School Workspace"), phone: acc.phone || "N/A", staffId: acc.staffId || null, studentId: acc.studentId || null }
    : (staffMatch
        ? { id: 2000 + Number(staffMatch.id), username: typeof getStaffEmpCode === "function" ? getStaffEmpCode(staffMatch) : ("IES-EMP-" + String(staffMatch.id).padStart(3, "0")), staffId: staffMatch.id, name: staffMatch.name, role: typeof determineStaffRole === "function" ? determineStaffRole(staffMatch) : (staffMatch.role || "Teacher"), dept: staffMatch.dept || "Academics", phone: staffMatch.phone || "N/A" }
        : (stuMatch
            ? { id: 1000 + Number(stuMatch.id), username: stuMatch.adm || String(1000 + Number(stuMatch.id)), studentId: stuMatch.id, name: stuMatch.name, role: "Student", dept: "Class " + stuMatch.cls, phone: stuMatch.phone || "N/A" }
            : { id: Number(userId), username: String(userId), name: "User #" + userId, role: "Teacher", dept: "Academics", phone: "N/A" }));

  const ov = sa_resolveUserOverride(sa, user.id, user.role) || {
    userId: user.id,
    staffId: user.staffId || null,
    studentId: user.studentId || null,
    userName: user.name,
    userRole: user.role,
    additionalViews: [],
    additionalFeatures: [],
    restrictedViews: [],
    restrictedClasses: [],
    restrictedStudents: "all",
    temporaryUntil: null,
    customPermissions: {},
    isLocked: false,
    lockReason: ""
  };

  const modules = sa.modules || [];
  const customFeatures = Array.isArray(sa.customFeatures) ? sa.customFeatures : [];
  const roleAllowed = (sa.roles && sa.roles[user.role] && Array.isArray(sa.roles[user.role].allowedViews))
    ? sa.roles[user.role].allowedViews
    : ((window.ROLE_PERMISSIONS && ROLE_PERMISSIONS[user.role] && ROLE_PERMISSIONS[user.role].allowedViews) || []);
  const isProtectedAdmin = user.role === "Admin" || user.role === "SuperAdmin";

  const clsArr = typeof CLS !== "undefined" ? CLS : ["Nursery", "LKG", "UKG", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];
  const classes = clsArr.map(c => ({ id: String(c), name: typeof rom === "function" ? (["Nursery", "LKG", "UKG"].includes(String(c)) ? String(c) : "Class " + rom(c)) : ("Class " + c) }));

  const presetFeatures = [
    { name: "Exam Scheduling", mod: "exm", perms: ["view", "create", "edit", "print"] },
    { name: "Marksheet Printing", mod: "exm", perms: ["view", "print", "download"] },
    { name: "ID Card Generation", alias: "ID Card Management", mod: "prc", perms: ["view", "create", "print"] },
    { name: "Online Certificate Download", mod: "prc", perms: ["view", "download"] },
    { name: "Fee Report & Analytics", alias: "Fee Analytics & Defaulters", mod: "rep", perms: ["view", "export"] },
    { name: "Admission Intake Hub", alias: "Admission Intake Management", mod: "adm", perms: ["view", "create", "print"] }
  ];

  const hasCustomAssignedForUser = customFeatures.some(cf => Array.isArray(cf.assignedUsers) && cf.assignedUsers.some(uid => rel.relatedIds.has(Number(uid))));
  const hasAnyExtra = (ov.additionalFeatures && ov.additionalFeatures.length > 0) ||
    (ov.additionalViews && ov.additionalViews.length > 0) ||
    (ov.restrictedViews && ov.restrictedViews.length > 0) ||
    (ov.restrictedClasses && ov.restrictedClasses.length > 0) ||
    hasCustomAssignedForUser;

  const restrictableMods = modules.filter(m => roleAllowed.includes(m.id) || roleAllowed.includes(m.view));

  const modalHtml = `
    <div class="modal-card" style="max-width: 780px; max-height: 90vh; overflow-y: auto; border: 1px solid var(--border-subtle);">
      <div class="modal-header" style="border-bottom: 1px solid var(--border-subtle); padding: 16px 20px;">
        <div>
          <div class="modal-title" style="font-size: 15px; font-weight: 600; color: var(--text-main);">
            Individual Access Control: ${sa_esc(user.name)}
          </div>
          <small style="color: var(--text-muted); font-size: 12px;">@${sa_esc(user.username)} &middot; ID: ${user.id} &middot; Role: ${sa_esc(user.role)} &middot; Dept: ${sa_esc(user.dept || 'Academics')}</small>
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>

      <div class="modal-body" style="padding: 20px; display: flex; flex-direction: column; gap: 16px;">
        <!-- Role Baseline Summary -->
        <div style="border: 1px solid var(--border-subtle); border-radius: 6px; padding: 10px 14px; background: var(--bg-subtle-panel); font-size: 11.5px; color: var(--text-muted);">
          <b style="color: var(--text-main);">Role Baseline (${sa_esc(user.role)}):</b>
          ${roleAllowed.length > 0 ? roleAllowed.map(v => sa_esc(v)).join(", ") : "None"}
        </div>

        <!-- Account Lock Status -->
        <div style="border: 1px solid var(--border-subtle); border-radius: 6px; padding: 12px 14px; display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
          <div>
            <div style="font-weight: 500; font-size: 13px; color: var(--text-main);">Account access state</div>
            <div style="font-size: 11px; color: var(--text-muted);">Temporarily restrict user from logging into the ERP</div>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <input type="text" id="sa_u_lock_reason" class="form-control form-control-sm" placeholder="Lock reason..." value="${sa_esc(ov.lockReason || '')}" style="width: 200px; font-size: 11px; height: 28px;">
            <label style="display: flex; align-items: center; gap: 6px; cursor: pointer; font-size: 12px; font-weight: 500; color: var(--text-main); margin: 0;">
              <input type="checkbox" id="sa_u_locked" ${ov.isLocked ? 'checked' : ''} style="width: 15px; height: 15px;">
              <span>Lock account</span>
            </label>
          </div>
        </div>

        <!-- Additional Feature Presets -->
        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 6px; display: block; color: var(--text-main);">Delegate additional features</label>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 8px;">
            ${presetFeatures.map(pf => {
              const checked = (ov.additionalFeatures || []).includes(pf.name) || (pf.alias && (ov.additionalFeatures || []).includes(pf.alias));
              return `
                <label style="border: 1px solid var(--border-subtle); border-radius: 6px; padding: 10px; display: flex; align-items: flex-start; gap: 8px; cursor: pointer;">
                  <input type="checkbox" class="sa-u-feature-chk" value="${pf.name}" data-mod="${pf.mod}" ${checked ? 'checked' : ''} style="margin-top: 2px;">
                  <div>
                    <div style="font-weight: 500; font-size: 12px; color: var(--text-main);">${pf.name}</div>
                    <small style="color: var(--text-muted); font-size: 10px; font-family: monospace;">Module: ${pf.mod}</small>
                  </div>
                </label>
              `;
            }).join("")}
          </div>
        </div>

        <!-- Additional Modules Allowed -->
        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 6px; display: block; color: var(--text-main);">Unlocked extra modules (uncheck to stop extra access)</label>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 6px;">
            ${modules.map(m => {
              const checked = (ov.additionalViews || []).includes(m.id) || (ov.additionalViews || []).includes(m.view);
              return `
                <label style="font-size: 12px; display: flex; align-items: center; gap: 6px; cursor: pointer; color: var(--text-main);">
                  <input type="checkbox" class="sa-u-view-chk" value="${m.id}" ${checked ? 'checked' : ''}>
                  <span>${sa_esc(m.name)}</span>
                </label>
              `;
            }).join("")}
          </div>
        </div>

        <!-- Custom Features Affecting This User -->
        ${customFeatures.length > 0 ? `
          <div>
            <label style="font-weight: 500; font-size: 12px; margin-bottom: 6px; display: block; color: var(--text-main);">Custom features affecting this user (uncheck to remove)</label>
            <div style="display: flex; flex-direction: column; gap: 6px;">
              ${customFeatures.map(cf => {
                const userAssigned = Array.isArray(cf.assignedUsers) && cf.assignedUsers.some(uid => rel.relatedIds.has(Number(uid)));
                const roleAssigned = Array.isArray(cf.assignedRoles) && cf.assignedRoles.includes(user.role);
                return `
                  <div style="border: 1px solid var(--border-subtle); border-radius: 6px; padding: 8px 12px; display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
                    <div>
                      <div style="font-weight: 500; font-size: 12px; color: var(--text-main);">${sa_esc(cf.name)} <span class="badge ${cf.status === 'active' ? 'badge-secondary' : 'badge-danger'}" style="font-size: 9px; margin-left: 4px;">${sa_esc(cf.status)}</span></div>
                      <small style="color: var(--text-muted); font-size: 10.5px;">Target: ${sa_esc(cf.targetView)}</small>
                    </div>
                    <div style="display: flex; gap: 12px; align-items: center; font-size: 11.5px;">
                      <label style="display: flex; align-items: center; gap: 5px; cursor: pointer; margin: 0;">
                        <input type="checkbox" class="sa-u-cf-user-chk" value="${sa_esc(cf.id)}" ${userAssigned ? 'checked' : ''}>
                        <span>This user</span>
                      </label>
                      <label style="display: flex; align-items: center; gap: 5px; cursor: pointer; margin: 0;">
                        <input type="checkbox" class="sa-u-cf-role-chk" value="${sa_esc(cf.id)}" data-role="${sa_esc(user.role)}" ${roleAssigned ? 'checked' : ''}>
                        <span>${sa_esc(user.role)} role</span>
                      </label>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        ` : ""}

        <!-- Restrict / Stop Role Modules for This User -->
        ${(!isProtectedAdmin && restrictableMods.length > 0) ? `
          <div>
            <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Restrict / stop role modules for this user</label>
            <small style="color: var(--text-muted); display: block; margin-bottom: 6px; font-size: 11px;">Checked modules below are blocked for this specific user even if enabled for their role</small>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 6px;">
              ${restrictableMods.map(m => {
                const blocked = Array.isArray(ov.restrictedViews) && (ov.restrictedViews.includes(m.id) || ov.restrictedViews.includes(m.view));
                return `
                  <label style="font-size: 12px; display: flex; align-items: center; gap: 6px; cursor: pointer; color: var(--text-main);">
                    <input type="checkbox" class="sa-u-restrict-chk" value="${m.id}" ${blocked ? 'checked' : ''}>
                    <span>Block: ${sa_esc(m.name)}</span>
                  </label>
                `;
              }).join("")}
            </div>
          </div>
        ` : ""}

        <!-- Class Restrictions -->
        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Class restrictions (optional)</label>
          <small style="color: var(--text-muted); display: block; margin-bottom: 6px; font-size: 11px;">Restricts student evaluation and roll view to selected classes only</small>
          <div style="display: flex; flex-wrap: wrap; gap: 6px;">
            ${classes.map(c => {
              const checked = (ov.restrictedClasses || []).includes(String(c.id));
              return `
                <label style="border: 1px solid var(--border-subtle); border-radius: 4px; padding: 4px 10px; font-size: 11px; display: flex; align-items: center; gap: 5px; cursor: pointer; color: var(--text-main);">
                  <input type="checkbox" class="sa-u-class-chk" value="${c.id}" ${checked ? 'checked' : ''}>
                  <span>${sa_esc(c.name)}</span>
                </label>
              `;
            }).join("")}
          </div>
        </div>

        <!-- Expiration Date -->
        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Access expiration (optional)</label>
          <div style="display: flex; gap: 8px; align-items: center;">
            <input type="date" id="sa_u_expiry" class="form-control" style="max-width: 220px; font-size: 12px; height: 32px;" value="${ov.temporaryUntil ? ov.temporaryUntil.split('T')[0] : ''}">
            <button class="btn btn-secondary btn-sm" onclick="document.getElementById('sa_u_expiry').value = '';" style="font-size: 11px; height: 32px;">Clear (Permanent)</button>
          </div>
          <small style="color: var(--text-muted); font-size: 11px; margin-top: 4px; display: block;">Leave blank for permanent delegate access</small>
        </div>
      </div>

      <div class="modal-footer" style="border-top: 1px solid var(--border-subtle); padding: 14px 20px; display: flex; justify-content: space-between; align-items: center; gap: 8px;">
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-secondary" onclick="closeModal()" style="font-size: 12px; height: 32px;">Cancel</button>
          ${hasAnyExtra ? `
            <button class="btn btn-danger" onclick="closeModal(); sa_revokeFeatureAssignment(${user.id});" style="font-size: 12px; height: 32px;">
              Revoke All Extra
            </button>
          ` : ""}
        </div>
        <button class="btn btn-primary" onclick="sa_saveIndividualPermissions(${user.id})" style="font-weight: 500; font-size: 12px; height: 32px; padding: 0 16px;">
          Save access overrides
        </button>
      </div>
    </div>
  `;

  if (typeof showModal === "function") {
    showModal(modalHtml);
  } else {
    const container = document.getElementById("modalContainer");
    if (container) container.innerHTML = `<div class="modal-overlay" onclick="if(event.target===this) closeModal();">${modalHtml}</div>`;
  }
}

function sa_saveIndividualPermissions(userId) {
  if (typeof S !== "undefined" && S) window.S = S;
  const sa = S.superadmin;
  if (!sa.userOverrides) sa.userOverrides = {};

  const isLocked = document.getElementById("sa_u_locked")?.checked || false;
  const lockReason = document.getElementById("sa_u_lock_reason")?.value || "";

  const existingOv = sa_resolveUserOverride(sa, userId);
  const features = [];
  const customPerms = Object.assign({}, (existingOv && existingOv.customPermissions) || {});
  const presetPermMap = {
    "Exam Scheduling": ["view", "create", "edit", "print"],
    "Marksheet Printing": ["view", "print", "download"],
    "ID Card Generation": ["view", "create", "print"],
    "ID Card Management": ["view", "create", "print"],
    "Online Certificate Download": ["view", "download"],
    "Fee Report & Analytics": ["view", "export"],
    "Fee Analytics & Defaulters": ["view", "export"],
    "Admission Intake Management": ["view", "create", "print"],
    "Admission Intake Hub": ["view", "create", "print"]
  };
  document.querySelectorAll(".sa-u-feature-chk:checked").forEach(cb => {
    features.push(cb.value);
    const mod = cb.dataset.mod;
    if (mod && presetPermMap[cb.value]) {
      customPerms[mod] = Array.from(new Set([...(customPerms[mod] || []), ...presetPermMap[cb.value]]));
    }
  });

  const restrictedViews = [];
  document.querySelectorAll(".sa-u-restrict-chk:checked").forEach(cb => {
    if (!restrictedViews.includes(cb.value)) restrictedViews.push(cb.value);
  });

  const views = [];
  document.querySelectorAll(".sa-u-view-chk:checked").forEach(cb => {
    if (!restrictedViews.includes(cb.value) && !views.includes(cb.value)) views.push(cb.value);
  });
  document.querySelectorAll(".sa-u-feature-chk:checked").forEach(cb => {
    const mod = cb.dataset.mod;
    if (mod && !restrictedViews.includes(mod) && !views.includes(mod)) views.push(mod);
  });

  // Prune customPermissions so unchecked or blocked modules do not retain stale write rights
  Object.keys(customPerms).forEach(k => {
    if (!views.includes(k) || restrictedViews.includes(k)) {
      delete customPerms[k];
    }
  });

  const classes = [];
  document.querySelectorAll(".sa-u-class-chk:checked").forEach(cb => classes.push(cb.value));

  const expiryVal = document.getElementById("sa_u_expiry")?.value;
  const temporaryUntil = expiryVal ? new Date(expiryVal + "T23:59:59").toISOString() : null;

  const rel = sa_getRelatedUserIdsAndKeys(userId);
  const acc = rel.acc || sa_resolveAccount(userId);
  const st = (S.stf || []).find(s => Number(s.id) === Number(userId) || (acc && acc.staffId && Number(s.id) === Number(acc.staffId)) || (rel.staffId && Number(s.id) === Number(rel.staffId)));
  const userName = acc ? acc.name : (st ? st.name : "User #" + userId);
  const userRole = acc ? acc.role : (st ? (typeof determineStaffRole === "function" ? determineStaffRole(st) : (st.role || "Teacher")) : "Teacher");
  const targetKey = acc ? acc.id : (rel.canonicalKey || Number(userId));

  // Update customFeatures individual and role assignments cleanly across related IDs
  if (Array.isArray(sa.customFeatures)) {
    document.querySelectorAll(".sa-u-cf-user-chk").forEach(cb => {
      const cf = sa.customFeatures.find(f => f.id === cb.value);
      if (!cf) return;
      cf.assignedUsers = Array.isArray(cf.assignedUsers) ? cf.assignedUsers.filter(uid => !rel.relatedIds.has(Number(uid))) : [];
      if (cb.checked) cf.assignedUsers.push(Number(targetKey));
    });
    document.querySelectorAll(".sa-u-cf-role-chk").forEach(cb => {
      const cf = sa.customFeatures.find(f => f.id === cb.value);
      const rName = cb.dataset.role || userRole;
      if (!cf || !rName) return;
      cf.assignedRoles = Array.isArray(cf.assignedRoles) ? cf.assignedRoles : [];
      if (cb.checked) {
        if (!cf.assignedRoles.includes(rName)) cf.assignedRoles.push(rName);
      } else {
        cf.assignedRoles = cf.assignedRoles.filter(r => r !== rName);
      }
    });
  }

  // Deduplicate sibling override keys before storing under canonical account ID
  rel.relatedKeys.forEach(k => {
    if (String(k) !== String(targetKey) && sa.userOverrides[k]) {
      delete sa.userOverrides[k];
    }
  });

  sa.userOverrides[targetKey] = {
    userId: Number(targetKey),
    staffId: (acc && acc.staffId) || (st ? st.id : null),
    studentId: (acc && acc.studentId) || null,
    userName: userName,
    userRole: userRole,
    additionalViews: views,
    additionalFeatures: features,
    restrictedViews: restrictedViews,
    restrictedClasses: classes,
    restrictedStudents: "all",
    temporaryUntil: temporaryUntil,
    customPermissions: customPerms,
    isLocked: isLocked,
    lockReason: lockReason
  };

  if (acc) {
    const newStatus = isLocked ? "locked" : "active";
    acc.status = newStatus;
    if (Array.isArray(sa.accounts)) {
      sa.accounts.forEach(a => {
        if (a && ((acc.staffId && Number(a.staffId) === Number(acc.staffId)) || (acc.studentId && Number(a.studentId) === Number(acc.studentId)))) {
          a.status = newStatus;
        }
      });
    }
    try {
      fetch("api/auth.php?action=sync_account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(acc)
      }).catch(() => {});
    } catch (e) {}
  }

  sa_logSecurityAction(
    "USER_OVERRIDES_UPDATED",
    `User: ${userName} (ID ${targetKey})`,
    "Previous overrides",
    `Features: ${features.join(", ") || 'None'} | Views: ${views.join(", ") || 'None'} | Blocked: ${restrictedViews.join(", ") || 'None'}`,
    `Classes: ${classes.join(", ") || 'All'} | Expiry: ${temporaryUntil || 'Permanent'} | Locked: ${isLocked}`
  );

  sa_syncRolePermissions();
  closeModal();
  sa_save();
  sa_renderActiveTab();
  if (typeof applyRolePermissions === "function" && window.currentRole) applyRolePermissions(window.currentRole);
  else if (typeof renderRoleSidebar === "function") renderRoleSidebar(window.currentRole);
  showToast("Individual access permissions saved.", "success");
}

function sa_toggleAccountLock(userId, action) {
  if (typeof S !== "undefined" && S) window.S = S;
  const sa = S.superadmin;
  if (!sa.userOverrides) sa.userOverrides = {};

  const rel = sa_getRelatedUserIdsAndKeys(userId);
  const acc = rel.acc || sa_resolveAccount(userId);
  if (acc && (acc.role === "SuperAdmin" || acc.username === "superadmin")) {
    showToast("The Super Administrator account cannot be suspended or locked.", "warning");
    return;
  }

  const targetKey = acc ? acc.id : (rel.canonicalKey || userId);
  let ov = sa_resolveUserOverride(sa, targetKey, acc ? acc.role : null);
  rel.relatedKeys.forEach(k => {
    if (String(k) !== String(targetKey) && sa.userOverrides[k]) {
      delete sa.userOverrides[k];
    }
  });
  if (!ov) {
    sa.userOverrides[targetKey] = {
      userId: Number(targetKey),
      staffId: acc ? (acc.staffId || null) : null,
      studentId: acc ? (acc.studentId || null) : null,
      userName: acc ? acc.name : ("User #" + targetKey),
      userRole: acc ? acc.role : "Staff",
      additionalViews: [],
      additionalFeatures: [],
      restrictedViews: [],
      restrictedClasses: [],
      temporaryUntil: null,
      customPermissions: {},
      isLocked: false,
      lockReason: ""
    };
    ov = sa.userOverrides[targetKey];
  } else {
    ov.userId = Number(targetKey);
    sa.userOverrides[targetKey] = ov;
  }

  const willLock = action !== undefined
    ? action === "locked"
    : !(ov.isLocked || (acc && (acc.status === "locked" || acc.status === "disabled")));

  ov.isLocked = willLock;
  ov.lockReason = willLock ? "Locked by administrator" : "";
  if (acc) {
    const newStatus = willLock ? "locked" : "active";
    acc.status = newStatus;
    if (Array.isArray(sa.accounts)) {
      sa.accounts.forEach(a => {
        if (a && ((acc.staffId && Number(a.staffId) === Number(acc.staffId)) || (acc.studentId && Number(a.studentId) === Number(acc.studentId)))) {
          a.status = newStatus;
        }
      });
    }
    try {
      fetch("api/auth.php?action=sync_account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(acc)
      }).catch(() => {});
    } catch (e) {}
  }

  sa_logSecurityAction(
    willLock ? "ACCOUNT_LOCKED" : "ACCOUNT_UNLOCKED",
    acc ? `User: ${acc.username} (${acc.name})` : `User ID ${targetKey}`,
    willLock ? "Active" : "Locked",
    willLock ? "Locked" : "Active",
    willLock ? "Account temporarily locked" : "Account reactivated"
  );

  sa_save();
  sa_renderActiveTab();
  showToast(`${acc ? sa_esc(acc.username) : "User #" + targetKey} ${willLock ? "locked" : "unlocked"}.`, willLock ? "warning" : "success");
}

// --------------------------------------------------------------------------
// 2. CREATE / CLONE ROLE MODAL (UNSLOPPED)
// --------------------------------------------------------------------------
function sa_openCreateRoleModal(cloneFromId = null) {
  const sa = S.superadmin;
  const roles = Object.values(sa.roles || {});
  const baseRole = cloneFromId ? sa.roles[cloneFromId] : null;

  const modalHtml = `
    <div class="modal-card" style="max-width: 580px; border: 1px solid var(--border-subtle);">
      <div class="modal-header" style="border-bottom: 1px solid var(--border-subtle); padding: 16px 20px;">
        <div class="modal-title" style="font-size: 15px; font-weight: 600; color: var(--text-main);">
          ${cloneFromId ? 'Clone Role: ' + sa_esc(baseRole.name) : 'Create Custom Role'}
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>

      <div class="modal-body" style="padding: 20px; display: flex; flex-direction: column; gap: 14px;">
        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Role name *</label>
          <input type="text" id="sa_new_role_name" class="form-control" placeholder="e.g. Examination Incharge" value="${cloneFromId ? sa_esc(baseRole.name) + ' (Copy)' : ''}" style="font-size: 12px; height: 32px;">
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <div>
            <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Role code *</label>
            <input type="text" id="sa_new_role_code" class="form-control" placeholder="e.g. EXAM_INCHARGE" value="${cloneFromId ? sa_esc(baseRole.code) + '_COPY' : ''}" style="font-size: 12px; height: 32px;">
          </div>
          <div>
            <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Department *</label>
            <select id="sa_new_role_dept" class="form-control" style="font-size: 12px; height: 32px;">
              <option value="Academics">Academics</option>
              <option value="Administration">Administration</option>
              <option value="Finance">Finance</option>
              <option value="Sports & Physical">Sports and Physical</option>
              <option value="Library & Resource">Library and Resource</option>
            </select>
          </div>
        </div>

        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Clone permissions from</label>
          <select id="sa_new_role_clone" class="form-control" style="font-size: 12px; height: 32px;">
            ${roles.map(r => `<option value="${r.id}" ${cloneFromId === r.id ? 'selected' : (r.id === 'Teacher' ? 'selected' : '')}>${sa_esc(r.name)}</option>`).join("")}
          </select>
        </div>

        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Role description</label>
          <textarea id="sa_new_role_desc" class="form-control" rows="2" placeholder="Responsibilities and scope..." style="font-size: 12px;">${cloneFromId ? sa_esc(baseRole.desc) : ''}</textarea>
        </div>
      </div>

      <div class="modal-footer" style="border-top: 1px solid var(--border-subtle); padding: 14px 20px; display: flex; justify-content: space-between; align-items: center;">
        <button class="btn btn-secondary" onclick="closeModal()" style="font-size: 12px; height: 32px;">Cancel</button>
        <button class="btn btn-primary" onclick="sa_saveCreateRole()" style="font-weight: 500; font-size: 12px; height: 32px; padding: 0 16px;">
          Register role
        </button>
      </div>
    </div>
  `;

  if (typeof showModal === "function") {
    showModal(modalHtml);
  } else {
    const container = document.getElementById("modalContainer");
    if (container) container.innerHTML = `<div class="modal-overlay" onclick="if(event.target===this) closeModal();">${modalHtml}</div>`;
  }
}

function sa_openCloneRoleModal(roleId) {
  sa_openCreateRoleModal(roleId);
}

function sa_saveCreateRole() {
  const name = document.getElementById("sa_new_role_name")?.value.trim();
  const code = document.getElementById("sa_new_role_code")?.value.trim().toUpperCase();
  const dept = document.getElementById("sa_new_role_dept")?.value;
  const cloneFrom = document.getElementById("sa_new_role_clone")?.value;
  const desc = document.getElementById("sa_new_role_desc")?.value.trim();

  if (!name || !code) {
    showToast("Please enter a role name and code.", "warning");
    return;
  }

  const roleId = "Custom_" + code.replace(/[^A-Z0-9_]/g, "");
  const sa = S.superadmin;
  if (sa.roles[roleId]) {
    showToast("A role with this code already exists.", "warning");
    return;
  }

  const sourceRole = sa.roles[cloneFrom] || sa.roles.Teacher;
  const newRole = {
    id: roleId,
    name: name,
    code: code,
    dept: dept,
    badge: name,
    badgeClass: "badge-secondary",
    isSystem: false,
    isCustom: true,
    status: "active",
    desc: desc || ("Custom role: " + name),
    allowedViews: [...(sourceRole.allowedViews || ["dash"])],
    defaultView: sourceRole.defaultView || "dash"
  };

  sa.roles[roleId] = newRole;

  if (sa.permissionsMatrix) {
    Object.keys(sa.permissionsMatrix).forEach(modId => {
      if (sa.permissionsMatrix[modId][cloneFrom]) {
        sa.permissionsMatrix[modId][roleId] = [...sa.permissionsMatrix[modId][cloneFrom]];
      } else {
        sa.permissionsMatrix[modId][roleId] = ["view"];
      }
    });
  }

  sa_logSecurityAction(
    "CUSTOM_ROLE_CREATED",
    `Role: ${name} (${code})`,
    "None",
    `Cloned from ${sourceRole.name}`,
    `Custom role registered under ${dept}.`
  );

  sa_syncRolePermissions();
  closeModal();
  sa_save();
  sa_renderActiveTab();
  if (typeof sa_renderQuickRoleChips === "function") sa_renderQuickRoleChips();
  if (typeof applyRolePermissions === "function" && window.currentRole) applyRolePermissions(window.currentRole);
  showToast(`Custom role "${sa_esc(name)}" created.`, "success");
}

function sa_deleteCustomRole(roleId) {
  sa_deleteRoleSafe(roleId);
}

// --------------------------------------------------------------------------
// 3. MATRIX CONTROLS (UNSLOPPED)
// --------------------------------------------------------------------------
function sa_setMatrixPreset(presetType) {
  const table = document.getElementById("sa_matrix_table");
  if (!table) return;

  table.querySelectorAll(".sa-perm-chk").forEach(chk => {
    const perm = chk.dataset.perm;
    if (presetType === "all") {
      chk.checked = true;
    } else if (presetType === "none") {
      chk.checked = false;
    } else if (presetType === "readonly") {
      chk.checked = ["view", "print", "download"].includes(perm);
    } else if (presetType === "operator") {
      chk.checked = ["view", "create", "edit", "print", "download"].includes(perm);
    } else if (presetType === "manager") {
      chk.checked = ["view", "create", "edit", "approve", "print", "download", "export", "manage"].includes(perm);
    }
  });
}

function sa_saveMatrixChanges() {
  const sa = S.superadmin;
  const roleId = sa_matrixFilterRole;
  if (!sa.permissionsMatrix) sa.permissionsMatrix = {};

  const table = document.getElementById("sa_matrix_table");
  if (!table) return;

  let changesCount = 0;
  const roleObj = sa.roles && sa.roles[roleId];
  table.querySelectorAll("tbody tr[data-module]").forEach(tr => {
    const modId = tr.dataset.module;
    if (!sa.permissionsMatrix[modId]) sa.permissionsMatrix[modId] = {};

    const checkedPerms = [];
    tr.querySelectorAll(".sa-perm-chk:checked").forEach(chk => {
      checkedPerms.push(chk.dataset.perm);
    });

    sa.permissionsMatrix[modId][roleId] = checkedPerms;
    if (roleObj && Array.isArray(roleObj.allowedViews)) {
      const hasView = checkedPerms.includes("view");
      if (hasView && !roleObj.allowedViews.includes(modId)) {
        roleObj.allowedViews.push(modId);
      } else if (!hasView && roleId !== "SuperAdmin" && roleId !== "Admin") {
        roleObj.allowedViews = roleObj.allowedViews.filter(v => v !== modId);
      }
    }
    changesCount++;
  });

  sa_syncRolePermissions();
  sa_logSecurityAction(
    "PERMISSION_MATRIX_UPDATED",
    `Role: ${roleId}`,
    "Previous matrix",
    "Updated matrix",
    `Configured permissions across ${changesCount} modules for ${roleId}.`
  );

  sa_save();
  if (typeof applyRolePermissions === "function" && window.currentRole) applyRolePermissions(window.currentRole);
  showToast(`Permission matrix for ${sa_esc(roleId)} saved and applied.`, "success");
}

// --------------------------------------------------------------------------
// 4. ASSIGN FEATURE MODAL (UNSLOPPED)
// --------------------------------------------------------------------------
function sa_openAssignFeatureModal(prefilledUserId = null) {
  const sa = S.superadmin;
  const staffAccounts = sa_getSystemAccounts().filter(a => !["SuperAdmin", "Student", "Parent"].includes(a.role));
  const clsArr = typeof CLS !== "undefined" ? CLS : ["Nursery", "LKG", "UKG", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];
  const classes = clsArr.map(c => ({ id: String(c), name: typeof rom === "function" ? (["Nursery", "LKG", "UKG"].includes(String(c)) ? String(c) : "Class " + rom(c)) : ("Class " + c) }));

  const modalHtml = `
    <div class="modal-card" style="max-width: 600px; border: 1px solid var(--border-subtle);">
      <div class="modal-header" style="border-bottom: 1px solid var(--border-subtle); padding: 16px 20px;">
        <div class="modal-title" style="font-size: 15px; font-weight: 600; color: var(--text-main);">
          Assign Additional Feature
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>

      <div class="modal-body" style="padding: 20px; display: flex; flex-direction: column; gap: 14px;">
        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Faculty or staff member *</label>
          <select id="sa_af_user" class="form-control" style="font-size: 12px; height: 32px;">
            ${staffAccounts.map(s => `<option value="${s.id}" ${Number(prefilledUserId) === Number(s.id) ? 'selected' : ''}>${sa_esc(s.name)} (${sa_esc(s.role)} &middot; ${sa_esc(s.username)})</option>`).join("")}
          </select>
        </div>

        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Feature to grant *</label>
          <select id="sa_af_feature" class="form-control" style="font-size: 12px; height: 32px;">
            <option value="Exam Scheduling">Exam Scheduling (Examinations)</option>
            <option value="Marksheet Printing">Marksheet Printing (Examinations &amp; Print)</option>
            <option value="ID Card Management">ID Card Management (Print Centre)</option>
            <option value="Fee Analytics & Defaulters">Fee Analytics and Defaulters (Finance)</option>
            <option value="Online Certificate Download">Online Certificate Download (Print Centre)</option>
            <option value="Admission Intake Management">Admission Intake Management (Admissions)</option>
          </select>
        </div>

        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Class restrictions (optional)</label>
          <small style="color: var(--text-muted); display: block; margin-bottom: 6px; font-size: 11px;">Restricts feature operation to selected classes only</small>
          <div style="display: flex; flex-wrap: wrap; gap: 6px;">
            ${classes.map(c => `
              <label style="font-size: 11px; display: flex; align-items: center; gap: 4px; border: 1px solid var(--border-subtle); padding: 4px 8px; border-radius: 4px; cursor: pointer; color: var(--text-main);">
                <input type="checkbox" class="sa-af-class-chk" value="${c.id}">
                <span>${sa_esc(c.name)}</span>
              </label>
            `).join("")}
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <div>
            <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Access expiration</label>
            <input type="date" id="sa_af_expiry" class="form-control" style="font-size: 12px; height: 32px;">
            <small style="color: var(--text-muted); font-size: 11px;">Leave empty for permanent</small>
          </div>
          <div>
            <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Justification note</label>
            <input type="text" id="sa_af_reason" class="form-control" placeholder="e.g. Annual exam coordinator" style="font-size: 12px; height: 32px;">
          </div>
        </div>
      </div>

      <div class="modal-footer" style="border-top: 1px solid var(--border-subtle); padding: 14px 20px; display: flex; justify-content: space-between; align-items: center;">
        <button class="btn btn-secondary" onclick="closeModal()" style="font-size: 12px; height: 32px;">Cancel</button>
        <button class="btn btn-primary" onclick="sa_saveFeatureAssignment()" style="font-weight: 500; font-size: 12px; height: 32px; padding: 0 16px;">
          Assign feature
        </button>
      </div>
    </div>
  `;

  if (typeof showModal === "function") {
    showModal(modalHtml);
  } else {
    const container = document.getElementById("modalContainer");
    if (container) container.innerHTML = `<div class="modal-overlay" onclick="if(event.target===this) closeModal();">${modalHtml}</div>`;
  }
}

function sa_saveFeatureAssignment() {
  const userId = Number(document.getElementById("sa_af_user")?.value);
  const featureName = document.getElementById("sa_af_feature")?.value;
  const expiryVal = document.getElementById("sa_af_expiry")?.value;
  const reason = document.getElementById("sa_af_reason")?.value.trim() || "Assigned by administrator";

  const classes = [];
  document.querySelectorAll(".sa-af-class-chk:checked").forEach(cb => classes.push(cb.value));

  const modMap = {
    "Exam Scheduling": ["exm"],
    "Marksheet Printing": ["exm", "prc"],
    "ID Card Management": ["prc"],
    "Fee Analytics & Defaulters": ["fee", "rep"],
    "Online Certificate Download": ["prc"],
    "Admission Intake Management": ["adm"]
  };

  const sa = S.superadmin;
  if (!sa.userOverrides) sa.userOverrides = {};

  const rel = sa_getRelatedUserIdsAndKeys(userId);
  const acc = rel.acc || sa_resolveAccount(userId);
  const st = (S.stf || []).find(s => Number(s.id) === Number(userId) || (acc && acc.staffId && Number(s.id) === Number(acc.staffId)) || (rel.staffId && Number(s.id) === Number(rel.staffId)));
  const targetKey = acc ? acc.id : (rel.canonicalKey || userId);
  const userName = acc ? acc.name : (st ? st.name : "User #" + userId);
  const userRole = acc ? acc.role : (st ? (typeof determineStaffRole === "function" ? determineStaffRole(st) : (st.role || "Teacher")) : "Teacher");

  let ov = sa_resolveUserOverride(sa, targetKey, userRole);
  rel.relatedKeys.forEach(k => {
    if (String(k) !== String(targetKey) && sa.userOverrides[k]) {
      delete sa.userOverrides[k];
    }
  });

  if (!ov) {
    ov = {
      userId: Number(targetKey),
      staffId: (acc && acc.staffId) || (st ? st.id : null),
      studentId: (acc && acc.studentId) || null,
      userName: userName,
      userRole: userRole,
      additionalViews: [],
      additionalFeatures: [],
      restrictedViews: [],
      restrictedClasses: [],
      temporaryUntil: null,
      customPermissions: {},
      isLocked: false,
      lockReason: ""
    };
  } else {
    ov.userId = Number(targetKey);
    ov.staffId = ov.staffId || (acc && acc.staffId) || (st ? st.id : null);
    ov.restrictedViews = Array.isArray(ov.restrictedViews) ? ov.restrictedViews : [];
  }
  sa.userOverrides[targetKey] = ov;

  if (!ov.additionalFeatures.includes(featureName)) {
    ov.additionalFeatures.push(featureName);
  }

  const extraMods = modMap[featureName] || [];
  extraMods.forEach(m => {
    if (!ov.additionalViews.includes(m)) ov.additionalViews.push(m);
    ov.restrictedViews = ov.restrictedViews.filter(rv => rv !== m);
  });

  if (classes.length > 0) ov.restrictedClasses = classes;
  if (expiryVal) ov.temporaryUntil = new Date(expiryVal + "T23:59:59").toISOString();

  sa_logSecurityAction(
    "FEATURE_ASSIGNED",
    `User: ${userName} (ID ${targetKey})`,
    "Default role",
    `+${featureName}`,
    `Assigned ${featureName}. Reason: ${reason}`
  );

  closeModal();
  sa_save();
  sa_renderActiveTab();
  if (typeof applyRolePermissions === "function" && window.currentRole) applyRolePermissions(window.currentRole);
  else if (typeof renderRoleSidebar === "function") renderRoleSidebar(window.currentRole);
  showToast(`Feature "${sa_esc(featureName)}" assigned.`, "success");
}

function sa_revokeFeatureAssignment(userId) {
  const sa = S.superadmin;
  if (!sa) return;
  const rel = sa_getRelatedUserIdsAndKeys(userId);
  const acc = rel.acc || sa_resolveAccount(userId);
  const ov = sa_resolveUserOverride(sa, userId, acc ? acc.role : null);
  const displayName = (ov && ov.userName) || (acc && acc.name) || ("User #" + userId);

  openConfirmModal({
    title: "Revoke Extra Access",
    message: `Revoke all additional features, unlocked modules and user overrides for ${displayName}?`,
    confirmLabel: "Revoke",
    confirmClass: "btn-danger"
  }, () => {
    const oldFeatures = ov && Array.isArray(ov.additionalFeatures) ? [...ov.additionalFeatures] : [];
    const oldViews = ov && Array.isArray(ov.additionalViews) ? [...ov.additionalViews] : [];

    if (sa.userOverrides) {
      if (ov) {
        const canonicalKey = acc ? acc.id : (rel.canonicalKey || ov.userId || userId);
        ov.userId = Number(canonicalKey);
        ov.additionalFeatures = [];
        ov.additionalViews = [];
        ov.restrictedViews = [];
        ov.restrictedClasses = [];
        ov.temporaryUntil = null;
        ov.customPermissions = {};
        sa.userOverrides[canonicalKey] = ov;
        rel.relatedKeys.forEach(k => {
          if (String(k) !== String(canonicalKey) && sa.userOverrides[k]) {
            delete sa.userOverrides[k];
          }
        });
        if (!ov.isLocked) {
          delete sa.userOverrides[canonicalKey];
        }
      } else {
        rel.relatedKeys.forEach(k => {
          if (sa.userOverrides[k]) delete sa.userOverrides[k];
        });
      }
    }

    if (Array.isArray(sa.customFeatures)) {
      sa.customFeatures.forEach(cf => {
        if (Array.isArray(cf.assignedUsers)) {
          cf.assignedUsers = cf.assignedUsers.filter(uid => !rel.relatedIds.has(Number(uid)));
        }
      });
    }

    sa_logSecurityAction(
      "FEATURE_REVOKED",
      `User: ${displayName} (ID ${userId})`,
      [...oldFeatures, ...oldViews].join(", ") || "Overrides",
      "Default Role Scope",
      "Additional features and individual overrides revoked."
    );

    sa_syncRolePermissions();
    sa_save();
    sa_renderActiveTab();
    if (typeof applyRolePermissions === "function" && window.currentRole) applyRolePermissions(window.currentRole);
    else if (typeof renderRoleSidebar === "function") renderRoleSidebar(window.currentRole);
    showToast(`Extra access revoked for ${sa_esc(displayName)}.`, "info");
  });
}

// --------------------------------------------------------------------------
// 5. CUSTOM FEATURE BUILDER MODAL (UNSLOPPED)
// --------------------------------------------------------------------------
function sa_openCustomFeatureModal(editFeatureId = null) {
  const sa = S.superadmin;
  const cf = editFeatureId ? (sa.customFeatures || []).find(f => f.id === editFeatureId) : null;
  const roles = Object.keys(sa.roles || {});
  const modules = sa.modules || [];
  const allAccounts = typeof sa_getSystemAccounts === "function" ? sa_getSystemAccounts() : [];
  const staffAccounts = allAccounts.filter(a => !["SuperAdmin", "Student", "Parent"].includes(a.role));
  const assignedUsersSet = new Set((cf && Array.isArray(cf.assignedUsers) ? cf.assignedUsers : []).map(n => Number(n)));

  const modalHtml = `
    <div class="modal-card" style="max-width: 640px; max-height: 90vh; overflow-y: auto; border: 1px solid var(--border-subtle);">
      <div class="modal-header" style="border-bottom: 1px solid var(--border-subtle); padding: 16px 20px;">
        <div class="modal-title" style="font-size: 15px; font-weight: 600; color: var(--text-main);">
          ${cf ? 'Edit Custom Feature' : 'Build Custom Feature'}
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>

      <div class="modal-body" style="padding: 20px; display: flex; flex-direction: column; gap: 14px;">
        <div style="display: flex; justify-content: space-between; align-items: flex-end; gap: 12px;">
          <div style="flex: 1;">
            <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Feature name *</label>
            <input type="text" id="sa_cf_name" class="form-control" placeholder="e.g. Olympiad Portal" value="${cf ? sa_esc(cf.name) : ''}" style="font-size: 12px; height: 32px;">
          </div>
          <label style="font-size: 12px; display: flex; align-items: center; gap: 6px; padding-bottom: 6px; cursor: pointer; color: var(--text-main); white-space: nowrap;">
            <input type="checkbox" id="sa_cf_active" ${!cf || cf.status === 'active' ? 'checked' : ''}>
            <span>Active</span>
          </label>
        </div>

        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Description</label>
          <textarea id="sa_cf_desc" class="form-control" rows="2" placeholder="Operational purpose..." style="font-size: 12px;">${cf ? sa_esc(cf.desc) : ''}</textarea>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <div>
            <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Category</label>
            <select id="sa_cf_cat" class="form-control" style="font-size: 12px; height: 32px;">
              <option value="Academic Management" ${cf && cf.cat === 'Academic Management' ? 'selected' : ''}>Academic Management</option>
              <option value="Administration" ${cf && cf.cat === 'Administration' ? 'selected' : ''}>Administration</option>
              <option value="Finance" ${cf && cf.cat === 'Finance' ? 'selected' : ''}>Finance</option>
              <option value="Communication" ${cf && cf.cat === 'Communication' ? 'selected' : ''}>Communication</option>
              <option value="System Management" ${cf && cf.cat === 'System Management' ? 'selected' : ''}>System Management</option>
            </select>
          </div>
          <div>
            <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Target view</label>
            <select id="sa_cf_view" class="form-control" style="font-size: 12px; height: 32px;">
              ${modules.map(m => `<option value="${m.id}" ${cf && cf.targetView === m.id ? 'selected' : ''}>${sa_esc(m.name)}</option>`).join("")}
            </select>
          </div>
        </div>

        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Assigned roles</label>
          <div style="display: flex; flex-wrap: wrap; gap: 6px;">
            ${roles.map(r => `
              <label style="font-size: 11px; display: flex; align-items: center; gap: 4px; border: 1px solid var(--border-subtle); padding: 4px 8px; border-radius: 4px; cursor: pointer; color: var(--text-main);">
                <input type="checkbox" class="sa-cf-role-chk" value="${r}" ${cf && cf.assignedRoles && cf.assignedRoles.includes(r) ? 'checked' : ''}>
                <span>${sa_esc(r)}</span>
              </label>
            `).join("")}
          </div>
        </div>

        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Assigned individual users (optional)</label>
          <div style="max-height: 130px; overflow-y: auto; border: 1px solid var(--border-subtle); border-radius: 6px; padding: 8px; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 6px;">
            ${staffAccounts.map(s => {
              const relS = sa_getRelatedUserIdsAndKeys(s.id);
              const isChecked = Array.from(relS.relatedIds).some(idNum => assignedUsersSet.has(idNum));
              return `
                <label style="font-size: 11px; display: flex; align-items: center; gap: 5px; cursor: pointer; color: var(--text-main);">
                  <input type="checkbox" class="sa-cf-user-chk" value="${s.id}" ${isChecked ? 'checked' : ''}>
                  <span>${sa_esc(s.name)} (${sa_esc(s.role)})</span>
                </label>
              `;
            }).join("")}
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <div>
            <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Visibility</label>
            <select id="sa_cf_vis" class="form-control" style="font-size: 12px; height: 32px;">
              <option value="both" ${cf && cf.visibility === 'both' ? 'selected' : ''}>Sidebar and dashboard</option>
              <option value="sidebar" ${cf && cf.visibility === 'sidebar' ? 'selected' : ''}>Sidebar only</option>
              <option value="dash" ${cf && cf.visibility === 'dash' ? 'selected' : ''}>Dashboard only</option>
            </select>
          </div>
          <div>
            <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Expiration (optional)</label>
            <input type="date" id="sa_cf_expiry" class="form-control" value="${cf && cf.expiresAt ? cf.expiresAt : ''}" style="font-size: 12px; height: 32px;">
          </div>
        </div>
      </div>

      <div class="modal-footer" style="border-top: 1px solid var(--border-subtle); padding: 14px 20px; display: flex; justify-content: space-between; align-items: center;">
        <button class="btn btn-secondary" onclick="closeModal()" style="font-size: 12px; height: 32px;">Cancel</button>
        <button class="btn btn-primary" onclick="sa_saveCustomFeature('${editFeatureId || ''}')" style="font-weight: 500; font-size: 12px; height: 32px; padding: 0 16px;">
          Save feature
        </button>
      </div>
    </div>
  `;

  if (typeof showModal === "function") {
    showModal(modalHtml);
  } else {
    const container = document.getElementById("modalContainer");
    if (container) container.innerHTML = `<div class="modal-overlay" onclick="if(event.target===this) closeModal();">${modalHtml}</div>`;
  }
}

function sa_saveCustomFeature(editFeatureId) {
  const name = document.getElementById("sa_cf_name")?.value.trim();
  const desc = document.getElementById("sa_cf_desc")?.value.trim();
  const cat = document.getElementById("sa_cf_cat")?.value;
  const targetView = document.getElementById("sa_cf_view")?.value;
  const visibility = document.getElementById("sa_cf_vis")?.value;
  const expiryVal = document.getElementById("sa_cf_expiry")?.value || null;
  const isActive = document.getElementById("sa_cf_active")?.checked !== false;

  if (!name) {
    showToast("Please enter a feature name.", "warning");
    return;
  }

  const assignedRoles = [];
  document.querySelectorAll(".sa-cf-role-chk:checked").forEach(cb => assignedRoles.push(cb.value));

  const assignedUsers = [];
  document.querySelectorAll(".sa-cf-user-chk:checked").forEach(cb => {
    const n = Number(cb.value);
    if (!Number.isNaN(n) && !assignedUsers.includes(n)) assignedUsers.push(n);
  });

  const sa = S.superadmin;
  if (!sa.customFeatures) sa.customFeatures = [];

  if (editFeatureId) {
    const idx = sa.customFeatures.findIndex(f => f.id === editFeatureId);
    if (idx !== -1) {
      sa.customFeatures[idx] = {
        ...sa.customFeatures[idx],
        name,
        icon: sa.customFeatures[idx].icon || "",
        desc,
        cat,
        targetView,
        visibility,
        expiresAt: expiryVal,
        assignedRoles,
        assignedUsers,
        status: isActive ? "active" : "disabled"
      };
    }
  } else {
    const newId = "cf_" + Date.now();
    sa.customFeatures.push({
      id: newId,
      name, icon: "", desc, cat, targetView, visibility,
      assignedRoles,
      assignedUsers,
      permissions: ["view", "create", "print"],
      status: isActive ? "active" : "disabled",
      expiresAt: expiryVal,
      dependencies: [targetView]
    });
  }

  sa_logSecurityAction(
    editFeatureId ? "CUSTOM_FEATURE_UPDATED" : "CUSTOM_FEATURE_CREATED",
    `Feature: ${name}`,
    editFeatureId || "New",
    targetView,
    `Custom feature configured under ${cat} (${isActive ? 'active' : 'disabled'}).`
  );

  closeModal();
  sa_save();
  sa_renderActiveTab();
  if (typeof applyRolePermissions === "function" && window.currentRole) applyRolePermissions(window.currentRole);
  else if (typeof renderRoleSidebar === "function") renderRoleSidebar(window.currentRole);
  showToast(`Custom feature "${sa_esc(name)}" saved.`, "success");
}

function sa_toggleCustomFeatureStatus(featureId) {
  const sa = S.superadmin;
  const cf = (sa.customFeatures || []).find(f => f.id === featureId);
  if (!cf) return;
  const nextStatus = cf.status === "active" ? "disabled" : "active";
  cf.status = nextStatus;
  sa_logSecurityAction(
    nextStatus === "active" ? "CUSTOM_FEATURE_ENABLED" : "CUSTOM_FEATURE_DISABLED",
    `Feature: ${cf.name}`,
    nextStatus === "active" ? "disabled" : "active",
    nextStatus,
    `Custom feature status changed to ${nextStatus}.`
  );
  sa_save();
  sa_renderActiveTab();
  if (typeof applyRolePermissions === "function" && window.currentRole) applyRolePermissions(window.currentRole);
  else if (typeof renderRoleSidebar === "function") renderRoleSidebar(window.currentRole);
  showToast(`Custom feature "${sa_esc(cf.name)}" ${nextStatus === "active" ? "enabled" : "disabled"}.`, "info");
}

function sa_deleteCustomFeature(featureId) {
  const sa = S.superadmin;
  const cf = (sa.customFeatures || []).find(f => f.id === featureId);
  if (!cf) return;

  openConfirmModal({
    title: "Delete Custom Feature",
    message: `Delete custom feature "${cf.name}"?`,
    confirmLabel: "Delete",
    confirmClass: "btn-danger"
  }, () => {
    sa.customFeatures = sa.customFeatures.filter(f => f.id !== featureId);
    sa_logSecurityAction("CUSTOM_FEATURE_DELETED", `Feature: ${cf.name}`, featureId, "Deleted", "Feature removed.");
    sa_save();
    sa_renderActiveTab();
    if (typeof applyRolePermissions === "function" && window.currentRole) applyRolePermissions(window.currentRole);
    else if (typeof renderRoleSidebar === "function") renderRoleSidebar(window.currentRole);
    showToast(`Custom feature "${sa_esc(cf.name)}" deleted.`, "info");
  });
}

// --------------------------------------------------------------------------
// 6. ACCESS REQUEST WORKFLOW (UNSLOPPED)
// --------------------------------------------------------------------------
function sa_openApproveRequestModal(reqId) {
  const sa = S.superadmin;
  const req = (sa.accessRequests || []).find(r => r.id === reqId);
  if (!req) return;

  const clsArr = typeof CLS !== "undefined" ? CLS : ["Nursery", "LKG", "UKG", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];
  const classes = clsArr.map(c => ({ id: String(c), name: typeof rom === "function" ? (["Nursery", "LKG", "UKG"].includes(String(c)) ? String(c) : "Class " + rom(c)) : ("Class " + c) }));

  const modalHtml = `
    <div class="modal-card" style="max-width: 540px; border: 1px solid var(--border-subtle);">
      <div class="modal-header" style="border-bottom: 1px solid var(--border-subtle); padding: 16px 20px;">
        <div class="modal-title" style="font-size: 15px; font-weight: 600; color: var(--text-main);">
          Approve Access: ${sa_esc(req.id)}
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>

      <div class="modal-body" style="padding: 20px; display: flex; flex-direction: column; gap: 14px;">
        <div style="padding: 10px 12px; border-radius: 6px; border: 1px solid var(--border-subtle); font-size: 12px;">
          <div><b>Requester:</b> ${sa_esc(req.userName)} (${sa_esc(req.userRole)})</div>
          <div><b>Requested module:</b> ${sa_esc(req.requestedModuleName || req.requestedModule)}</div>
          <div style="margin-top: 2px; color: var(--text-muted);"><b>Reason:</b> "${sa_esc(req.reason)}"</div>
        </div>

        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Granted privileges</label>
          <div style="display: flex; flex-wrap: wrap; gap: 8px;">
            <label style="font-size: 12px; display: flex; align-items: center; gap: 4px;"><input type="checkbox" id="sa_ap_view" checked disabled> View</label>
            <label style="font-size: 12px; display: flex; align-items: center; gap: 4px;"><input type="checkbox" id="sa_ap_create" checked> Create</label>
            <label style="font-size: 12px; display: flex; align-items: center; gap: 4px;"><input type="checkbox" id="sa_ap_edit" checked> Edit</label>
            <label style="font-size: 12px; display: flex; align-items: center; gap: 4px;"><input type="checkbox" id="sa_ap_print" checked> Print</label>
            <label style="font-size: 12px; display: flex; align-items: center; gap: 4px;"><input type="checkbox" id="sa_ap_download" checked> Download</label>
          </div>
        </div>

        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Duration</label>
          <select id="sa_ap_duration" class="form-control" style="font-size: 12px; height: 32px;">
            <option value="7_days">7 days</option>
            <option value="14_days">14 days</option>
            <option value="30_days" selected>30 days</option>
            <option value="session">Current academic session</option>
            <option value="permanent">Permanent</option>
          </select>
        </div>

        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Class restrictions (optional)</label>
          <div style="display: flex; flex-wrap: wrap; gap: 6px;">
            ${classes.map(c => `
              <label style="font-size: 11px; display: flex; align-items: center; gap: 4px; border: 1px solid var(--border-subtle); padding: 4px 8px; border-radius: 4px; cursor: pointer; color: var(--text-main);">
                <input type="checkbox" class="sa-ap-class-chk" value="${c.id}">
                <span>${sa_esc(c.name)}</span>
              </label>
            `).join("")}
          </div>
        </div>

        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Reviewer note</label>
          <input type="text" id="sa_ap_note" class="form-control" placeholder="Optional approval note..." style="font-size: 12px; height: 32px;">
        </div>
      </div>

      <div class="modal-footer" style="border-top: 1px solid var(--border-subtle); padding: 14px 20px; display: flex; justify-content: space-between; align-items: center;">
        <button class="btn btn-secondary" onclick="closeModal()" style="font-size: 12px; height: 32px;">Cancel</button>
        <button class="btn btn-primary" onclick="sa_submitApproveRequest('${reqId}')" style="font-weight: 500; font-size: 12px; height: 32px; padding: 0 16px;">
          Confirm approval
        </button>
      </div>
    </div>
  `;

  if (typeof showModal === "function") {
    showModal(modalHtml);
  } else {
    const container = document.getElementById("modalContainer");
    if (container) container.innerHTML = `<div class="modal-overlay" onclick="if(event.target===this) closeModal();">${modalHtml}</div>`;
  }
}

function sa_submitApproveRequest(reqId) {
  const sa = S.superadmin;
  const req = (sa.accessRequests || []).find(r => r.id === reqId);
  if (!req) return;

  const duration = document.getElementById("sa_ap_duration")?.value;
  const note = document.getElementById("sa_ap_note")?.value.trim() || "Approved by administrator";

  const classes = [];
  document.querySelectorAll(".sa-ap-class-chk:checked").forEach(cb => classes.push(cb.value));

  let expiryDate = null;
  const now = new Date();
  if (duration === "7_days") expiryDate = new Date(now.getTime() + 7 * 86400000).toISOString();
  else if (duration === "14_days") expiryDate = new Date(now.getTime() + 14 * 86400000).toISOString();
  else if (duration === "30_days") expiryDate = new Date(now.getTime() + 30 * 86400000).toISOString();
  else if (duration === "session") expiryDate = new Date("2027-03-31T23:59:59").toISOString();

  req.status = "approved";
  req.reviewedAt = new Date().toLocaleString();
  req.reviewedBy = "Super Admin";
  req.reviewerNote = note;

  const grantedPerms = ["view"];
  if (document.getElementById("sa_ap_create")?.checked) grantedPerms.push("create");
  if (document.getElementById("sa_ap_edit")?.checked) grantedPerms.push("edit");
  if (document.getElementById("sa_ap_print")?.checked) grantedPerms.push("print");
  if (document.getElementById("sa_ap_download")?.checked) grantedPerms.push("download");

  const rel = sa_getRelatedUserIdsAndKeys(req.userId);
  const acc = rel.acc || sa_resolveAccount(req.userId);
  const userId = acc ? acc.id : (rel.canonicalKey || req.userId);
  if (!sa.userOverrides) sa.userOverrides = {};

  let ov = sa_resolveUserOverride(sa, userId, req.userRole);
  rel.relatedKeys.forEach(k => {
    if (String(k) !== String(userId) && sa.userOverrides[k]) {
      delete sa.userOverrides[k];
    }
  });
  if (!ov) {
    ov = {
      userId: userId,
      staffId: (acc && acc.staffId) || null,
      studentId: (acc && acc.studentId) || null,
      userName: req.userName,
      userRole: req.userRole,
      additionalViews: [],
      additionalFeatures: [],
      restrictedViews: [],
      restrictedClasses: [],
      temporaryUntil: null,
      customPermissions: {},
      isLocked: false,
      lockReason: ""
    };
  } else {
    ov.userId = userId;
    ov.restrictedViews = Array.isArray(ov.restrictedViews) ? ov.restrictedViews : [];
  }
  sa.userOverrides[userId] = ov;

  if (!ov.additionalViews.includes(req.requestedModule)) {
    ov.additionalViews.push(req.requestedModule);
  }
  ov.restrictedViews = ov.restrictedViews.filter(rv => rv !== req.requestedModule);
  ov.customPermissions = ov.customPermissions || {};
  ov.customPermissions[req.requestedModule] = grantedPerms;
  const featName = req.requestedModuleName || req.requestedModule.toUpperCase();
  if (!ov.additionalFeatures.includes(featName)) {
    ov.additionalFeatures.push(featName);
  }
  if (classes.length > 0) ov.restrictedClasses = classes;
  if (expiryDate) ov.temporaryUntil = expiryDate;

  sa_logSecurityAction(
    "ACCESS_REQUEST_APPROVED",
    `User: ${req.userName} (Req ${req.id})`,
    "Pending",
    `Approved (${req.requestedModule})`,
    `Granted ${req.requestedModule} access for ${duration}. Note: ${note}`
  );

  closeModal();
  sa_save();
  sa_renderActiveTab();
  if (typeof applyRolePermissions === "function" && window.currentRole) applyRolePermissions(window.currentRole);
  else if (typeof renderRoleSidebar === "function") renderRoleSidebar(window.currentRole);
  showToast(`Access request for ${sa_esc(req.userName)} approved.`, "success");
}

function sa_rejectRequest(reqId) {
  const sa = S.superadmin;
  const req = (sa.accessRequests || []).find(r => r.id === reqId);
  if (!req) return;

  openPromptModal({
    title: "Reject Access Request",
    label: `Reason for rejecting ${req.userName}'s request:`,
    defaultValue: "Insufficient clearance for this session.",
    confirmLabel: "Reject Request"
  }, (reason) => {
    req.status = "rejected";
    req.reviewedAt = new Date().toLocaleString();
    req.reviewedBy = "Super Admin";
    req.reviewerNote = reason;

    sa_logSecurityAction(
      "ACCESS_REQUEST_REJECTED",
      `User: ${req.userName} (Req ${req.id})`,
      "Pending",
      "Rejected",
      `Request rejected. Reason: ${reason}`
    );

    sa_save();
    sa_renderActiveTab();
    showToast(`Request ${req.id} rejected.`, "warning");
  });
}

function sa_revokeRequest(reqId) {
  const sa = S.superadmin;
  const req = (sa.accessRequests || []).find(r => r.id === reqId);
  if (!req) return;

  openConfirmModal({
    title: "Revoke Access Privilege",
    message: `Revoke access for ${req.userName}?`,
    confirmLabel: "Revoke",
    confirmClass: "btn-danger"
  }, () => {
    req.status = "revoked";
    req.reviewedAt = new Date().toLocaleString();

    const rel = sa_getRelatedUserIdsAndKeys(req.userId);
    const ov = sa_resolveUserOverride(sa, req.userId, req.userRole);
    if (ov) {
      ov.additionalViews = (ov.additionalViews || []).filter(v => v !== req.requestedModule);
      ov.additionalFeatures = (ov.additionalFeatures || []).filter(f => f !== (req.requestedModuleName || req.requestedModule.toUpperCase()));
      if (ov.customPermissions && ov.customPermissions[req.requestedModule]) {
        delete ov.customPermissions[req.requestedModule];
      }
      rel.relatedKeys.forEach(k => {
        if (sa.userOverrides && sa.userOverrides[k] && sa.userOverrides[k] !== ov) {
          sa.userOverrides[k].additionalViews = (sa.userOverrides[k].additionalViews || []).filter(v => v !== req.requestedModule);
          if (sa.userOverrides[k].customPermissions) delete sa.userOverrides[k].customPermissions[req.requestedModule];
        }
      });
    }

    sa_logSecurityAction(
      "ACCESS_REVOKED",
      `User: ${req.userName} (Req ${req.id})`,
      "Approved",
      "Revoked",
      `Privileges revoked for module ${req.requestedModule}.`
    );

    sa_save();
    sa_renderActiveTab();
    if (typeof applyRolePermissions === "function" && window.currentRole) applyRolePermissions(window.currentRole);
    else if (typeof renderRoleSidebar === "function") renderRoleSidebar(window.currentRole);
    showToast(`Privilege revoked for ${sa_esc(req.userName)}.`, "info");
  });
}

function sa_openUserAccessRequestModal(defaultModule = "exm") {
  const sa = S.superadmin;
  const modules = sa.modules || [];

  const modalHtml = `
    <div class="modal-card" style="max-width: 500px; border: 1px solid var(--border-subtle);">
      <div class="modal-header" style="border-bottom: 1px solid var(--border-subtle); padding: 16px 20px;">
        <div class="modal-title" style="font-size: 15px; font-weight: 600; color: var(--text-main);">
          Request Module Access
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>

      <div class="modal-body" style="padding: 20px; display: flex; flex-direction: column; gap: 14px;">
        <p style="font-size: 12px; color: var(--text-muted); margin: 0;">
          Submit a formal request to the Super Administrator for additional module privileges.
        </p>

        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Requested module *</label>
          <select id="sa_req_module" class="form-control" style="font-size: 12px; height: 32px;">
            ${modules.map(m => `<option value="${m.id}" ${m.id === defaultModule ? 'selected' : ''}>${sa_esc(m.name)}</option>`).join("")}
          </select>
        </div>

        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Duration required</label>
          <select id="sa_req_duration" class="form-control" style="font-size: 12px; height: 32px;">
            <option value="7_days">7 days</option>
            <option value="14_days">14 days</option>
            <option value="30_days" selected>30 days</option>
            <option value="session">Full academic session</option>
          </select>
        </div>

        <div>
          <label style="font-weight: 500; font-size: 12px; margin-bottom: 4px; display: block; color: var(--text-main);">Justification *</label>
          <textarea id="sa_req_reason" class="form-control" rows="3" placeholder="Explain why this access is required..." style="font-size: 12px;"></textarea>
        </div>
      </div>

      <div class="modal-footer" style="border-top: 1px solid var(--border-subtle); padding: 14px 20px; display: flex; justify-content: space-between; align-items: center;">
        <button class="btn btn-secondary" onclick="closeModal()" style="font-size: 12px; height: 32px;">Cancel</button>
        <button class="btn btn-primary" onclick="sa_submitUserAccessRequest()" style="font-weight: 500; font-size: 12px; height: 32px; padding: 0 16px;">
          Submit request
        </button>
      </div>
    </div>
  `;

  if (typeof showModal === "function") {
    showModal(modalHtml);
  } else {
    const container = document.getElementById("modalContainer");
    if (container) container.innerHTML = `<div class="modal-overlay" onclick="if(event.target===this) closeModal();">${modalHtml}</div>`;
  }
}

function sa_submitUserAccessRequest() {
  const modId = document.getElementById("sa_req_module")?.value;
  const duration = document.getElementById("sa_req_duration")?.value;
  const reason = document.getElementById("sa_req_reason")?.value.trim();

  if (!reason) {
    showToast("Please enter a justification for your request.", "warning");
    return;
  }

  const sa = S.superadmin;
  if (!sa.accessRequests) sa.accessRequests = [];

  const mod = (sa.modules || []).find(m => m.id === modId);
  const modName = mod ? mod.name : modId.toUpperCase();

  const reqId = "REQ-" + (sa.accessRequests.length + 1);
  const sessUser = typeof getActiveSessionUser === "function" ? getActiveSessionUser() : (window.HOSTINGER_SESSION_USER || null);
  const userRole = (sessUser && sessUser.role) || window.currentRole || "Teacher";
  const userId = (sessUser && sessUser.userId) || window.activeUserId || 2002;
  const acc = sa_resolveAccount(userId);
  const userName = (sessUser && sessUser.name) || (acc && acc.name) || (typeof ROLE_PERMISSIONS !== "undefined" && ROLE_PERMISSIONS[userRole]?.name) || userRole;

  const reqObj = {
    id: reqId,
    userId: userId,
    userName: userName,
    userRole: userRole,
    requestedModule: modId,
    requestedModuleName: modName,
    reason: reason,
    duration: duration,
    submittedAt: new Date().toLocaleString(),
    status: "pending",
    reviewedAt: null,
    reviewedBy: null,
    reviewerNote: ""
  };

  sa.accessRequests.unshift(reqObj);
  sa_logSecurityAction(
    "ACCESS_REQUEST_SUBMITTED",
    `User: ${userName} (Req ${reqId})`,
    "None",
    `Requested: ${modName}`,
    `Access request submitted for ${modName}. Duration: ${duration}`
  );

  closeModal();
  sa_save();
  if (typeof renderSuperAdminControlCentre === "function" && window.currentView === "superadmin") {
    sa_renderActiveTab();
  }
  showToast(`Access request ${reqId} submitted.`, "success");
}

// --------------------------------------------------------------------------
// 7. GLOBAL MASTER TOGGLES (UNSLOPPED)
// --------------------------------------------------------------------------
function sa_toggleMaintenanceMode(checked) {
  const sa = S.superadmin;
  if (!sa.globalSettings) sa.globalSettings = {};
  sa.globalSettings.maintenanceMode = Boolean(checked);

  sa_logSecurityAction(
    checked ? "MAINTENANCE_MODE_ENABLED" : "MAINTENANCE_MODE_DISABLED",
    "System Master Control",
    checked ? "Live" : "Maintenance",
    checked ? "Maintenance Active" : "Live",
    checked ? "Maintenance mode activated." : "Maintenance mode deactivated."
  );

  sa_save();
  if (window.currentView === "superadmin") renderSuperAdminControlCentre();
  showToast(checked ? "Maintenance mode active for non-admin sessions." : "Maintenance mode deactivated.", checked ? "warning" : "success");
}

function sa_toggleRegistrationOpen(checked) {
  const sa = S.superadmin;
  if (!sa.globalSettings) sa.globalSettings = {};
  sa.globalSettings.registrationOpen = Boolean(checked);

  sa_logSecurityAction("REGISTRATION_TOGGLED", "Admission Intake", !checked ? "Open" : "Closed", checked ? "Open" : "Closed", `Student registration set to: ${checked ? 'Open' : 'Closed'}`);
  sa_save();
  showToast(`Online registration ${checked ? 'opened' : 'closed'}.`, "info");
}

function sa_toggleSensitiveMasking(checked) {
  const sa = S.superadmin;
  if (!sa.globalSettings) sa.globalSettings = {};
  sa.globalSettings.restrictSensitiveReports = Boolean(checked);

  sa_logSecurityAction("SENSITIVE_REPORTS_MASKED", "Financial Reports", !checked ? "Unmasked" : "Masked", checked ? "Masked" : "Unmasked", `Financial statement masking set to: ${checked ? 'Masked' : 'Unmasked'}`);
  sa_save();
  showToast(`Sensitive financial statements ${checked ? 'masked for non-executive roles' : 'unmasked'}.`, "info");
}

function sa_toggleEmergencyLock(checked) {
  const sa = S.superadmin;
  if (!sa.globalSettings) sa.globalSettings = {};
  sa.globalSettings.emergencyLock = Boolean(checked);

  sa_logSecurityAction(
    checked ? "EMERGENCY_LOCK_ENGAGED" : "EMERGENCY_LOCK_RELEASED",
    "Global Database Mutations",
    checked ? "Unlocked" : "Locked",
    checked ? "Locked" : "Unlocked",
    checked ? "Emergency write-lock active." : "Emergency write-lock released."
  );

  sa_save();
  if (window.currentView === "superadmin") renderSuperAdminControlCentre();
  showToast(checked ? "Emergency write-lock engaged across all ERP modules." : "Emergency write-lock released.", checked ? "warning" : "success");
}

function sa_publishAnnouncement() {
  const input = document.getElementById("sa_broadcast_input");
  const text = input ? input.value.trim() : "";
  if (!text) {
    sa_clearAnnouncement();
    return;
  }

  const sa = S.superadmin;
  if (!sa.globalSettings) sa.globalSettings = {};
  sa.globalSettings.systemAnnouncements = [
    { id: "sa_ann_" + Date.now(), text: text, type: "info", active: true, time: new Date().toLocaleString() }
  ];

  sa_logSecurityAction("ANNOUNCEMENT_BROADCAST", "System Notice Stream", "Previous Notice", text, "Broadcast announcement published.");
  sa_save();
  showToast("Announcement broadcasted across all dashboards.", "success");
}

function sa_clearAnnouncement() {
  const sa = S.superadmin;
  if (!sa.globalSettings) sa.globalSettings = {};
  sa.globalSettings.systemAnnouncements = [];
  const input = document.getElementById("sa_broadcast_input");
  if (input) input.value = "";
  sa_logSecurityAction("ANNOUNCEMENT_CLEARED", "System Notice Stream", "Active Notice", "Cleared", "Broadcast announcement banner cleared.");
  sa_save();
  showToast("Broadcast announcement banner cleared.", "info");
}

function sa_toggleModuleStatus(moduleId, checked) {
  const sa = S.superadmin;
  const mod = (sa.modules || []).find(m => m.id === moduleId);
  if (!mod) return;

  mod.status = checked ? "active" : "disabled";

  sa_logSecurityAction(
    checked ? "MODULE_ACTIVATED" : "MODULE_DISABLED",
    `Module: ${mod.name} (${mod.id})`,
    !checked ? "active" : "disabled",
    mod.status,
    `Module status changed to: ${mod.status}`
  );

  sa_save();
  sa_renderActiveTab();
  if (typeof applyRolePermissions === "function" && window.currentRole) {
    applyRolePermissions(window.currentRole);
  } else if (typeof renderRoleSidebar === "function") {
    renderRoleSidebar(window.currentRole);
  }
}

function sa_saveDashboardConfig(role) {
  const sa = S.superadmin;
  if (!sa.dashboardConfigs) sa.dashboardConfigs = {};

  const widgets = {
    statCards: document.getElementById("sa_w_statCards")?.checked || false,
    fastDesk: document.getElementById("sa_w_fastDesk")?.checked || false,
    trafficChart: document.getElementById("sa_w_trafficChart")?.checked || false,
    receiptsFeed: document.getElementById("sa_w_receiptsFeed")?.checked || false,
    noticesFeed: document.getElementById("sa_w_noticesFeed")?.checked || false,
    classFocus: document.getElementById("sa_w_classFocus")?.checked || false,
    calendar: document.getElementById("sa_w_calendar")?.checked || false,
    auditStream: document.getElementById("sa_w_auditStream")?.checked || false
  };

  const shortcuts = {
    f1: document.getElementById("sa_sc_f1")?.checked || false,
    f2: document.getElementById("sa_sc_f2")?.checked || false,
    f3: document.getElementById("sa_sc_f3")?.checked || false,
    f4: document.getElementById("sa_sc_f4")?.checked || false,
    f5: document.getElementById("sa_sc_f5")?.checked || false
  };

  const welcomeMsg = document.getElementById("sa_dash_welcome_msg")?.value.trim() || "";

  sa.dashboardConfigs[role] = { widgets, shortcuts, welcomeMsg };

  sa_logSecurityAction("DASHBOARD_CONFIG_SAVED", `Role: ${role}`, "Previous layout", "Updated layout", `Configured dashboard widgets and shortcuts for ${role}.`);
  sa_save();
  showToast(`Dashboard layout saved for ${sa_esc(role)}.`, "success");
}

// --------------------------------------------------------------------------
// 8. AUDIT EXPORT & PRINT (UNSLOPPED)
// --------------------------------------------------------------------------
function sa_exportAuditCSV() {
  const sa = S.superadmin;
  const logs = sa.securityLogs || [];
  if (logs.length === 0) {
    showToast("No audit records to export.", "warning");
    return;
  }

  const headers = ["Log ID", "Timestamp", "Actor", "Action", "Target", "Old Value", "New Value", "Details", "Status"];
  const rows = logs.map(l => [
    `"${l.id}"`,
    `"${l.time}"`,
    `"${l.actor}"`,
    `"${l.action}"`,
    `"${(l.target || '').replace(/"/g, '""')}"`,
    `"${(l.oldVal || '').replace(/"/g, '""')}"`,
    `"${(l.newVal || '').replace(/"/g, '""')}"`,
    `"${(l.details || '').replace(/"/g, '""')}"`,
    `"${l.status}"`
  ]);

  const csvContent = "\uFEFF" + [headers.join(","), ...rows.map(r => r.join(","))].join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `IES_Audit_Log_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function sa_printAuditLog() {
  const sa = S.superadmin;
  const logs = sa.securityLogs || [];

  const html = `
    <div style="font-family: Arial, sans-serif; padding: 24px; color: #111;">
      <div style="border-bottom: 2px solid #1e3a8a; padding-bottom: 12px; margin-bottom: 16px;">
        <h1 style="font-size: 18px; font-weight: 700; color: #1e3a8a; margin: 0;">IDEAL ENGLISH SCHOOL &middot; DHOLAI BAZAAR</h1>
        <p style="font-size: 12px; font-weight: 600; margin: 4px 0;">Official Security and Privilege Audit Report</p>
        <small style="color: #666; font-size: 10px;">Generated on ${new Date().toLocaleString()}</small>
      </div>

      <table style="width: 100%; border-collapse: collapse; font-size: 11px;">
        <thead>
          <tr style="background: #f8fafc; border-bottom: 1px solid #cbd5e1; text-align: left;">
            <th style="padding: 6px; border: 1px solid #cbd5e1;">Log ID</th>
            <th style="padding: 6px; border: 1px solid #cbd5e1;">Timestamp</th>
            <th style="padding: 6px; border: 1px solid #cbd5e1;">Actor</th>
            <th style="padding: 6px; border: 1px solid #cbd5e1;">Action</th>
            <th style="padding: 6px; border: 1px solid #cbd5e1;">Target</th>
            <th style="padding: 6px; border: 1px solid #cbd5e1;">Details</th>
            <th style="padding: 6px; border: 1px solid #cbd5e1;">Status</th>
          </tr>
        </thead>
        <tbody>
          ${logs.map(l => `
            <tr style="border-bottom: 1px solid #e2e8f0;">
              <td style="padding: 6px; border: 1px solid #cbd5e1; font-family: monospace;">${sa_esc(l.id)}</td>
              <td style="padding: 6px; border: 1px solid #cbd5e1; font-variant-numeric: tabular-nums;">${sa_esc(l.time)}</td>
              <td style="padding: 6px; border: 1px solid #cbd5e1;">${sa_esc(l.actor)}</td>
              <td style="padding: 6px; border: 1px solid #cbd5e1; font-family: monospace;">${sa_esc(l.action)}</td>
              <td style="padding: 6px; border: 1px solid #cbd5e1;">${sa_esc(l.target)}</td>
              <td style="padding: 6px; border: 1px solid #cbd5e1;">${sa_esc(l.details)}</td>
              <td style="padding: 6px; border: 1px solid #cbd5e1; font-weight: 500;">Success</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <div style="margin-top: 36px; display: flex; justify-content: space-between; font-size: 11px; color: #333;">
        <div>Executive Authority: Super Admin</div>
        <div>Institution Seal: Ideal English School</div>
      </div>
    </div>
  `;

  if (typeof printElementHtml === "function") {
    printElementHtml(html, "Security Audit Trail");
  } else if (typeof printFullDocumentHtml === "function") {
    printFullDocumentHtml(html);
  }
}

// --------------------------------------------------------------------------
// 9. DATABASE BACKUP & RESTORE (UNSLOPPED)
// --------------------------------------------------------------------------
function sa_exportDatabaseBackup() {
  const stateStr = JSON.stringify(S, null, 2);
  const blob = new Blob([stateStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `IES_ERP_Backup_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  sa_logSecurityAction("DATABASE_BACKUP_EXPORTED", "Complete database", "Active state", "JSON export", "Database snapshot downloaded.");
}

function sa_restoreDatabaseBackup(event) {
  const file = event.target.files[0];
  if (!file) return;

  openConfirmModal({
    title: "Restore Database Snapshot",
    message: "Restoring a database snapshot will overwrite current state with the selected file. Continue?",
    confirmLabel: "Restore Snapshot",
    confirmClass: "btn-warning"
  }, () => {
    const reader = new FileReader();
    reader.onload = function(e) {
      try {
        const parsed = JSON.parse(e.target.result);
        if (!parsed.stu || !parsed.stf) {
          showToast("Invalid backup: Missing student or staff data.", "danger");
          return;
        }
        window.S = parsed;
        sa_save();
        sa_logSecurityAction("DATABASE_RESTORED", "Complete database", "Prior state", "Restored snapshot", "Database restored from JSON backup.");
        showToast("Database restored. Reloading...", "success");
        setTimeout(() => window.location.reload(), 600);
      } catch (err) {
        showToast("Error reading JSON backup: " + sa_esc(err.message), "danger");
      }
    };
    reader.readAsText(file);
  }, () => {
    event.target.value = "";
  });
}

function sa_runIntegrityCheck() {
  sa_reconcileSuperAdminCatalog();
  sa_syncRolePermissions();
  const sa = S.superadmin;
  let issues = 0;
  let notes = [];

  Object.keys(sa.roles || {}).forEach(rk => {
    if (sa.roles[rk].status === "active" && (!sa.roles[rk].allowedViews || sa.roles[rk].allowedViews.length === 0)) {
      issues++;
      notes.push(`Role ${rk} has empty allowedViews.`);
    }
  });

  (sa.modules || []).forEach(m => {
    if (!sa.permissionsMatrix[m.id]) {
      issues++;
      notes.push(`Module ${m.id} missing in permissions matrix.`);
    }
  });

  sa_save();
  if (issues === 0) {
    showToast("Permission integrity audit passed: All roles, modules and permission matrices are reconciled and consistent.", "success");
  } else {
    showToast(`Integrity audit found ${issues} issues: ${notes.map(sa_esc).join("; ")}`, "warning", 6000);
  }
}

function sa_factoryResetSuperAdmin() {
  openConfirmModal({
    title: "Reset Super Admin Configuration",
    message: "Reset Super Admin configuration to defaults? Existing student and fee records will remain untouched.",
    confirmLabel: "Reset Config",
    confirmClass: "btn-danger"
  }, () => {
    delete S.superadmin;
    sa_initSuperAdmin();
    sa_save();
    sa_renderActiveTab();
    showToast("Super Admin configuration reset to defaults.", "info");
  });
}
