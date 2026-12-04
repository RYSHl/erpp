// ==========================================
// MODULE 9: STAFF ATTENDANCE & LEAVE
// ==========================================
function renderStaffAttendance() {
  if (typeof syncFromServerState === "function") {
    syncFromServerState(false).then(changed => {
      if (changed && typeof currentView === "string" && (currentView === "stf_att" || currentView === "tatt")) {
        renderStaffAttendance();
      }
    }).catch(() => {});
  }
  const t = today();
  S.sa = S.sa || {};
  S.sa[t] = S.sa[t] || {};

  $("#headerBanner").innerHTML = `
    <div class="banner-top">
      <div>
        <h1 class="banner-title">Staff Attendance & Leave Applications</h1>
        <p class="banner-sub">Daily employee presence, approved casual/medical leaves, and attendance registers</p>
      </div>
      <div class="banner-actions">
        <button class="btn btn-primary btn-sm" onclick="navigateTo('${typeof currentView === "string" && currentView === "tatt" ? "tproxy" : "proxy"}')">
          &#128218; Proxy Classes &amp; Extra Pay
        </button>
      </div>
    </div>
  `;
  $("#statCards").innerHTML = "";

  const activeSess = typeof getActiveSessionUser === "function" ? getActiveSessionUser() : (window.HOSTINGER_SESSION_USER || null);
  const effectiveRole = String((typeof currentRole !== "undefined" && currentRole) || (activeSess && activeSess.role) || "").trim();
  const isTeacherPanel = effectiveRole === "Teacher" || effectiveRole === "Teaching Faculty" || (typeof currentView === "string" && currentView === "tatt");
  const canApproveLeaves = !isTeacherPanel && (
    effectiveRole === "SuperAdmin" ||
    effectiveRole === "Admin" ||
    effectiveRole === "Principal" ||
    (typeof hasPermission === "function" && hasPermission("canApproveLeave"))
  );

  const selfStaff = isTeacherPanel
    ? ((typeof getActiveSessionStaff === "function" ? getActiveSessionStaff() : null)
      || (S.stf || []).find(f => activeSess && activeSess.name && String(f.name || "").trim().toLowerCase() === String(activeSess.name).trim().toLowerCase())
      || null)
    : null;

  const visibleStaffRows = isTeacherPanel
    ? (selfStaff ? [selfStaff] : [])
    : (S.stf || []);

  const leaveFormStaffRows = isTeacherPanel
    ? (selfStaff ? [selfStaff] : [])
    : (S.stf || []);

  const visibleLeaves = (S.lv || [])
    .map((l, idx) => ({ l, idx }))
    .filter(({ l }) => {
      if (!isTeacherPanel) return true;
      if (!selfStaff) return false;
      if (l.sid != null && Number(l.sid) === Number(selfStaff.id)) return true;
      return String(l.n || "").trim().toLowerCase() === String(selfStaff.name || "").trim().toLowerCase();
    });

  $("#pageContent").innerHTML = `
    ${!isTeacherPanel ? `
    <!-- User-Friendly Fast-Track Desk & Instant Student Search -->
    <div class="fast-desk-card">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 14px;">
        <div>
          <div style="font-size: 15px; font-weight: 800; color: var(--text-main); display: flex; align-items: center; gap: 8px;">
            <span>⚡ Office Fast-Track Desk</span>
            <span class="badge badge-primary" style="font-size: 10px;">Quick Launch</span>
          </div>
          <div style="font-size: 12px; color: #8898aa;">Instant student search, fee collection, and daily administrative shortcuts</div>
        </div>
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <button class="quick-action-pill" onclick="openAddStudentModal()" title="Admit Student (Press F1)">
            <span style="color: var(--success); font-size: 14px;">+</span>
            <span>Admit Student</span>
            <span class="shortcut-badge">F1</span>
          </button>
          <button class="quick-action-pill" onclick="navigateTo('fee')" title="Collect Fee Counter (Press F2)">
            <span style="color: var(--primary); font-size: 14px;">💳</span>
            <span>Fee Counter</span>
            <span class="shortcut-badge">F2</span>
          </button>
          <button class="quick-action-pill" onclick="navigateTo('att')" title="Mark Today's Attendance (Press F3)">
            <span style="color: var(--warning); font-size: 14px;">✓</span>
            <span>Attendance</span>
            <span class="shortcut-badge">F3</span>
          </button>
          <button class="quick-action-pill" onclick="navigateTo('acad')" title="Academic Management Flow Hub (Press F5)">
            <span style="color: #6366f1; font-size: 14px;">&#127891;</span>
            <span>Academic Hub</span>
            <span class="shortcut-badge">F5</span>
          </button>
          <button class="quick-action-pill" onclick="navigateTo('exm')" title="Record 4-Evaluation Marks (Press F4)">
            <span style="color: #5e72e4; font-size: 14px;">📄</span>
            <span>4-Ev Marks</span>
            <span class="shortcut-badge">F4</span>
          </button>
          <button class="quick-action-pill" onclick="navigateTo('prc')" title="Print Centre">
            <span style="color: #11cdef; font-size: 14px;">🖨️</span>
            <span>Print Centre</span>
          </button>
        </div>
      </div>

      <!-- Search Input with Live Results -->
      <div style="position: relative;">
        <div style="position: absolute; left: 14px; top: 12px; color: #94a3b8; font-size: 16px;">🔍</div>
        <input type="text" class="fast-search-input" placeholder="Type student name (e.g. Prerona Paul), Roll (20), Admission No (771940), or Class..." oninput="searchQuickDesk(this.value)">
      </div>
      <div id="quickDeskResults" style="display: none; margin-top: 14px; padding-top: 14px; border-top: 1px dashed var(--border);"></div>
    </div>
    ` : ""}

    <div class="grid-2-1">

      <!-- Daily Staff Attendance Card -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">${isTeacherPanel ? `My Daily Attendance &middot; ${t}` : `Staff Daily Register &middot; ${t}`}</div>
          ${!isTeacherPanel ? `<button class="btn btn-outline btn-sm" onclick="markAllStaffPresent()">Mark All Staff Present</button>` : `<span class="badge badge-primary">Self-Attendance Only</span>`}
        </div>
        <div class="card-body" style="padding: 0;">
          <div class="table-responsive">
            <table class="argon-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Designation</th>
                  <th>Category</th>
                  <th style="text-align: center;">Status Today</th>
                </tr>
              </thead>
              <tbody>
                ${visibleStaffRows.length ? visibleStaffRows.map(f => {
                  const status = S.sa[t][f.id] || "P";
                  return `
                    <tr>
                      <td><b>${esc(f.name)}</b></td>
                      <td>${esc(f.desig)}</td>
                      <td><span class="badge ${f.type === 'Teaching' ? 'badge-primary' : 'badge-secondary'}">${f.type}</span></td>
                      <td style="text-align: center;">
                        <button class="status-btn ${status}" onclick="cycleStaffAttendance(${f.id})" title="Click to cycle P -> A -> L">
                          ${status}
                        </button>
                      </td>
                    </tr>
                  `;
                }).join("") : `
                  <tr>
                    <td colspan="4" style="text-align: center; padding: 20px; color: #8898aa;">No matching staff profile found for your account.</td>
                  </tr>
                `}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Submit Leave Application Form -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">Submit Leave Application</div>
        </div>
        <div class="card-body">
          <form id="leaveApplicationForm">
            <div class="form-group">
              <label class="form-label">Applying Employee *</label>
              <select class="form-select" id="lvStaffSelect" ${isTeacherPanel ? "disabled" : ""}>
                ${leaveFormStaffRows.map(f => `<option value="${f.id}">${esc(f.name)} (${f.desig})</option>`).join("")}
              </select>
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">From Date</label>
                <input type="date" class="form-control" id="lvFromDate" value="${t}">
              </div>
              <div class="form-group">
                <label class="form-label">To Date</label>
                <input type="date" class="form-control" id="lvToDate" value="${t}">
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Reason / Justification *</label>
              <textarea class="form-control" id="lvReason" placeholder="State reason for absence..." required></textarea>
            </div>

            <button type="submit" class="btn btn-primary" style="width: 100%;" ${isTeacherPanel && !selfStaff ? "disabled" : ""}>Submit Application</button>
          </form>
        </div>
      </div>
    </div>

    <!-- Leave Requests Register -->
    <div class="card">
      <div class="card-header">
        <div class="card-title">${isTeacherPanel ? "My Leave Applications" : "Leave Applications & Approval Workflow"}</div>
      </div>
      <div class="card-body" style="padding: 0;">
        <div class="table-responsive">
          <table class="argon-table">
            <thead>
              <tr>
                <th>Staff Name</th>
                <th>From Date</th>
                <th>To Date</th>
                <th>Reason</th>
                <th>Approval Status</th>
                <th>Approver</th>
                <th style="text-align: right;">Action</th>
              </tr>
            </thead>
            <tbody>
              ${visibleLeaves.length ? visibleLeaves.map(({ l, idx }) => `
                <tr>
                  <td><b>${esc(l.n)}</b></td>
                  <td>${l.f}</td>
                  <td>${l.t}</td>
                  <td>${esc(l.w)}</td>
                  <td>
                    <span class="badge ${l.s === 'Approved' ? 'badge-success' : l.s === 'Rejected' ? 'badge-danger' : 'badge-warning'}">
                      ${l.s}
                    </span>
                  </td>
                  <td>${esc(l.by || '-')}</td>
                  <td style="text-align: right;">
                    ${l.s === 'Pending' ? (
                      canApproveLeaves ? `
                        <button class="btn btn-success btn-sm" onclick="decideLeaveRequest(${idx}, 'Approved')">Approve</button>
                        <button class="btn btn-danger btn-sm" onclick="decideLeaveRequest(${idx}, 'Rejected')">Reject</button>
                      ` : `<small style="color: #8898aa;">Pending Principal Review</small>`
                    ) : `
                      <small style="color: #8898aa;">Decided</small>
                    `}
                  </td>
                </tr>
              `).join("") : `
                <tr>
                  <td colspan="7" style="text-align: center; padding: 20px; color: #8898aa;">No leave applications submitted yet.</td>
                </tr>
              `}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    ${!isTeacherPanel ? (() => {
      const proxyList = Array.isArray(S.proxies) ? S.proxies : [];
      const pendingProxies = proxyList.filter(p => p && p.status === "Pending");
      const recentProxies = proxyList.slice(0, 5);
      return `
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">
                Teacher Proxy Classes &amp; Extra Pay Verification
                ${pendingProxies.length > 0 ? `<span class="badge badge-danger" style="margin-left:8px;">${pendingProxies.length} Pending</span>` : ''}
              </div>
              <div class="card-subtitle">Proxy classes submitted by teachers for absent colleagues (approved claims sync to Payroll)</div>
            </div>
            <button class="btn btn-outline btn-sm" onclick="navigateTo('proxy')">Open Proxy Register</button>
          </div>
          <div class="card-body" style="padding: 0;">
            <div class="table-responsive">
              <table class="argon-table">
                <thead>
                  <tr>
                    <th>Date &amp; Period</th>
                    <th>Covering Teacher</th>
                    <th>Absent Teacher</th>
                    <th>Class &amp; Subject</th>
                    <th>Extra Pay</th>
                    <th>Status</th>
                    <th style="text-align:right;">Action</th>
                  </tr>
                </thead>
                <tbody>
                  ${recentProxies.length ? recentProxies.map(p => `
                    <tr>
                      <td><b>${esc(p.date)}</b><br><small style="color:var(--text-muted);">Period ${esc(p.period)}</small></td>
                      <td><b>${esc(p.coveringName)}</b></td>
                      <td>${esc(p.absentName)}</td>
                      <td>Class ${typeof rom === "function" ? rom(p.cls) : esc(p.cls)}-${esc(p.sec || "A")} &middot; ${esc(p.subject || "-")}</td>
                      <td><b style="color: var(--success);">${rs(p.amount || 0)}</b></td>
                      <td><span class="badge ${p.status === 'Approved' ? 'badge-success' : p.status === 'Rejected' ? 'badge-danger' : 'badge-warning'}">${esc(p.status)}</span></td>
                      <td style="text-align:right; white-space:nowrap;">
                        ${p.status === 'Pending' && canApproveLeaves ? `
                          <button class="btn btn-success btn-sm" onclick="decideProxyRequest('${esc(p.id)}', 'Approved')">Approve</button>
                          <button class="btn btn-danger btn-sm" onclick="decideProxyRequest('${esc(p.id)}', 'Rejected')">Reject</button>
                        ` : `<small style="color:var(--text-muted);">${esc(p.decidedBy || p.status)}</small>`}
                      </td>
                    </tr>
                  `).join("") : `
                    <tr>
                      <td colspan="7" style="text-align:center; padding:18px; color:var(--text-muted);">No proxy classes submitted yet.</td>
                    </tr>
                  `}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    })() : ''}
  `;

  $("#leaveApplicationForm").addEventListener("submit", e => {
    e.preventDefault();
    if (typeof guardActionPerm === "function" && !guardActionPerm("create", "submit leave application", isTeacherPanel ? "tatt" : "stf_att")) return;
    const sid = isTeacherPanel && selfStaff ? Number(selfStaff.id) : parseInt($("#lvStaffSelect").value, 10);
    const f = isTeacherPanel && selfStaff ? selfStaff : S.stf.find(x => x.id === sid);
    const from = $("#lvFromDate").value;
    const to = $("#lvToDate").value;
    const reason = $("#lvReason").value.trim();

    if (!reason || !f) return;

    S.lv = S.lv || [];
    S.lv.unshift({
      id: S.lv.length + 1,
      sid: f.id,
      n: f.name,
      f: from,
      t: to,
      w: reason,
      s: "Pending",
      by: ""
    });

    saveState();
    logAction(`Leave application submitted by ${f.name}`);
    renderStaffAttendance();
  });
}

function isTeacherSelfOnlyStaffMode() {
  const activeSess = typeof getActiveSessionUser === "function" ? getActiveSessionUser() : (window.HOSTINGER_SESSION_USER || null);
  const effectiveRole = String((typeof currentRole !== "undefined" && currentRole) || (activeSess && activeSess.role) || "").trim();
  return effectiveRole === "Teacher" || effectiveRole === "Teaching Faculty" || (typeof currentView === "string" && currentView === "tatt");
}

function cycleStaffAttendance(id) {
  if (typeof guardActionPerm === "function" && !guardActionPerm("edit", "mark staff attendance", isTeacherSelfOnlyStaffMode() ? "tatt" : "stf_att")) return;
  if (isTeacherSelfOnlyStaffMode()) {
    const activeSess = typeof getActiveSessionUser === "function" ? getActiveSessionUser() : (window.HOSTINGER_SESSION_USER || null);
    const selfStaff = (typeof getActiveSessionStaff === "function" ? getActiveSessionStaff() : null)
      || (S.stf || []).find(f => activeSess && activeSess.name && String(f.name || "").trim().toLowerCase() === String(activeSess.name).trim().toLowerCase())
      || null;
    if (!selfStaff || Number(id) !== Number(selfStaff.id)) {
      if (typeof toast === "function") toast("Teachers can only mark their own attendance.", "error");
      return;
    }
  }
  const t = today();
  S.sa[t] = S.sa[t] || {};
  const curr = S.sa[t][id] || "P";
  const cycle = { "P": "A", "A": "L", "L": "P" };
  S.sa[t][id] = cycle[curr] || "P";
  saveState({ immediate: true });
  renderStaffAttendance();
}

function markAllStaffPresent() {
  if (typeof guardActionPerm === "function" && !guardActionPerm("edit", "mark all staff present", "stf_att")) return;
  if (isTeacherSelfOnlyStaffMode()) {
    if (typeof toast === "function") toast("Only Principal or Admin can mark all staff present.", "error");
    return;
  }
  const t = today();
  S.sa[t] = S.sa[t] || {};
  S.stf.forEach(f => {
    S.sa[t][f.id] = "P";
  });
  saveState({ immediate: true });
  renderStaffAttendance();
}

function decideLeaveRequest(idx, decision) {
  if (typeof guardActionPerm === "function" && !guardActionPerm("approve", "decide staff leave request", "stf_att")) return;
  if (isTeacherSelfOnlyStaffMode() || (typeof hasPermission === "function" && !hasPermission("canApproveLeave"))) {
    if (typeof toast === "function") toast("Only Principal or Admin can approve or reject leave requests.", "error");
    return;
  }
  if (S.lv && S.lv[idx]) {
    S.lv[idx].s = decision;
    S.lv[idx].by = currentRole;
    saveState();
    logAction(`Leave ${decision} for ${S.lv[idx].n}`);
    renderStaffAttendance();
  }
}
