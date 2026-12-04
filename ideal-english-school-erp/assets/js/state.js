// ==========================================
// SEED DATABASE GENERATOR
// ==========================================
function generateSeedDatabase() {
  const studentNames = [
    { n: "PRERONA PAUL", c: "1", r: 20, adm: "771940", g: "Male", f: "PRADIP PAUL", m: "PRIYA PAUL", p: "9854011234", b: "O+" },
    { n: "ANKITA DAS", c: "Nursery", r: 1, adm: "IES/2026/0001", g: "Female", f: "ANUP DAS", m: "RITA DAS", p: "9854022345", b: "A+" },
    { n: "RAHUL NATH", c: "LKG", r: 2, adm: "IES/2026/0002", g: "Male", f: "RAMESH NATH", m: "MINA NATH", p: "9854033456", b: "B+" },
    { n: "PRIYA SINHA", c: "UKG", r: 1, adm: "IES/2026/0003", g: "Female", f: "PRAKASH SINHA", m: "SUMITA SINHA", p: "9854044567", b: "O+" },
    { n: "BIPLAB ROY", c: "1", r: 1, adm: "IES/2026/0004", g: "Male", f: "BIJOY ROY", m: "GITA ROY", p: "9854055678", b: "B+" },
    { n: "MITALI DEY", c: "2", r: 4, adm: "IES/2026/0005", g: "Female", f: "MANASH DEY", m: "REKHA DEY", p: "9854066789", b: "A+" },
    { n: "ARJUN PAUL", c: "3", r: 3, adm: "IES/2026/0006", g: "Male", f: "AMAL PAUL", m: "SHANTI PAUL", p: "9854077890", b: "AB+" },
    { n: "SNEHA CHOUDHURY", c: "4", r: 5, adm: "IES/2026/0007", g: "Female", f: "SAMIR CHOUDHURY", m: "RUNA CHOUDHURY", p: "9854088901", b: "O+" },
    { n: "ROHAN BARMAN", c: "5", r: 2, adm: "IES/2026/0008", g: "Male", f: "RANJIT BARMAN", m: "KABITA BARMAN", p: "9854099012", b: "B+" },
    { n: "NANDINI BHATTACHARJEE", c: "6", r: 1, adm: "IES/2026/0009", g: "Female", f: "NILOY BHATTACHARJEE", m: "APARNA BHATTACHARJEE", p: "9854010123", b: "A+" },
    { n: "IMRAN HUSSAIN", c: "7", r: 2, adm: "IES/2026/0010", g: "Male", f: "ISMAIL HUSSAIN", m: "NURJAHAN BEGUM", p: "9854021234", b: "B+" },
    { n: "POOJA RAJBONGSHI", c: "8", r: 4, adm: "IES/2026/0011", g: "Female", f: "PRADIP RAJBONGSHI", m: "UMA RAJBONGSHI", p: "9854032345", b: "O+" },
    { n: "SUBHAM DUTTA", c: "9", r: 1, adm: "IES/2026/0012", g: "Male", f: "SANJOY DUTTA", m: "CHITRA DUTTA", p: "9854043456", b: "AB+" },
    { n: "TANUSHREE PAUL", c: "10", r: 3, adm: "IES/2026/0013", g: "Female", f: "TAPAN PAUL", m: "SHEFALI PAUL", p: "9854054567", b: "A+" },
    { n: "DEEP DAS", c: "10", r: 7, adm: "IES/2026/0014", g: "Male", f: "DIPAK DAS", m: "SHYAMALI DAS", p: "9854065678", b: "B+" }
  ];

  const students = studentNames.map((s, idx) => ({
    id: idx + 1,
    adm: s.adm,
    name: s.n,
    cls: s.c,
    sec: "A",
    roll: s.r,
    gender: s.g,
    dob: "2016-04-" + String((idx % 25) + 1).padStart(2, "0"),
    bg: s.b,
    father: s.f,
    mother: s.m,
    phone: s.p,
    addr: "Dholai Bazar, Cachar, Assam - 788114",
    due: (idx % 3 === 0) ? 0 : (idx % 3 === 1) ? 450 : 900,
    status: "active",
    photo: ""
  }));

  // Staff seeded according to project documents & uploaded ID card
  const staff = [
    { id: 1, name: "L. MAKHAN SINGHA", type: "Teaching", desig: "HEADMASTER", phone: "6000366839", dob: "1973-02-01", join: "2010-04-01", basic: 34000, allow: 4200, ded: 0, adv: 0, photo: "" },
    { id: 2, name: "RITU DAS", type: "Teaching", desig: "SENIOR TEACHER", phone: "9854012345", dob: "1985-06-14", join: "2015-05-10", basic: 24000, allow: 2400, ded: 0, adv: 0, photo: "" },
    { id: 3, name: "MAMONI NATH", type: "Teaching", desig: "TEACHER", phone: "9854023456", dob: "1990-09-21", join: "2018-08-01", basic: 18000, allow: 1800, ded: 0, adv: 0, photo: "" },
    { id: 4, name: "KABIR AHMED", type: "Teaching", desig: "TEACHER", phone: "9854034567", dob: "1989-12-05", join: "2019-02-15", basic: 18000, allow: 1800, ded: 0, adv: 0, photo: "" },
    { id: 5, name: "DILIP ROY", type: "Non-teaching", desig: "OFFICE CLERK", phone: "9854045678", dob: "1982-04-18", join: "2014-03-01", basic: 13000, allow: 1300, ded: 0, adv: 0, photo: "" },
    { id: 6, name: "SUNITA DEVI", type: "Non-teaching", desig: "ACCOUNTANT", phone: "9854056789", dob: "1987-10-30", join: "2017-07-01", basic: 16000, allow: 1600, ded: 0, adv: 0, photo: "" }
  ];

  // Evaluations Marks seeded for Prerona Paul (matches Image 1 exactly!)
  // Max Marks: 1200, Marks Obtained: 691, Percentage: 57.58%
  const evMarks = {
    1: {
      "ENGLISH": [8.5, 24, 17, 26],       // Total 75.5
      "MATHEMATICS": [48, 35, 20, 37],     // Total 140
      "BENGALI": [27, 13, 32, 25],         // Total 97
      "HINDI": [35, 24, 37, 50],           // Total 146
      "G.K": [21, 19, 14.5, 16],           // Total 70.5
      "DRAWING": [21, 17, 15, 9],          // Total 62
      "EVS": [24, 15, 31, 30]              // Total 100 -> Grand Total = 691!
    }
  };

  // Seed demo marks for student 5 (Biplab Roy) as well
  evMarks[5] = {
    "ENGLISH": [42, 40, 44, 45],
    "MATHEMATICS": [46, 48, 45, 49],
    "BENGALI": [38, 41, 40, 42],
    "HINDI": [40, 42, 22, 23],
    "G.K": [22, 23, 21, 24],
    "DRAWING": [20, 21, 22, 20],
    "EVS": [45, 46, 44, 47]
  };

  // Student Attendance
  const t = today();
  const att = {};
  att[t + "|1"] = { 1: "P", 5: "P" };
  att[t + "|Nursery"] = { 2: "P" };
  att[t + "|LKG"] = { 3: "P" };
  const attMeta = {
    [t + "|1"]: { date: t, cls: "1", markedBy: "RITU DAS", markedRole: "Teacher", markedAt: t + " 09:15", lastEditedBy: "RITU DAS", lastEditedRole: "Teacher", lastEditedAt: t + " 09:15", count: 2 },
    [t + "|Nursery"]: { date: t, cls: "Nursery", markedBy: "ADMIN", markedRole: "Admin", markedAt: t + " 09:20", lastEditedBy: "ADMIN", lastEditedRole: "Admin", lastEditedAt: t + " 09:20", count: 1 },
    [t + "|LKG"]: { date: t, cls: "LKG", markedBy: "ADMIN", markedRole: "Admin", markedAt: t + " 09:25", lastEditedBy: "ADMIN", lastEditedRole: "Admin", lastEditedAt: t + " 09:25", count: 1 }
  };

  // Staff Attendance
  const sa = {};
  sa[t] = { 1: "P", 2: "P", 3: "P", 4: "P", 5: "P", 6: "P" };

  // Financial Payments
  const pays = [
    { no: 1001, date: t, id: 1, name: "PRERONA PAUL", cls: "1", amt: 450, mode: "Cash", ref: "Counter-C1", by: "Sunita Devi" },
    { no: 1002, date: t, id: 5, name: "BIPLAB ROY", cls: "1", amt: 450, mode: "UPI", ref: "UPI/3948201", by: "Sunita Devi" },
    { no: 1003, date: t, id: 2, name: "ANKITA DAS", cls: "Nursery", amt: 350, mode: "Cash", ref: "Counter-C2", by: "Sunita Devi" }
  ];

  // Expenses
  const exp = [
    { id: 1, date: t, cat: "Utilities", desc: "Electricity Bill (APDCL)", amt: 3450, mode: "Bank Transfer", payee: "APDCL Dholai", by: "Admin" },
    { id: 2, date: t, cat: "Supplies", desc: "Printing paper & classroom registers", amt: 1200, mode: "Cash", payee: "Dholai Stationers", by: "Sunita Devi" }
  ];

  // School Notices
  const not = [
    { id: 1, t: "Academic Session 2026-27 Commenced", b: "Ideal English School, Dholai Bazaar announces commencement of session.", d: t, target: "All School", sent: true },
    { id: 2, t: "Evaluation IV Schedule Announced", b: "Evaluation IV examinations will commence from next Monday. Ensure fee clearances.", d: t, target: "All School", sent: true },
    { id: 3, t: "Parent-Teacher Meeting (PTM)", b: "PTM for Classes Nursery to V is scheduled for Saturday at 10:00 AM.", d: t, target: "Classes Nursery-5", sent: false }
  ];

  // Homework
  const hw = [
    { id: 1, c: "1", s: "English", due: t, t: "Complete Exercise 4 on page 28 in Reader notebook.", by: "Ritu Das" },
    { id: 2, c: "1", s: "Mathematics", due: t, t: "Revise multiplication tables 2 to 5 and solve practice sums.", by: "Mamoni Nath" }
  ];

  // Leave Applications
  const lv = [
    { id: 1, sid: 3, n: "MAMONI NATH", f: t, t: t, w: "Personal medical appointment", s: "Approved", by: "Principal" }
  ];

  // Timetable Map: [Class][Day+Period]
  const tt = {
    "1": {
      "Mon1": "English", "Mon2": "Mathematics", "Mon3": "Bengali", "Mon4": "Lunch", "Mon5": "Hindi", "Mon6": "EVS", "Mon7": "Games",
      "Tue1": "Mathematics", "Tue2": "English", "Tue3": "EVS", "Tue4": "Lunch", "Tue5": "G.K", "Tue6": "Bengali", "Tue7": "Drawing"
    }
  };

  // IEP Special Support Record
  const iep = [
    {
      sid: 7, // Arjun Paul
      status: "Active",
      teacher: "Ritu Das",
      created: t,
      review: t,
      next: "2026-11-30",
      approved: true,
      strengths: "Enthusiastic verbal learner, strong drawing skills, keen interest in nature.",
      needs: "Needs structured visual prompts for two-digit subtraction and reading comprehension pacing.",
      baseline: "Reads grade-level passages with 65% accuracy; solves basic addition independently.",
      strat: "Use tactile counters, 5-minute movement breaks, and chunked math worksheets.",
      acc: "Extra 15 minutes in evaluations, front-row seating, visual schedule cards.",
      notes: "Shows steady progress after introduction of pictorial worksheets.",
      goals: [
        { t: "Solve two-digit addition without prompts", b: "50%", g: "85%", p: "75", s: "In Progress", d: "2026-11-15" },
        { t: "Sight word vocabulary master 50 words", b: "20 words", g: "50 words", p: "90", s: "Achieved", d: "2026-10-20" }
      ],
      ver: []
    }
  ];

  // Audit Logs
  const log = [
    { t: "Academic Session 2026-27 initialized", d: new Date().toLocaleString("en-IN"), r: "Admin" },
    { t: "Fee payment Rs. 450 collected for PRERONA PAUL (#1001)", d: new Date().toLocaleString("en-IN"), r: "Accounts" },
    { t: "Marks evaluated for Class 1 (Evaluation IV)", d: new Date().toLocaleString("en-IN"), r: "Teacher" }
  ];

  return {
    stu: students,
    stf: staff,
    ev: evMarks,
    evMeta: {},
    att: att,
    attMeta: attMeta,
    sa: sa,
    pays: pays,
    exp: exp,
    not: not,
    hw: hw,
    lv: lv,
    tt: tt,
    iep: iep,
    proxies: [],
    pr: {},
    docRegister: {
      counters: { MS: 0, CC: 0, BC: 0, TC: 0 },
      records: []
    },
    log: log,
    cfg: {
      name: SCHOOL_NAME,
      loc: SCHOOL_LOC,
      addr: SCHOOL_FULL_ADDR,
      session: AY,
      max: 50,
      pass: 17,
      pf: true,
      proxyRate: 150,
      attCutoffTime: "13:00",
      fee: { e: 350, p: 450, m: 550, h: 700 },
      feeSchedules: {
        admission: typeof cloneDefaultFeeItems === "function" ? cloneDefaultFeeItems("admission") : [],
        renewal: typeof cloneDefaultFeeItems === "function" ? cloneDefaultFeeItems("renewal") : []
      },
      rno: 1004,
      sno: 15
    }
  };
}

// Load or initialize state
var S = null;
try {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) S = JSON.parse(raw);
} catch (e) {
  console.warn("Storage error:", e);
}

if (!S || !S.stu || !S.stf || !S.cfg) {
  S = generateSeedDatabase();
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S)); } catch (e) {}
}
window.S = S;
if (typeof ensureFeeSchedules === "function") {
  ensureFeeSchedules();
}

// ==========================================================================
// ACADEMIC MANAGEMENT ENGINE (Matching Flowchart media_1793340278765_1ca5691a.png)
// Core Branches:
// 1. Timetable & Scheduling (Teacher Availability -> Busy Schedule -> Conflict Check -> Save -> Publish)
// 2. Class Management (Add/Edit Classes -> Assign Sections & Students)
// 3. Subject Management (List, Add, Edit, Deactivate -> Assign to Class -> Flow to Teacher)
// 4. Teacher Management (Assign Qualified Teacher -> Profile: Qual, Spec, Classes, Availability, Workload)
// 5. Assignment Management (Teacher Login -> Class/Subject -> Create -> Start/Due Time -> Attach -> Publish -> Notification -> Submit -> Check Time -> Review Marks -> Results/Feedback)
// ==========================================================================

let activeAcademicTab = "hub"; // "hub", "tt", "cls", "sub", "stf", "hw"
let activeTtClass = "1";
let activeTtSec = "A";
let activeHwClass = "1";
let activeTeacherId = 2; // Default faculty: Ritu Das

function ensureAcademicState() {
  if (!S) return;
  S.cfg = S.cfg || {};
  if (!/^\d{2}:\d{2}$/.test(String(S.cfg.attCutoffTime || ""))) {
    S.cfg.attCutoffTime = "13:00";
  }
  if (!S.attMeta || typeof S.attMeta !== "object") {
    S.attMeta = {};
  }
  if (!S.evMeta || typeof S.evMeta !== "object") {
    S.evMeta = {};
  }
  if (!S.docRegister || typeof S.docRegister !== "object") {
    S.docRegister = { counters: { MS: 0, CC: 0, BC: 0, TC: 0 }, records: [] };
  } else {
    S.docRegister.counters = Object.assign({ MS: 0, CC: 0, BC: 0, TC: 0 }, S.docRegister.counters || {});
    if (!Array.isArray(S.docRegister.records)) S.docRegister.records = [];
  }

  // 1. Subject Management Master List
  if (!S.sub || !Array.isArray(S.sub) || S.sub.length === 0) {
    S.sub = [
      { code: "ENG-01", name: "English", cat: "Core", periods: 6, maxMarks: 200, status: "Active", desc: "Grammar, Comprehension, Writing Skills & Literature" },
      { code: "MTH-02", name: "Mathematics", cat: "Core", periods: 6, maxMarks: 200, status: "Active", desc: "Arithmetic, Practical Geometry, Algebra & Mental Math" },
      { code: "BEN-03", name: "Bengali", cat: "Language / MIL", periods: 5, maxMarks: 200, status: "Active", desc: "First Language Mother Tongue & Classical Literature" },
      { code: "HIN-04", name: "Hindi", cat: "Language / MIL", periods: 4, maxMarks: 150, status: "Active", desc: "Second Language Grammar, Vocabulary & Textual Prose" },
      { code: "EVS-05", name: "EVS / Science", cat: "Core", periods: 5, maxMarks: 200, status: "Active", desc: "Environmental Studies, Living Things & Natural Science" },
      { code: "GK-06", name: "G.K", cat: "General", periods: 2, maxMarks: 100, status: "Active", desc: "Current Affairs, Discoveries, Assam Heritage & General Quiz" },
      { code: "DRW-07", name: "Drawing", cat: "Co-Curricular", periods: 2, maxMarks: 125, status: "Active", desc: "Creative Arts, Shading, Perspective & Watercolors" },
      { code: "CMP-08", name: "Computer Studies", cat: "Skill", periods: 2, maxMarks: 100, status: "Active", desc: "Keyboard Fundamentals, Operating Systems & Office Tools" },
      { code: "GME-09", name: "Games & Physical Ed", cat: "Activity", periods: 2, maxMarks: 50, status: "Active", desc: "Morning Drill, Physical Fitness, Yoga & Sportsmanship" }
    ];
  }

  // 2. Class Master Data (1-to-1 Class Teacher mapping; unassigned classes remain null)
  if (!S.clsData || !Array.isArray(S.clsData) || S.clsData.length === 0) {
    const seedAssignments = {
      "1": { id: 2, name: "Ritu Das" },
      "2": { id: 3, name: "Mamoni Nath" },
      "3": { id: 4, name: "Kabir Ahmed" }
    };
    S.clsData = CLS.map((c, idx) => {
      const assigned = seedAssignments[c] || null;
      return {
        cls: c,
        room: "Room " + (101 + idx),
        capacity: 40,
        sections: ["A", "B"],
        teacherId: assigned ? assigned.id : null,
        teacherName: assigned ? assigned.name : "Unassigned",
        assignedSubs: ["English", "Mathematics", "Bengali", "Hindi", "EVS / Science", "G.K", "Drawing", "Computer Studies", "Games & Physical Ed"]
      };
    });
  } else {
    // Clean up legacy fallback bug where teacherId=2 (Ritu Das) defaulted onto 9+ classes
    const rituRows = S.clsData.filter(c => Number(c.teacherId) === 2);
    const hasExplicitRole = Array.isArray(S.stf) && S.stf.some(f => f && f.teacherRole !== undefined);
    if (!hasExplicitRole && rituRows.length > 2) {
      S.clsData.forEach(c => {
        if (Number(c.teacherId) === 2 && String(c.cls) !== "1") {
          c.teacherId = null;
          c.teacherName = "Unassigned";
        }
        if (Number(c.teacherId) === 1 && String(c.cls) === "10") {
          c.teacherId = null;
          c.teacherName = "Unassigned";
        }
      });
    }
  }

  // 3. Teacher Profiles, Sub-Roles (Teacher vs Class Teacher) & Workload Capabilities
  if (S.stf && Array.isArray(S.stf)) {
    S.stf.forEach(f => {
      if (f.type === "Teaching") {
        if (!f.qual) {
          if (f.id === 1) { f.qual = "M.A. (History), B.Ed"; f.spec = "Social Sciences & Institutional Administration"; }
          else if (f.id === 2) { f.qual = "M.A. (English), B.Ed"; f.spec = "Primary & Middle English Language Pedagogy"; }
          else if (f.id === 3) { f.qual = "M.Sc. (Mathematics), B.Ed"; f.spec = "Elementary Arithmetic & Environmental Studies"; }
          else if (f.id === 4) { f.qual = "B.A. (Bengali Hons), D.El.Ed"; f.spec = "Vernacular Literature & Regional Studies"; }
          else { f.qual = "B.Sc., D.El.Ed"; f.spec = "General Science & Elementary Education"; }
        }
        if (!f.maxPeriods) f.maxPeriods = 28;

        const mappedRole = typeof determineStaffRole === "function" ? determineStaffRole(f) : "Teacher";
        if (mappedRole === "Principal") {
          f.teacherRole = f.teacherRole || "Principal";
          f.assignedClass = f.assignedClass || "";
        } else if (f.teacherRole === undefined) {
          const matchedCls = (S.clsData || []).find(c => Number(c.teacherId) === Number(f.id));
          if (matchedCls) {
            f.teacherRole = "Class Teacher";
            f.assignedClass = String(matchedCls.cls);
          } else {
            f.teacherRole = "Teacher";
            f.assignedClass = "";
          }
        } else if (f.teacherRole === "Class Teacher" && f.assignedClass) {
          const targetRow = (S.clsData || []).find(c => String(c.cls) === String(f.assignedClass));
          if (targetRow) {
            targetRow.teacherId = f.id;
            targetRow.teacherName = f.name;
          }
        }

        // Subject & Class Assignments for Examination Marks Entry (canonical f.assigned array)
        const defaultSubjectSeeds = {
          2: [
            { cls: "1", sub: "ENGLISH" },
            { cls: "1", sub: "HINDI" },
            { cls: "1", sub: "DRAWING" },
            { cls: "2", sub: "ENGLISH" }
          ],
          3: [
            { cls: "1", sub: "MATHEMATICS" },
            { cls: "1", sub: "EVS" },
            { cls: "2", sub: "MATHEMATICS" }
          ],
          4: [
            { cls: "1", sub: "BENGALI" },
            { cls: "1", sub: "G.K" },
            { cls: "3", sub: "ENGLISH" }
          ]
        };
        if (f.assigned === undefined) {
          f.assigned = defaultSubjectSeeds[Number(f.id)]
            ? defaultSubjectSeeds[Number(f.id)].map(x => Object.assign({}, x))
            : [];
        } else if (Array.isArray(f.assigned)) {
          const seenAssign = new Set();
          const cleaned = [];
          f.assigned.forEach(item => {
            if (!item || typeof item !== "object") return;
            const clsVal = String(item.cls || "").trim();
            const rawSub = String(item.sub || item.subject || "").trim();
            const normSub = typeof normalizeSubjectKeyForMarks === "function" ? normalizeSubjectKeyForMarks(rawSub) : rawSub.toUpperCase();
            if (!clsVal || !normSub) return;
            const k = `${clsVal}::${normSub}`;
            if (!seenAssign.has(k)) {
              seenAssign.add(k);
              cleaned.push({ cls: clsVal, sub: normSub });
            }
          });
          f.assigned = cleaned;
        } else {
          f.assigned = [];
        }
      } else {
        if (f.teacherRole === undefined) f.teacherRole = "";
        if (f.assignedClass === undefined) f.assignedClass = "";
        if (!Array.isArray(f.assigned)) f.assigned = [];
      }
    });
  }

  // 4. Timetable Period Allocations (with teacher & room assignment)
  if (!S.tt_alloc) {
    S.tt_alloc = {};
    const defaultDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    // Seed Class 1 Section A
    const sampleClass1 = [
      { d: "Mon", p: 1, s: "English", tid: 2, tname: "Ritu Das", rm: "Room 104" },
      { d: "Mon", p: 2, s: "Mathematics", tid: 3, tname: "Mamoni Nath", rm: "Room 104" },
      { d: "Mon", p: 3, s: "Bengali", tid: 4, tname: "Kabir Ahmed", rm: "Room 104" },
      { d: "Mon", p: 4, s: "Lunch", tid: 0, tname: "-", rm: "School Campus" },
      { d: "Mon", p: 5, s: "Hindi", tid: 2, tname: "Ritu Das", rm: "Room 104" },
      { d: "Mon", p: 6, s: "EVS / Science", tid: 3, tname: "Mamoni Nath", rm: "Room 104" },
      { d: "Mon", p: 7, s: "Games & Physical Ed", tid: 1, tname: "L. Makhan Singha", rm: "Playground" },

      { d: "Tue", p: 1, s: "Mathematics", tid: 3, tname: "Mamoni Nath", rm: "Room 104" },
      { d: "Tue", p: 2, s: "English", tid: 2, tname: "Ritu Das", rm: "Room 104" },
      { d: "Tue", p: 3, s: "EVS / Science", tid: 3, tname: "Mamoni Nath", rm: "Room 104" },
      { d: "Tue", p: 4, s: "Lunch", tid: 0, tname: "-", rm: "School Campus" },
      { d: "Tue", p: 5, s: "G.K", tid: 4, tname: "Kabir Ahmed", rm: "Room 104" },
      { d: "Tue", p: 6, s: "Bengali", tid: 4, tname: "Kabir Ahmed", rm: "Room 104" },
      { d: "Tue", p: 7, s: "Drawing", tid: 2, tname: "Ritu Das", rm: "Room 104" }
    ];

    sampleClass1.forEach(item => {
      const k = "1_A_" + item.d + item.p;
      S.tt_alloc[k] = {
        cls: "1",
        sec: "A",
        day: item.d,
        period: item.p,
        sub: item.s,
        teacherId: item.tid,
        teacherName: item.tname,
        room: item.rm
      };
    });

    // Seed Class 2 Section A (To test conflict checking!)
    const sampleClass2 = [
      { d: "Mon", p: 1, s: "Mathematics", tid: 3, tname: "Mamoni Nath", rm: "Room 105" }, // Mamoni Nath is in Class 2 on Mon P1!
      { d: "Mon", p: 2, s: "English", tid: 2, tname: "Ritu Das", rm: "Room 105" },
      { d: "Tue", p: 1, s: "English", tid: 2, tname: "Ritu Das", rm: "Room 105" }
    ];

    sampleClass2.forEach(item => {
      const k = "2_A_" + item.d + item.p;
      S.tt_alloc[k] = {
        cls: "2",
        sec: "A",
        day: item.d,
        period: item.p,
        sub: item.s,
        teacherId: item.tid,
        teacherName: item.tname,
        room: item.rm
      };
    });
  }

  if (!S.tt_published) {
    S.tt_published = { "1_A": true, "2_A": true };
  }

  // 5. Assignment Management Master Records (with Start & Due Date/Time, Submissions, Evaluation)
  if (!S.hw || !Array.isArray(S.hw) || S.hw.length === 0 || !S.hw[0].start) {
    const tDate = today();
    S.hw = [
      {
        id: 1,
        title: "Chapter 4: Reading Comprehension & Nouns Exercise",
        c: "1",
        sec: "A",
        s: "English",
        by: "Ritu Das",
        teacherId: 2,
        start: tDate + " 08:30",
        due: tDate + " 17:00",
        desc: "Read Chapter 4 carefully from reader text. Answer questions 1 to 5 in fair homework notebook and underline all common nouns.",
        attachment: "Class1_English_Ch4_Exercises.pdf",
        totalMarks: 20,
        published: true,
        publishedAt: tDate + " 08:30",
        submissions: [
          {
            studentId: 1,
            studentName: "PRERONA PAUL",
            roll: 20,
            submittedAt: tDate + " 14:15",
            file: "Prerona_Paul_English_Ch4_Answers.pdf",
            note: "Respected Madam, completed all 5 questions and noun identification.",
            status: "On Time",
            marks: 19,
            feedback: "Excellent handwriting and correct identification of nouns. Keep it up!",
            reviewedBy: "Ritu Das",
            reviewedAt: tDate + " 16:30"
          },
          {
            studentId: 5,
            studentName: "BIPLAB ROY",
            roll: 1,
            submittedAt: tDate + " 15:40",
            file: "Biplab_Roy_Ch4_Exercise.pdf",
            note: "Completed homework questions with neat drawings.",
            status: "On Time",
            marks: 18,
            feedback: "Very good effort! Pay attention to question 3 punctuation.",
            reviewedBy: "Ritu Das",
            reviewedAt: tDate + " 16:45"
          }
        ]
      },
      {
        id: 2,
        title: "Multiplication Tables 2-5 & Word Problems",
        c: "1",
        sec: "A",
        s: "Mathematics",
        by: "Mamoni Nath",
        teacherId: 3,
        start: tDate + " 09:00",
        due: tDate + " 16:30",
        desc: "Memorize multiplication tables from 2 to 5. Solve the 8 practical arithmetic word problems given on worksheet page 14.",
        attachment: "Class1_Math_Multiplication_WS.pdf",
        totalMarks: 25,
        published: true,
        publishedAt: tDate + " 09:00",
        submissions: [
          {
            studentId: 1,
            studentName: "PRERONA PAUL",
            roll: 20,
            submittedAt: tDate + " 13:50",
            file: "Prerona_Paul_Math_WS_Sol.pdf",
            note: "All word problems solved step-by-step.",
            status: "On Time",
            marks: 24.5,
            feedback: "Outstanding work! Clear carry-over steps and high calculation accuracy.",
            reviewedBy: "Mamoni Nath",
            reviewedAt: tDate + " 15:00"
          }
        ]
      }
    ];
  }
}

// Synchronize Teacher Sub-Role ("Teacher" vs "Class Teacher") with S.clsData 1-to-1
function syncTeacherClassAssignment(staffId, teacherRole, assignedClass) {
  if (!S) return;
  if (typeof ensureAcademicState === "function" && (!S.clsData || !Array.isArray(S.clsData))) {
    ensureAcademicState();
  }
  S.stf = Array.isArray(S.stf) ? S.stf : [];
  S.clsData = Array.isArray(S.clsData) ? S.clsData : [];

  const staffRec = S.stf.find(f => Number(f.id) === Number(staffId));
  if (!staffRec) return;

  const isTeaching = String(staffRec.type || "").toLowerCase() === "teaching";
  const mappedRole = typeof determineStaffRole === "function" ? determineStaffRole(staffRec) : "Teacher";

  if (!isTeaching) {
    staffRec.teacherRole = "";
    staffRec.assignedClass = "";
  } else if (mappedRole === "Principal") {
    staffRec.teacherRole = "Principal";
    staffRec.assignedClass = "";
  } else if (teacherRole === "Class Teacher" && assignedClass) {
    staffRec.teacherRole = "Class Teacher";
    staffRec.assignedClass = String(assignedClass);
  } else {
    staffRec.teacherRole = "Teacher";
    staffRec.assignedClass = "";
  }

  // Clear this staff member from any classes they previously held unless it's the target class
  S.clsData.forEach(row => {
    if (Number(row.teacherId) === Number(staffRec.id)) {
      if (!(staffRec.teacherRole === "Class Teacher" && String(row.cls) === String(staffRec.assignedClass))) {
        row.teacherId = null;
        row.teacherName = "Unassigned";
      }
    }
  });

  // If designated as Class Teacher, assign them 1-to-1 to the target class row
  if (staffRec.teacherRole === "Class Teacher" && staffRec.assignedClass) {
    let targetRow = S.clsData.find(row => String(row.cls) === String(staffRec.assignedClass));
    if (!targetRow) {
      targetRow = {
        cls: String(staffRec.assignedClass),
        room: "Room " + (101 + S.clsData.length),
        capacity: 40,
        sections: ["A", "B"],
        teacherId: staffRec.id,
        teacherName: staffRec.name,
        assignedSubs: ["English", "Mathematics", "Bengali", "Hindi", "EVS / Science", "G.K", "Drawing", "Computer Studies", "Games & Physical Ed"]
      };
      S.clsData.push(targetRow);
    } else {
      const prevTeacherId = targetRow.teacherId ? Number(targetRow.teacherId) : null;
      if (prevTeacherId && prevTeacherId !== Number(staffRec.id)) {
        const prevTeacher = S.stf.find(f => Number(f.id) === prevTeacherId);
        if (prevTeacher && prevTeacher.teacherRole === "Class Teacher" && String(prevTeacher.assignedClass) === String(staffRec.assignedClass)) {
          prevTeacher.teacherRole = "Teacher";
          prevTeacher.assignedClass = "";
        }
      }
      targetRow.teacherId = staffRec.id;
      targetRow.teacherName = staffRec.name;
    }
  }
}

// Synchronize Teacher's Subject + Class Assignments (for Exam Marks Entry)
function syncTeacherSubjectAssignments(staffId, assignments) {
  if (!S) return [];
  S.stf = Array.isArray(S.stf) ? S.stf : [];
  const staffRec = S.stf.find(f => Number(f.id) === Number(staffId));
  if (!staffRec) return [];

  const isTeaching = String(staffRec.type || "").toLowerCase() === "teaching";
  if (!isTeaching || !Array.isArray(assignments)) {
    staffRec.assigned = [];
    return [];
  }

  const seen = new Set();
  const cleaned = [];
  assignments.forEach(item => {
    if (!item || typeof item !== "object") return;
    const clsVal = String(item.cls || "").trim();
    const rawSub = String(item.sub || item.subject || "").trim();
    const normSub = typeof normalizeSubjectKeyForMarks === "function" ? normalizeSubjectKeyForMarks(rawSub) : rawSub.toUpperCase();
    if (!clsVal || !normSub) return;
    const k = `${clsVal}::${normSub}`;
    if (!seen.has(k)) {
      seen.add(k);
      cleaned.push({ cls: clsVal, sub: normSub });
    }
  });
  staffRec.assigned = cleaned;
  return cleaned;
}

// Call on startup
ensureAcademicState();

// ==========================================================================
// FINANCE, PAYROLL & BANK SALARY ANNEXURE ENGINE (Flowcharts 01 to 11)
// Core Principle: Approved payroll is the single source of truth for payslips,
// salary expenditure, and bank annexures. Unverified bank details and unapproved
// salary amounts are strictly blocked.
// ==========================================================================

let activePayrollTab = "flow"; // "flow", "proc", "annex", "tmpl", "struct", "slips"
let activeSalaryMonth = today().slice(0, 7); // e.g. "2026-10"
let selectedBankTemplateId = "sbi_bulk";

let activeBankAnnexureMode = "official"; // "official" (Printable Monthly Sheet) | "workflow" (Bulk CSV & Workflow)

const IES_BANK_ANNEXURE_MONTH_NAMES = [
  "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
  "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"
];

const IES_DEFAULT_BANK_ANNEXURE_ROWS = [
  { name: "L. Makhan Singha", desig: "H/M", accountNo: "203520040000015", salary: 12550 },
  { name: "Ashotosh Das", desig: "Sc/T", accountNo: "203520040000024", salary: 12000 },
  { name: "Sanjita Singha", desig: "A/T", accountNo: "2035010024152", salary: 10450 },
  { name: "Ratna Nunia", desig: "H/T", accountNo: "2035010024143", salary: 10400 },
  { name: "Mrityunjoy Das", desig: "A/T", accountNo: "2035010035501", salary: 10100 },
  { name: "Champak Ghosh", desig: "A/T", accountNo: "2035010029856", salary: 10750 },
  { name: "Sayiba Rani Dhar", desig: "Gr-IV", accountNo: "2035010098908", salary: 9000 },
  { name: "Sampa Rani Dutta", desig: "A/T", accountNo: "2035010080361", salary: 8950 },
  { name: "Tapan Kumar Roy", desig: "Clerk", accountNo: "2035010091154", salary: 10000 },
  { name: "Bijaya Das", desig: "A/T", accountNo: "2035010082660", salary: 8700 },
  { name: "Gayatri Dutta", desig: "A/T", accountNo: "2035010053385", salary: 8650 },
  { name: "Binita Singha", desig: "A/T", accountNo: "203520040000198", salary: 10400 },
  { name: "Sathi Bhattacharjee", desig: "A/T", accountNo: "2035010060631", salary: 9300 },
  { name: "Uttam Nunia", desig: "Gr-IV", accountNo: "2035010128612", salary: 6100 },
  { name: "Suranjit Roy", desig: "Sc/T", accountNo: "2035010129053", salary: 8350 },
  { name: "Priyangshu Das", desig: "A/T", accountNo: "2035010129046", salary: 7000 },
  { name: "Susmita Paul", desig: "Sc/T", accountNo: "2035010100113", salary: 6300 },
  { name: "Prakash Barman", desig: "A/T", accountNo: "2035010095497", salary: 5750 },
  { name: "Niva Roy", desig: "A/T", accountNo: "2035010149358", salary: 5750 },
  { name: "Chaitali Barman", desig: "A/T", accountNo: "2035010076720", salary: 5600 },
  { name: "Rumi Biswas", desig: "A/T", accountNo: "2035010006255", salary: 5500 },
  { name: "Susmita Singha", desig: "A/T", accountNo: "2035200100016740", salary: 4750 },
  { name: "Lakhmi Sahu", desig: "Gr-IV", accountNo: "2035200100015430", salary: 2800 },
  { name: "Nikita Deb", desig: "M/T", accountNo: "2035200100010460", salary: 3000 },
  { name: "Sandita Singha", desig: "A/T", accountNo: "2035010136228", salary: 4000 },
  { name: "Bidushi Nath", desig: "A/T", accountNo: "2035010142991", salary: 4000 },
  { name: "Pankaj Sonar", desig: "A/T", accountNo: "2035010024107", salary: 8000 },
  { name: "Baby Chanda", desig: "A/T", accountNo: "2035200100022713", salary: 4000 },
  { name: "Purnima Sahu", desig: "Gr-IV", accountNo: "2035010091631", salary: 2700 },
  { name: "Sutapa Dhar", desig: "Sc/T", accountNo: "2035010091251", salary: 4000 }
];

function iesFormatIndianAmount(num) {
  const n = Number(num);
  const val = Number.isFinite(n) ? n : 0;
  return val.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function iesAmountToIndianWords(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) return "Zero Only";
  const rounded = Math.round(num * 100);
  const rupees = Math.floor(rounded / 100);
  const paise = rounded % 100;

  const ones = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
    "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
    "Seventeen", "Eighteen", "Nineteen"
  ];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

  function twoDigits(n) {
    if (n === 0) return "";
    if (n < 20) return ones[n];
    const t = Math.floor(n / 10);
    const o = n % 10;
    return tens[t] + (o ? " " + ones[o] : "");
  }

  function belowThousand(n) {
    if (n === 0) return "";
    const h = Math.floor(n / 100);
    const rem = n % 100;
    const parts = [];
    if (h) parts.push(ones[h] + " Hundred");
    if (rem) parts.push(twoDigits(rem));
    return parts.join(" ");
  }

  function convertInt(n) {
    if (n === 0) return "Zero";
    const parts = [];
    const crore = Math.floor(n / 10000000);
    n %= 10000000;
    const lakh = Math.floor(n / 100000);
    n %= 100000;
    const thousand = Math.floor(n / 1000);
    n %= 1000;
    const rest = n;

    if (crore) parts.push(convertInt(crore) + " Crore");
    if (lakh) parts.push(twoDigits(lakh) + " Lakh");
    if (thousand) parts.push(twoDigits(thousand) + " Thousand");
    if (rest) parts.push(belowThousand(rest));
    return parts.join(" ");
  }

  let words = rupees > 0 ? convertInt(rupees) : "Zero";
  if (paise > 0) {
    words += (rupees > 0 ? " and " : "") + twoDigits(paise) + " Paise";
  }
  return words + " Only";
}

function getBankAnnexureMonthLabel(monthStr) {
  const parts = String(monthStr || today().slice(0, 7)).split("-");
  const yr = parts[0] || String(new Date().getFullYear());
  const moIdx = parseInt(parts[1], 10) - 1;
  const moName = IES_BANK_ANNEXURE_MONTH_NAMES[moIdx] || "NOVEMBER";
  return `${moName}/${yr}`;
}

function ensureMonthlyBankAnnexureSheet(monthStr) {
  if (!S) return null;
  if (!S.bankAnnexureDefaults) {
    S.bankAnnexureDefaults = {
      headingTitle: "BANK ANNEXURE",
      schoolTitle: "IDEAL ENGLISH SCHOOL, DHOLAI BAZAR, CACHAR",
      subHeadingPrefix: "STAFF SALARIES FOR THE MONTH OF",
      schoolBankAc: "2035050001137",
      signLeftLine1: "Authorised Signatory",
      signLeftLine2: "Secretary / Manager",
      signLeftLine3: "IDEAL ENGLISH SCHOOL",
      signRightLine1: "Authorised Signatory",
      signRightLine2: "President",
      signRightLine3: "IDEAL ENGLISH SCHOOL"
    };
  }
  if (!S.monthlyBankAnnexures || typeof S.monthlyBankAnnexures !== "object") {
    S.monthlyBankAnnexures = {};
  }

  const key = /^\d{4}-\d{2}$/.test(String(monthStr || "")) ? String(monthStr) : today().slice(0, 7);
  if (!S.monthlyBankAnnexures[key]) {
    const existingKeys = Object.keys(S.monthlyBankAnnexures).sort().reverse();
    const prevSheet = existingKeys.length ? S.monthlyBankAnnexures[existingKeys[0]] : null;
    const sourceRows = (prevSheet && Array.isArray(prevSheet.rows) && prevSheet.rows.length)
      ? prevSheet.rows
      : IES_DEFAULT_BANK_ANNEXURE_ROWS;

    const d = S.bankAnnexureDefaults;
    S.monthlyBankAnnexures[key] = {
      month: key,
      headingTitle: d.headingTitle || "BANK ANNEXURE",
      schoolTitle: d.schoolTitle || "IDEAL ENGLISH SCHOOL, DHOLAI BAZAR, CACHAR",
      subHeadingPrefix: d.subHeadingPrefix || "STAFF SALARIES FOR THE MONTH OF",
      monthLabel: getBankAnnexureMonthLabel(key),
      schoolBankAc: d.schoolBankAc || "2035050001137",
      signLeftLine1: d.signLeftLine1 || "Authorised Signatory",
      signLeftLine2: d.signLeftLine2 || "Secretary / Manager",
      signLeftLine3: d.signLeftLine3 || "IDEAL ENGLISH SCHOOL",
      signRightLine1: d.signRightLine1 || "Authorised Signatory",
      signRightLine2: d.signRightLine2 || "President",
      signRightLine3: d.signRightLine3 || "IDEAL ENGLISH SCHOOL",
      updatedAt: today(),
      rows: sourceRows.map(r => ({
        name: String(r.name || ""),
        desig: String(r.desig || ""),
        accountNo: String(r.accountNo || ""),
        salary: Number(r.salary) || 0
      }))
    };
  }
  return S.monthlyBankAnnexures[key];
}

function ensureProxyState() {
  if (!S) return;
  if (!Array.isArray(S.proxies)) {
    S.proxies = [];
  }
  S.cfg = S.cfg || {};
  const rateNum = Number(S.cfg.proxyRate);
  if (!Number.isFinite(rateNum) || rateNum < 0) {
    S.cfg.proxyRate = 150;
  }
}

function ensureFinancePayrollState() {
  if (!S) return;
  ensureProxyState();

  // 1. Enrich Staff Profiles with Bank Verification & Employment Category (Flowcharts 04, 06)
  if (S.stf && Array.isArray(S.stf)) {
    const bankPresets = [
      { id: 1, empCat: "Regular", bank: "State Bank of India", ac: "30849201948", ifsc: "SBIN0007421", branch: "Dholai Bazar", ver: true, basic: 34000, da: 3400, hra: 3400, conv: 1200, med: 800, pf: 4080, pt: 200 },
      { id: 2, empCat: "Regular", bank: "State Bank of India", ac: "31958204912", ifsc: "SBIN0007421", branch: "Dholai Bazar", ver: true, basic: 24000, da: 2400, hra: 2400, conv: 1000, med: 600, pf: 2880, pt: 200 },
      { id: 3, empCat: "Contractual", bank: "Assam Gramin Vikash Bank", ac: "7194020194821", ifsc: "AGVB0001042", branch: "Dholai", ver: true, basic: 18000, da: 1800, hra: 1800, conv: 800, med: 400, pf: 2160, pt: 200 },
      { id: 4, empCat: "Regular", bank: "Punjab National Bank", ac: "04820001948214", ifsc: "PUNB0048200", branch: "Silchar Main", ver: true, basic: 18000, da: 1800, hra: 1800, conv: 800, med: 400, pf: 2160, pt: 200 },
      { id: 5, empCat: "Regular", bank: "State Bank of India", ac: "32948201945", ifsc: "SBIN0007421", branch: "Dholai Bazar", ver: true, basic: 13000, da: 1300, hra: 1300, conv: 600, med: 400, pf: 1560, pt: 200 },
      { id: 6, empCat: "Regular", bank: "HDFC Bank", ac: "50100294819482", ifsc: "HDFC0001948", branch: "Silchar", ver: true, basic: 16000, da: 1600, hra: 1600, conv: 800, med: 400, pf: 1920, pt: 200 }
    ];

    S.stf.forEach(f => {
      const preset = bankPresets.find(p => p.id === f.id);
      if (!f.empCategory) f.empCategory = preset ? preset.empCat : (f.type === "Teaching" ? "Regular" : "Contractual");
      if (!f.bank) f.bank = preset ? preset.bank : "State Bank of India";
      if (!f.accountNo) f.accountNo = preset ? preset.ac : "308400019" + String(f.id).padStart(3, '0');
      if (!f.ifsc) f.ifsc = preset ? preset.ifsc : "SBIN0007421";
      if (!f.bankBranch) f.bankBranch = preset ? preset.branch : "Dholai Bazar";
      if (f.bankVerified === undefined) f.bankVerified = preset ? preset.ver : true;

      // Structured Salary Breakdown (Flowchart 04)
      if (!f.salaryStructure) {
        f.salaryStructure = {
          basic: f.basic || (preset ? preset.basic : 15000),
          da: preset ? preset.da : Math.round((f.basic || 15000) * 0.1),
          hra: preset ? preset.hra : Math.round((f.basic || 15000) * 0.1),
          conveyance: preset ? preset.conv : 800,
          medical: preset ? preset.med : 500,
          special: 0,
          pf: preset ? preset.pf : Math.round((f.basic || 15000) * 0.12),
          pt: preset ? preset.pt : 200,
          tds: 0,
          advanceDeduction: f.adv || 0,
          effectiveDate: "2026-04-01",
          versions: [
            { date: "2026-04-01", basic: f.basic, changedBy: "Principal (L. Makhan Singha)", reason: "Annual Session 2026-27 Scale Revision" }
          ]
        };
      }
    });
  }

  // 2. Multiple Bank Accounts & Cash Book (Flowchart 02, Cash & Bank Management)
  if (!S.bankAccounts || !Array.isArray(S.bankAccounts)) {
    S.bankAccounts = [
      { id: "sbi_main", name: "State Bank of India - Main School Account", ac: "38491029481", ifsc: "SBIN0007421", branch: "Dholai Bazar", type: "Current Account", balance: 548200 },
      { id: "agvb_fees", name: "Assam Gramin Vikash Bank - Fee Collection", ac: "71940192841", ifsc: "AGVB0001042", branch: "Dholai", type: "Savings Account", balance: 215400 },
      { id: "cash_book", name: "School Cash Book & Counter Chest", ac: "OFFICE-CASH-01", ifsc: "-", branch: "Ideal English School Office", type: "Cash in Hand", balance: 64800 }
    ];
  }

  // 3. Configurable Bank Annexure Templates (Flowchart 07)
  if (!S.bankTemplates || !Array.isArray(S.bankTemplates)) {
    S.bankTemplates = [
      {
        id: "sbi_bulk",
        name: "State Bank of India (SBI) - CMP Bulk Salary Annexure",
        bankName: "State Bank of India",
        debitAccount: "38491029481",
        narration: "SALARY DISBURSEMENT IES",
        format: "Excel / CSV",
        columns: [
          { key: "accountNo", label: "Beneficiary Account Number", width: 22 },
          { key: "name", label: "Beneficiary Name", width: 26 },
          { key: "netPay", label: "Salary Amount (INR)", width: 16 },
          { key: "narration", label: "Transaction Narration", width: 24 },
          { key: "ifsc", label: "IFSC Code", width: 14 },
          { key: "debitAccount", label: "School Debit Account", width: 22 }
        ]
      },
      {
        id: "agvb_format",
        name: "Assam Gramin Vikash Bank (AGVB) - Salary Schedule",
        bankName: "Assam Gramin Vikash Bank",
        debitAccount: "71940192841",
        narration: "STAFF SALARY",
        format: "Excel / PDF",
        columns: [
          { key: "sl", label: "Sl No", width: 8 },
          { key: "empId", label: "Emp ID", width: 12 },
          { key: "name", label: "Staff Name", width: 24 },
          { key: "desig", label: "Designation", width: 18 },
          { key: "accountNo", label: "AGVB Account Number", width: 20 },
          { key: "ifsc", label: "Branch IFSC", width: 14 },
          { key: "netPay", label: "Net Payable (Rs)", width: 16 }
        ]
      },
      {
        id: "hdfc_cms",
        name: "HDFC Bank CMS Bulk Payment Layout",
        bankName: "HDFC Bank",
        debitAccount: "50100294819482",
        narration: "SALARY CR",
        format: "CSV",
        columns: [
          { key: "payType", label: "Payment Type", width: 12 },
          { key: "accountNo", label: "Beneficiary Account", width: 20 },
          { key: "netPay", label: "Amount", width: 14 },
          { key: "name", label: "Beneficiary Name", width: 24 },
          { key: "ifsc", label: "IFSC Code", width: 14 },
          { key: "narration", label: "Customer Reference", width: 20 }
        ]
      },
      {
        id: "pnb_bulk",
        name: "Punjab National Bank (PNB) - Corporate NEFT",
        bankName: "Punjab National Bank",
        debitAccount: "04820001948214",
        narration: "IES SALARY CR",
        format: "Excel / CSV",
        columns: [
          { key: "refNo", label: "Ref No", width: 14 },
          { key: "name", label: "Beneficiary Name", width: 24 },
          { key: "accountNo", label: "Account No", width: 20 },
          { key: "ifsc", label: "IFSC", width: 14 },
          { key: "netPay", label: "Net Salary Amount", width: 16 },
          { key: "narration", label: "Remarks", width: 20 }
        ]
      },
      {
        id: "standard_excel",
        name: "Standard School Board Salary Annexure (All Banks)",
        bankName: "All Scheduled Banks",
        debitAccount: "38491029481",
        narration: "STAFF SALARY TRANSFER",
        format: "Excel / PDF",
        columns: [
          { key: "sl", label: "Sl No", width: 6 },
          { key: "empId", label: "Emp ID", width: 12 },
          { key: "name", label: "Employee Name", width: 24 },
          { key: "desig", label: "Designation", width: 18 },
          { key: "bank", label: "Bank Name", width: 22 },
          { key: "accountNo", label: "Account Number", width: 20 },
          { key: "ifsc", label: "IFSC Code", width: 14 },
          { key: "gross", label: "Gross Salary", width: 14 },
          { key: "deductions", label: "Total Deductions", width: 14 },
          { key: "netPay", label: "Net Payable (INR)", width: 16 }
        ]
      }
    ];
  }

  // 4. Initialize Monthly Payroll Workflow Records (Flowchart 03, 08)
  if (!S.pr) S.pr = {};
  
  // Seed current month if empty
  const currentMonth = today().slice(0, 7);
  if (!S.pr[currentMonth]) {
    const calculatedRecords = S.stf.map(f => computeDetailedStaffSalary(f, currentMonth));
    const grossSum = calculatedRecords.reduce((acc, r) => acc + r.gross, 0);
    const dedSum = calculatedRecords.reduce((acc, r) => acc + r.totalDeductions, 0);
    const netSum = calculatedRecords.reduce((acc, r) => acc + r.netPay, 0);

    S.pr[currentMonth] = {
      month: currentMonth,
      status: "Approved & Locked",
      _autoSeeded: true,
      createdAt: currentMonth + "-01",
      createdBy: "Sunita Devi (Accountant)",
      reviewedBy: "Sunita Devi (Finance/HR)",
      approvedBy: "L. Makhan Singha (Headmaster)",
      approvedAt: currentMonth + "-02 11:30 AM",
      locked: true,
      totalGross: grossSum,
      totalDeductions: dedSum,
      totalNet: netSum,
      staffCount: S.stf.length,
      staffRecords: calculatedRecords,
      bankAnnexureGenerated: true,
      bankAnnexureId: "ANNEX-" + currentMonth.replace("-", "") + "-001"
    };
  }

  // 5. Initialize Bank Annexures Archive (Flowchart 06)
  if (!S.bankAnnexures || !Array.isArray(S.bankAnnexures)) {
    const currentPr = S.pr[currentMonth];
    S.bankAnnexures = [
      {
        id: "ANNEX-" + currentMonth.replace("-", "") + "-001",
        month: currentMonth,
        templateId: "sbi_bulk",
        templateName: "State Bank of India (SBI) - CMP Bulk Salary Annexure",
        debitAccount: "38491029481",
        bankName: "State Bank of India",
        beneficiaryCount: S.stf.length,
        totalAmount: currentPr ? currentPr.totalNet : 124800,
        status: "Reconciled & Paid",
        createdAt: currentMonth + "-02 14:00",
        createdBy: "Sunita Devi (Accountant)",
        authorisedBy: "L. Makhan Singha (Headmaster)",
        submittedToBankAt: currentMonth + "-03 10:15",
        bankReference: "SBI/NEFT/2026/8492019",
        reconciledAt: currentMonth + "-03 16:30",
        locked: true
      }
    ];
  }

  // 6. Initialize Monthly Printable Bank Annexure Register (Official School Layout)
  ensureMonthlyBankAnnexureSheet(activeSalaryMonth || currentMonth);
}

// Compute detailed salary structure & net pay for any staff member
function computeDetailedStaffSalary(f, monthStr) {
  const struct = f.salaryStructure || {
    basic: f.basic || 15000,
    da: Math.round((f.basic || 15000) * 0.1),
    hra: Math.round((f.basic || 15000) * 0.1),
    conveyance: 800,
    medical: 500,
    special: 0,
    pf: Math.round((f.basic || 15000) * 0.12),
    pt: 200,
    tds: 0,
    advanceDeduction: 0
  };

  const basic = struct.basic || 15000;
  const da = struct.da || 0;
  const hra = struct.hra || 0;
  const conv = struct.conveyance || 0;
  const med = struct.medical || 0;
  const spec = struct.special || 0;

  // Approved Proxy / Substitution Extra Pay for this month
  let proxyCount = 0;
  let proxyAllowance = 0;
  if (typeof S !== "undefined" && S && Array.isArray(S.proxies)) {
    const defaultProxyRate = (S.cfg && Number.isFinite(Number(S.cfg.proxyRate))) ? Number(S.cfg.proxyRate) : 150;
    S.proxies.forEach(p => {
      if (p && p.status === "Approved" && Number(p.coveringStaffId) === Number(f.id) && String(p.date || "").startsWith(monthStr)) {
        proxyCount++;
        const rawAmt = p.amount != null ? p.amount : (p.rate != null ? p.rate : defaultProxyRate);
        proxyAllowance += Math.max(0, Math.round(Number(rawAmt) || 0));
      }
    });
  }

  const totalAllowances = da + hra + conv + med + spec + proxyAllowance;
  const gross = basic + totalAllowances;

  // Absent days calculation from staff attendance S.sa
  let absentDays = 0;
  if (S.sa) {
    for (const d in S.sa) {
      if (d.startsWith(monthStr) && S.sa[d][f.id] === "A") {
        absentDays++;
      }
    }
  }

  // Standard formula: 1 day salary = Basic / 26 working days
  const absentDeduction = Math.round((basic / 26) * absentDays);

  const applyPf = S.cfg ? S.cfg.pf : true;
  const pf = applyPf ? (struct.pf || Math.round(basic * 0.12)) : 0;
  const pt = struct.pt || 200;
  const tds = struct.tds || 0;
  const adv = struct.advanceDeduction || 0;

  const totalDeductions = absentDeduction + pf + pt + tds + adv;
  const netPay = Math.max(0, gross - totalDeductions);

  return {
    empId: f.id,
    empCode: "IES-EMP-" + String(f.id).padStart(3, '0'),
    name: f.name,
    desig: f.desig,
    type: f.type,
    category: f.empCategory || "Regular",
    bank: f.bank || "State Bank of India",
    accountNo: f.accountNo || "-",
    ifsc: f.ifsc || "-",
    bankBranch: f.bankBranch || "Dholai Bazar",
    bankVerified: f.bankVerified !== false,
    basic: basic,
    da: da,
    hra: hra,
    conveyance: conv,
    medical: med,
    special: spec,
    proxyCount: proxyCount,
    proxyAllowance: proxyAllowance,
    totalAllowances: totalAllowances,
    gross: gross,
    absentDays: absentDays,
    absentDeduction: absentDeduction,
    pf: pf,
    pt: pt,
    tds: tds,
    advances: adv,
    totalDeductions: totalDeductions,
    netPay: netPay
  };
}

// calculateStaffSalary defined downstream at line 3810

// Call state initialization
ensureFinancePayrollState();


ensureFinancePayrollState();


// Global active view state
var currentView = "dash";
var currentRole = "Admin";


let activeClass = "1";
let activeSection = "all";
let activeDate = today();
let activeStaffId = "all";
let activeStudentId = 1;
let globalSearchQuery = "";


// --- Core State Variables ---
let core_activeOverviewTab = "overview";
let core_activeFeeTab = "total_collected"; // "total_collected" or "pending_dues"
let core_activeFeeStudentType = "new"; // "new" or "old"
let core_activeFeeClass = "all";
let core_activeAttendanceTab = "student"; // "student" or "teacher"
let core_activeAttendanceClass = "all";
let core_activeAttendanceSection = "all";
let core_activeAttendanceDate = today();
let core_activeFinancialReport = "daily_income_expense";
let core_activeStaffTab = "directory"; // "directory", "attendance", "payroll"
let core_activeNewAdmClass = "all";

// Helper: Get New Students vs Old Students
function core_getNewStudents() {
  return S.stu.filter(s => s.admType === "New Admission" || s.fundingType === "rte" || s.id % 3 === 0);
}
function core_getOldStudents() {
  const newStus = core_getNewStudents();
  return S.stu.filter(s => !newStus.some(n => n.id === s.id));
}

// Tab Switcher for Overview
