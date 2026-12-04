// ==========================================
// MODULE: TEACHER PROXY / SUBSTITUTION CLASSES & EXTRA PAY
// ==========================================

let activeProxyMonth = typeof today === "function" ? today().slice(0, 7) : "2026-11";
let activeProxyStatusFilter = "all"; // "all" | "Pending" | "Approved" | "Rejected"
let activeProxyDateDraft = typeof today === "function" ? today() : "2026-11-29";

function iesIsProxyTeacherPanel(forcedMode) {
  if (forcedMode === "teacher") return true;
  if (forcedMode === "admin") return false;
  const activeSess = typeof getActiveSessionUser === "function" ? getActiveSessionUser() : (window.HOSTINGER_SESSION_USER || null);
  const effectiveRole = String((typeof currentRole !== "undefined" && currentRole) || (activeSess && activeSess.role) || "").trim();
  return effectiveRole === "Teacher" || effectiveRole === "Teaching Faculty" || (typeof currentView === "string" && currentView === "tproxy");
}

function iesCanApproveProxies() {
  if (iesIsProxyTeacherPanel()) return false;
  const activeSess = typeof getActiveSessionUser === "function" ? getActiveSessionUser() : (window.HOSTINGER_SESSION_USER || null);
  const effectiveRole = String((typeof currentRole !== "undefined" && currentRole) || (activeSess && activeSess.role) || "").trim();
  return effectiveRole === "SuperAdmin"
    || effectiveRole === "Admin"
    || effectiveRole === "Principal"
    || (typeof hasPermission === "function" && hasPermission("canApproveLeave"));
}

function iesGetCurrentStaffMember() {
  const activeSess = typeof getActiveSessionUser === "function" ? getActiveSessionUser() : (window.HOSTINGER_SESSION_USER || null);
  const byHelper = typeof getActiveSessionStaff === "function" ? getActiveSessionStaff() : null;
  if (byHelper) return byHelper;
  if (activeSess && activeSess.name && Array.isArray(S.stf)) {
    const target = String(activeSess.name).trim().toLowerCase();
    return S.stf.find(f => String(f.name || "").trim().toLowerCase() === target) || null;
  }
  return null;
}

function iesGetStaffAttendanceOnDate(staffId, dateStr) {
  const sid = Number(staffId);
  const dt = String(dateStr || (typeof today === "function" ? today() : ""));
  const dayMap = (S && S.sa && S.sa[dt]) ? S.sa[dt] : {};
  let code = dayMap[sid] !== undefined ? dayMap[sid] : dayMap[String(sid)];
  if (!code && S && Array.isArray(S.lv)) {
    const onApprovedLeave = S.lv.some(l => {
      if (!l || l.s !== "Approved" || Number(l.sid) !== sid) return false;
      return dt >= String(l.f || "") && dt <= String(l.t || "");
    });
    if (onApprovedLeave) code = "L";
  }
  code = code ? String(code).trim().toUpperCase() : "";
  if (code === "A") return { code: "A", label: "Absent", badgeClass: "badge-danger", priority: 0 };
  if (code === "L") return { code: "L", label: "On Leave", badgeClass: "badge-warning", priority: 1 };
  if (code === "P") return { code: "P", label: "Present", badgeClass: "badge-success", priority: 3 };
  return { code: "", label: "Not Marked", badgeClass: "badge-secondary", priority: 2 };
}

function iesGetDefaultProxyRate() {
  if (typeof ensureProxyState === "function") ensureProxyState();
  const r = S && S.cfg ? Number(S.cfg.proxyRate) : 150;
  return Number.isFinite(r) && r >= 0 ? Math.round(r) : 150;
}

function iesGetProxyMonthOptions() {
  const curMonth = typeof today === "function" ? today().slice(0, 7) : "2026-11";
  const set = new Set([curMonth, activeProxyMonth]);
  if (S && Array.isArray(S.proxies)) {
    S.proxies.forEach(p => {
      const m = String((p && p.date) || "").slice(0, 7);
      if (/^\d{4}-\d{2}$/.test(m)) set.add(m);
    });
  }
  if (S && S.pr) {
    Object.keys(S.pr).forEach(m => {
      if (/^\d{4}-\d{2}$/.test(m)) set.add(m);
    });
  }
  return Array.from(set).filter(Boolean).sort().reverse();
}

function iesSyncProxyIntoPayrollDraft(monthStr) {
  if (!S || !S.pr || !monthStr) return;
  const pr = S.pr[monthStr];
  if (!pr) return;
  if (!pr.locked || pr._autoSeeded) {
    const recs = (S.stf || []).map(f => computeDetailedStaffSalary(f, monthStr));
    pr.staffRecords = recs;
    pr.staffCount = recs.length;
    pr.totalGross = recs.reduce((acc, r) => acc + r.gross, 0);
    pr.totalDeductions = recs.reduce((acc, r) => acc + r.totalDeductions, 0);
    pr.totalNet = recs.reduce((acc, r) => acc + r.netPay, 0);
  }
}

function iesGetProxyStatsForStaff(staffId, monthStr) {
  if (typeof ensureProxyState === "function") ensureProxyState();
  const sid = Number(staffId);
  const m = monthStr || (typeof today === "function" ? today().slice(0, 7) : "");
  const rows = (S.proxies || []).filter(p => p && Number(p.coveringStaffId) === sid && (!m || String(p.date || "").startsWith(m)));
  const approved = rows.filter(p => p.status === "Approved");
  const pending = rows.filter(p => p.status === "Pending");
  const rejected = rows.filter(p => p.status === "Rejected");
  const defaultRate = iesGetDefaultProxyRate();
  const approvedAmount = approved.reduce((sum, p) => sum + Math.max(0, Math.round(Number(p.amount != null ? p.amount : (p.rate != null ? p.rate : defaultRate)) || 0)), 0);
  return {
    total: rows.length,
    approvedCount: approved.length,
    pendingCount: pending.length,
    rejectedCount: rejected.length,
    approvedAmount: approvedAmount
  };
}

function iesBuildAbsentTeacherOptions(dateStr, coveringStaffId, selectedAbsentId) {
  const staffList = (S.stf || []).filter(f => Number(f.id) !== Number(coveringStaffId));
  const enriched = staffList.map(f => ({
    f,
    att: iesGetStaffAttendanceOnDate(f.id, dateStr)
  }));
  enriched.sort((a, b) => {
    if (a.att.priority !== b.att.priority) return a.att.priority - b.att.priority;
    if (a.f.type !== b.f.type) return a.f.type === "Teaching" ? -1 : 1;
    return String(a.f.name || "").localeCompare(String(b.f.name || ""));
  });
  return enriched.map(({ f, att }) => {
    const tag = att.code === "A"
      ? " [ABSENT]"
      : att.code === "L"
        ? " [ON LEAVE]"
        : att.code === "P"
          ? " [Present]"
          : "";
    const sel = Number(selectedAbsentId) === Number(f.id) ? "selected" : "";
    return `<option value="${f.id}" ${sel}>${esc(f.name)} (${esc(f.desig)})${tag}</option>`;
  }).join("");
}

function refreshProxyAbsentDropdown() {
  const dateInp = document.getElementById("proxyDateInput");
  const covSel = document.getElementById("proxyCoveringSelect");
  const absSel = document.getElementById("proxyAbsentSelect");
  if (!dateInp || !covSel || !absSel) return;
  activeProxyDateDraft = dateInp.value || today();
  const currentAbs = absSel.value;
  absSel.innerHTML = iesBuildAbsentTeacherOptions(activeProxyDateDraft, covSel.value, currentAbs);
}

function renderProxyManagement(forcedMode) {
  if (typeof ensureProxyState === "function") ensureProxyState();
  if (typeof syncFromServerState === "function") {
    syncFromServerState(false).then(changed => {
      if (changed && typeof currentView === "string" && (currentView === "proxy" || currentView === "tproxy")) {
        renderProxyManagement(forcedMode);
      }
    }).catch(() => {});
  }

  const isTeacherPanel = iesIsProxyTeacherPanel(forcedMode);
  const canApprove = iesCanApproveProxies();
  const selfStaff = isTeacherPanel ? iesGetCurrentStaffMember() : null;
  const t = typeof today === "function" ? today() : "2026-11-29";
  const formDate = activeProxyDateDraft || t;
  const proxyRate = iesGetDefaultProxyRate();
  const monthOptions = iesGetProxyMonthOptions();
  if (!monthOptions.includes(activeProxyMonth)) {
    activeProxyMonth = t.slice(0, 7);
  }

  const allProxies = Array.isArray(S.proxies) ? S.proxies : [];
  const monthProxies = allProxies.filter(p => p && String(p.date || "").startsWith(activeProxyMonth));

  const scopedMonthProxies = isTeacherPanel
    ? monthProxies.filter(p => selfStaff && Number(p.coveringStaffId) === Number(selfStaff.id))
    : monthProxies;

  const filteredProxies = scopedMonthProxies.filter(p => activeProxyStatusFilter === "all" || p.status === activeProxyStatusFilter);

  const totalCount = scopedMonthProxies.length;
  const pendingCount = scopedMonthProxies.filter(p => p.status === "Pending").length;
  const approvedList = scopedMonthProxies.filter(p => p.status === "Approved");
  const approvedCount = approvedList.length;
  const approvedPayout = approvedList.reduce((sum, p) => sum + Math.max(0, Math.round(Number(p.amount != null ? p.amount : proxyRate) || 0)), 0);

  const allPendingCount = allProxies.filter(p => p && p.status === "Pending").length;

  $("#headerBanner").innerHTML = `
    <div class="banner-top">
      <div>
        <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px; flex-wrap:wrap;">
          <span class="badge ${isTeacherPanel ? 'badge-warning' : 'badge-primary'}" style="font-size:11px; font-weight:700;">
            ${isTeacherPanel ? 'FACULTY EXTRA PAY' : 'SUBSTITUTION & PAYROLL SYNC'}
          </span>
          <span class="badge badge-info" style="font-size:11px;">Rate: ${rs(proxyRate)} / Proxy Class</span>
          ${!isTeacherPanel && allPendingCount > 0 ? `<span class="badge badge-danger" style="font-size:11px;">${allPendingCount} Pending Verification</span>` : ''}
        </div>
        <h1 class="banner-title">${isTeacherPanel ? "Proxy Classes &amp; Extra Pay" : "Proxy Classes &amp; Substitution Register"}</h1>
        <p class="banner-sub">
          ${isTeacherPanel
            ? "Log extra proxy classes you covered for absent colleagues. Principal-approved proxy classes automatically add extra pay to your monthly salary."
            : "Review and verify teacher proxy classes submitted for absent staff. Approved proxy allowances sync automatically into Monthly Payroll and Payslips."}
        </p>
      </div>
      <div class="banner-actions">
        ${isTeacherPanel ? `
          <button class="btn btn-outline btn-sm" onclick="navigateTo('tatt')">My Attendance &amp; Leaves</button>
          <button class="btn btn-primary btn-sm" onclick="navigateTo('thome')">Teacher Home</button>
        ` : `
          <button class="btn btn-outline btn-sm" onclick="navigateTo('stf_att')">Staff Attendance &amp; Leave</button>
          <button class="btn btn-success btn-sm" onclick="activeSalaryMonth='${esc(activeProxyMonth)}'; navigateTo('pay')">View in Payroll</button>
        `}
      </div>
    </div>
  `;

  $("#statCards").innerHTML = `
    <div class="stat-card" style="border-top:3px solid #3b82f6;">
      <div class="stat-content">
        <div class="stat-title">${isTeacherPanel ? "My Proxies (" + esc(activeProxyMonth) + ")" : "Proxies Logged (" + esc(activeProxyMonth) + ")"}</div>
        <div class="stat-value">${totalCount}</div>
        <div class="stat-desc">Submitted Substitution Classes</div>
      </div>
      <div class="stat-icon" style="background:rgba(59,130,246,0.15); color:#3b82f6;">&#128218;</div>
    </div>

    <div class="stat-card" style="border-top:3px solid #f59e0b;">
      <div class="stat-content">
        <div class="stat-title">Pending Review</div>
        <div class="stat-value" style="color:#f59e0b;">${pendingCount}</div>
        <div class="stat-desc">${isTeacherPanel ? "Awaiting Principal Approval" : "Requires Principal/Admin Approval"}</div>
      </div>
      <div class="stat-icon" style="background:rgba(245,158,11,0.15); color:#f59e0b;">&#9203;</div>
    </div>

    <div class="stat-card" style="border-top:3px solid #10b981;">
      <div class="stat-content">
        <div class="stat-title">Approved Proxies</div>
        <div class="stat-value" style="color:#10b981;">${approvedCount}</div>
        <div class="stat-desc">Verified &amp; Credited to Payroll</div>
      </div>
      <div class="stat-icon" style="background:rgba(16,185,129,0.15); color:#10b981;">&#10003;</div>
    </div>

    <div class="stat-card" style="border-top:3px solid #8b5cf6;">
      <div class="stat-content">
        <div class="stat-title">${isTeacherPanel ? "My Extra Proxy Pay" : "Total Extra Proxy Pay"}</div>
        <div class="stat-value" style="color:#8b5cf6;">${rs(approvedPayout)}</div>
        <div class="stat-desc">Rate: ${rs(proxyRate)} per approved class</div>
      </div>
      <div class="stat-icon" style="background:rgba(139,92,246,0.15); color:#8b5cf6;">&#8377;</div>
    </div>
  `;

  const periodLabels = [
    { p: "1", label: "Period 1 (09:00 - 09:45 AM)" },
    { p: "2", label: "Period 2 (09:45 - 10:30 AM)" },
    { p: "3", label: "Period 3 (10:45 - 11:30 AM)" },
    { p: "4", label: "Period 4 (11:30 - 12:15 PM)" },
    { p: "5", label: "Period 5 (12:45 - 01:30 PM)" },
    { p: "6", label: "Period 6 (01:30 - 02:15 PM)" },
    { p: "7", label: "Period 7 (02:15 - 03:00 PM)" }
  ];

  const subjectNames = Array.from(new Set(
    (S.sub && Array.isArray(S.sub) && S.sub.length)
      ? S.sub.map(x => x.name).filter(Boolean)
      : ["English", "Mathematics", "Bengali", "Hindi", "EVS / Science", "G.K", "Drawing", "Computer Studies"]
  ));

  const teachingOrAllStaff = (S.stf || []).filter(f => f.type === "Teaching").length
    ? (S.stf || []).filter(f => f.type === "Teaching")
    : (S.stf || []);
  const coveringOptions = isTeacherPanel
    ? (selfStaff ? [selfStaff] : [])
    : teachingOrAllStaff;

  const defaultCoveringId = coveringOptions[0] ? coveringOptions[0].id : 0;

  // Build teacher-wise monthly proxy summary
  const tallyRows = (S.stf || []).map(f => {
    const st = iesGetProxyStatsForStaff(f.id, activeProxyMonth);
    return { f, st };
  }).filter(x => x.f.type === "Teaching" || x.st.total > 0);

  $("#pageContent").innerHTML = `
    <!-- Filter & Rate Bar -->
    <div class="card" style="margin-bottom: 18px;">
      <div class="card-body" style="padding: 14px 18px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
          <label style="font-size:12px; font-weight:700; color:var(--text-muted); text-transform:uppercase;">Month:</label>
          <select class="form-select" style="width:auto; min-width:130px; font-weight:700;" onchange="activeProxyMonth=this.value; renderProxyManagement('${forcedMode || ""}');">
            ${monthOptions.map(m => `<option value="${esc(m)}" ${m === activeProxyMonth ? 'selected' : ''}>${esc(m)}</option>`).join("")}
          </select>

          <label style="font-size:12px; font-weight:700; color:var(--text-muted); text-transform:uppercase; margin-left:6px;">Status:</label>
          <select class="form-select" style="width:auto; min-width:130px;" onchange="activeProxyStatusFilter=this.value; renderProxyManagement('${forcedMode || ""}');">
            <option value="all" ${activeProxyStatusFilter === "all" ? "selected" : ""}>All Statuses</option>
            <option value="Pending" ${activeProxyStatusFilter === "Pending" ? "selected" : ""}>Pending</option>
            <option value="Approved" ${activeProxyStatusFilter === "Approved" ? "selected" : ""}>Approved</option>
            <option value="Rejected" ${activeProxyStatusFilter === "Rejected" ? "selected" : ""}>Rejected</option>
          </select>
        </div>

        ${canApprove ? `
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <label style="font-size:12px; font-weight:700; color:var(--text-muted);">Per-Proxy Extra Rate (&#8377;):</label>
            <input type="number" id="proxyRateConfigInput" class="form-control" value="${proxyRate}" min="0" step="10" style="width:95px; font-weight:700;">
            <button type="button" class="btn btn-outline btn-sm" onclick="saveProxyRateConfig()">Update Rate</button>
            ${allPendingCount > 0 ? `
              <button type="button" class="btn btn-success btn-sm" onclick="approveAllPendingProxies()">
                &#10003; Approve All Pending (${allPendingCount})
              </button>
            ` : ''}
          </div>
        ` : `
          <div style="font-size:12px; color:var(--text-muted);">
            Standard Proxy Allowance: <b style="color:var(--text-main);">${rs(proxyRate)}</b> per approved class
          </div>
        `}
      </div>
    </div>

    <div class="grid-2-1">
      <!-- Left: Proxy Register Table -->
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">${isTeacherPanel ? "My Proxy Classes Log" : "Proxy Substitution &amp; Approval Register"} &middot; ${esc(activeProxyMonth)}</div>
            <div class="card-subtitle">${filteredProxies.length} record(s) displayed</div>
          </div>
        </div>
        <div class="card-body" style="padding: 0;">
          <div class="table-responsive">
            <table class="argon-table">
              <thead>
                <tr>
                  <th>Date &amp; Period</th>
                  ${!isTeacherPanel ? `<th>Covering Teacher</th>` : ''}
                  <th>Absent Teacher</th>
                  <th>Class &amp; Subject</th>
                  <th>Extra Pay</th>
                  <th>Status</th>
                  <th style="text-align:right;">Action</th>
                </tr>
              </thead>
              <tbody>
                ${filteredProxies.length ? filteredProxies.map(p => {
                  const absAtt = iesGetStaffAttendanceOnDate(p.absentStaffId, p.date);
                  const badgeCls = p.status === "Approved" ? "badge-success" : p.status === "Rejected" ? "badge-danger" : "badge-warning";
                  const payAmt = Math.max(0, Math.round(Number(p.amount != null ? p.amount : proxyRate) || 0));
                  const canWithdraw = isTeacherPanel && selfStaff && Number(p.coveringStaffId) === Number(selfStaff.id) && p.status === "Pending";
                  return `
                    <tr>
                      <td>
                        <b>${esc(p.date)}</b><br>
                        <small style="color: var(--text-muted);">Period ${esc(p.period)}</small>
                      </td>
                      ${!isTeacherPanel ? `
                        <td>
                          <b>${esc(p.coveringName)}</b><br>
                          <small style="color: var(--text-muted);">IES-EMP-${String(p.coveringStaffId).padStart(3, "0")}</small>
                        </td>
                      ` : ''}
                      <td>
                        <b>${esc(p.absentName)}</b><br>
                        <span class="badge ${absAtt.badgeClass}" style="font-size:10px;">${absAtt.label}</span>
                      </td>
                      <td>
                        <span class="badge badge-info">Class ${typeof rom === "function" ? rom(p.cls) : esc(p.cls)}-${esc(p.sec || "A")}</span>
                        <div style="font-size:12px; font-weight:600; margin-top:3px;">${esc(p.subject || "-")}</div>
                        ${p.notes ? `<small style="color: var(--text-muted);">${esc(p.notes)}</small>` : ''}
                      </td>
                      <td><b style="color: var(--success);">${rs(payAmt)}</b></td>
                      <td>
                        <span class="badge ${badgeCls}">${esc(p.status)}</span>
                        ${p.decidedBy ? `<br><small style="color: var(--text-muted);">by ${esc(p.decidedBy)}</small>` : ''}
                      </td>
                      <td style="text-align:right; white-space:nowrap;">
                        ${canApprove ? (
                          p.status === "Pending" ? `
                            <button class="btn btn-success btn-sm" onclick="decideProxyRequest('${esc(p.id)}', 'Approved')">Approve</button>
                            <button class="btn btn-danger btn-sm" onclick="decideProxyRequest('${esc(p.id)}', 'Rejected')">Reject</button>
                          ` : `
                            <button class="btn btn-outline btn-sm" onclick="decideProxyRequest('${esc(p.id)}', '${p.status === "Approved" ? "Rejected" : "Approved"}')" title="Change Decision">
                              ${p.status === "Approved" ? "Revoke" : "Approve"}
                            </button>
                            <button class="btn btn-secondary btn-sm" onclick="deleteProxyEntry('${esc(p.id)}')" title="Delete Entry">&times;</button>
                          `
                        ) : (
                          canWithdraw ? `
                            <button class="btn btn-outline btn-sm" onclick="deleteProxyEntry('${esc(p.id)}')">Withdraw</button>
                          ` : `<small style="color: var(--text-muted);">${p.status === "Pending" ? "Pending Principal Review" : "Locked"}</small>`
                        )}
                      </td>
                    </tr>
                  `;
                }).join("") : `
                  <tr>
                    <td colspan="${isTeacherPanel ? 6 : 7}" style="text-align:center; padding:26px; color: var(--text-muted);">
                      No proxy classes recorded for ${esc(activeProxyMonth)}${activeProxyStatusFilter !== "all" ? ` with status "${esc(activeProxyStatusFilter)}"` : ""}.
                    </td>
                  </tr>
                `}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Right: Submit Proxy Class Form -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">${isTeacherPanel ? "Record Proxy Class Taken" : "Log Teacher Proxy Entry"}</div>
        </div>
        <div class="card-body">
          <form id="proxyClassForm">
            <div class="form-group">
              <label class="form-label">Covering Teacher (Took Proxy) *</label>
              <select class="form-select" id="proxyCoveringSelect" ${isTeacherPanel ? "disabled" : ""} onchange="refreshProxyAbsentDropdown()">
                ${coveringOptions.map(f => `<option value="${f.id}">${esc(f.name)} (${esc(f.desig)})</option>`).join("")}
              </select>
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Proxy Date *</label>
                <input type="date" class="form-control" id="proxyDateInput" value="${esc(formDate)}" required onchange="refreshProxyAbsentDropdown()">
              </div>
              <div class="form-group">
                <label class="form-label">Period *</label>
                <select class="form-select" id="proxyPeriodSelect" required>
                  ${periodLabels.map(item => `<option value="${item.p}">${item.label}</option>`).join("")}
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Absent / Original Teacher *</label>
              <select class="form-select" id="proxyAbsentSelect" required>
                ${iesBuildAbsentTeacherOptions(formDate, defaultCoveringId, null)}
              </select>
              <small style="color: var(--text-muted);">Teachers marked Absent or On Leave appear at the top.</small>
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Class *</label>
                <select class="form-select" id="proxyClassSelect" required>
                  ${(typeof CLS !== "undefined" ? CLS : ["Nursery", "LKG", "UKG", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]).map(c => `<option value="${esc(c)}">Class ${typeof rom === "function" ? rom(c) : esc(c)}</option>`).join("")}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Section *</label>
                <select class="form-select" id="proxySectionSelect" required>
                  <option value="A">Section A</option>
                  <option value="B">Section B</option>
                </select>
              </div>
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Subject Taught *</label>
                <select class="form-select" id="proxySubjectSelect" required>
                  ${subjectNames.map(sn => `<option value="${esc(sn)}">${esc(sn)}</option>`).join("")}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Extra Proxy Pay (&#8377;)</label>
                <input type="number" class="form-control" id="proxyAmountInput" value="${proxyRate}" min="0" ${isTeacherPanel ? "readonly" : ""}>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Topic Covered / Remarks</label>
              <textarea class="form-control" id="proxyNotesInput" placeholder="e.g., Covered Ch. 4 exercises while Mamoni Nath was on leave"></textarea>
            </div>

            ${canApprove ? `
              <label style="display:flex; align-items:center; gap:8px; font-size:12px; font-weight:600; margin-bottom:12px; color:var(--text-main);">
                <input type="checkbox" id="proxyAutoApproveCheck" checked>
                Approve &amp; credit to Payroll immediately
              </label>
            ` : ''}

            <button type="submit" class="btn btn-primary" style="width:100%;" ${isTeacherPanel && !selfStaff ? "disabled" : ""}>
              ${isTeacherPanel ? "Submit Proxy Class for Approval" : "Save Proxy Record"}
            </button>
          </form>
        </div>
      </div>
    </div>

    ${!isTeacherPanel ? `
      <!-- Monthly Teacher Extra Pay Tally -->
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Monthly Faculty Proxy Tally &amp; Payroll Bonus &middot; ${esc(activeProxyMonth)}</div>
            <div class="card-subtitle">Approved proxy payouts below are automatically included in each teacher's salary &amp; payslip</div>
          </div>
          <button class="btn btn-outline btn-sm" onclick="activeSalaryMonth='${esc(activeProxyMonth)}'; navigateTo('pay')">Open Payroll Processing</button>
        </div>
        <div class="card-body" style="padding: 0;">
          <div class="table-responsive">
            <table class="argon-table">
              <thead>
                <tr>
                  <th>Emp ID</th>
                  <th>Faculty Name</th>
                  <th>Designation</th>
                  <th style="text-align:center;">Approved Proxies</th>
                  <th style="text-align:center;">Pending</th>
                  <th style="text-align:center;">Rejected</th>
                  <th style="text-align:right;">Extra Pay Added to Salary</th>
                </tr>
              </thead>
              <tbody>
                ${tallyRows.map(({ f, st }) => `
                  <tr>
                    <td><code>IES-EMP-${String(f.id).padStart(3, "0")}</code></td>
                    <td><b>${esc(f.name)}</b></td>
                    <td>${esc(f.desig)}</td>
                    <td style="text-align:center;"><span class="badge ${st.approvedCount > 0 ? 'badge-success' : 'badge-secondary'}">${st.approvedCount}</span></td>
                    <td style="text-align:center;"><span class="badge ${st.pendingCount > 0 ? 'badge-warning' : 'badge-secondary'}">${st.pendingCount}</span></td>
                    <td style="text-align:center;">${st.rejectedCount}</td>
                    <td style="text-align:right;"><b style="color: var(--success); font-size: 14px;">${rs(st.approvedAmount)}</b></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    ` : ''}
  `;

  const form = document.getElementById("proxyClassForm");
  if (form) {
    form.addEventListener("submit", e => {
      e.preventDefault();
      submitProxyClassForm(forcedMode);
    });
  }
}

function submitProxyClassForm(forcedMode) {
  if (typeof ensureProxyState === "function") ensureProxyState();
  const isTeacherPanel = iesIsProxyTeacherPanel(forcedMode);
  if (typeof guardActionPerm === "function" && !guardActionPerm("create", "submit proxy class entry", isTeacherPanel ? "tproxy" : "proxy")) return;
  const canApprove = iesCanApproveProxies();
  const selfStaff = isTeacherPanel ? iesGetCurrentStaffMember() : null;

  const covId = isTeacherPanel && selfStaff
    ? Number(selfStaff.id)
    : parseInt($("#proxyCoveringSelect").value, 10);
  const absId = parseInt($("#proxyAbsentSelect").value, 10);
  const dateVal = String($("#proxyDateInput").value || "").trim();
  const periodVal = String($("#proxyPeriodSelect").value || "1").trim();
  const clsVal = String($("#proxyClassSelect").value || "1").trim();
  const secVal = String($("#proxySectionSelect").value || "A").trim();
  const subVal = String($("#proxySubjectSelect").value || "").trim();
  const notesVal = String($("#proxyNotesInput").value || "").trim();

  const coveringStaff = (S.stf || []).find(f => Number(f.id) === covId);
  const absentStaff = (S.stf || []).find(f => Number(f.id) === absId);

  if (!coveringStaff || !absentStaff || !dateVal) {
    showToast("Please select covering teacher, absent teacher, and date.", "error");
    return;
  }
  if (Number(coveringStaff.id) === Number(absentStaff.id)) {
    showToast("A teacher cannot take a proxy class for themselves.", "error");
    return;
  }

  const duplicate = (S.proxies || []).find(p =>
    p && p.status !== "Rejected"
    && p.date === dateVal
    && String(p.period) === periodVal
    && String(p.cls) === clsVal
    && String(p.sec || "A") === secVal
    && Number(p.absentStaffId) === Number(absentStaff.id)
  );
  if (duplicate) {
    showToast(`Proxy already logged for ${absentStaff.name} in Class ${clsVal}-${secVal} Period ${periodVal} on ${dateVal}.`, "warning");
    return;
  }

  const defaultRate = iesGetDefaultProxyRate();
  const enteredAmt = parseFloat($("#proxyAmountInput").value);
  const finalAmount = (!isTeacherPanel && canApprove && Number.isFinite(enteredAmt) && enteredAmt >= 0)
    ? Math.round(enteredAmt)
    : defaultRate;

  const autoApproveEl = document.getElementById("proxyAutoApproveCheck");
  const initialStatus = (canApprove && autoApproveEl && autoApproveEl.checked) ? "Approved" : "Pending";
  const activeSess = typeof getActiveSessionUser === "function" ? getActiveSessionUser() : null;
  const actorLabel = (activeSess && activeSess.name) || (typeof currentRole === "string" ? currentRole : "Staff");

  const entry = {
    id: "PRX-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
    date: dateVal,
    month: dateVal.slice(0, 7),
    coveringStaffId: Number(coveringStaff.id),
    coveringName: coveringStaff.name,
    absentStaffId: Number(absentStaff.id),
    absentName: absentStaff.name,
    cls: clsVal,
    sec: secVal,
    period: periodVal,
    subject: subVal,
    rate: finalAmount,
    amount: finalAmount,
    notes: notesVal,
    status: initialStatus,
    submittedBy: actorLabel,
    submittedAt: new Date().toLocaleString("en-IN"),
    decidedBy: initialStatus === "Approved" ? actorLabel : "",
    decidedAt: initialStatus === "Approved" ? new Date().toLocaleString("en-IN") : ""
  };

  S.proxies.unshift(entry);
  activeProxyMonth = entry.month;
  activeProxyDateDraft = dateVal;

  if (initialStatus === "Approved") {
    iesSyncProxyIntoPayrollDraft(entry.month);
  }

  saveState({ immediate: true });
  if (typeof pushStateToServerNow === "function") {
    pushStateToServerNow().catch(() => {});
  }
  logAction(`Proxy class logged: ${coveringStaff.name} covered ${absentStaff.name} (Class ${clsVal}-${secVal}, P${periodVal}, ${dateVal}) [${initialStatus}]`);
  showToast(
    initialStatus === "Approved"
      ? `Proxy approved (${rs(finalAmount)} extra pay credited to ${coveringStaff.name}).`
      : `Proxy class submitted for Principal/Admin approval.`,
    "success"
  );
  if (typeof renderRoleSidebar === "function" && typeof currentRole === "string") {
    renderRoleSidebar(currentRole);
  }
  renderProxyManagement(forcedMode);
}

function decideProxyRequest(proxyId, decision, rerenderCallback) {
  if (typeof guardActionPerm === "function" && !guardActionPerm("approve", "decide proxy class claim", "proxy")) return;
  if (!iesCanApproveProxies()) {
    showToast("Only Principal or Admin can approve or reject proxy claims.", "error");
    return;
  }
  if (typeof ensureProxyState === "function") ensureProxyState();
  const entry = (S.proxies || []).find(p => String(p.id) === String(proxyId));
  if (!entry) return;

  const activeSess = typeof getActiveSessionUser === "function" ? getActiveSessionUser() : null;
  const approverLabel = (activeSess && activeSess.name) || (typeof currentRole === "string" ? currentRole : "Principal");

  entry.status = decision === "Approved" ? "Approved" : "Rejected";
  entry.decidedBy = approverLabel;
  entry.decidedAt = new Date().toLocaleString("en-IN");

  const m = String(entry.date || "").slice(0, 7);
  if (m) iesSyncProxyIntoPayrollDraft(m);

  saveState({ immediate: true });
  if (typeof pushStateToServerNow === "function") {
    pushStateToServerNow().catch(() => {});
  }
  logAction(`Proxy ${entry.status}: ${entry.coveringName} for ${entry.absentName} (${entry.date}, ${rs(entry.amount)})`);
  showToast(
    entry.status === "Approved"
      ? `Approved proxy by ${entry.coveringName} (+${rs(entry.amount)} synced to Payroll).`
      : `Proxy claim by ${entry.coveringName} marked ${entry.status}.`,
    entry.status === "Approved" ? "success" : "info"
  );
  if (typeof renderRoleSidebar === "function" && typeof currentRole === "string") {
    renderRoleSidebar(currentRole);
  }
  if (typeof rerenderCallback === "function") {
    rerenderCallback();
  } else if (typeof currentView === "string" && (currentView === "proxy" || currentView === "tproxy")) {
    renderProxyManagement();
  } else if (typeof currentView === "string" && currentView === "stf_att" && typeof renderStaffAttendance === "function") {
    renderStaffAttendance();
  } else if (typeof currentView === "string" && currentView === "dash" && typeof renderDashboard === "function") {
    renderDashboard();
  }
}

function approveAllPendingProxies() {
  if (typeof guardActionPerm === "function" && !guardActionPerm("approve", "approve all proxy claims", "proxy")) return;
  if (!iesCanApproveProxies()) {
    showToast("Only Principal or Admin can approve proxy claims.", "error");
    return;
  }
  if (typeof ensureProxyState === "function") ensureProxyState();
  const pending = (S.proxies || []).filter(p => p && p.status === "Pending");
  if (!pending.length) return;

  const activeSess = typeof getActiveSessionUser === "function" ? getActiveSessionUser() : null;
  const approverLabel = (activeSess && activeSess.name) || (typeof currentRole === "string" ? currentRole : "Principal");
  const touchedMonths = new Set();

  pending.forEach(entry => {
    entry.status = "Approved";
    entry.decidedBy = approverLabel;
    entry.decidedAt = new Date().toLocaleString("en-IN");
    const m = String(entry.date || "").slice(0, 7);
    if (m) touchedMonths.add(m);
  });

  touchedMonths.forEach(m => iesSyncProxyIntoPayrollDraft(m));
  saveState({ immediate: true });
  if (typeof pushStateToServerNow === "function") {
    pushStateToServerNow().catch(() => {});
  }
  logAction(`Approved all ${pending.length} pending proxy class claims`);
  showToast(`Approved ${pending.length} proxy class claims and synced with Payroll!`, "success");
  if (typeof renderRoleSidebar === "function" && typeof currentRole === "string") {
    renderRoleSidebar(currentRole);
  }
  renderProxyManagement();
}

function deleteProxyEntry(proxyId) {
  if (typeof ensureProxyState === "function") ensureProxyState();
  const idx = (S.proxies || []).findIndex(p => String(p.id) === String(proxyId));
  if (idx < 0) return;
  const entry = S.proxies[idx];
  const isTeacherPanel = iesIsProxyTeacherPanel();
  if (typeof guardActionPerm === "function" && !guardActionPerm("delete", "remove proxy entry", isTeacherPanel ? "tproxy" : "proxy")) return;
  const selfStaff = isTeacherPanel ? iesGetCurrentStaffMember() : null;

  if (isTeacherPanel) {
    if (!selfStaff || Number(entry.coveringStaffId) !== Number(selfStaff.id) || entry.status !== "Pending") {
      showToast("Teachers can only withdraw their own pending proxy claims.", "error");
      return;
    }
  } else if (!iesCanApproveProxies()) {
    showToast("Only Principal or Admin can remove proxy entries.", "error");
    return;
  }

  S.proxies.splice(idx, 1);
  const m = String(entry.date || "").slice(0, 7);
  if (m) iesSyncProxyIntoPayrollDraft(m);

  saveState({ immediate: true });
  if (typeof pushStateToServerNow === "function") {
    pushStateToServerNow().catch(() => {});
  }
  logAction(`Removed proxy record for ${entry.coveringName} (${entry.date})`);
  showToast("Proxy entry removed.", "info");
  if (typeof renderRoleSidebar === "function" && typeof currentRole === "string") {
    renderRoleSidebar(currentRole);
  }
  renderProxyManagement();
}

function saveProxyRateConfig() {
  if (typeof guardActionPerm === "function" && !guardActionPerm("edit", "update proxy pay rate", "proxy")) return;
  if (!iesCanApproveProxies()) {
    showToast("Only Principal or Admin can update the proxy rate.", "error");
    return;
  }
  const inp = document.getElementById("proxyRateConfigInput");
  if (!inp) return;
  const val = Math.round(parseFloat(inp.value));
  if (!Number.isFinite(val) || val < 0) {
    showToast("Please enter a valid non-negative proxy allowance rate.", "error");
    return;
  }
  if (typeof ensureProxyState === "function") ensureProxyState();
  S.cfg.proxyRate = val;
  saveState({ immediate: true });
  if (typeof pushStateToServerNow === "function") {
    pushStateToServerNow().catch(() => {});
  }
  logAction(`Updated standard extra pay rate per proxy class to ${rs(val)}`);
  showToast(`Per-proxy extra pay rate updated to ${rs(val)}.`, "success");
  renderProxyManagement();
}
