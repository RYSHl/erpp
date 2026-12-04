// Helper to persist & sync class attendance immediately to localStorage + Server
async function _iesSyncAttendanceToServer(key, dateStr, clsName, forceFullSeed = false) {
  if (typeof saveState === "function") {
    saveState({ immediate: true, skipServerSync: true });
  }
  try {
    if ((forceFullSeed || (typeof _iesLastSyncedVersion !== "undefined" && _iesLastSyncedVersion === 0)) && typeof pushStateToServerNow === "function") {
      const pushRes = await pushStateToServerNow();
      if (pushRes && !pushRes.ok && !pushRes.skipped) {
        if (typeof reportServerSyncResult === "function") {
          reportServerSyncResult({ ok: false, status: pushRes.status || 0 }, pushRes.res, "Attendance sync");
        }
      } else if (pushRes && pushRes.res && pushRes.res.mode === "client-storage") {
        if (typeof reportServerSyncResult === "function") {
          reportServerSyncResult({ ok: true, status: 200 }, pushRes.res, "Attendance sync");
        }
        return;
      }
    }
    const records = (typeof S !== "undefined" && S && S.att && S.att[key]) ? S.att[key] : {};
    const meta = (typeof S !== "undefined" && S && S.attMeta && S.attMeta[key]) ? S.attMeta[key] : null;
    const resp = await fetch("api/attendance/index.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      keepalive: true,
      body: JSON.stringify({
        action: "save",
        key: key,
        date: dateStr,
        cls: clsName,
        records: records,
        meta: meta
      })
    });
    const res = await resp.json().catch(() => null);
    if (typeof reportServerSyncResult === "function") {
      reportServerSyncResult(resp, res, "Attendance sync");
    }
  } catch (err) {
    if (typeof reportServerSyncResult === "function") {
      reportServerSyncResult(null, null, "Attendance sync");
    }
  }
}

// Helper to mark all students present in active class (Teacher Workspace / Today)
function markAllStudentsPresent() {
  if (typeof guardActionPerm === "function" && !guardActionPerm("edit", "mark student attendance", "att")) return;
  const isTeacher = typeof currentRole === "string" && currentRole === "Teacher";
  const assignedCls = isTeacher && typeof getTeacherClassTeacherClass === "function" ? getTeacherClassTeacherClass() : null;
  if (isTeacher && !assignedCls) {
    if (typeof showToast === "function") {
      showToast("Only the designated Class Teacher of a class can mark student attendance.", "danger");
    }
    return;
  }
  const targetCls = (isTeacher && assignedCls) ? assignedCls : activeClass;
  const t = today();
  if (!_guardAttendanceMutationForClass(targetCls, t)) {
    return;
  }
  activeClass = targetCls;
  activeDate = t;

  const key = t + "|" + targetCls;
  S.att = S.att || {};
  S.att[key] = S.att[key] || {};

  const activeStudents = S.stu.filter(s => s.cls === targetCls);
  activeStudents.forEach(s => {
    S.att[key][s.id] = "P";
  });

  if (typeof recordAttendanceMeta === "function") {
    recordAttendanceMeta(t, targetCls, Object.keys(S.att[key]).length);
  }
  _iesSyncAttendanceToServer(key, t, targetCls);
  logAction(`Marked all ${activeStudents.length} students Present for Class ${rom(targetCls)} (${t})`);
  showToast(`&#10003; Marked all ${activeStudents.length} students as Present for Class ${rom(targetCls)}`, "success");
  if (typeof currentView === "string" && currentView === "thome" && typeof renderTeacherWorkspace === "function") {
    renderTeacherWorkspace();
  } else {
    renderAttendance();
  }
}


// ==========================================
// MODULE 3: DAILY ATTENDANCE MANAGEMENT
// ==========================================
function renderAttendance() {
  if (typeof syncFromServerState === "function") {
    syncFromServerState(false).then(changed => {
      if (changed && typeof currentView === "string" && currentView === "att") {
        renderAttendance();
      }
    }).catch(() => {});
  }

  const isTeacher = typeof currentRole === "string" && currentRole === "Teacher";
  const teacherAssignedCls = isTeacher && typeof getTeacherClassTeacherClass === "function"
    ? getTeacherClassTeacherClass()
    : null;

  // Normal / Subject Teachers cannot mark or alter morning student attendance
  if (isTeacher && !teacherAssignedCls) {
    const activeTeacher = typeof getActiveSessionStaff === "function" ? getActiveSessionStaff() : null;
    $("#headerBanner").innerHTML = `
      <div class="banner-top">
        <div>
          <h1 class="banner-title">Daily Student Attendance</h1>
          <p class="banner-sub">Morning roll call is restricted to designated Class Teachers</p>
        </div>
        <div class="banner-actions">
          <button class="btn btn-primary btn-sm" onclick="navigateTo('thome')">Return to Teacher Home</button>
        </div>
      </div>
    `;
    $("#statCards").innerHTML = "";
    $("#pageContent").innerHTML = `
      <div class="card" style="max-width: 680px; margin: 24px auto; padding: 32px 26px; text-align: center; border-top: 4px solid var(--warning);">
        <div style="width: 64px; height: 64px; border-radius: 50%; background: rgba(245, 158, 11, 0.14); color: var(--warning); display: flex; align-items: center; justify-content: center; font-size: 28px; margin: 0 auto 16px;">&#128274;</div>
        <h2 style="font-size: 1.25rem; font-weight: 700; color: var(--text-main); margin-bottom: 10px;">Class Teacher Access Only</h2>
        <p style="color: var(--text-secondary); font-size: 0.92rem; line-height: 1.6; margin-bottom: 16px;">
          Hello <b>${esc((activeTeacher && activeTeacher.name) || "Teacher")}</b>, your faculty profile is currently set to <b>Teacher (Subject Faculty)</b>.<br>
          In this school, morning student attendance is taken exclusively by each class's designated <b>Class Teacher</b>.
        </p>
        <div style="background: var(--bg-subtle-panel); border: 1px solid var(--border-subtle); border-radius: 10px; padding: 14px; text-align: left; font-size: 0.84rem; color: var(--text-secondary); margin-bottom: 20px;">
          <b>What you can still access as a Teacher:</b> Homework &amp; Assignments, 4-Evaluation Exam Marks, Timetable, My Attendance &amp; Leaves, Proxy Classes &amp; Extra Pay, and School Notices.<br>
          <span style="display:block; margin-top:6px;">If you should take morning attendance for a class, ask the Principal or Admin to set your role to <b>Class Teacher</b> and assign your class in <b>Teacher Management</b>.</span>
        </div>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" onclick="navigateTo('thome')">Back to Teacher Home</button>
          <button class="btn btn-outline btn-sm" onclick="navigateTo('tproxy')">Log Proxy Class</button>
        </div>
      </div>
    `;
    return;
  }

  // Class Teachers are strictly locked to their single assigned class
  if (isTeacher && teacherAssignedCls) {
    activeClass = teacherAssignedCls;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(activeDate || ""))) {
    activeDate = today();
  }

  const availSecs = typeof getClassAvailableSections === "function"
    ? getClassAvailableSections(activeClass)
    : ["A", "B"];
  if (typeof activeSection !== "string" || (activeSection !== "all" && !availSecs.includes(activeSection))) {
    activeSection = "all";
  }

  const currentKey = activeDate + "|" + activeClass;
  const rec = (S.att && S.att[currentKey]) || {};
  const classAllStudents = S.stu.filter(s => s.cls === activeClass);
  const list = classAllStudents.filter(s => activeSection === "all" || String(s.sec || "A").toUpperCase() === activeSection);

  // Normalize any legacy "T" (Late) entries out so only P / A / L exist
  let normalizedLegacy = false;
  classAllStudents.forEach(s => {
    const rawVal = rec[s.id] !== undefined ? rec[s.id] : rec[String(s.id)];
    if (rawVal === "T") {
      S.att[currentKey][s.id] = "P";
      normalizedLegacy = true;
    }
  });
  if (normalizedLegacy && typeof saveState === "function") {
    saveState({ immediate: true });
  }

  const policy = typeof getAttendanceEditPolicy === "function"
    ? getAttendanceEditPolicy(activeDate, activeClass)
    : { allowed: true, locked: false, isHigherPost: true, cutoffLabel: "1:00 PM", todayStr: today(), reason: "" };
  const attMeta = typeof getAttendanceMeta === "function"
    ? getAttendanceMeta(activeDate, activeClass)
    : null;

  const getStuAttVal = (s) => {
    const v = rec[s.id] !== undefined ? rec[s.id] : rec[String(s.id)];
    return v === "T" ? "P" : v;
  };
  const presentCount = list.filter(s => getStuAttVal(s) === "P").length;
  const absentCount = list.filter(s => getStuAttVal(s) === "A").length;
  const leaveCount = list.filter(s => getStuAttVal(s) === "L").length;

  const metaSummaryText = attMeta
    ? `Marked by <b>${esc(attMeta.markedBy || "-")}</b> (${esc(attMeta.markedAt || "-")})${attMeta.lastEditedBy && attMeta.lastEditedAt && attMeta.lastEditedAt !== attMeta.markedAt ? ` &middot; Adjusted by <b>${esc(attMeta.lastEditedBy)}</b> (${esc(attMeta.lastEditedAt)})` : ""}`
    : "No saved submission metadata for this date yet.";

  const bannerTint = policy.isHigherPost
    ? { bg: "rgba(59,130,246,0.10)", border: "rgba(59,130,246,0.35)", badge: "badge-primary", label: "Higher-Post Override" }
    : policy.allowed
      ? { bg: "rgba(16,185,129,0.10)", border: "rgba(16,185,129,0.35)", badge: "badge-success", label: `Editable Until ${policy.cutoffLabel}` }
      : { bg: "rgba(245,158,11,0.10)", border: "rgba(245,158,11,0.35)", badge: "badge-warning", label: "Saved & Locked (Read-Only)" };

  $("#headerBanner").innerHTML = `
    <div class="banner-top">
      <div>
        <h1 class="banner-title">Daily Student Attendance${isTeacher && teacherAssignedCls ? ` &middot; Class ${rom(teacherAssignedCls)}` : ""}</h1>
        <p class="banner-sub">${isTeacher && teacherAssignedCls
          ? `Class Teacher Morning Register (Locked to Class ${rom(teacherAssignedCls)} &middot; Half-day edit cutoff ${esc(policy.cutoffLabel)})`
          : "Class &amp; Section register, half-day lock audit, any-day adjustments, and Google Sheets / Excel CSV export"}</p>
      </div>
      <div class="banner-actions">
        <button class="btn btn-outline btn-sm" onclick="downloadCurrentAttendanceRegisterCsv()" title="Export CSV ready for Google Sheets or Microsoft Excel">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          Download CSV (Sheets / Excel)
        </button>
        <button class="btn btn-white btn-sm" onclick="markAllClassPresent()" ${!policy.allowed ? `disabled title="${esc(policy.reason)}" style="opacity:0.5; cursor:not-allowed;"` : ""}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
          Mark All Present
        </button>
        <button class="btn btn-success btn-sm" onclick="saveAttendanceRecord()" ${!policy.allowed ? `disabled title="${esc(policy.reason)}" style="opacity:0.5; cursor:not-allowed;"` : ""}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
          ${policy.isHigherPost && (policy.isPast || policy.isCutoffPassed) ? "Save Adjustment" : "Save Attendance"}
        </button>
      </div>
    </div>
  `;

  $("#statCards").innerHTML = "";

  $("#pageContent").innerHTML = `
    <div class="card">
      <div class="card-header">
        <div class="toolbar-filters">
          ${isTeacher && teacherAssignedCls ? `
            <select class="form-select" id="attClassSelect" style="width: auto; font-weight: 700;" disabled title="Locked to your assigned Class Teacher register">
              <option value="${esc(teacherAssignedCls)}" selected>Class ${rom(teacherAssignedCls)} (Assigned Class)</option>
            </select>
            <span class="badge badge-success" style="font-size: 11px;">Class Teacher &middot; Class ${rom(teacherAssignedCls)} Only</span>
          ` : `
            <select class="form-select" id="attClassSelect" style="width: auto;">
              ${CLS.map(c => `<option value="${c}" ${c === activeClass ? "selected" : ""}>Class ${rom(c)}</option>`).join("")}
            </select>
          `}

          <select class="form-select" id="attSectionSelect" style="width: auto;" title="Filter by Section">
            <option value="all" ${activeSection === "all" ? "selected" : ""}>All Sections</option>
            ${availSecs.map(sec => `<option value="${esc(sec)}" ${activeSection === sec ? "selected" : ""}>Section ${esc(sec)}</option>`).join("")}
          </select>

          <input type="date" class="form-control" id="attDateInput" value="${esc(activeDate)}" style="width: 170px;">

          ${activeDate !== policy.todayStr ? `
            <button type="button" class="btn btn-outline btn-sm" onclick="activeDate=today(); renderAttendance();" title="Jump to Today's Register">Today (${esc(policy.todayStr)})</button>
          ` : ""}
        </div>

        <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap; font-size: 0.82rem;">
          <span>Strength: <b>${list.length}</b></span>
          <span class="badge badge-success">${presentCount} Present</span>
          <span class="badge badge-danger">${absentCount} Absent</span>
          <span class="badge badge-warning">${leaveCount} Leave</span>
        </div>
      </div>

      <!-- Half-Day Lock & Higher-Post Override Status Strip -->
      <div style="background: ${bannerTint.bg}; border-bottom: 1px solid ${bannerTint.border}; padding: 10px 18px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; font-size: 12px;">
        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; color: var(--text-main);">
          <span class="badge ${bannerTint.badge}" style="font-size: 11px;">${esc(bannerTint.label)}</span>
          <span>${esc(policy.reason)}</span>
        </div>
        <div style="color: var(--text-secondary); font-size: 11px;">
          ${metaSummaryText}
        </div>
      </div>

      <div class="card-body" style="padding: 0;">
        <div class="table-responsive">
          <table class="argon-table">
            <thead>
              <tr>
                <th>Roll</th>
                <th>Admission No</th>
                <th>Student Name</th>
                <th>Section</th>
                <th>Parent Contact</th>
                <th style="text-align: center;">${policy.allowed ? "Mark Attendance (P / A / L)" : "Saved Status (Read-Only)"}</th>
              </tr>
            </thead>
            <tbody>
              ${list.length ? list.map(s => {
                const status = getStuAttVal(s) || "-";
                const disabledAttr = !policy.allowed ? `disabled style="opacity:0.6; cursor:not-allowed;" title="${esc(policy.reason)}"` : "";
                return `
                  <tr>
                    <td><b>${s.roll}</b></td>
                    <td><code>${esc(s.adm)}</code></td>
                    <td>
                      <div style="display: flex; align-items: center; gap: 10px;">
                        ${studentAvatarHtml(s, 28, 28)}
                        <b>${esc(s.name)}</b>
                      </div>
                    </td>
                    <td><span class="badge badge-info">Sec ${esc(s.sec || "A")}</span></td>
                    <td>${esc(s.phone || '-')}</td>
                    <td style="text-align: center;">
                      <div style="display:inline-flex; gap:6px; align-items:center; justify-content:center;">
                        <button type="button" class="status-btn ${status === 'P' ? 'P' : ''}" onclick="setStudentAttendance(${s.id}, 'P')" ${disabledAttr} title="Mark Present">P</button>
                        <button type="button" class="status-btn ${status === 'A' ? 'A' : ''}" onclick="setStudentAttendance(${s.id}, 'A')" ${disabledAttr} title="Mark Absent">A</button>
                        <button type="button" class="status-btn ${status === 'L' ? 'L' : ''}" onclick="setStudentAttendance(${s.id}, 'L')" ${disabledAttr} title="Mark Approved Leave">L</button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join("") : `
                <tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 30px;">No students enrolled in Class ${rom(activeClass)}${activeSection !== "all" ? ` Section ${esc(activeSection)}` : ""}.</td></tr>
              `}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Parent Absence Notification Dispatcher -->
    ${absentCount > 0 ? `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Parent Absence Alerts Ready for Dispatch</div>
            <div class="card-subtitle">${absentCount} student(s) absent on ${esc(activeDate)}</div>
          </div>
          <button class="btn btn-primary btn-sm" onclick="dispatchAllAbsenceAlerts()">Simulate SMS / WhatsApp Dispatch</button>
        </div>
        <div class="card-body">
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px;">
            ${list.filter(s => getStuAttVal(s) === "A").map(s => `
              <div style="background: rgba(245,54,92,0.08); border: 1px solid rgba(245,54,92,0.28); border-radius: 8px; padding: 12px;">
                <div style="display: flex; justify-content: space-between; font-weight: 700; font-size: 0.85rem; margin-bottom: 4px; color: var(--text-main);">
                  <span>${esc(s.name)} (Roll ${s.roll} &middot; Sec ${esc(s.sec || "A")})</span>
                  <span style="color: var(--danger);">Absent</span>
                </div>
                <div style="font-size: 0.78rem; color: var(--text-secondary); margin-bottom: 8px;">
                  "Dear Parent, your ward ${esc(s.name)} was marked absent on ${esc(activeDate)}. If on leave, please submit application. - Ideal English School"
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <small style="color: var(--text-muted);">Ph: ${esc(s.phone)}</small>
                  <a href="https://wa.me/91${esc(s.phone)}?text=${encodeURIComponent('Dear Parent, your ward ' + s.name + ' was marked absent on ' + activeDate + '. - Ideal English School')}" target="_blank" class="btn btn-outline btn-sm" style="font-size: 0.72rem; padding: 2px 8px;">WhatsApp</a>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    ` : ""}
  `;

  if (!(isTeacher && teacherAssignedCls)) {
    $("#attClassSelect").addEventListener("change", e => {
      activeClass = e.target.value;
      activeSection = "all";
      renderAttendance();
    });
  }

  const secSelect = $("#attSectionSelect");
  if (secSelect) {
    secSelect.addEventListener("change", e => {
      activeSection = e.target.value || "all";
      renderAttendance();
    });
  }

  $("#attDateInput").addEventListener("change", e => {
    activeDate = e.target.value || today();
    renderAttendance();
  });
}

function _guardAttendanceMutationForClass(clsName, dateStr = activeDate) {
  if (typeof currentRole === "string" && currentRole === "Teacher") {
    const assignedCls = typeof getTeacherClassTeacherClass === "function" ? getTeacherClassTeacherClass() : null;
    if (!assignedCls) {
      if (typeof showToast === "function") {
        showToast("Only the designated Class Teacher can mark student attendance.", "danger");
      }
      if (typeof currentView === "string" && currentView === "att") renderAttendance();
      return false;
    }
    if (String(assignedCls) !== String(clsName)) {
      activeClass = assignedCls;
      if (typeof showToast === "function") {
        showToast(`Access denied: You are only authorized for Class ${rom(assignedCls)} attendance.`, "danger");
      }
      if (typeof currentView === "string" && currentView === "att") renderAttendance();
      return false;
    }
  } else if (typeof canCurrentUserMarkClassAttendance === "function" && !canCurrentUserMarkClassAttendance(clsName)) {
    if (typeof showToast === "function") {
      showToast("Permission denied for student attendance.", "danger");
    }
    return false;
  }

  if (typeof getAttendanceEditPolicy === "function") {
    const policy = getAttendanceEditPolicy(dateStr, clsName);
    if (!policy.allowed) {
      if (typeof showToast === "function") {
        showToast(policy.reason, "warning");
      }
      return false;
    }
  }
  return true;
}

function setStudentAttendance(id, status) {
  if (!_guardAttendanceMutationForClass(activeClass, activeDate)) return;
  const cleanStatus = (status === "A" || status === "L") ? status : "P";
  const k = activeDate + "|" + activeClass;
  S.att = S.att || {};
  S.att[k] = S.att[k] || {};
  S.att[k][id] = cleanStatus;
  if (typeof recordAttendanceMeta === "function") {
    recordAttendanceMeta(activeDate, activeClass, Object.keys(S.att[k]).length);
  }
  _iesSyncAttendanceToServer(k, activeDate, activeClass);
  renderAttendance();
}

function toggleStudentAttendance(id) {
  if (typeof guardActionPerm === "function" && !guardActionPerm("edit", "update student attendance", "att")) return;
  if (!_guardAttendanceMutationForClass(activeClass, activeDate)) return;
  const k = activeDate + "|" + activeClass;
  S.att = S.att || {};
  S.att[k] = S.att[k] || {};
  const curr = S.att[k][id] || "P";
  const cycle = { "P": "A", "A": "L", "L": "P" };
  S.att[k][id] = cycle[curr] || "P";
  if (typeof recordAttendanceMeta === "function") {
    recordAttendanceMeta(activeDate, activeClass, Object.keys(S.att[k]).length);
  }
  _iesSyncAttendanceToServer(k, activeDate, activeClass);
  renderAttendance();
}

function markAllClassPresent() {
  if (typeof guardActionPerm === "function" && !guardActionPerm("edit", "mark class attendance", "att")) return;
  if (!_guardAttendanceMutationForClass(activeClass, activeDate)) return;
  const k = activeDate + "|" + activeClass;
  S.att = S.att || {};
  S.att[k] = S.att[k] || {};
  const targets = S.stu.filter(s => s.cls === activeClass && (activeSection === "all" || String(s.sec || "A").toUpperCase() === activeSection));
  targets.forEach(s => {
    S.att[k][s.id] = "P";
  });
  if (typeof recordAttendanceMeta === "function") {
    recordAttendanceMeta(activeDate, activeClass, Object.keys(S.att[k]).length);
  }
  _iesSyncAttendanceToServer(k, activeDate, activeClass);
  showToast(`&#10003; Marked Class ${rom(activeClass)}${activeSection !== "all" ? " Sec " + activeSection : ""} Present (${activeDate})`, "success");
  renderAttendance();
}

function saveAttendanceRecord() {
  if (typeof guardActionPerm === "function" && !guardActionPerm("edit", "save class attendance", "att")) return;
  if (!_guardAttendanceMutationForClass(activeClass, activeDate)) return;
  const k = activeDate + "|" + activeClass;
  S.att = S.att || {};
  S.att[k] = S.att[k] || {};
  if (typeof recordAttendanceMeta === "function") {
    recordAttendanceMeta(activeDate, activeClass, Object.keys(S.att[k]).length);
  }
  _iesSyncAttendanceToServer(k, activeDate, activeClass, true);
  logAction(`Saved attendance for Class ${activeClass} on ${activeDate}`);
  showToast(`&#10003; Attendance saved & synced for Class ${rom(activeClass)} (${activeDate})`, "success");
  renderAttendance();
}

function downloadCurrentAttendanceRegisterCsv() {
  const k = activeDate + "|" + activeClass;
  const rec = (S.att && S.att[k]) || {};
  const meta = typeof getAttendanceMeta === "function" ? getAttendanceMeta(activeDate, activeClass) : null;
  const list = S.stu.filter(s => s.cls === activeClass && (activeSection === "all" || String(s.sec || "A").toUpperCase() === activeSection));
  const rows = [
    ["Date", "Class", "Section", "Roll No", "Admission No", "Student Name", "Parent Phone", "Status", "Marked By", "Last Adjusted By"]
  ];
  list.forEach(s => {
    const raw = rec[s.id] !== undefined ? rec[s.id] : rec[String(s.id)];
    const code = raw === "T" ? "P" : raw;
    const statusLabel = code === "P" ? "Present" : code === "A" ? "Absent" : code === "L" ? "Leave" : "Not Marked";
    rows.push([
      activeDate,
      `Class ${rom(s.cls)}`,
      s.sec || "A",
      s.roll,
      s.adm,
      s.name,
      s.phone || "",
      statusLabel,
      meta ? meta.markedBy : "",
      meta ? meta.lastEditedBy : ""
    ]);
  });
  const csv = typeof core_buildCsvString === "function"
    ? core_buildCsvString(rows)
    : rows.map(r => r.map(c => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const secTag = activeSection === "all" ? "AllSec" : `Sec-${activeSection}`;
  core_triggerCsvDownload(csv, `IES_Attendance_Class-${activeClass}_${secTag}_${activeDate}.csv`);
}

function dispatchAllAbsenceAlerts() {
  showToast("Absence alerts simulated! SMS & WhatsApp notifications delivered to parent contacts.", "success");
  logAction(`Dispatched parent absence notifications for Class ${activeClass}`);
}
