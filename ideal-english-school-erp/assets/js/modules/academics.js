// ==========================================
// MODULE 4: ACADEMIC MANAGEMENT & CLASSES (Flowchart Implementation)
// ==========================================
// ==========================================================================
// ACADEMIC MANAGEMENT UI & WORKFLOW CONTROLLERS
// ==========================================================================

function renderAcademicManagement(initialTab) {
  ensureAcademicState();
  if (initialTab) activeAcademicTab = initialTab;

  $("#headerBanner").innerHTML = `
    <div class="banner-top">
      <div>
        <h1 class="banner-title">Academic Management Hub</h1>
        <p class="banner-sub">Unified Curriculum, Timetable Scheduling, Classroom Logistics, Faculty Workload & Assignment Evaluation Pipeline</p>
      </div>
      <div class="banner-actions">
        <button class="btn btn-white btn-sm" onclick="openTimetableWizardModal()">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
          Schedule Wizard
        </button>
        <button class="btn btn-warning btn-sm" onclick="openCreateAssignmentModal()">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          Create Assignment
        </button>
      </div>
    </div>
  `;
  $("#statCards").innerHTML = "";

  // Render Core Tab Bar
  const tabs = [
    { id: "hub", label: "Flowchart Architecture", icon: "&#127891;", badge: "Flow" },
    { id: "tt", label: "Timetable & Scheduling", icon: "&#128197;", badge: "Live Grid" },
    { id: "cls", label: "Class Management", icon: "&#127979;", badge: CLS.length + " Grades" },
    { id: "sub", label: "Subject Management", icon: "&#128218;", badge: S.sub.length + " Subs" },
    { id: "stf", label: "Teacher Management", icon: "&#128104;&#8205;&#127979;", badge: "Workload" },
    { id: "hw", label: "Assignment Management", icon: "&#128221;", badge: S.hw.length + " Active" }
  ];

  let bodyContent = `
    <div class="nav-tabs" style="margin-bottom: 20px; border-bottom: 1px solid var(--border-subtle);">
      ${tabs.map(t => `
        <button class="nav-tab ${activeAcademicTab === t.id ? 'active' : ''}" onclick="switchAcademicTab('${t.id}')" style="display: inline-flex; align-items: center; gap: 8px;">
          <span>${t.icon}</span>
          <span>${t.label}</span>
          <span class="badge ${activeAcademicTab === t.id ? 'badge-primary' : 'badge-secondary'}" style="font-size: 10px; padding: 2px 6px;">${t.badge}</span>
        </button>
      `).join("")}
    </div>
    <div id="academicTabContainer">
  `;

  if (activeAcademicTab === "hub") {
    bodyContent += renderAcademicFlowchartHubHtml();
  } else if (activeAcademicTab === "tt") {
    bodyContent += renderAcademicTimetableHtml();
  } else if (activeAcademicTab === "cls") {
    bodyContent += renderAcademicClassesHtml();
  } else if (activeAcademicTab === "sub") {
    bodyContent += renderAcademicSubjectsHtml();
  } else if (activeAcademicTab === "stf") {
    bodyContent += renderAcademicTeachersHtml();
  } else if (activeAcademicTab === "hw") {
    bodyContent += renderAcademicAssignmentsHtml();
  }

  bodyContent += `</div>`;
  $("#pageContent").innerHTML = bodyContent;
}

function switchAcademicTab(tabId) {
  activeAcademicTab = tabId;
  renderAcademicManagement();
}

// ==========================================================================
// TAB 1: INTERACTIVE FLOWCHART HUB (Matching Diagram Exactly)
// ==========================================================================
function renderAcademicFlowchartHubHtml() {
  const publishedCount = Object.keys(S.tt_published || {}).length;
  const totalAssignments = S.hw ? S.hw.length : 0;
  const totalSubmissions = (S.hw || []).reduce((acc, h) => acc + (h.submissions ? h.submissions.length : 0), 0);

  return `
    <div class="card" style="margin-bottom: 20px; background: linear-gradient(180deg, #1e2433 0%, #171b26 100%); border: 1px solid rgba(99,102,241,0.25);">
      <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <div class="card-title" style="display: flex; align-items: center; gap: 10px;">
            <span style="font-size: 20px;">&#9881;</span>
            <span>Academic Management &middot; Interactive System Architecture</span>
          </div>
          <p style="font-size: 12px; color: var(--text-muted); margin: 4px 0 0 0;">
            Direct functional mapping of the Ideal English School administrative diagram. Click any node to execute the workflow.
          </p>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-primary btn-sm" onclick="openTimetableWizardModal()">
            Launch Timetable Wizard
          </button>
          <button class="btn btn-warning btn-sm" onclick="openCreateAssignmentModal()">
            New Assignment
          </button>
        </div>
      </div>
      <div class="card-body">
        <!-- Root Card -->
        <div style="display: flex; justify-content: center; margin-bottom: 25px;">
          <div style="background: #283149; border: 2px solid #6366f1; border-radius: 10px; padding: 12px 28px; text-align: center; box-shadow: 0 4px 15px rgba(99,102,241,0.25);">
            <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #a5b4fc; font-weight: 700;">ERP Admin Dashboard</div>
            <div style="font-size: 18px; font-weight: 800; color: #ffffff; margin-top: 2px;">Academic Management</div>
            <div style="font-size: 11px; color: #c7d2fe; margin-top: 4px;">Unified Operational Control Room</div>
          </div>
        </div>

        <!-- 5 Master Branches Grid -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px;">
          
          <!-- Branch 1: Timetable & Scheduling -->
          <div style="background: #1b202e; border: 1px solid #3b82f6; border-radius: 8px; padding: 14px; position: relative;">
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(59,130,246,0.3); padding-bottom: 8px; margin-bottom: 10px;">
              <b style="color: #60a5fa; font-size: 14px;">1. Timetable & Scheduling</b>
              <span class="badge badge-info">${publishedCount} Published</span>
            </div>
            <div style="font-size: 12px; color: var(--text-muted); line-height: 1.6;">
              <div style="padding: 4px 8px; background: rgba(59,130,246,0.1); border-radius: 4px; margin-bottom: 5px;">&bull; Select Class & Section</div>
              <div style="padding: 4px 8px; background: rgba(59,130,246,0.1); border-radius: 4px; margin-bottom: 5px;">&bull; Select Subject & Teacher</div>
              <div style="padding: 4px 8px; background: rgba(249,177,21,0.15); border-radius: 4px; margin-bottom: 5px; color: var(--warning);">&bull; <b>Check Teacher Availability</b></div>
              <div style="padding: 4px 8px; background: rgba(239,68,68,0.15); border-radius: 4px; margin-bottom: 5px; color: var(--danger);">&rarr; <i>If Busy: Show Busy Schedule & Re-route</i></div>
              <div style="padding: 4px 8px; background: rgba(34,197,94,0.15); border-radius: 4px; margin-bottom: 5px; color: var(--success);">&bull; Check Classroom & Period (No Conflict)</div>
              <div style="padding: 4px 8px; background: rgba(99,102,241,0.2); border-radius: 4px; color: #a5b4fc;">&bull; Save & Publish Timetable</div>
            </div>
            <button class="btn btn-outline btn-sm" style="width: 100%; margin-top: 12px;" onclick="switchAcademicTab('tt')">Open Timetable</button>
          </div>

          <!-- Branch 2: Class Management -->
          <div style="background: #1b202e; border: 1px solid #10b981; border-radius: 8px; padding: 14px;">
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(16,185,129,0.3); padding-bottom: 8px; margin-bottom: 10px;">
              <b style="color: #34d399; font-size: 14px;">2. Class Management</b>
              <span class="badge badge-success">${CLS.length} Grades</span>
            </div>
            <div style="font-size: 12px; color: var(--text-muted); line-height: 1.6;">
              <div style="padding: 4px 8px; background: rgba(16,185,129,0.1); border-radius: 4px; margin-bottom: 5px;">&bull; Add / Edit Classes</div>
              <div style="padding: 4px 8px; background: rgba(16,185,129,0.1); border-radius: 4px; margin-bottom: 5px;">&bull; Room Allocation & Capacity</div>
              <div style="padding: 4px 8px; background: rgba(16,185,129,0.1); border-radius: 4px; margin-bottom: 5px;">&bull; Assign Sections (A, B)</div>
              <div style="padding: 4px 8px; background: rgba(16,185,129,0.1); border-radius: 4px; margin-bottom: 5px;">&bull; Allocate & Reassign Students</div>
              <div style="padding: 4px 8px; background: rgba(16,185,129,0.1); border-radius: 4px;">&bull; Enrolled Strength Tracking</div>
            </div>
            <button class="btn btn-outline btn-sm" style="width: 100%; margin-top: 12px;" onclick="switchAcademicTab('cls')">Manage Classes</button>
          </div>

          <!-- Branch 3: Subject Management -->
          <div style="background: #1b202e; border: 1px solid #8b5cf6; border-radius: 8px; padding: 14px;">
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(139,92,246,0.3); padding-bottom: 8px; margin-bottom: 10px;">
              <b style="color: #a78bfa; font-size: 14px;">3. Subject Management</b>
              <span class="badge badge-primary">${S.sub.length} Subjects</span>
            </div>
            <div style="font-size: 12px; color: var(--text-muted); line-height: 1.6;">
              <div style="padding: 4px 8px; background: rgba(139,92,246,0.1); border-radius: 4px; margin-bottom: 5px;">&bull; View Subject List</div>
              <div style="padding: 4px 8px; background: rgba(139,92,246,0.1); border-radius: 4px; margin-bottom: 5px;">&bull; Add New Subject</div>
              <div style="padding: 4px 8px; background: rgba(139,92,246,0.1); border-radius: 4px; margin-bottom: 5px;">&bull; Edit / Deactivate Subject</div>
              <div style="padding: 4px 8px; background: rgba(139,92,246,0.1); border-radius: 4px; margin-bottom: 5px;">&bull; Assign Subject to Class</div>
              <div style="padding: 4px 8px; background: rgba(249,177,21,0.15); border-radius: 4px; color: var(--warning);">&rarr; <b>Assign Qualified Teacher</b></div>
            </div>
            <button class="btn btn-outline btn-sm" style="width: 100%; margin-top: 12px;" onclick="switchAcademicTab('sub')">Manage Subjects</button>
          </div>

          <!-- Branch 4: Teacher Management -->
          <div style="background: #1b202e; border: 1px solid #f59e0b; border-radius: 8px; padding: 14px;">
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(245,158,11,0.3); padding-bottom: 8px; margin-bottom: 10px;">
              <b style="color: var(--warning); font-size: 14px;">4. Teacher Management</b>
              <span class="badge badge-warning">${S.stf.filter(f => f.type === 'Teaching').length} Faculty</span>
            </div>
            <div style="font-size: 12px; color: var(--text-muted); line-height: 1.6;">
              <div style="padding: 4px 8px; background: rgba(245,158,11,0.1); border-radius: 4px; margin-bottom: 5px;">&bull; Assign Qualified Teacher</div>
              <div style="padding: 4px 8px; background: rgba(245,158,11,0.1); border-radius: 4px; margin-bottom: 5px;">&bull; Qualification & Specialization</div>
              <div style="padding: 4px 8px; background: rgba(245,158,11,0.1); border-radius: 4px; margin-bottom: 5px;">&bull; Assigned Subjects & Classes</div>
              <div style="padding: 4px 8px; background: rgba(245,158,11,0.1); border-radius: 4px; margin-bottom: 5px;">&bull; Weekly Availability Schedule</div>
              <div style="padding: 4px 8px; background: rgba(34,197,94,0.15); border-radius: 4px; color: var(--success);">&bull; <b>Live Workload Progress Meter</b></div>
            </div>
            <button class="btn btn-outline btn-sm" style="width: 100%; margin-top: 12px;" onclick="switchAcademicTab('stf')">Teacher Profiles</button>
          </div>

          <!-- Branch 5: Assignment Management -->
          <div style="background: #1b202e; border: 1px solid #ec4899; border-radius: 8px; padding: 14px;">
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(236,72,153,0.3); padding-bottom: 8px; margin-bottom: 10px;">
              <b style="color: #f472b6; font-size: 14px;">5. Assignment Management</b>
              <span class="badge badge-danger">${totalAssignments} Tasks</span>
            </div>
            <div style="font-size: 12px; color: var(--text-muted); line-height: 1.6;">
              <div style="padding: 4px 8px; background: rgba(236,72,153,0.1); border-radius: 4px; margin-bottom: 5px;">&bull; Teacher Login / Class Select</div>
              <div style="padding: 4px 8px; background: rgba(236,72,153,0.1); border-radius: 4px; margin-bottom: 5px;">&bull; Set Start & Due Date/Time</div>
              <div style="padding: 4px 8px; background: rgba(236,72,153,0.1); border-radius: 4px; margin-bottom: 5px;">&bull; Attach File & Instructions</div>
              <div style="padding: 4px 8px; background: rgba(236,72,153,0.1); border-radius: 4px; margin-bottom: 5px;">&bull; Publish & Student Notifications</div>
              <div style="padding: 4px 8px; background: rgba(34,197,94,0.15); border-radius: 4px; margin-bottom: 5px; color: var(--success);">&bull; <b>Check Submission Time (On Time/Late)</b></div>
              <div style="padding: 4px 8px; background: rgba(99,102,241,0.2); border-radius: 4px; color: #a5b4fc;">&bull; Teacher Review, Marks & Feedback</div>
            </div>
            <button class="btn btn-outline btn-sm" style="width: 100%; margin-top: 12px;" onclick="switchAcademicTab('hw')">Open Assignments</button>
          </div>

        </div>
      </div>
    </div>
  `;
}

// ==========================================================================
// TAB 2: TIMETABLE & SCHEDULING (With Availability & Conflict Engine)
// ==========================================================================
function renderAcademicTimetableHtml() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const periods = [1, 2, 3, 4, 5, 6, 7];
  const periodTimes = [
    "09:00 - 09:45",
    "09:45 - 10:30",
    "10:30 - 11:15",
    "11:15 - 11:55", // Lunch
    "11:55 - 12:35",
    "12:35 - 01:15",
    "01:15 - 02:00"
  ];

  const pubKey = activeTtClass + "_" + activeTtSec;
  const isPub = S.tt_published && S.tt_published[pubKey];

  return `
    <div class="card" style="margin-bottom: 20px;">
      <div class="card-header" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <div class="form-group" style="margin-bottom: 0;">
            <select class="form-select" id="ttClsSelect" onchange="activeTtClass=this.value; renderAcademicManagement('tt');" style="width: auto; font-weight: 700;">
              ${CLS.map(c => `<option value="${c}" ${c === activeTtClass ? 'selected' : ''}>Class ${rom(c)}</option>`).join("")}
            </select>
          </div>
          <div class="form-group" style="margin-bottom: 0;">
            <select class="form-select" id="ttSecSelect" onchange="activeTtSec=this.value; renderAcademicManagement('tt');" style="width: auto; font-weight: 700;">
              ${SEC.map(s => `<option value="${s}" ${s === activeTtSec ? 'selected' : ''}>Section ${s}</option>`).join("")}
            </select>
          </div>
          <span class="badge ${isPub ? 'badge-success' : 'badge-warning'}" style="font-size: 11px;">
            ${isPub ? '&#10003; Published to Students & Parents' : '&#9888; Draft Mode'}
          </span>
        </div>

        <div style="display: flex; gap: 8px;">
          <button class="btn btn-primary btn-sm" onclick="openTimetableWizardModal('${activeTtClass}', '${activeTtSec}')">
            &#9881; Schedule Period (Flow Wizard)
          </button>
          <button class="btn btn-success btn-sm" onclick="publishTimetable('${activeTtClass}', '${activeTtSec}')">
            &#128227; Publish Timetable
          </button>
          <button class="btn btn-outline btn-sm" onclick="printTimetableSheet('${activeTtClass}', '${activeTtSec}')">
            &#128438; Print
          </button>
        </div>
      </div>

      <div class="card-body" style="padding: 0;">
        <div class="table-responsive">
          <table class="argon-table" style="text-align: center; border-collapse: separate; border-spacing: 2px;">
            <thead>
              <tr style="background: var(--bg-subtle-panel);">
                <th style="width: 100px; text-align: center;">Day / Period</th>
                ${periods.map((p, idx) => `
                  <th style="text-align: center;">
                    <b>Period ${p}</b><br>
                    <small style="color: #8898aa; font-weight: normal;">${periodTimes[idx]}</small>
                  </th>
                `).join("")}
              </tr>
            </thead>
            <tbody>
              ${days.map(d => `
                <tr>
                  <td style="font-weight: 800; background: rgba(99,102,241,0.08); color: #a5b4fc;">${d}</td>
                  ${periods.map(p => {
                    const k = activeTtClass + "_" + activeTtSec + "_" + d + p;
                    const alloc = S.tt_alloc ? S.tt_alloc[k] : null;

                    if (p === 4) {
                      return `
                        <td style="background: var(--bg-subtle-panel); vertical-align: middle; color: #f59e0b; font-weight: 700; font-size: 12px;">
                          &#9749; Lunch Break
                        </td>
                      `;
                    }

                    if (alloc) {
                      return `
                        <td style="background: rgba(59,130,246,0.08); border: 1px solid rgba(59,130,246,0.2); border-radius: 6px; padding: 8px 4px; cursor: pointer;"
                            onclick="openTimetableWizardModal('${activeTtClass}', '${activeTtSec}', '${d}', ${p})">
                          <b style="color: #93c5fd; font-size: 13px; display: block;">${alloc.sub}</b>
                          <div style="font-size: 11px; color: var(--text-secondary); margin-top: 2px;">${alloc.teacherName}</div>
                          <small style="font-size: 10px; color: #8898aa;">${alloc.room || 'Room'}</small>
                        </td>
                      `;
                    }

                    return `
                      <td style="background: var(--bg-subtle-panel); border: 1px dashed var(--border-light); border-radius: 6px; cursor: pointer;"
                          onclick="openTimetableWizardModal('${activeTtClass}', '${activeTtSec}', '${d}', ${p})">
                        <span style="color: #64748b; font-size: 11px;">+ Schedule</span>
                      </td>
                    `;
                  }).join("")}
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

// Timetable Wizard Modal with Flowchart Availability & Conflict Resolution
function openTimetableWizardModal(cls = activeTtClass, sec = activeTtSec, day = "Mon", period = 1) {
  const teachingStaff = S.stf.filter(f => f.type === "Teaching");
  const subjects = S.sub || [];

  showModal(`
    <div class="modal-content modal-lg">
      <div class="modal-header" style="border-bottom: 1px solid var(--border-subtle);">
        <div>
          <div class="modal-title" style="display: flex; align-items: center; gap: 8px;">
            <span>&#9881;</span>
            <span>Timetable Scheduling Wizard & Conflict Detector</span>
          </div>
          <small style="color: #8898aa;">Flow: Select Class & Sec &rarr; Subject &rarr; Teacher &rarr; Availability Check &rarr; Conflict Check &rarr; Save & Publish</small>
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>

      <div class="modal-body" style="padding: 20px;">
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; margin-bottom: 16px;">
          <div class="form-group">
            <label class="form-label">Class & Section *</label>
            <div style="display: flex; gap: 8px;">
              <select class="form-select" id="wizClass">
                ${CLS.map(c => `<option value="${c}" ${c === cls ? 'selected' : ''}>Class ${rom(c)}</option>`).join("")}
              </select>
              <select class="form-select" id="wizSec" style="width: 80px;">
                ${SEC.map(s => `<option value="${s}" ${s === sec ? 'selected' : ''}>${s}</option>`).join("")}
              </select>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Day & Period *</label>
            <div style="display: flex; gap: 8px;">
              <select class="form-select" id="wizDay">
                ${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => `<option value="${d}" ${d === day ? 'selected' : ''}>${d}</option>`).join("")}
              </select>
              <select class="form-select" id="wizPeriod" style="width: 110px;">
                ${[1, 2, 3, 5, 6, 7].map(p => `<option value="${p}" ${p === period ? 'selected' : ''}>Period ${p}</option>`).join("")}
              </select>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Subject *</label>
            <select class="form-select" id="wizSubject">
              ${subjects.map(s => `<option value="${s.name}">${s.name} (${s.code})</option>`).join("")}
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Teacher *</label>
            <select class="form-select" id="wizTeacher">
              ${teachingStaff.map(t => `<option value="${t.id}">${t.name} (${t.desig})</option>`).join("")}
            </select>
          </div>
        </div>

        <div class="form-group" style="margin-bottom: 20px;">
          <label class="form-label">Assigned Classroom / Room No</label>
          <input type="text" class="form-control" id="wizRoom" value="Room 104" placeholder="e.g. Room 104, Science Lab, Playground">
        </div>

        <!-- Step 2: Live Availability and Conflict Output -->
        <div id="wizCheckOutput" style="display: none; padding: 14px; border-radius: 8px; margin-bottom: 20px;"></div>

        <!-- Control Action Bar -->
        <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border-subtle); padding-top: 16px;">
          <button type="button" class="btn btn-secondary btn-sm" onclick="closeModal()">Cancel</button>
          <div style="display: flex; gap: 10px;">
            <button type="button" class="btn btn-warning" id="btnCheckAvail" onclick="runFlowchartAvailabilityCheck()">
              &#128270; Step 1: Check Teacher Availability
            </button>
            <button type="button" class="btn btn-success" id="btnSaveSchedule" style="display: none;" onclick="commitScheduleAllocation()">
              &#10003; Step 2: Save Timetable
            </button>
          </div>
        </div>
      </div>
    </div>
  `);
}

// Runs the Teacher Availability & Classroom Conflict logic from flowchart
function runFlowchartAvailabilityCheck() {
  const c = $("#wizClass").value;
  const s = $("#wizSec").value;
  const d = $("#wizDay").value;
  const p = parseInt($("#wizPeriod").value);
  const sub = $("#wizSubject").value;
  const teacherId = parseInt($("#wizTeacher").value);
  const teacher = S.stf.find(f => f.id === teacherId);
  const teacherName = teacher ? teacher.name : "Teacher";

  const out = $("#wizCheckOutput");
  out.style.display = "block";

  // 1. Check Teacher Availability across all other classes
  let teacherConflict = null;
  for (const k in S.tt_alloc) {
    const alloc = S.tt_alloc[k];
    if (alloc.day === d && alloc.period === p && alloc.teacherId === teacherId) {
      if (alloc.cls !== c || alloc.sec !== s) {
        teacherConflict = alloc;
        break;
      }
    }
  }

  // If Teacher is NOT free -> Show Busy Schedule (as specified in flowchart)
  if (teacherConflict) {
    out.style.background = "rgba(239, 68, 68, 0.15)";
    out.style.border = "1px solid #ef4444";
    out.innerHTML = `
      <div style="display: flex; align-items: flex-start; gap: 12px;">
        <span style="font-size: 24px; color: #ef4444;">&#9888;</span>
        <div style="flex: 1;">
          <b style="color: var(--danger); font-size: 15px;">Teacher Free? &rarr; NO! Teacher is Busy</b>
          <p style="margin: 6px 0 10px 0; font-size: 13px; color: var(--text-main);">
            <b>${teacherName}</b> is already scheduled in <b>Class ${rom(teacherConflict.cls)} (Sec ${teacherConflict.sec})</b> for <b>${teacherConflict.sub}</b> during <b>${d} Period ${p}</b>!
          </p>
          <div style="background: var(--bg-subtle-panel); padding: 8px 12px; border-radius: 6px; font-size: 12px; color: var(--text-secondary); margin-bottom: 10px;">
            <b>Flowchart Decision:</b> Show Busy Schedule &rarr; Choose Another Teacher or Period.
          </div>
          <div style="display: flex; gap: 10px;">
            <button class="btn btn-outline btn-sm" onclick="suggestAvailableTeacher('${d}', ${p})">
              &#128104;&#8205;&#127979; Choose Another Teacher
            </button>
            <button class="btn btn-secondary btn-sm" onclick="suggestAvailablePeriod(${teacherId}, '${d}')">
              &#128197; Choose Another Period
            </button>
          </div>
        </div>
      </div>
    `;
    $("#btnSaveSchedule").style.display = "none";
    return;
  }

  // 2. Check Classroom & Period (Room/Class Double Booking)
  const currentSlotKey = c + "_" + s + "_" + d + p;
  const existingSlot = S.tt_alloc ? S.tt_alloc[currentSlotKey] : null;

  if (existingSlot && existingSlot.sub !== "-") {
    out.style.background = "rgba(245, 158, 11, 0.15)";
    out.style.border = "1px solid #f59e0b";
    out.innerHTML = `
      <div style="display: flex; align-items: flex-start; gap: 12px;">
        <span style="font-size: 24px; color: #f59e0b;">&#9888;</span>
        <div style="flex: 1;">
          <b style="color: var(--warning); font-size: 15px;">Classroom Conflict Detected!</b>
          <p style="margin: 6px 0 10px 0; font-size: 13px; color: var(--text-main);">
            Class ${rom(c)} - Section ${s} already has <b>${existingSlot.sub}</b> assigned to <b>${existingSlot.teacherName}</b> during ${d} Period ${p}.
          </p>
          <div style="font-size: 12px; color: var(--text-secondary);">
            Would you like to overwrite this existing period allocation?
          </div>
        </div>
      </div>
    `;
    $("#btnSaveSchedule").style.display = "inline-flex";
    $("#btnSaveSchedule").innerText = "Overwrite & Save Timetable";
    return;
  }

  // 3. No Conflict Detected! Teacher is Free & Classroom is Clear!
  out.style.background = "rgba(34, 197, 94, 0.15)";
  out.style.border = "1px solid #22c55e";
  out.innerHTML = `
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="font-size: 24px; color: #22c55e;">&#10003;</span>
      <div>
        <b style="color: var(--success); font-size: 15px;">Teacher Free & Classroom Clear (No Conflict!)</b>
        <p style="margin: 4px 0 0 0; font-size: 13px; color: var(--text-secondary);">
          <b>${teacherName}</b> is free in Period ${p}. Classroom is available with no scheduling clashes.
        </p>
      </div>
    </div>
  `;
  $("#btnSaveSchedule").style.display = "inline-flex";
  $("#btnSaveSchedule").innerText = "Save Timetable";
}

function suggestAvailableTeacher(d, p) {
  const teachingStaff = S.stf.filter(f => f.type === "Teaching");
  const busyTeacherIds = new Set();
  for (const k in S.tt_alloc) {
    const alloc = S.tt_alloc[k];
    if (alloc.day === d && alloc.period === p && alloc.teacherId) {
      busyTeacherIds.add(alloc.teacherId);
    }
  }

  const freeTeachers = teachingStaff.filter(t => !busyTeacherIds.has(t.id));
  if (freeTeachers.length > 0) {
    $("#wizTeacher").value = freeTeachers[0].id;
    showToast("Selected available teacher: " + freeTeachers[0].name, "info");
    runFlowchartAvailabilityCheck();
  } else {
    showToast("All teaching faculty are busy in " + d + " Period " + p + ". Please choose another period.", "warning");
  }
}

function suggestAvailablePeriod(teacherId, d) {
  const periods = [1, 2, 3, 5, 6, 7];
  const busyPeriods = new Set();
  for (const k in S.tt_alloc) {
    const alloc = S.tt_alloc[k];
    if (alloc.day === d && alloc.teacherId === teacherId) {
      busyPeriods.add(alloc.period);
    }
  }

  const freePeriod = periods.find(p => !busyPeriods.has(p));
  if (freePeriod) {
    $("#wizPeriod").value = freePeriod;
    showToast("Selected available slot: Period " + freePeriod, "info");
    runFlowchartAvailabilityCheck();
  } else {
    showToast("Teacher has no free periods remaining on " + d + ".", "warning");
  }
}

function commitScheduleAllocation() {
  const c = $("#wizClass").value;
  const s = $("#wizSec").value;
  const d = $("#wizDay").value;
  const p = parseInt($("#wizPeriod").value);
  const sub = $("#wizSubject").value;
  const teacherId = parseInt($("#wizTeacher").value);
  const teacher = S.stf.find(f => f.id === teacherId);
  const teacherName = teacher ? teacher.name : "Teacher";
  const rm = $("#wizRoom").value.trim() || ("Room 10" + c);

  const k = c + "_" + s + "_" + d + p;
  S.tt_alloc = S.tt_alloc || {};
  S.tt_alloc[k] = {
    cls: c,
    sec: s,
    day: d,
    period: p,
    sub: sub,
    teacherId: teacherId,
    teacherName: teacherName,
    room: rm
  };

  // Sync with S.tt for backward compatibility
  S.tt = S.tt || {};
  S.tt[c] = S.tt[c] || {};
  S.tt[c][d + p] = sub;

  saveState();
  logAction(`Scheduled Class ${c}-${s} ${d} Period ${p}: ${sub} (${teacherName})`);
  closeModal();
  showToast(`Timetable period saved successfully for Class ${c}-${s}!`, "success");
  activeTtClass = c;
  activeTtSec = s;
  renderAcademicManagement("tt");
}

function publishTimetable(c, s) {
  const pubKey = c + "_" + s;
  S.tt_published = S.tt_published || {};
  S.tt_published[pubKey] = true;

  // Add school notice for students & parents
  S.not = S.not || [];
  S.not.unshift({
    id: S.not.length + 1,
    t: `Official Timetable Published for Class ${rom(c)} (Sec ${s})`,
    b: `The weekly academic timetable for Class ${rom(c)} - Section ${s} (Session 2026-27) has been finalized and published. All students and guardians are requested to follow the period timings.`,
    d: today(),
    target: `Class ${c}`,
    sent: true
  });

  saveState();
  logAction(`Published official timetable for Class ${c}-${s}`);
  showToast(`Class ${rom(c)}-${s} Timetable published and broadcast to parents!`, "success");
  renderAcademicManagement("tt");
}

function printTimetableSheet(c, s) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const periods = [1, 2, 3, 4, 5, 6, 7];
  let tableRows = "";

  days.forEach(d => {
    let cells = `<td><b>${d}</b></td>`;
    periods.forEach(p => {
      if (p === 4) {
        cells += `<td style="font-size:11px; font-weight:bold; color:#777;">LUNCH</td>`;
      } else {
        const k = c + "_" + s + "_" + d + p;
        const alloc = S.tt_alloc ? S.tt_alloc[k] : null;
        if (alloc) {
          cells += `<td><b>${alloc.sub}</b><br><small>${alloc.teacherName}</small></td>`;
        } else {
          cells += `<td style="color:#aaa;">-</td>`;
        }
      }
    });
    tableRows += `<tr>${cells}</tr>`;
  });

  const printHtml = `
    <html>
      <head>
        <title>Timetable - Class ${rom(c)} (${s}) - Ideal English School</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 25px; color: #000; }
          .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 20px; }
          .header h2 { margin: 0; font-size: 20px; text-transform: uppercase; }
          .header p { margin: 4px 0 0 0; font-size: 12px; }
          table { width: 100%; border-collapse: collapse; text-align: center; }
          th, td { border: 1px solid #333; padding: 8px 4px; font-size: 12px; }
          th { background: #f0f0f0; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>IDEAL ENGLISH SCHOOL, DHOLAI BAZAAR</h2>
          <p>Classwise Instructional Timetable &middot; Session 2026-27 &middot; <b>Class ${rom(c)} - Section ${s}</b></p>
        </div>
        <table>
          <thead>
            <tr>
              <th>Day</th>
              <th>Period 1<br><small>09:00-09:45</small></th>
              <th>Period 2<br><small>09:45-10:30</small></th>
              <th>Period 3<br><small>10:30-11:15</small></th>
              <th>Period 4<br><small>11:15-11:55</small></th>
              <th>Period 5<br><small>11:55-12:35</small></th>
              <th>Period 6<br><small>12:35-01:15</small></th>
              <th>Period 7<br><small>01:15-02:00</small></th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
        <div style="margin-top: 40px; display: flex; justify-content: space-between;">
          <div><p>Class Teacher Signature: ______________</p></div>
          <div><p>Principal / Headmaster Signature: ______________</p></div>
        </div>
      </body>
    </html>
  `;

  printFullDocumentHtml(printHtml);
}

// ==========================================================================
// TAB 3: CLASS MANAGEMENT (Add/Edit Classes & Assign Sections/Students)
// ==========================================================================
function renderAcademicClassesHtml() {
  const canManageClasses = typeof currentRole === "string" && ["SuperAdmin", "Admin", "Principal"].includes(currentRole);
  return `
    <div class="card" style="margin-bottom: 20px;">
      <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <div class="card-title">Classroom Directory & Section Allocations</div>
          <p style="font-size: 12px; color: var(--text-muted); margin: 3px 0 0 0;">
            13 Grades &middot; Room Allocation &middot; Student Capacity &middot; Section Roster
          </p>
        </div>
        ${canManageClasses ? `
          <button class="btn btn-primary btn-sm" onclick="openAddClassModal()">
            + Add New Class / Section
          </button>
        ` : ""}
      </div>

      <div class="card-body" style="padding: 0;">
        <div class="table-responsive">
          <table class="argon-table">
            <thead>
              <tr>
                <th>Class / Grade</th>
                <th>Sections</th>
                <th>Allocated Room</th>
                <th>Class Teacher</th>
                <th>Capacity / Strength</th>
                <th>Monthly Fee</th>
                <th style="text-align: right;">Logistics Actions</th>
              </tr>
            </thead>
            <tbody>
              ${CLS.map((c, idx) => {
                const clsInfo = (S.clsData && S.clsData.find(x => x.cls === c)) || {
                  cls: c,
                  room: "Room " + (101 + idx),
                  capacity: 40,
                  sections: ["A", "B"],
                  teacherId: null,
                  teacherName: "Unassigned"
                };

                const enrolled = S.stu.filter(s => s.cls === c).length;
                const pct = Math.min(100, Math.round((enrolled / clsInfo.capacity) * 100));
                const hasTeacher = clsInfo.teacherName && clsInfo.teacherName !== "Unassigned";

                return `
                  <tr>
                    <td><b>Class ${rom(c)}</b></td>
                    <td>
                      ${clsInfo.sections.map(sec => `<span class="badge badge-info" style="margin-right: 4px;">Sec ${sec}</span>`).join("")}
                    </td>
                    <td><code>${clsInfo.room}</code></td>
                    <td>
                      ${hasTeacher
                        ? `<b style="color: var(--success);">${esc(clsInfo.teacherName)}</b>`
                        : `<span style="color: var(--text-muted);">Unassigned</span>`}
                    </td>
                    <td>
                      <div style="display: flex; align-items: center; gap: 8px;">
                        <div style="flex: 1; height: 6px; background: var(--bg-progress-track); border-radius: 3px; min-width: 60px;">
                          <div style="width: ${pct}%; height: 100%; background: ${pct > 90 ? '#ef4444' : '#22c55e'}; border-radius: 3px;"></div>
                        </div>
                        <span style="font-size: 12px; font-weight: 700;">${enrolled} / ${clsInfo.capacity}</span>
                      </div>
                    </td>
                    <td><b style="color: var(--primary);">${rs(getMonthlyFee(c))}</b></td>
                    <td style="text-align: right; white-space: nowrap;">
                      ${canManageClasses ? `
                        <button class="btn btn-primary btn-sm" onclick="openAssignClassTeacherModal('${esc(c)}')">
                          Set Class Teacher
                        </button>
                        <button class="btn btn-outline btn-sm" onclick="openAssignSectionsModal('${esc(c)}')">
                          Assign Sections & Students
                        </button>
                      ` : ""}
                      <button class="btn btn-secondary btn-sm" onclick="activeTtClass='${esc(c)}'; switchAcademicTab('tt');">
                        Timetable
                      </button>
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function openAssignClassTeacherModal(clsName) {
  const canManageClasses = typeof currentRole === "string" && ["SuperAdmin", "Admin", "Principal"].includes(currentRole);
  if (!canManageClasses) {
    showToast("Administrative or Principal privileges required to assign Class Teachers.", "danger");
    return;
  }
  const teachers = (S.stf || []).filter(f => f.type === "Teaching" && (typeof determineStaffRole !== "function" || determineStaffRole(f) !== "Principal"));
  const clsInfo = (S.clsData || []).find(x => String(x.cls) === String(clsName));
  const currentTid = clsInfo && clsInfo.teacherId ? Number(clsInfo.teacherId) : 0;

  showModal(`
    <div class="modal-content modal-md">
      <div class="modal-header">
        <div>
          <div class="modal-title">Assign Class Teacher &middot; Class ${rom(clsName)}</div>
          <small style="color: var(--text-muted);">Only the designated Class Teacher can mark morning student attendance for Class ${rom(clsName)}.</small>
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <form id="assignClassTeacherForm">
          <div class="form-group">
            <label class="form-label">Designated Class Teacher</label>
            <select class="form-select" id="actTeacherId">
              <option value="0" ${currentTid === 0 ? "selected" : ""}>-- Unassigned (No Class Teacher) --</option>
              ${teachers.map(t => {
                const existingCls = typeof getTeacherClassTeacherClass === "function" ? getTeacherClassTeacherClass(t) : null;
                const note = existingCls && String(existingCls) !== String(clsName)
                  ? ` (Currently Class ${rom(existingCls)} — will reassign)`
                  : (String(existingCls || "") === String(clsName) ? " (Current)" : "");
                return `<option value="${t.id}" ${Number(t.id) === currentTid ? "selected" : ""}>${esc(t.name)} (${esc(t.desig)})${note}</option>`;
              }).join("")}
            </select>
          </div>
          <button type="submit" class="btn btn-primary" style="width: 100%;">Save Class Teacher Assignment</button>
        </form>
      </div>
    </div>
  `);

  $("#assignClassTeacherForm").addEventListener("submit", e => {
    e.preventDefault();
    const tid = parseInt($("#actTeacherId").value, 10) || 0;
    if (tid > 0) {
      if (typeof syncTeacherClassAssignment === "function") {
        syncTeacherClassAssignment(tid, "Class Teacher", clsName);
      }
      const chosen = S.stf.find(f => Number(f.id) === tid);
      logAction(`Assigned ${chosen ? chosen.name : "Teacher"} as Class Teacher for Class ${rom(clsName)}`);
      showToast(`&#10003; ${chosen ? chosen.name : "Teacher"} set as Class Teacher for Class ${rom(clsName)}`, "success");
    } else {
      if (clsInfo && clsInfo.teacherId && typeof syncTeacherClassAssignment === "function") {
        syncTeacherClassAssignment(clsInfo.teacherId, "Teacher", "");
      } else if (clsInfo) {
        clsInfo.teacherId = null;
        clsInfo.teacherName = "Unassigned";
      }
      logAction(`Cleared Class Teacher assignment for Class ${rom(clsName)}`);
      showToast(`Cleared Class Teacher for Class ${rom(clsName)}`, "info");
    }
    saveState({ immediate: true });
    if (typeof pushStateToServerNow === "function") pushStateToServerNow();
    closeModal();
    renderAcademicManagement("cls");
  });
}

function openAddClassModal() {
  const teachers = S.stf.filter(f => f.type === "Teaching" && (typeof determineStaffRole !== "function" || determineStaffRole(f) !== "Principal"));
  showModal(`
    <div class="modal-content modal-md">
      <div class="modal-header">
        <div class="modal-title">Add / Edit Class Logistics</div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <form id="addClassForm">
          <div class="form-group">
            <label class="form-label">Grade / Class Name *</label>
            <input type="text" class="form-control" id="newClsName" placeholder="e.g. 11 (Higher Secondary)" required>
          </div>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Room Number *</label>
              <input type="text" class="form-control" id="newClsRoom" value="Room 114" required>
            </div>
            <div class="form-group">
              <label class="form-label">Student Capacity *</label>
              <input type="number" class="form-control" id="newClsCap" value="40" required>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Class Teacher</label>
            <select class="form-select" id="newClsTeacher">
              <option value="0">-- Unassigned --</option>
              ${teachers.map(t => `<option value="${t.id}">${esc(t.name)} (${esc(t.desig)})</option>`).join("")}
            </select>
          </div>
          <button type="submit" class="btn btn-primary" style="width: 100%;">Save Class Logistics</button>
        </form>
      </div>
    </div>
  `);

  $("#addClassForm").addEventListener("submit", e => {
    e.preventDefault();
    const name = $("#newClsName").value.trim();
    const room = $("#newClsRoom").value.trim();
    const cap = parseInt($("#newClsCap").value) || 40;
    const tid = parseInt($("#newClsTeacher").value, 10) || 0;
    const teacherObj = teachers.find(t => Number(t.id) === tid) || null;

    S.clsData = S.clsData || [];
    S.clsData.push({
      cls: name,
      room: room,
      capacity: cap,
      sections: ["A", "B"],
      teacherId: teacherObj ? teacherObj.id : null,
      teacherName: teacherObj ? teacherObj.name : "Unassigned",
      assignedSubs: ["English", "Mathematics", "Science"]
    });
    if (teacherObj && typeof syncTeacherClassAssignment === "function") {
      syncTeacherClassAssignment(teacherObj.id, "Class Teacher", name);
    }

    saveState({ immediate: true });
    if (typeof pushStateToServerNow === "function") pushStateToServerNow();
    logAction(`Added class logistics for Grade ${name}`);
    closeModal();
    showToast(`Class ${name} saved successfully!`, "success");
    renderAcademicManagement("cls");
  });
}

function openAssignSectionsModal(c) {
  const students = S.stu.filter(s => s.cls === c);

  showModal(`
    <div class="modal-content modal-lg">
      <div class="modal-header">
        <div>
          <div class="modal-title">Assign Sections & Students &middot; Class ${rom(c)}</div>
          <small style="color: #8898aa;">Reassign students between Section A and Section B to balance classroom strength</small>
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body" style="padding: 16px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; background: var(--bg-subtle-panel); padding: 10px 14px; border-radius: 6px;">
          <div>
            <b>Total Enrolled:</b> ${students.length} students
          </div>
          <div>
            <span class="badge badge-info">Sec A: ${students.filter(s => (s.sec || 'A') === 'A').length}</span>
            <span class="badge badge-primary">Sec B: ${students.filter(s => s.sec === 'B').length}</span>
          </div>
        </div>

        <div class="table-responsive" style="max-height: 400px; overflow-y: auto;">
          <table class="argon-table">
            <thead>
              <tr>
                <th>Roll</th>
                <th>Admission No</th>
                <th>Student Name</th>
                <th>Current Section</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${students.map(s => `
                <tr>
                  <td><b>#${s.roll}</b></td>
                  <td><code>${s.adm}</code></td>
                  <td>${esc(s.name)}</td>
                  <td><span class="badge ${s.sec === 'B' ? 'badge-primary' : 'badge-info'}">Section ${s.sec || 'A'}</span></td>
                  <td>
                    <button class="btn btn-secondary btn-sm" onclick="toggleStudentSection(${s.id}, '${c}')">
                      Move to Section ${s.sec === 'B' ? 'A' : 'B'}
                    </button>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `);
}

function toggleStudentSection(studentId, c) {
  const stu = S.stu.find(s => s.id === studentId);
  if (stu) {
    stu.sec = stu.sec === "B" ? "A" : "B";
    saveState();
    logAction(`Reassigned ${stu.name} to Section ${stu.sec}`);
    openAssignSectionsModal(c);
  }
}

// ==========================================================================
// TAB 4: SUBJECT MANAGEMENT (List, Add, Edit, Deactivate & Class Assignment)
// ==========================================================================
function renderAcademicSubjectsHtml() {
  const subjects = S.sub || [];

  return `
    <div class="card" style="margin-bottom: 20px;">
      <div class="card-header" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
        <div>
          <div class="card-title">Subject Master Directory & Curriculum Schemes</div>
          <p style="font-size: 12px; color: var(--text-muted); margin: 3px 0 0 0;">
            ${subjects.length} Instructional Subjects &middot; Weekly Period Quotas &middot; 4-Evaluation Full Marks Scheme
          </p>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-primary btn-sm" onclick="openAddSubjectModal()">
            + Add New Subject
          </button>
          <button class="btn btn-warning btn-sm" onclick="openAssignSubjectClassModal()">
            Assign Subjects to Classes &rarr;
          </button>
        </div>
      </div>

      <div class="card-body" style="padding: 0;">
        <div class="table-responsive">
          <table class="argon-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Subject Name</th>
                <th>Category</th>
                <th>Weekly Periods</th>
                <th>Max Marks (Ev I-IV)</th>
                <th>Status</th>
                <th>Description</th>
                <th style="text-align: right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${subjects.map(sub => `
                <tr>
                  <td><code>${sub.code}</code></td>
                  <td><b>${sub.name}</b></td>
                  <td><span class="badge ${sub.cat === 'Core' ? 'badge-primary' : sub.cat.includes('Language') ? 'badge-info' : 'badge-secondary'}">${sub.cat}</span></td>
                  <td><b>${sub.periods}</b> periods / week</td>
                  <td><b style="color: var(--warning);">${sub.maxMarks}</b> Marks</td>
                  <td>
                    <span class="badge ${sub.status === 'Active' ? 'badge-success' : 'badge-danger'}">
                      ${sub.status}
                    </span>
                  </td>
                  <td style="font-size: 12px; color: var(--text-muted);">${esc(sub.desc || '-')}</td>
                  <td style="text-align: right; white-space: nowrap;">
                    <button class="btn btn-outline btn-sm" onclick="openEditSubjectModal('${sub.code}')">Edit</button>
                    <button class="btn ${sub.status === 'Active' ? 'btn-danger' : 'btn-success'} btn-sm" onclick="toggleSubjectStatus('${sub.code}')">
                      ${sub.status === 'Active' ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function openAddSubjectModal() {
  showModal(`
    <div class="modal-content modal-md">
      <div class="modal-header">
        <div class="modal-title">Add New Subject</div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <form id="addSubjectForm">
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Subject Code *</label>
              <input type="text" class="form-control" id="newSubCode" placeholder="e.g. SCI-05" required>
            </div>
            <div class="form-group">
              <label class="form-label">Category *</label>
              <select class="form-select" id="newSubCat">
                <option value="Core">Core</option>
                <option value="Language / MIL">Language / MIL</option>
                <option value="Skill">Skill</option>
                <option value="Co-Curricular">Co-Curricular</option>
                <option value="General">General</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Subject Name *</label>
            <input type="text" class="form-control" id="newSubName" placeholder="e.g. General Science" required>
          </div>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Weekly Periods *</label>
              <input type="number" class="form-control" id="newSubPeriods" value="5" required>
            </div>
            <div class="form-group">
              <label class="form-label">Max Marks (4-Ev) *</label>
              <input type="number" class="form-control" id="newSubMarks" value="200" required>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Description / Syllabus Scope</label>
            <textarea class="form-control" id="newSubDesc" placeholder="Scope, chapters, or textbook references..."></textarea>
          </div>
          <button type="submit" class="btn btn-primary" style="width: 100%;">Create Subject</button>
        </form>
      </div>
    </div>
  `);

  $("#addSubjectForm").addEventListener("submit", e => {
    e.preventDefault();
    const code = $("#newSubCode").value.trim().toUpperCase();
    const name = $("#newSubName").value.trim();
    const cat = $("#newSubCat").value;
    const periods = parseInt($("#newSubPeriods").value) || 4;
    const marks = parseInt($("#newSubMarks").value) || 200;
    const desc = $("#newSubDesc").value.trim();

    S.sub = S.sub || [];
    S.sub.push({ code, name, cat, periods, maxMarks: marks, status: "Active", desc });
    saveState();
    logAction(`Added new curriculum subject: ${name} (${code})`);
    closeModal();
    showToast(`Subject ${name} created successfully!`, "success");
    renderAcademicManagement("sub");
  });
}

function openEditSubjectModal(code) {
  const sub = (S.sub || []).find(s => s.code === code);
  if (!sub) return;

  showModal(`
    <div class="modal-content modal-md">
      <div class="modal-header">
        <div class="modal-title">Edit Subject &middot; ${sub.name}</div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <form id="editSubjectForm">
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Subject Code</label>
              <input type="text" class="form-control" value="${sub.code}" disabled>
            </div>
            <div class="form-group">
              <label class="form-label">Category</label>
              <select class="form-select" id="editSubCat">
                ${["Core", "Language / MIL", "Skill", "Co-Curricular", "General"].map(c => `<option value="${c}" ${c === sub.cat ? 'selected' : ''}>${c}</option>`).join("")}
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Subject Name</label>
            <input type="text" class="form-control" id="editSubName" value="${esc(sub.name)}" required>
          </div>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Weekly Periods</label>
              <input type="number" class="form-control" id="editSubPeriods" value="${sub.periods}" required>
            </div>
            <div class="form-group">
              <label class="form-label">Max Marks</label>
              <input type="number" class="form-control" id="editSubMarks" value="${sub.maxMarks}" required>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Description</label>
            <textarea class="form-control" id="editSubDesc">${esc(sub.desc || '')}</textarea>
          </div>
          <button type="submit" class="btn btn-primary" style="width: 100%;">Update Subject</button>
        </form>
      </div>
    </div>
  `);

  $("#editSubjectForm").addEventListener("submit", e => {
    e.preventDefault();
    sub.name = $("#editSubName").value.trim();
    sub.cat = $("#editSubCat").value;
    sub.periods = parseInt($("#editSubPeriods").value) || 4;
    sub.maxMarks = parseInt($("#editSubMarks").value) || 200;
    sub.desc = $("#editSubDesc").value.trim();

    saveState();
    logAction(`Updated subject details: ${sub.name}`);
    closeModal();
    showToast(`Subject ${sub.name} updated successfully!`, "success");
    renderAcademicManagement("sub");
  });
}

function toggleSubjectStatus(code) {
  const sub = (S.sub || []).find(s => s.code === code);
  if (sub) {
    sub.status = sub.status === "Active" ? "Inactive" : "Active";
    saveState();
    logAction(`Toggled subject ${sub.name} status to ${sub.status}`);
    renderAcademicManagement("sub");
  }
}

function openAssignSubjectClassModal() {
  const subjects = S.sub || [];
  showModal(`
    <div class="modal-content modal-lg">
      <div class="modal-header">
        <div>
          <div class="modal-title">Assign Subject to Class & Faculty</div>
          <small style="color: #8898aa;">Flow: Assign Subject to Class &rarr; Assign Qualified Teacher</small>
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body" style="padding: 20px;">
        <div class="form-group">
          <label class="form-label">Select Target Class *</label>
          <select class="form-select" id="assignClassSelect" style="font-weight: 700;">
            ${CLS.map(c => `<option value="${c}">Class ${rom(c)}</option>`).join("")}
          </select>
        </div>

        <label class="form-label">Select Core & Elective Subjects for this Class:</label>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px; margin-bottom: 20px;">
          ${subjects.map(s => `
            <label style="display: flex; align-items: center; gap: 8px; background: var(--bg-subtle-panel); border: 1px solid var(--border-subtle); padding: 8px 12px; border-radius: 6px; cursor: pointer;">
              <input type="checkbox" name="subCheck" value="${s.name}" checked>
              <span><b>${s.name}</b> <small style="color: #8898aa;">(${s.periods} p/wk)</small></span>
            </label>
          `).join("")}
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border-subtle); padding-top: 14px;">
          <button class="btn btn-secondary btn-sm" onclick="closeModal()">Close</button>
          <button class="btn btn-warning" onclick="closeModal(); switchAcademicTab('stf');">
            Proceed to: Assign Qualified Teacher &rarr;
          </button>
        </div>
      </div>
    </div>
  `);
}

// ==========================================================================
// TAB 5: TEACHER MANAGEMENT (Assign Qualified Teacher, Profile & Workload)
// ==========================================================================
function renderAcademicTeachersHtml() {
  const teachers = S.stf.filter(f => f.type === "Teaching");

  return `
    <div class="card" style="margin-bottom: 20px;">
      <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <div class="card-title">Teaching Faculty & Workload Matrix</div>
          <p style="font-size: 12px; color: var(--text-muted); margin: 3px 0 0 0;">
            Qualifications &middot; Subject Specialization &middot; Live Period Allocation Gauge &middot; Weekly Availability
          </p>
        </div>
      </div>

      <div class="card-body" style="padding: 0;">
        <div class="table-responsive">
          <table class="argon-table">
            <thead>
              <tr>
                <th>Teacher Name & ID</th>
                <th>Qualification & Specialization</th>
                <th>Assigned Classes</th>
                <th>Weekly Workload (Periods)</th>
                <th>Status</th>
                <th style="text-align: right;">Profile Actions</th>
              </tr>
            </thead>
            <tbody>
              ${teachers.map(t => {
                // Count assigned periods across all classes in S.tt_alloc
                let periodCount = 0;
                const assignedClsSet = new Set();
                for (const k in S.tt_alloc) {
                  const alloc = S.tt_alloc[k];
                  if (alloc.teacherId === t.id && alloc.sub !== "Lunch") {
                    periodCount++;
                    assignedClsSet.add("Class " + rom(alloc.cls));
                  }
                }

                const maxP = t.maxPeriods || 28;
                const pct = Math.min(100, Math.round((periodCount / maxP) * 100));
                const loadStatus = pct > 90 ? "Near Max" : pct >= 50 ? "Optimal Load" : "Light Load";
                const badgeClass = pct > 90 ? "badge-danger" : pct >= 50 ? "badge-success" : "badge-info";

                const assignedPairs = typeof getTeacherSubjectAssignments === "function"
                  ? getTeacherSubjectAssignments(t)
                  : (Array.isArray(t.assigned) ? t.assigned : []);

                return `
                  <tr>
                    <td>
                      <div style="display: flex; align-items: center; gap: 10px;">
                        ${studentAvatarHtml(t, 34, 34)}
                        <div>
                          <div style="font-weight: 700; color: var(--heading);">${esc(t.name)}</div>
                          <small style="color: #8898aa;">IES-EMP-${String(t.id).padStart(3, '0')} &middot; ${esc(t.desig)}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style="font-weight: 600; font-size: 13px;">${esc(t.qual || 'B.A. / B.Ed')}</div>
                      <small style="color: #a5b4fc;">${esc(t.spec || 'Elementary Education')}</small>
                    </td>
                    <td>
                      ${assignedPairs.length
                        ? `<div style="display:flex; flex-wrap:wrap; gap:4px;">${assignedPairs.map(a => `<span class="badge badge-primary" style="font-size:10.5px;">Cls ${esc(rom(a.cls))} &middot; ${esc(a.sub)}</span>`).join("")}</div>`
                        : (Array.from(assignedClsSet).length
                            ? Array.from(assignedClsSet).map(c => `<span class="badge badge-secondary" style="margin-right: 4px;">${c}</span>`).join("")
                            : '<span style="color:#8898aa;">Unassigned</span>')}
                    </td>
                    <td>
                      <div style="min-width: 140px;">
                        <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 4px;">
                          <b>${periodCount} / ${maxP}</b>
                          <span>${pct}%</span>
                        </div>
                        <div style="height: 6px; background: var(--bg-progress-track); border-radius: 3px;">
                          <div style="width: ${pct}%; height: 100%; background: ${pct > 90 ? '#ef4444' : pct >= 50 ? '#22c55e' : '#3b82f6'}; border-radius: 3px;"></div>
                        </div>
                      </div>
                    </td>
                    <td><span class="badge ${badgeClass}">${loadStatus}</span></td>
                    <td style="text-align: right; white-space: nowrap;">
                      <button class="btn btn-outline btn-sm" onclick="openTeacherProfileModal(${t.id})">
                        &#128104;&#8205;&#127979; 360&deg; Profile
                      </button>
                      <button class="btn btn-secondary btn-sm" onclick="openAssignTeacherModal(${t.id})">
                        Assign Subjects
                      </button>
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function openTeacherProfileModal(teacherId) {
  const teacher = S.stf.find(f => f.id === teacherId);
  if (!teacher) return;

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const periods = [1, 2, 3, 5, 6, 7];

  // Build Weekly Availability Grid
  let gridRows = "";
  days.forEach(d => {
    let cells = `<td><b>${d}</b></td>`;
    periods.forEach(p => {
      let isTeaching = null;
      for (const k in S.tt_alloc) {
        const alloc = S.tt_alloc[k];
        if (alloc.day === d && alloc.period === p && alloc.teacherId === teacher.id) {
          isTeaching = alloc;
          break;
        }
      }

      if (isTeaching) {
        cells += `
          <td style="background: rgba(239,68,68,0.15); border: 1px solid rgba(239,68,68,0.3); border-radius: 4px; padding: 4px;">
            <b style="color: var(--danger); font-size: 11px;">Cls ${rom(isTeaching.cls)}-${isTeaching.sec}</b><br>
            <small style="font-size: 10px; color: #cbd5e1;">${isTeaching.sub}</small>
          </td>
        `;
      } else {
        cells += `
          <td style="background: rgba(34,197,94,0.1); border: 1px solid rgba(34,197,94,0.2); border-radius: 4px; padding: 4px;">
            <span style="color: var(--success); font-size: 11px; font-weight: 700;">&#10003; Free</span>
          </td>
        `;
      }
    });
    gridRows += `<tr>${cells}</tr>`;
  });

  showModal(`
    <div class="modal-content modal-lg">
      <div class="modal-header">
        <div style="display: flex; align-items: center; gap: 12px;">
          ${studentAvatarHtml(teacher, 40, 40)}
          <div>
            <div class="modal-title">${teacher.name} &middot; Academic Profile</div>
            <small style="color: #8898aa;">Designation: ${teacher.desig} &middot; Phone: ${teacher.phone || '-'}</small>
          </div>
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>

      <div class="modal-body" style="padding: 20px;">
        <!-- Qualifications & Specialization -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; margin-bottom: 20px;">
          <div style="background: var(--bg-subtle-panel); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 12px;">
            <div style="font-size: 11px; color: #8898aa; text-transform: uppercase;">Academic Qualification</div>
            <div style="font-size: 15px; font-weight: 700; color: var(--text-main); margin-top: 4px;">${teacher.qual || 'B.A., B.Ed'}</div>
          </div>
          <div style="background: var(--bg-subtle-panel); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 12px;">
            <div style="font-size: 11px; color: #8898aa; text-transform: uppercase;">Subject Specialization</div>
            <div style="font-size: 15px; font-weight: 700; color: #60a5fa; margin-top: 4px;">${teacher.spec || 'Elementary Education'}</div>
          </div>
          <div style="background: var(--bg-subtle-panel); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 12px;">
            <div style="font-size: 11px; color: #8898aa; text-transform: uppercase;">Max Weekly Capacity</div>
            <div style="font-size: 15px; font-weight: 700; color: #34d399; margin-top: 4px;">${teacher.maxPeriods || 28} Periods / Week</div>
          </div>
        </div>

        <!-- Weekly Availability Grid -->
        <h4 style="margin: 0 0 10px 0; font-size: 14px; color: var(--heading);">Weekly Availability & Teaching Commitments</h4>
        <div class="table-responsive" style="margin-bottom: 16px;">
          <table class="argon-table" style="text-align: center; font-size: 12px;">
            <thead>
              <tr>
                <th>Day</th>
                <th>Period 1</th>
                <th>Period 2</th>
                <th>Period 3</th>
                <th>Period 5</th>
                <th>Period 6</th>
                <th>Period 7</th>
              </tr>
            </thead>
            <tbody>
              ${gridRows}
            </tbody>
          </table>
        </div>

        <div style="text-align: right;">
          <button class="btn btn-secondary btn-sm" onclick="closeModal()">Close</button>
        </div>
      </div>
    </div>
  `);
}

function openAssignTeacherModal(teacherId) {
  const teacher = S.stf.find(f => f.id === teacherId);
  if (!teacher) return;
  const currentAssigned = typeof getTeacherSubjectAssignments === "function"
    ? getTeacherSubjectAssignments(teacher)
    : (Array.isArray(teacher.assigned) ? teacher.assigned : []);
  const widgetHtml = typeof _iesBuildSubjectAssignmentWidgetHtml === "function"
    ? _iesBuildSubjectAssignmentWidgetHtml("acadAssgn")
    : "";

  showModal(`
    <div class="modal-content modal-lg">
      <div class="modal-header">
        <div class="modal-title">Assign Subjects &amp; Classes &middot; ${esc(teacher.name)}</div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <form id="assignTeacherForm">
          ${widgetHtml}
          <p style="font-size: 12px; color: var(--text-muted); margin-top: 12px;">
            Only subjects assigned here can be entered/edited by <b>${esc(teacher.name)}</b> in <b>Examinations &amp; Marks</b>.
          </p>
          <div class="modal-footer" style="margin: 16px -1.5rem -1.5rem; padding: 1rem 1.5rem;">
            <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
            <button type="submit" class="btn btn-primary">Save Subject Assignments</button>
          </div>
        </form>
      </div>
    </div>
  `);

  const widget = typeof _iesMountSubjectAssignmentWidget === "function"
    ? _iesMountSubjectAssignmentWidget("acadAssgn", currentAssigned)
    : null;

  $("#assignTeacherForm").addEventListener("submit", e => {
    e.preventDefault();
    const updatedList = widget ? widget.getAssignments() : currentAssigned;
    if (typeof syncTeacherSubjectAssignments === "function") {
      syncTeacherSubjectAssignments(teacher.id, updatedList);
    } else {
      teacher.assigned = updatedList;
    }
    saveState({ immediate: true });
    if (typeof pushStateToServerNow === "function") {
      pushStateToServerNow();
    }
    logAction(`Updated subject assignments for ${teacher.name} (${updatedList.length} class-subject pair(s))`);
    closeModal();
    showToast(`Saved ${updatedList.length} subject assignment(s) for ${teacher.name}`, "success");
    renderAcademicManagement("stf");
  });
}

// ==========================================================================
// TAB 6: ASSIGNMENT MANAGEMENT (Full 10-Step Pipeline from Flowchart)
// ==========================================================================
function renderAcademicAssignmentsHtml() {
  const assignments = (S.hw || []).filter(h => !activeHwClass || activeHwClass === "all" || h.c === activeHwClass);
  const teachingStaff = S.stf.filter(f => f.type === "Teaching");

  return `
    <div class="card" style="margin-bottom: 20px;">
      <div class="card-header" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
        <div style="display: flex; align-items: center; gap: 10px;">
          <div class="form-group" style="margin-bottom: 0;">
            <select class="form-select" onchange="activeHwClass=this.value; renderAcademicManagement('hw');" style="width: auto; font-weight: 700;">
              <option value="all">All Classes</option>
              ${CLS.map(c => `<option value="${c}" ${c === activeHwClass ? 'selected' : ''}>Class ${rom(c)}</option>`).join("")}
            </select>
          </div>
          <span class="badge badge-info">${assignments.length} Tasks Listed</span>
        </div>

        <button class="btn btn-primary btn-sm" onclick="openCreateAssignmentModal()">
          + Create New Assignment
        </button>
      </div>

      <div class="card-body">
        ${assignments.length ? `
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px;">
            ${assignments.map(a => {
              const subCount = a.submissions ? a.submissions.length : 0;
              const gradedCount = (a.submissions || []).filter(s => s.marks !== undefined).length;

              return `
                <div style="background: var(--bg-subtle-panel); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 16px; position: relative;">
                  <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
                    <div>
                      <span class="badge badge-primary">Class ${rom(a.c)}-${a.sec || 'A'}</span>
                      <span class="badge badge-info">${a.s}</span>
                    </div>
                    <span class="badge badge-success">&#10003; Published</span>
                  </div>

                  <h3 style="margin: 0 0 6px 0; font-size: 15px; color: var(--heading);">${esc(a.title)}</h3>
                  <p style="font-size: 13px; color: #cbd5e1; margin-bottom: 12px; line-height: 1.4;">${esc(a.desc)}</p>

                  <div style="background: rgba(0,0,0,0.25); border-radius: 6px; padding: 8px 12px; font-size: 12px; margin-bottom: 12px;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                      <span style="color: #8898aa;">Start Date/Time:</span>
                      <b>${a.start || '-'}</b>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                      <span style="color: #8898aa;">Due Date/Time:</span>
                      <b style="color: var(--danger);">${a.due || '-'}</b>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                      <span style="color: #8898aa;">Faculty Instructor:</span>
                      <span style="color: #60a5fa;">${esc(a.by)}</span>
                    </div>
                  </div>

                  ${a.attachment ? `
                    <div style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: #a5b4fc; margin-bottom: 14px;">
                      <span>&#128206;</span>
                      <span>Attachment: <u>${esc(a.attachment)}</u></span>
                    </div>
                  ` : ''}

                  <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border-subtle); padding-top: 12px;">
                    <div style="font-size: 12px;">
                      <b>${subCount}</b> Submitted &middot; <span style="color: var(--success);">${gradedCount} Graded</span>
                    </div>
                    <div style="display: flex; gap: 8px;">
                      <button class="btn btn-outline btn-sm" onclick="openReviewSubmissionsModal(${a.id})">
                        Review & Marks
                      </button>
                      <button class="btn btn-secondary btn-sm" onclick="openStudentSubmitModal(${a.id})">
                        Student Submit
                      </button>
                    </div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        ` : `
          <div class="empty-state">No assignments created for this class yet. Click '+ Create New Assignment' to post.</div>
        `}
      </div>
    </div>
  `;
}

function openCreateAssignmentModal() {
  const teachingStaff = S.stf.filter(f => f.type === "Teaching");
  const subjects = S.sub || [];
  const tDate = today();

  showModal(`
    <div class="modal-content modal-lg">
      <div class="modal-header">
        <div>
          <div class="modal-title">Create & Publish Assignment</div>
          <small style="color: #8898aa;">Flow: Select Class/Subject &rarr; Start/Due Date &rarr; Attach File &rarr; Publish &rarr; Student Notification</small>
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body" style="padding: 20px;">
        <form id="createAssignmentForm">
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Teacher Profile (Login) *</label>
              <select class="form-select" id="hwTeacher">
                ${teachingStaff.map(t => `<option value="${t.id}">${t.name} (${t.desig})</option>`).join("")}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Class & Section *</label>
              <div style="display: flex; gap: 8px;">
                <select class="form-select" id="hwCls">
                  ${CLS.map(c => `<option value="${c}">Class ${rom(c)}</option>`).join("")}
                </select>
                <select class="form-select" id="hwSec" style="width: 80px;">
                  ${SEC.map(s => `<option value="${s}">Sec ${s}</option>`).join("")}
                </select>
              </div>
            </div>
          </div>

          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Subject *</label>
              <select class="form-select" id="hwSub">
                ${subjects.map(s => `<option value="${s.name}">${s.name}</option>`).join("")}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Total Assignment Marks *</label>
              <input type="number" class="form-control" id="hwTotalMarks" value="20" required>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Assignment Title *</label>
            <input type="text" class="form-control" id="hwTitle" placeholder="e.g. Chapter 4 Fractions and Practical Problems" required>
          </div>

          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Start Date & Time *</label>
              <input type="text" class="form-control" id="hwStart" value="${tDate} 08:30" required>
            </div>
            <div class="form-group">
              <label class="form-label">Due Date & Time *</label>
              <input type="text" class="form-control" id="hwDue" value="${tDate} 17:00" required>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Task Instructions & Questions *</label>
            <textarea class="form-control" id="hwInstructions" style="min-height: 80px;" placeholder="Specify notebook exercise, page numbers, or questions..." required></textarea>
          </div>

          <div class="form-group">
            <label class="form-label">Attach File / Syllabus Notes (Simulator)</label>
            <input type="text" class="form-control" id="hwAttachment" value="Class_Assignment_Worksheet.pdf" placeholder="Filename of attachment...">
          </div>

          <button type="submit" class="btn btn-primary" style="width: 100%;">
            &#128227; Publish Assignment & Notify Students
          </button>
        </form>
      </div>
    </div>
  `);

  $("#createAssignmentForm").addEventListener("submit", e => {
    e.preventDefault();
    const tid = parseInt($("#hwTeacher").value);
    const teacher = S.stf.find(f => f.id === tid);
    const tName = teacher ? teacher.name : "Faculty";
    const c = $("#hwCls").value;
    const sec = $("#hwSec").value;
    const sub = $("#hwSub").value;
    const title = $("#hwTitle").value.trim();
    const marks = parseInt($("#hwTotalMarks").value) || 20;
    const start = $("#hwStart").value.trim();
    const due = $("#hwDue").value.trim();
    const desc = $("#hwInstructions").value.trim();
    const attachment = $("#hwAttachment").value.trim();

    S.hw = S.hw || [];
    const newHw = {
      id: S.hw.length + 1,
      title, c, sec, s: sub,
      by: tName, teacherId: tid,
      start, due, desc, attachment,
      totalMarks: marks,
      published: true,
      publishedAt: new Date().toLocaleString("en-IN"),
      submissions: []
    };
    S.hw.unshift(newHw);

    // Flowchart Step: Student Notifications
    S.not = S.not || [];
    S.not.unshift({
      id: S.not.length + 1,
      t: `New Assignment Posted: ${title} (${sub})`,
      b: `Class ${rom(c)} students: An assignment has been posted by ${tName}. Start: ${start}, Due: ${due}. Check instructions & submit on time.`,
      d: today(),
      target: `Class ${c}`,
      sent: true
    });

    saveState();
    logAction(`Published assignment '${title}' for Class ${c}-${sec}`);
    closeModal();
    showToast(`Assignment published and student notification broadcast!`, "success");
    activeHwClass = c;
    renderAcademicManagement("hw");
  });
}

// Student Submission Desk & Teacher Review & Marks Modal
function openReviewSubmissionsModal(hwId) {
  const hw = (S.hw || []).find(h => h.id === hwId);
  if (!hw) return;

  const classStudents = S.stu.filter(s => s.cls === hw.c);

  showModal(`
    <div class="modal-content modal-lg">
      <div class="modal-header">
        <div>
          <div class="modal-title">Submissions Review & Marks Evaluation</div>
          <small style="color: #8898aa;">${esc(hw.title)} &middot; Class ${rom(hw.c)} &middot; Due: ${hw.due}</small>
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>

      <div class="modal-body" style="padding: 16px;">
        <div class="table-responsive">
          <table class="argon-table">
            <thead>
              <tr>
                <th>Roll</th>
                <th>Student Name</th>
                <th>Submission Time</th>
                <th>Time Check</th>
                <th>Attached Work</th>
                <th>Marks (Max ${hw.totalMarks || 20})</th>
                <th>Review & Feedback</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${classStudents.map(stu => {
                const sub = (hw.submissions || []).find(x => x.studentId === stu.id);

                if (!sub) {
                  return `
                    <tr>
                      <td><b>#${stu.roll}</b></td>
                      <td>${esc(stu.name)}</td>
                      <td style="color: #8898aa;">Not Submitted</td>
                      <td><span class="badge badge-secondary">Pending</span></td>
                      <td style="color: #8898aa;">-</td>
                      <td style="color: #8898aa;">-</td>
                      <td style="color: #8898aa;">Awaiting Submission</td>
                      <td>
                        <button class="btn btn-outline btn-sm" onclick="openStudentSubmitModal(${hw.id}, ${stu.id})">
                          Submit Now
                        </button>
                      </td>
                    </tr>
                  `;
                }

                return `
                  <tr>
                    <td><b>#${stu.roll}</b></td>
                    <td><b>${esc(stu.name)}</b></td>
                    <td><small>${sub.submittedAt}</small></td>
                    <td>
                      <span class="badge ${sub.status === 'On Time' ? 'badge-success' : 'badge-danger'}">
                        ${sub.status === 'On Time' ? '&#10003; On Time' : '&#9888; Late Submission'}
                      </span>
                    </td>
                    <td>
                      <span style="font-size: 11px; color: #a5b4fc;">&#128196; ${esc(sub.file || 'Solution.pdf')}</span>
                    </td>
                    <td>
                      <input type="number" id="marksInput_${stu.id}" class="form-control" style="width: 70px; padding: 4px; font-weight: 700; text-align: center;" 
                             value="${sub.marks !== undefined ? sub.marks : ''}" placeholder="${hw.totalMarks || 20}">
                    </td>
                    <td>
                      <input type="text" id="feedbackInput_${stu.id}" class="form-control" style="width: 150px; padding: 4px; font-size: 11px;" 
                             value="${esc(sub.feedback || '')}" placeholder="e.g. Excellent work!">
                    </td>
                    <td>
                      <button class="btn btn-primary btn-sm" onclick="saveGradeAndFeedback(${hw.id}, ${stu.id})">
                        Save
                      </button>
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `);
}

function saveGradeAndFeedback(hwId, studentId) {
  const hw = (S.hw || []).find(h => h.id === hwId);
  if (!hw) return;

  const marksVal = parseFloat($(`#marksInput_${studentId}`).value);
  const feedbackVal = $(`#feedbackInput_${studentId}`).value.trim();

  let sub = (hw.submissions || []).find(x => x.studentId === studentId);
  if (!sub) {
    showToast("Student must submit work before recording marks.", "warning");
    return;
  }

  sub.marks = isNaN(marksVal) ? 0 : marksVal;
  sub.feedback = feedbackVal;
  sub.reviewedBy = hw.by;
  sub.reviewedAt = new Date().toLocaleString("en-IN");

  saveState();
  logAction(`Graded homework for student #${studentId}: ${sub.marks}/${hw.totalMarks || 20}`);
  showToast(`Marks and feedback saved!`, "success");
  openReviewSubmissionsModal(hwId);
}

// Student Submission Dialog (Simulator)
function openStudentSubmitModal(hwId, defaultStudentId) {
  const hw = (S.hw || []).find(h => h.id === hwId);
  if (!hw) return;
  const classStudents = S.stu.filter(s => s.cls === hw.c);

  showModal(`
    <div class="modal-content modal-md">
      <div class="modal-header">
        <div class="modal-title">Student Homework Submission Desk</div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <form id="studentSubmitForm">
          <div class="form-group">
            <label class="form-label">Select Student *</label>
            <select class="form-select" id="subStudentId">
              ${classStudents.map(s => `<option value="${s.id}" ${s.id === defaultStudentId ? 'selected' : ''}>${s.name} (Roll ${s.roll})</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Submission Solution File *</label>
            <input type="text" class="form-control" id="subFileName" value="Homework_Completed_Solution.pdf" required>
          </div>
          <div class="form-group">
            <label class="form-label">Student Remarks / Note to Teacher</label>
            <textarea class="form-control" id="subNote" placeholder="e.g. Respected teacher, completed all arithmetic problems and underlined key terms."></textarea>
          </div>
          <button type="submit" class="btn btn-success" style="width: 100%;">
            &#128228; Turn In Assignment (Check Submission Time)
          </button>
        </form>
      </div>
    </div>
  `);

  $("#studentSubmitForm").addEventListener("submit", e => {
    e.preventDefault();
    const sid = parseInt($("#subStudentId").value);
    const stu = S.stu.find(s => s.id === sid);
    const fileName = $("#subFileName").value.trim();
    const note = $("#subNote").value.trim();

    const curTime = today() + " " + new Date().toLocaleTimeString("en-IN", { hour: '2-digit', minute: '2-digit', hour12: false });

    // Automated Check Submission Time (Flowchart box: "Check Submission Time")
    const isLate = hw.due && curTime > hw.due;
    const timeStatus = isLate ? "Late Submission" : "On Time";

    hw.submissions = hw.submissions || [];
    // Remove previous submission if re-submitting
    hw.submissions = hw.submissions.filter(x => x.studentId !== sid);

    hw.submissions.push({
      studentId: sid,
      studentName: stu ? stu.name : "Student",
      roll: stu ? stu.roll : 1,
      submittedAt: curTime,
      file: fileName,
      note: note,
      status: timeStatus,
      marks: undefined,
      feedback: ""
    });

    saveState();
    logAction(`Student ${stu ? stu.name : sid} turned in assignment '${hw.title}' [${timeStatus}]`);
    closeModal();
    showToast(`Assignment submitted successfully (${timeStatus})!`, timeStatus === "On Time" ? "success" : "warning");
    renderAcademicManagement("hw");
  });
}
