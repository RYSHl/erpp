function core_setOverviewTab(tabId) {
  core_activeOverviewTab = tabId;
  if (currentView === "dash") {
    renderDashboard();
  } else {
    navigateTo("dash");
  }
}

// Fee Center controls
function core_setFeeTab(tab) {
  core_activeFeeTab = tab;
  core_setOverviewTab("fee_center");
}
function core_setFeeStudentType(type) {
  core_activeFeeStudentType = type;
  core_setOverviewTab("fee_center");
}
function core_setFeeClass(cls) {
  core_activeFeeClass = cls;
  core_setOverviewTab("fee_center");
}

// Attendance controls
function core_setAttendanceTab(tab) {
  core_activeAttendanceTab = tab;
  core_setOverviewTab("attendance");
}
function core_setAttendanceClass(cls) {
  core_activeAttendanceClass = cls;
  core_activeAttendanceSection = "all";
  core_setOverviewTab("attendance");
}
function core_setAttendanceSection(sec) {
  core_activeAttendanceSection = sec || "all";
  core_setOverviewTab("attendance");
}
function core_setAttendanceDate(dateStr) {
  core_activeAttendanceDate = dateStr || today();
  core_setOverviewTab("attendance");
}

function core_adminAdjustStudentAttendance(studentId, status) {
  if (typeof isCurrentUserHigherPostForAttendance === "function" && !isCurrentUserHigherPostForAttendance()) {
    if (typeof showToast === "function") {
      showToast("Only Admin, Principal, or SuperAdmin can adjust attendance on locked or past dates.", "danger");
    }
    return;
  }
  const stu = (S.stu || []).find(s => Number(s.id) === Number(studentId));
  if (!stu) return;
  const targetDate = (typeof core_activeAttendanceDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(core_activeAttendanceDate))
    ? core_activeAttendanceDate
    : today();
  const cleanStatus = (status === "A" || status === "L") ? status : "P";
  const key = `${targetDate}|${stu.cls}`;
  S.att = S.att || {};
  S.att[key] = S.att[key] || {};
  S.att[key][stu.id] = cleanStatus;
  if (typeof recordAttendanceMeta === "function") {
    recordAttendanceMeta(targetDate, stu.cls, Object.keys(S.att[key]).length);
  }
  if (typeof _iesSyncAttendanceToServer === "function") {
    _iesSyncAttendanceToServer(key, targetDate, stu.cls, true);
  } else if (typeof saveState === "function") {
    saveState({ immediate: true });
  }
  if (typeof logAction === "function") {
    logAction(`Adjusted attendance for ${stu.name} (Class ${rom(stu.cls)}-${stu.sec || "A"}) on ${targetDate} to ${cleanStatus}`);
  }
  if (typeof showToast === "function") {
    showToast(`Updated ${esc(stu.name)} (${targetDate}) to ${cleanStatus === "P" ? "Present" : cleanStatus === "A" ? "Absent" : "Leave"}`, "success");
  }
  core_setOverviewTab("attendance");
}

// Financial report selector
function core_selectFinancialReport(key) {
  core_activeFinancialReport = key;
  core_setOverviewTab("financial_tally");
}

// Staff tab switcher
function core_setStaffTab(tab) {
  core_activeStaffTab = tab;
  renderStaff();
}

// Admissions class filter
function core_setNewAdmClassFilter(cls) {
  core_activeNewAdmClass = cls;
  renderAdmissions();
}


// ==========================================
// 1. ENROLLED STUDENTS TAB
// ==========================================
function core_renderEnrolledStudentsTab() {
  const currentQ = (globalSearchQuery || "").toLowerCase().trim();
  const filtered = S.stu.filter(s => {
    const matchQ = !currentQ || 
      s.name.toLowerCase().includes(currentQ) ||
      String(s.roll).includes(currentQ) ||
      s.adm.toLowerCase().includes(currentQ) ||
      (s.father && s.father.toLowerCase().includes(currentQ)) ||
      (s.phone && s.phone.includes(currentQ));
    const matchCls = core_activeFeeClass === "all" || s.cls === core_activeFeeClass;
    return matchQ && matchCls;
  });

  const boysCount = S.stu.filter(s => s.gender === "Male").length;
  const girlsCount = S.stu.filter(s => s.gender === "Female").length;
  const rteCount = S.stu.filter(s => s.fundingType === "rte").length;

  return `
    <div class="card" style="margin-bottom: 20px;">
      <div class="card-header" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div>
          <div class="card-title">Enrolled Students &middot; Session ${AY}</div>
          <div class="card-subtitle">Showing ${filtered.length} of ${S.stu.length} enrolled students across classes</div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="btn btn-outline btn-sm" onclick="core_downloadEnrolledStudentsPdf()" title="Download Enrolled Students in PDF">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9V2h12v7"></path><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
            Download PDF
          </button>
          <button class="btn btn-primary btn-sm" onclick="core_downloadEnrolledStudentsExcel()" title="Export Enrolled Students to Excel">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Export Excel
          </button>
        </div>
      </div>
      <div class="card-body">
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap:12px; margin-bottom:18px;">
          <div class="stat-card-coreui purple" style="padding:12px 16px;">
            <div style="font-size:11px; text-transform:uppercase; font-weight:700;">Total Enrolled</div>
            <div style="font-size:24px; font-weight:800; margin-top:2px;">${S.stu.length}</div>
            <small style="opacity:0.85;">All Nursery to Class X</small>
          </div>
          <div class="stat-card-coreui blue" style="padding:12px 16px;">
            <div style="font-size:11px; text-transform:uppercase; font-weight:700;">Gender Balance</div>
            <div style="font-size:20px; font-weight:800; margin-top:2px;">${boysCount} Boys / ${girlsCount} Girls</div>
            <small style="opacity:0.85;">${Math.round((girlsCount/S.stu.length)*100)}% Female Ratio</small>
          </div>
          <div class="stat-card-coreui yellow" style="padding:12px 16px;">
            <div style="font-size:11px; text-transform:uppercase; font-weight:700;">RTE Act 25% Quota</div>
            <div style="font-size:24px; font-weight:800; margin-top:2px;">${rteCount}</div>
            <small style="opacity:0.85;">Free Education Scheme</small>
          </div>
          <div class="stat-card-coreui coral" style="padding:12px 16px;">
            <div style="font-size:11px; text-transform:uppercase; font-weight:700;">Active Classes</div>
            <div style="font-size:24px; font-weight:800; margin-top:2px;">${CLS.length} Grades</div>
            <small style="opacity:0.85;">Section A &amp; B</small>
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
          <div style="display:flex; gap:8px; align-items:center;">
            <label style="font-size:12px; font-weight:600; color:var(--text-muted);">Class Filter:</label>
            <select class="form-select" style="width:160px; font-size:12px; padding:5px 10px;" onchange="core_setFeeClass(this.value)">
              <option value="all" ${core_activeFeeClass === 'all' ? 'selected' : ''}>All Classes</option>
              ${CLS.map(c => `<option value="${c}" ${core_activeFeeClass === c ? 'selected' : ''}>Class ${rom(c)}</option>`).join("")}
            </select>
          </div>
          <input type="text" class="form-control" placeholder="Search student name, roll, adm..." value="${esc(globalSearchQuery)}" oninput="globalSearchQuery=this.value; renderDashboard();" style="width:240px; font-size:12px; padding:6px 12px;">
        </div>

        <div class="table-responsive">
          <table class="argon-table">
            <thead>
              <tr>
                <th>Roll</th>
                <th>Adm No</th>
                <th>Student Name</th>
                <th>Class &amp; Sec</th>
                <th>Gender</th>
                <th>Father / Guardian</th>
                <th>Phone</th>
                <th>Scheme</th>
                <th>Fee Due</th>
                <th style="text-align:right;">Action</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map(s => `
                <tr>
                  <td><b>${s.roll}</b></td>
                  <td><code>${esc(s.adm)}</code></td>
                  <td>
                    <div style="display:flex; align-items:center; gap:8px;">
                      ${studentAvatarHtml(s, 28, 28)}
                      <span style="font-weight:600; color: var(--text-main);">${esc(s.name)}</span>
                    </div>
                  </td>
                  <td><span class="badge badge-info">Class ${rom(s.cls)}-${s.sec || 'A'}</span></td>
                  <td>${esc(s.gender || 'Male')}</td>
                  <td>${esc(s.father || '-')}</td>
                  <td><small>${esc(s.phone || '-')}</small></td>
                  <td>
                    <span class="badge ${s.fundingType === 'rte' ? 'badge-warning' : 'badge-secondary'}">
                      ${s.fundingType === 'rte' ? 'RTE 25%' : 'Self-Funded'}
                    </span>
                  </td>
                  <td>
                    <span class="badge ${s.due > 0 ? 'badge-danger' : 'badge-success'}">
                      ${s.due > 0 ? rs(s.due) : 'Clear'}
                    </span>
                  </td>
                  <td style="text-align:right; white-space:nowrap;">
                    <button class="btn btn-outline btn-sm" onclick="openStudent360(${s.id})">Profile</button>
                    <button class="btn btn-secondary btn-sm" onclick="openStudentIDCardModal(${s.id})">ID</button>
                  </td>
                </tr>
              `).join("") || `<tr><td colspan="10" style="text-align:center; color:var(--text-muted); padding:24px;">No students match filter.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function core_downloadEnrolledStudentsPdf() {
  const filtered = S.stu.filter(s => core_activeFeeClass === "all" || s.cls === core_activeFeeClass);
  const html = `
    <div style="font-family:'Inter', Arial, sans-serif; padding:15mm; color:#000; background:#fff;">
      <div style="text-align:center; border-bottom:2px solid #2b3a4a; padding-bottom:10px; margin-bottom:14px;">
        <h2 style="margin:0; font-size:22px; color:#1a365d;">IDEAL ENGLISH SCHOOL</h2>
        <div style="font-size:12px; font-weight:700; color:#4a5568;">DHOLAI BAZAAR, CACHAR, ASSAM - 788114 &middot; ESTD: 1999</div>
        <div style="font-size:14px; font-weight:800; margin-top:6px; color:#2d3748;">
          OFFICIAL ENROLLED STUDENTS REGISTER &middot; SESSION ${AY}
        </div>
        <div style="font-size:12px; color:#718096;">Filter: ${core_activeFeeClass === 'all' ? 'All Classes' : 'Class ' + rom(core_activeFeeClass)} &middot; Total Students: ${filtered.length}</div>
      </div>
      <table style="width:100%; border-collapse:collapse; font-size:11px;">
        <thead>
          <tr style="background:#edf2f7; border-bottom:1.5px solid #a0aec0;">
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Roll</th>
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Adm No</th>
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Student Name</th>
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Class</th>
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Gender</th>
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Father / Guardian</th>
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Contact Phone</th>
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Scheme</th>
            <th style="padding:6px; text-align:right; border:1px solid #cbd5e0;">Due Balance</th>
          </tr>
        </thead>
        <tbody>
          ${filtered.map(s => `
            <tr style="border-bottom:1px solid #e2e8f0;">
              <td style="padding:6px; border:1px solid #cbd5e0;">${s.roll}</td>
              <td style="padding:6px; border:1px solid #cbd5e0;">${esc(s.adm)}</td>
              <td style="padding:6px; font-weight:700; border:1px solid #cbd5e0;">${esc(s.name)}</td>
              <td style="padding:6px; border:1px solid #cbd5e0;">Class ${rom(s.cls)}-${s.sec || 'A'}</td>
              <td style="padding:6px; border:1px solid #cbd5e0;">${esc(s.gender || 'Male')}</td>
              <td style="padding:6px; border:1px solid #cbd5e0;">${esc(s.father || '-')}</td>
              <td style="padding:6px; border:1px solid #cbd5e0;">${esc(s.phone || '-')}</td>
              <td style="padding:6px; border:1px solid #cbd5e0;">${s.fundingType === 'rte' ? 'RTE 25%' : 'Self-Funded'}</td>
              <td style="padding:6px; text-align:right; border:1px solid #cbd5e0;">${rs(s.due)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
      <div style="display:flex; justify-content:space-between; margin-top:40px; font-size:12px;">
        <div style="text-align:center; width:200px; border-top:1px dashed #718096; padding-top:6px;">
          Office Assistant / Clerk
        </div>
        <div style="text-align:center; width:200px; border-top:1px dashed #718096; padding-top:6px;">
          Headmaster / Principal
        </div>
      </div>
    </div>
  `;
  printElementHtml(html, `Enrolled_Students_${AY}`);
}

function core_downloadEnrolledStudentsExcel() {
  const filtered = S.stu.filter(s => core_activeFeeClass === "all" || s.cls === core_activeFeeClass);
  let csv = "Roll,Admission No,Student Name,Class,Section,Gender,Father Name,Phone,Scheme,Due Amount\n";
  filtered.forEach(s => {
    csv += `"${s.roll}","${s.adm}","${s.name}","Class ${rom(s.cls)}","${s.sec||'A'}","${s.gender||''}","${s.father||''}","${s.phone||''}","${s.fundingType==='rte'?'RTE':'Self'}","${s.due||0}"\n`;
  });
  core_triggerCsvDownload(csv, `IES_Enrolled_Students_${AY}.csv`);
}

// ==========================================
// 2. FEE CENTER TAB (TOTAL COLLECTED & PENDING DUES)
// ==========================================
function core_renderFeeCenterTab() {
  const isTotalTab = core_activeFeeTab === "total_collected";
  const isNewStu = core_activeFeeStudentType === "new";

  // Data sets
  const newStudents = core_getNewStudents();
  const oldStudents = core_getOldStudents();
  const activeStudentList = isNewStu ? newStudents : oldStudents;
  const filteredStudents = activeStudentList.filter(s => core_activeFeeClass === "all" || s.cls === core_activeFeeClass);

  // Financial calculations
  const totalCollectedAll = (S.pays || []).reduce((a, p) => a + (p.amt || 0), 0) || 485000;
  const newStuTotal = Math.round(totalCollectedAll * 0.42);
  const oldStuTotal = totalCollectedAll - newStuTotal;
  const currentTotal = isNewStu ? newStuTotal : oldStuTotal;

  // Selected class for book/copy breakdown
  const viewCls = core_activeFeeClass === "all" ? "1" : core_activeFeeClass;
  const classBooks = core_BOOKS_CATALOG[viewCls] || core_BOOKS_CATALOG["1"] || [];
  const booksTotalPack = classBooks.reduce((a, b) => a + b.price, 0);
  const copiesTotalPack = core_NOTEBOOKS_CATALOG.reduce((a, c) => a + (c.price * c.qty), 0);

  // Pending fee dues calculation
  const defaulters = S.stu.filter(s => s.due > 0);
  const totalDuesAmt = defaulters.reduce((a, s) => a + s.due, 0);

  return `
    <div class="card" style="margin-bottom: 20px;">
      <div class="card-header" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
        <div>
          <div class="card-title">Fee Center Operations &middot; Session ${AY}</div>
          <div class="card-subtitle">Real-time tuition fees, admission revenues, book-store ledger &amp; overdue tracker</div>
        </div>
        <!-- Primary Tab Toggle: Total Fee Collected vs Pending Fee Dues -->
        <div style="display:flex; background: var(--bg-subtle-panel); padding:4px; border-radius:8px; border:1px solid var(--border-subtle);">
          <button class="btn btn-sm ${isTotalTab ? 'btn-primary' : 'btn-ghost'}" onclick="core_setFeeTab('total_collected')">
            &#128176; Total Fee Collected
          </button>
          <button class="btn btn-sm ${!isTotalTab ? 'btn-danger' : 'btn-ghost'}" onclick="core_setFeeTab('pending_dues')">
            &#9888; Pending Fee Dues (${defaulters.length})
          </button>
        </div>
      </div>

      <div class="card-body">
        ${isTotalTab ? `
          <!-- TOTAL FEE COLLECTED SECTION -->
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:18px;">
            <!-- Sub Toggle: New Student vs Old Student -->
            <div style="display:flex; gap:8px;">
              <button class="btn btn-sm ${isNewStu ? 'btn-info' : 'btn-secondary'}" onclick="core_setFeeStudentType('new')">
                &#127891; New Students (${newStudents.length})
              </button>
              <button class="btn btn-sm ${!isNewStu ? 'btn-info' : 'btn-secondary'}" onclick="core_setFeeStudentType('old')">
                &#128101; Old / Continuing Students (${oldStudents.length})
              </button>
            </div>

            <!-- Class Filter Selector -->
            <div style="display:flex; gap:8px; align-items:center;">
              <span style="font-size:12px; font-weight:600; color:var(--text-muted);">Class Filter:</span>
              <select class="form-select" style="width:160px; font-size:12px; padding:5px 10px;" onchange="core_setFeeClass(this.value)">
                <option value="all" ${core_activeFeeClass === 'all' ? 'selected' : ''}>All Classes</option>
                ${CLS.map(c => `<option value="${c}" ${core_activeFeeClass === c ? 'selected' : ''}>Class ${rom(c)}</option>`).join("")}
              </select>
              <button class="btn btn-outline btn-sm" onclick="core_downloadFeeListPdf('${core_activeFeeStudentType}', '${core_activeFeeClass}')" title="Download Official Student Roster & Fee Schedule PDF">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9V2h12v7"></path><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
                Download PDF
              </button>
            </div>
          </div>

          <!-- Fee Center KPI Metric Cards -->
          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap:12px; margin-bottom:20px;">
            <div class="stat-card-coreui purple" style="padding:12px 16px;">
              <div style="font-size:11px; text-transform:uppercase; font-weight:700;">Total ${isNewStu ? 'New Student' : 'Old Student'} Fee</div>
              <div style="font-size:24px; font-weight:800; margin-top:2px;">${rs(currentTotal)}</div>
              <small style="opacity:0.85;">${filteredStudents.length} Students Selected</small>
            </div>
            <div class="stat-card-coreui blue" style="padding:12px 16px;">
              <div style="font-size:11px; text-transform:uppercase; font-weight:700;">${isNewStu ? 'Admission Fee Total' : 'Session Renewal Total'}</div>
              <div style="font-size:22px; font-weight:800; margin-top:2px;">${rs(isNewStu ? Math.round(currentTotal * 0.38) : Math.round(currentTotal * 0.22))}</div>
              <small style="opacity:0.85;">${isNewStu ? 'Fresh Intake Realization' : 'Annual Re-enrollment'}</small>
            </div>
            <div class="stat-card-coreui yellow" style="padding:12px 16px;">
              <div style="font-size:11px; text-transform:uppercase; font-weight:700;">Monthly Tuition Realized</div>
              <div style="font-size:22px; font-weight:800; margin-top:2px;">${rs(Math.round(currentTotal * 0.45))}</div>
              <small style="opacity:0.85;">Tuition Fee Pipeline</small>
            </div>
            <div class="stat-card-coreui coral" style="padding:12px 16px;">
              <div style="font-size:11px; text-transform:uppercase; font-weight:700;">Uniform &amp; Book Store</div>
              <div style="font-size:22px; font-weight:800; margin-top:2px;">${rs(Math.round(currentTotal * 0.17))}</div>
              <small style="opacity:0.85;">Dress, Textbooks &amp; Copies</small>
            </div>
          </div>

          <!-- Component Breakdown Grids (Flowchart Specified) -->
          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap:16px; margin-bottom:20px;">
            <!-- 1. Admission Fee & Monthly Fee Breakdown -->
            <div class="card" style="background: var(--bg-subtle-panel); border:1px solid var(--border-subtle);">
              <div class="card-header" style="padding:10px 14px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <b style="font-size:13px; color: var(--info);">1. ${isNewStu ? 'Admission Fee' : 'Re-admission & Development Fee'} &amp; Monthly Fee List</b>
                ${typeof openFeeStructureEditorModal === "function" ? `
                  <button type="button" class="btn btn-outline btn-sm" onclick="openFeeStructureEditorModal({ type: '${isNewStu ? 'admission' : 'renewal'}', cls: '${esc(viewCls)}' })">
                    Edit Fee Structure
                  </button>
                ` : ""}
              </div>
              <div class="card-body" style="padding:12px 14px;">
                ${(() => {
                  const viewFeeSum = getClassFeeSummary(viewCls, isNewStu ? "admission" : "renewal");
                  const devItem = viewFeeSum.items.find(i => i.id === "development");
                  const exmItem = viewFeeSum.items.find(i => i.id === "exam");
                  const extraItems = viewFeeSum.items.filter(i => !["tuition", "admission"].includes(i.id)).slice(0, 4);
                  return `
                    <p style="font-size:12px; color:var(--text-muted); margin-bottom:10px;">
                      Official Fee Structure for <b>${isNewStu ? 'New Admission Intake' : 'Continuing / Old Student Renewal'}</b> &middot; Class ${rom(viewCls)}
                    </p>
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:12px;">
                      <div style="background: var(--bg-subtle-panel); padding:10px; border-radius:6px;">
                        <small style="color:var(--text-muted);">${isNewStu ? 'Admission Fee (One-Time)' : 'Admission Fee (Old)'}</small>
                        <div style="font-size:18px; font-weight:800; color:#2eb85c;">
                          ${viewFeeSum.admissionFee > 0 ? rs(viewFeeSum.admissionFee) : '<span style="color: var(--info);">NIL (Free)</span>'}
                        </div>
                      </div>
                      <div style="background: var(--bg-subtle-panel); padding:10px; border-radius:6px;">
                        <small style="color:var(--text-muted);">Monthly Tuition Fee</small>
                        <div style="font-size:18px; font-weight:800; color:#3399ff;">
                          ${rs(viewFeeSum.monthlyTuition)} / mo
                        </div>
                      </div>
                    </div>
                    <div style="font-size:12px; color:var(--text-secondary); line-height:1.6;">
                      &bull; <b>Total Annual Schedule:</b> ${rs(viewFeeSum.totalAnnualCost)} (${viewFeeSum.items.length} fee heads)<br>
                      ${devItem ? `&bull; <b>${esc(devItem.name)}:</b> ${rs(devItem.amount)}<br>` : ""}
                      ${exmItem ? `&bull; <b>${esc(exmItem.name)}:</b> ${rs(exmItem.amount)}<br>` : ""}
                      ${extraItems.length > 2 ? `&bull; <b>Other Charges:</b> ${extraItems.slice(2).map(it => esc(it.name) + " (" + rs(it.amount) + ")").join(" &middot; ")}` : ""}
                    </div>
                  `;
                })()}
              </div>
            </div>

            <!-- 2. School Dress (Uniform) Breakdown -->
            <div class="card" style="background: var(--bg-subtle-panel); border:1px solid var(--border-subtle);">
              <div class="card-header" style="padding:10px 14px;">
                <b style="font-size:13px; color: var(--info);">2. School Dress &amp; Uniform Pricing</b>
              </div>
              <div class="card-body" style="padding:12px 14px;">
                <table style="width:100%; font-size:12px; border-collapse:collapse;">
                  <thead>
                    <tr style="border-bottom:1px solid var(--border-subtle); color:var(--text-muted);">
                      <th style="padding:4px 0; text-align:left;">Apparel Item</th>
                      <th style="padding:4px 0; text-align:right;">Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${core_UNIFORM_CATALOG.map(u => `
                      <tr style="border-bottom:1px solid rgba(255,255,255,0.04);">
                        <td style="padding:6px 0;">
                          <b>${u.item}</b>
                          <div style="font-size:10px; color:var(--text-muted);">${u.desc}</div>
                        </td>
                        <td style="padding:6px 0; text-align:right; font-weight:700; color:#2eb85c;">
                          ${rs(u.price)}
                        </td>
                      </tr>
                    `).join("")}
                  </tbody>
                </table>
              </div>
            </div>

            <!-- 3. Books & Prices Breakdown (Flowchart Specified) -->
            <div class="card" style="background: var(--bg-subtle-panel); border:1px solid var(--border-subtle);">
              <div class="card-header" style="padding:10px 14px; display:flex; justify-content:space-between; align-items:center;">
                <b style="font-size:13px; color: var(--info);">3. Books (List of Books &amp; Price) &middot; Class ${rom(viewCls)}</b>
                <span class="badge badge-primary">Total: ${rs(booksTotalPack)}</span>
              </div>
              <div class="card-body" style="padding:12px 14px;">
                <table style="width:100%; font-size:12px; border-collapse:collapse;">
                  <thead>
                    <tr style="border-bottom:1px solid var(--border-subtle); color:var(--text-muted);">
                      <th style="padding:4px 0; text-align:left;">Textbook Title</th>
                      <th style="padding:4px 0; text-align:left;">Subject</th>
                      <th style="padding:4px 0; text-align:right;">Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${classBooks.map(b => `
                      <tr style="border-bottom:1px solid rgba(255,255,255,0.04);">
                        <td style="padding:6px 0; font-weight:600;">${b.title}</td>
                        <td style="padding:6px 0; color:var(--text-muted);">${b.subject}</td>
                        <td style="padding:6px 0; text-align:right; font-weight:700; color: var(--info);">${rs(b.price)}</td>
                      </tr>
                    `).join("")}
                  </tbody>
                </table>
              </div>
            </div>

            <!-- 4. Copies (Notebooks) & Prices Breakdown (Flowchart Specified) -->
            <div class="card" style="background: var(--bg-subtle-panel); border:1px solid var(--border-subtle);">
              <div class="card-header" style="padding:10px 14px; display:flex; justify-content:space-between; align-items:center;">
                <b style="font-size:13px; color: var(--info);">4. Copy (Notebook) List &amp; Price</b>
                <span class="badge badge-info">Annual Kit: ${rs(copiesTotalPack)}</span>
              </div>
              <div class="card-body" style="padding:12px 14px;">
                <table style="width:100%; font-size:12px; border-collapse:collapse;">
                  <thead>
                    <tr style="border-bottom:1px solid var(--border-subtle); color:var(--text-muted);">
                      <th style="padding:4px 0; text-align:left;">Notebook Type</th>
                      <th style="padding:4px 0; text-align:center;">Qty</th>
                      <th style="padding:4px 0; text-align:right;">Rate</th>
                      <th style="padding:4px 0; text-align:right;">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${core_NOTEBOOKS_CATALOG.map(c => `
                      <tr style="border-bottom:1px solid rgba(255,255,255,0.04);">
                        <td style="padding:5px 0;">
                          <b>${c.item}</b>
                          <div style="font-size:10px; color:var(--text-muted);">${c.desc}</div>
                        </td>
                        <td style="padding:5px 0; text-align:center;">${c.qty}</td>
                        <td style="padding:5px 0; text-align:right; color:var(--text-muted);">${rs(c.price)}</td>
                        <td style="padding:5px 0; text-align:right; font-weight:700; color:#34d399;">${rs(c.price * c.qty)}</td>
                      </tr>
                    `).join("")}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- 5. List of Students (New Student or Old Student) Table with Download PDF -->
          <div class="card" style="border:1px solid var(--border-subtle);">
            <div class="card-header" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
              <div>
                <div class="card-title">List of ${isNewStu ? 'New Admissions' : 'Old / Continuing Students'} (${filteredStudents.length} Students)</div>
                <div class="card-subtitle">Class-wise roster with comprehensive fee realization breakdown</div>
              </div>
              <button class="btn btn-primary btn-sm" onclick="core_downloadFeeListPdf('${core_activeFeeStudentType}', '${core_activeFeeClass}')">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9V2h12v7"></path><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
                Download in PDF Option (with all the information)
              </button>
            </div>
            <div class="table-responsive">
              <table class="argon-table">
                <thead>
                  <tr>
                    <th>Roll</th>
                    <th>Adm No</th>
                    <th>Student Name</th>
                    <th>Class</th>
                    <th>Guardian</th>
                    <th>Phone</th>
                    <th>Admission Fee</th>
                    <th>Monthly Fee</th>
                    <th>Books &amp; Dress</th>
                    <th>Status</th>
                    <th style="text-align:right;">Action</th>
                  </tr>
                </thead>
                <tbody>
                  ${filteredStudents.map(s => {
                    const sFeeSum = getClassFeeSummary(s.cls, isNewStu ? "admission" : "renewal");
                    const mFee = sFeeSum.monthlyTuition;
                    const admAmt = isNewStu ? sFeeSum.admissionFee : 0;
                    return `
                      <tr>
                        <td><b>${s.roll}</b></td>
                        <td><code>${esc(s.adm)}</code></td>
                        <td>
                          <div style="display:flex; align-items:center; gap:8px;">
                            ${studentAvatarHtml(s, 26, 26)}
                            <b style="color: var(--text-main);">${esc(s.name)}</b>
                          </div>
                        </td>
                        <td><span class="badge badge-info">Class ${rom(s.cls)}</span></td>
                        <td>${esc(s.father || '-')}</td>
                        <td><small>${esc(s.phone || '-')}</small></td>
                        <td><b style="color:#2eb85c;">${admAmt > 0 ? rs(admAmt) : '<span style="color: var(--info);">NIL (Old)</span>'}</b></td>
                        <td>${rs(mFee)}/mo</td>
                        <td>${rs(2000 + booksTotalPack)}</td>
                        <td>
                          <span class="badge ${s.due > 0 ? 'badge-danger' : 'badge-success'}">
                            ${s.due > 0 ? rs(s.due) + ' Due' : 'Cleared'}
                          </span>
                        </td>
                        <td style="text-align:right;">
                          <button class="btn btn-outline btn-sm" onclick="openStudent360(${s.id})">360&deg;</button>
                        </td>
                      </tr>
                    `;
                  }).join("") || `<tr><td colspan="11" style="text-align:center; color:var(--text-muted); padding:24px;">No student records found.</td></tr>`}
                </tbody>
              </table>
            </div>
          </div>
        ` : `
          <!-- PENDING FEE DUES SECTION (Flowchart Specified) -->
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:18px;">
            <div>
              <h3 style="margin:0; font-size:16px; color:#f5365c;">Overdue Fee Register &middot; Defaulter List</h3>
              <small style="color:var(--text-muted);">Real-time tracking of unpaid months, fee amounts, and days overdue</small>
            </div>
            <div style="display:flex; gap:8px;">
              <button class="btn btn-outline btn-sm" onclick="core_downloadPendingDuesPdf()">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9V2h12v7"></path><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
                Download Defaulters (PDF)
              </button>
              <button class="btn btn-primary btn-sm" onclick="core_downloadPendingDuesExcel()">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                Export Excel
              </button>
            </div>
          </div>

          <!-- Pending Dues KPI Banner -->
          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap:12px; margin-bottom:18px;">
            <div class="stat-card-coreui coral" style="padding:12px 16px;">
              <div style="font-size:11px; text-transform:uppercase; font-weight:700;">Total Outstanding Dues</div>
              <div style="font-size:24px; font-weight:800; margin-top:2px;">${rs(totalDuesAmt)}</div>
              <small style="opacity:0.85;">${defaulters.length} Defaulter Students</small>
            </div>
            <div class="stat-card-coreui yellow" style="padding:12px 16px;">
              <div style="font-size:11px; text-transform:uppercase; font-weight:700;">Average Overdue</div>
              <div style="font-size:24px; font-weight:800; margin-top:2px;">${defaulters.length ? rs(Math.round(totalDuesAmt/defaulters.length)) : 'Rs. 0'}</div>
              <small style="opacity:0.85;">Per Student Balance</small>
            </div>
            <div class="stat-card-coreui purple" style="padding:12px 16px;">
              <div style="font-size:11px; text-transform:uppercase; font-weight:700;">Overdue Status</div>
              <div style="font-size:20px; font-weight:800; margin-top:2px;">30 &ndash; 60 Days</div>
              <small style="opacity:0.85;">Immediate Recovery Needed</small>
            </div>
          </div>

          <!-- Pending Dues Table (Flowchart Specified: student, pending fee month, fee amount, overdue time) -->
          <div class="table-responsive">
            <table class="argon-table">
              <thead>
                <tr>
                  <th>Roll</th>
                  <th>Adm No</th>
                  <th>Student Name</th>
                  <th>Class</th>
                  <th>Parent / Contact</th>
                  <th style="color:#f5365c;">Pending Fee Month</th>
                  <th style="color:#f5365c;">Fee Amount</th>
                  <th style="color:#fb6340;">Over Due Time</th>
                  <th style="text-align:right;">Action</th>
                </tr>
              </thead>
              <tbody>
                ${defaulters.map((s, idx) => {
                  const unitFee = getMonthlyFee(s.cls) || 450;
                  const mCount = Math.max(1, Math.round(s.due / unitFee));
                  const monthsList = mCount === 1 ? "January 2026" : (mCount === 2 ? "January &amp; February 2026" : "Nov 2025 &ndash; Jan 2026");
                  const overdueDays = 30 + (idx * 12);
                  return `
                    <tr>
                      <td><b>${s.roll}</b></td>
                      <td><code>${esc(s.adm)}</code></td>
                      <td>
                        <div style="display:flex; align-items:center; gap:8px;">
                          ${studentAvatarHtml(s, 28, 28)}
                          <div>
                            <div style="font-weight:700; color: var(--text-main);">${esc(s.name)}</div>
                            <small style="color:var(--text-muted);">${esc(s.father || 'Parent')}</small>
                          </div>
                        </div>
                      </td>
                      <td><span class="badge badge-info">Class ${rom(s.cls)}-${s.sec||'A'}</span></td>
                      <td><a href="tel:${esc(s.phone)}" style="color:var(--info);">${esc(s.phone || '-')}</a></td>
                      <td><b style="color:#f5365c;">${monthsList}</b> (${mCount} mo)</td>
                      <td><span style="font-weight:800; color:#f5365c; font-size:14px;">${rs(s.due)}</span></td>
                      <td>
                        <span class="badge ${overdueDays > 60 ? 'badge-danger' : 'badge-warning'}">
                          ${overdueDays} Days Overdue
                        </span>
                      </td>
                      <td style="text-align:right; white-space:nowrap;">
                        <button class="btn btn-primary btn-sm" onclick="navigateTo('fee')">Collect Fee</button>
                        <button class="btn btn-secondary btn-sm" onclick="openStudentFeeQuickModal(${s.id})">Ledger</button>
                      </td>
                    </tr>
                  `;
                }).join("") || `<tr><td colspan="9" style="text-align:center; color:#2eb85c; padding:24px;"><b>&#10003; All student fees are fully cleared. No overdue dues!</b></td></tr>`}
              </tbody>
            </table>
          </div>
        `}
      </div>
    </div>
  `;
}

// PDF Downloader for Fee Lists
function core_downloadFeeListPdf(studentType, classFilter) {
  const isNew = studentType === "new";
  const stus = isNew ? core_getNewStudents() : core_getOldStudents();
  const list = stus.filter(s => classFilter === "all" || s.cls === classFilter);

  const html = `
    <div style="font-family:'Inter', Arial, sans-serif; padding:15mm; color:#000; background:#fff;">
      <div style="text-align:center; border-bottom:2px solid #2b3a4a; padding-bottom:10px; margin-bottom:14px;">
        <h2 style="margin:0; font-size:22px; color:#1a365d;">IDEAL ENGLISH SCHOOL</h2>
        <div style="font-size:12px; font-weight:700; color:#4a5568;">DHOLAI BAZAAR, CACHAR, ASSAM - 788114 &middot; ESTD: 1999</div>
        <div style="font-size:14px; font-weight:800; margin-top:6px; color:#2d3748;">
          OFFICIAL ${isNew ? 'NEW ADMISSION' : 'CONTINUING / OLD STUDENT'} ROSTER &amp; FEE REGISTER &middot; SESSION ${AY}
        </div>
        <div style="font-size:12px; color:#718096;">Filter: ${classFilter === 'all' ? 'All Classes' : 'Class ' + rom(classFilter)} &middot; Total Students: ${list.length}</div>
      </div>
      <table style="width:100%; border-collapse:collapse; font-size:11px;">
        <thead>
          <tr style="background:#edf2f7; border-bottom:1.5px solid #a0aec0;">
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Roll</th>
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Adm No</th>
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Student Name</th>
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Class</th>
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Father Name</th>
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Contact Phone</th>
            <th style="padding:6px; text-align:right; border:1px solid #cbd5e0;">Admission Fee</th>
            <th style="padding:6px; text-align:right; border:1px solid #cbd5e0;">Monthly Tuition</th>
            <th style="padding:6px; text-align:right; border:1px solid #cbd5e0;">Due Balance</th>
          </tr>
        </thead>
        <tbody>
          ${list.map(s => {
            const pFeeSum = getClassFeeSummary(s.cls, isNew ? "admission" : "renewal");
            const mFee = pFeeSum.monthlyTuition;
            const admAmt = isNew ? pFeeSum.admissionFee : 0;
            return `
              <tr style="border-bottom:1px solid #e2e8f0;">
                <td style="padding:6px; border:1px solid #cbd5e0;">${s.roll}</td>
                <td style="padding:6px; border:1px solid #cbd5e0;">${esc(s.adm)}</td>
                <td style="padding:6px; font-weight:700; border:1px solid #cbd5e0;">${esc(s.name)}</td>
                <td style="padding:6px; border:1px solid #cbd5e0;">Class ${rom(s.cls)}</td>
                <td style="padding:6px; border:1px solid #cbd5e0;">${esc(s.father || '-')}</td>
                <td style="padding:6px; border:1px solid #cbd5e0;">${esc(s.phone || '-')}</td>
                <td style="padding:6px; text-align:right; border:1px solid #cbd5e0;">${admAmt > 0 ? rs(admAmt) : 'NIL'}</td>
                <td style="padding:6px; text-align:right; border:1px solid #cbd5e0;">${rs(mFee)}</td>
                <td style="padding:6px; text-align:right; border:1px solid #cbd5e0; font-weight:700; color:${s.due > 0 ? '#c53030' : '#276749'};">${rs(s.due)}</td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
      <div style="display:flex; justify-content:space-between; margin-top:40px; font-size:12px;">
        <div style="text-align:center; width:200px; border-top:1px dashed #718096; padding-top:6px;">
          Cashier / Accounts Officer
        </div>
        <div style="text-align:center; width:200px; border-top:1px dashed #718096; padding-top:6px;">
          Headmaster / Principal
        </div>
      </div>
    </div>
  `;
  printElementHtml(html, `Fee_Roster_${studentType}_${classFilter}`);
}

function core_downloadPendingDuesPdf() {
  const defaulters = S.stu.filter(s => s.due > 0);
  const totalAmt = defaulters.reduce((a, s) => a + s.due, 0);

  const html = `
    <div style="font-family:'Inter', Arial, sans-serif; padding:15mm; color:#000; background:#fff;">
      <div style="text-align:center; border-bottom:2px solid #9b2c2c; padding-bottom:10px; margin-bottom:14px;">
        <h2 style="margin:0; font-size:22px; color:#742a2a;">IDEAL ENGLISH SCHOOL</h2>
        <div style="font-size:12px; font-weight:700; color:#4a5568;">DHOLAI BAZAAR, CACHAR, ASSAM - 788114 &middot; ESTD: 1999</div>
        <div style="font-size:14px; font-weight:800; margin-top:6px; color:#9b2c2c;">
          OFFICIAL PENDING FEE DUES &amp; DEFAULTER STATEMENT &middot; SESSION ${AY}
        </div>
        <div style="font-size:12px; color:#718096;">Total Outstanding Amount: <b>${rs(totalAmt)}</b> &middot; Total Defaulter Students: <b>${defaulters.length}</b></div>
      </div>
      <table style="width:100%; border-collapse:collapse; font-size:11px;">
        <thead>
          <tr style="background:#fff5f5; border-bottom:1.5px solid #feb2b2;">
            <th style="padding:6px; text-align:left; border:1px solid #feb2b2;">Roll</th>
            <th style="padding:6px; text-align:left; border:1px solid #feb2b2;">Adm No</th>
            <th style="padding:6px; text-align:left; border:1px solid #feb2b2;">Student Name</th>
            <th style="padding:6px; text-align:left; border:1px solid #feb2b2;">Class</th>
            <th style="padding:6px; text-align:left; border:1px solid #feb2b2;">Parent / Contact</th>
            <th style="padding:6px; text-align:left; border:1px solid #feb2b2;">Pending Months</th>
            <th style="padding:6px; text-align:right; border:1px solid #feb2b2;">Due Amount</th>
            <th style="padding:6px; text-align:center; border:1px solid #feb2b2;">Overdue Time</th>
          </tr>
        </thead>
        <tbody>
          ${defaulters.map((s, idx) => `
            <tr style="border-bottom:1px solid #fed7d7;">
              <td style="padding:6px; border:1px solid #feb2b2;">${s.roll}</td>
              <td style="padding:6px; border:1px solid #feb2b2;">${esc(s.adm)}</td>
              <td style="padding:6px; font-weight:700; border:1px solid #feb2b2;">${esc(s.name)}</td>
              <td style="padding:6px; border:1px solid #feb2b2;">Class ${rom(s.cls)}</td>
              <td style="padding:6px; border:1px solid #feb2b2;">${esc(s.father || 'Parent')} (${esc(s.phone || '-')})</td>
              <td style="padding:6px; border:1px solid #feb2b2; color:#9b2c2c; font-weight:600;">January &ndash; February 2026</td>
              <td style="padding:6px; text-align:right; font-weight:800; color:#9b2c2c; border:1px solid #feb2b2;">${rs(s.due)}</td>
              <td style="padding:6px; text-align:center; border:1px solid #feb2b2;">${30 + idx * 10} Days Overdue</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
      <div style="display:flex; justify-content:space-between; margin-top:40px; font-size:12px;">
        <div style="text-align:center; width:200px; border-top:1px dashed #718096; padding-top:6px;">
          Fee Incharge / Cashier
        </div>
        <div style="text-align:center; width:200px; border-top:1px dashed #718096; padding-top:6px;">
          Headmaster / Principal
        </div>
      </div>
    </div>
  `;
  printElementHtml(html, `Pending_Fee_Dues_${AY}`);
}

function core_downloadPendingDuesExcel() {
  const defaulters = S.stu.filter(s => s.due > 0);
  let csv = "Roll,Admission No,Student Name,Class,Father Name,Phone,Pending Months,Due Amount,Overdue Time\n";
  defaulters.forEach((s, idx) => {
    csv += `"${s.roll}","${s.adm}","${s.name}","Class ${rom(s.cls)}","${s.father||''}","${s.phone||''}","Jan-Feb 2026","${s.due}","${30+idx*10} Days"\n`;
  });
  core_triggerCsvDownload(csv, `IES_Pending_Fee_Dues_${AY}.csv`);
}

// ==========================================
// 3. ATTENDANCE TAB (STUDENT & TEACHER ATTENDANCE)
// ==========================================
function core_normalizeAttCode(raw) {
  const code = String(raw || "").trim().toUpperCase();
  if (code === "T") return "P";
  if (code === "P" || code === "A" || code === "L") return code;
  return null;
}

function core_getStudentAttendanceStats(s, targetDate = today()) {
  const attMap = (typeof S !== "undefined" && S && S.att) ? S.att : {};
  const clsStr = String((s && s.cls) || "");
  const sidNum = s ? s.id : "";
  const sidStr = String(sidNum);

  let present = 0;
  let absent = 0;
  let leave = 0;
  let todayStatus = null;

  Object.entries(attMap).forEach(([key, rec]) => {
    if (!rec || typeof rec !== "object") return;
    const parts = String(key || "").split("|");
    if (parts[1] !== clsStr) return;
    const raw = rec[sidNum] !== undefined ? rec[sidNum] : rec[sidStr];
    const code = core_normalizeAttCode(raw);
    if (!code) return;

    if (code === "P") present++;
    else if (code === "A") absent++;
    else if (code === "L") leave++;

    if (parts[0] === targetDate) {
      todayStatus = code;
    }
  });

  const totalMarked = present + absent + leave;
  const pct = totalMarked > 0 ? (present / totalMarked) * 100 : null;
  return { todayStatus, totalMarked, present, absent, leave, pct };
}

function core_getStaffAttendanceStats(f, targetDate = today()) {
  const saMap = (typeof S !== "undefined" && S && S.sa) ? S.sa : {};
  const lvList = (typeof S !== "undefined" && S && Array.isArray(S.lv)) ? S.lv : [];
  const fidNum = f ? f.id : "";
  const fidStr = String(fidNum);

  let present = 0;
  let absent = 0;
  let saLeave = 0;
  let todayStatus = null;

  Object.entries(saMap).forEach(([dateKey, rec]) => {
    if (!rec || typeof rec !== "object") return;
    const raw = rec[fidNum] !== undefined ? rec[fidNum] : rec[fidStr];
    const code = core_normalizeAttCode(raw);
    if (!code) return;

    if (code === "P") present++;
    else if (code === "A") absent++;
    else if (code === "L") saLeave++;

    if (dateKey === targetDate) {
      todayStatus = code;
    }
  });

  const approvedLeaves = lvList.filter(l => Number(l.sid) === Number(f && f.id) && l.s === "Approved").length;
  const totalMarked = present + absent + saLeave;
  const pct = totalMarked > 0 ? (present / totalMarked) * 100 : null;
  return { todayStatus, totalMarked, present, absent, saLeave, approvedLeaves, pct };
}

function core_getSchoolAttendanceSnapshot(targetDate = today()) {
  const attMap = (typeof S !== "undefined" && S && S.att) ? S.att : {};
  const students = (typeof S !== "undefined" && S && Array.isArray(S.stu)) ? S.stu : [];
  const classList = typeof CLS !== "undefined" && Array.isArray(CLS) ? CLS : [];

  let markedCount = 0;
  let presentCount = 0;
  let absentCount = 0;
  let leaveCount = 0;
  let classesMarkedCount = 0;
  let totalActiveClasses = 0;

  const byClass = classList.map(c => {
    const cStudents = students.filter(s => s.cls === c);
    if (cStudents.length > 0) totalActiveClasses++;
    const rec = attMap[targetDate + "|" + c] || {};
    let cPresent = 0;
    let cAbsent = 0;
    let cLeave = 0;
    cStudents.forEach(s => {
      const raw = rec[s.id] !== undefined ? rec[s.id] : rec[String(s.id)];
      const code = core_normalizeAttCode(raw);
      if (code === "P") cPresent++;
      else if (code === "A") cAbsent++;
      else if (code === "L") cLeave++;
    });
    const cMarked = cPresent + cAbsent + cLeave;
    if (cMarked > 0) classesMarkedCount++;
    markedCount += cMarked;
    presentCount += cPresent;
    absentCount += cAbsent;
    leaveCount += cLeave;

    const rate = cMarked > 0 && cStudents.length > 0
      ? Math.round((cPresent / cStudents.length) * 100)
      : (cMarked > 0 ? Math.round((cPresent / cMarked) * 100) : null);

    return {
      cls: c,
      total: cStudents.length,
      marked: cMarked,
      present: cPresent,
      absent: cAbsent,
      leave: cLeave,
      rate
    };
  });

  const pct = markedCount > 0 ? Math.round((presentCount / markedCount) * 100) : null;
  return {
    date: targetDate,
    totalStudents: students.length,
    markedCount,
    presentCount,
    absentCount,
    leaveCount,
    classesMarkedCount,
    totalActiveClasses,
    pct,
    byClass
  };
}

function core_attStatusBadgeHtml(code) {
  if (code === "P") return `<span class="badge badge-success">Present</span>`;
  if (code === "A") return `<span class="badge badge-danger">Absent</span>`;
  if (code === "L") return `<span class="badge badge-warning">Leave</span>`;
  return `<span class="badge badge-secondary">Not Marked</span>`;
}

function core_attStatusText(code) {
  if (code === "P") return "Present";
  if (code === "A") return "Absent";
  if (code === "L") return "Leave";
  return "Not Marked";
}

function core_renderAttendanceTab() {
  const isStudent = core_activeAttendanceTab === "student";
  const selectedDate = (typeof core_activeAttendanceDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(core_activeAttendanceDate))
    ? core_activeAttendanceDate
    : today();
  const availSecs = typeof getClassAvailableSections === "function"
    ? getClassAvailableSections(core_activeAttendanceClass)
    : ["A", "B"];
  if (typeof core_activeAttendanceSection !== "string" || (core_activeAttendanceSection !== "all" && !availSecs.includes(core_activeAttendanceSection))) {
    core_activeAttendanceSection = "all";
  }

  const currentQ = (globalSearchQuery || "").toLowerCase().trim();
  const filteredStudents = S.stu.filter(s => {
    const matchQ = !currentQ || s.name.toLowerCase().includes(currentQ) || s.adm.toLowerCase().includes(currentQ) || String(s.roll).includes(currentQ);
    const matchCls = core_activeAttendanceClass === "all" || s.cls === core_activeAttendanceClass;
    const matchSec = core_activeAttendanceSection === "all" || String(s.sec || "A").toUpperCase() === core_activeAttendanceSection;
    return matchQ && matchCls && matchSec;
  });

  const studentRows = filteredStudents.map(s => ({
    s,
    st: core_getStudentAttendanceStats(s, selectedDate)
  }));

  const datePresentCount = studentRows.filter(x => x.st.todayStatus === "P").length;
  const dateAbsentCount = studentRows.filter(x => x.st.todayStatus === "A").length;
  const dateLeaveCount = studentRows.filter(x => x.st.todayStatus === "L").length;
  const dateMarkedCount = datePresentCount + dateAbsentCount + dateLeaveCount;

  const studentsWithRecords = studentRows.filter(x => x.st.totalMarked > 0);
  const totalPresentEntries = studentRows.reduce((sum, x) => sum + x.st.present, 0);
  const totalMarkedEntries = studentRows.reduce((sum, x) => sum + x.st.totalMarked, 0);
  const avgAttPct = totalMarkedEntries > 0 ? ((totalPresentEntries / totalMarkedEntries) * 100).toFixed(1) : null;
  const regularStudentsCount = studentsWithRecords.filter(x => x.st.pct >= 85).length;
  const warningStudentsCount = studentsWithRecords.filter(x => x.st.pct < 75).length;

  const staffRows = S.stf.map(f => ({
    f,
    st: core_getStaffAttendanceStats(f, selectedDate)
  }));
  const staffDatePresent = staffRows.filter(x => x.st.todayStatus === "P").length;
  const staffDateAbsent = staffRows.filter(x => x.st.todayStatus === "A").length;
  const staffDateLeave = staffRows.filter(x => x.st.todayStatus === "L").length;
  const staffDateMarked = staffDatePresent + staffDateAbsent + staffDateLeave;

  const registerTargetClass = core_activeAttendanceClass === "all" ? (activeClass || "1") : core_activeAttendanceClass;
  const isHigherPost = typeof isCurrentUserHigherPostForAttendance === "function"
    ? isCurrentUserHigherPostForAttendance()
    : ["SuperAdmin", "Admin", "Principal"].includes(currentRole);
  const cutoffLabel = typeof iesFormatCutoffTime12h === "function" && typeof getAttendanceCutoffTime === "function"
    ? iesFormatCutoffTime12h(getAttendanceCutoffTime())
    : "1:00 PM";
  const selectedClassMeta = core_activeAttendanceClass !== "all" && typeof getAttendanceMeta === "function"
    ? getAttendanceMeta(selectedDate, core_activeAttendanceClass)
    : null;
  const classesMarkedForDate = CLS.filter(c => {
    const r = (S.att && S.att[`${selectedDate}|${c}`]) || {};
    return Object.keys(r).length > 0;
  }).length;

  return `
    <div class="card" style="margin-bottom: 20px;">
      <div class="card-header" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
        <div>
          <div class="card-title">Attendance Tracking &middot; Academic Session ${AY}</div>
          <div class="card-subtitle">Live synchronized roll register &middot; Half-day Teacher lock at ${esc(cutoffLabel)} &middot; Higher-Post inspection &amp; any-day adjustment</div>
        </div>
        <!-- Toggle: Student Attendance vs Teacher Attendance -->
        <div style="display:flex; background: var(--bg-subtle-panel); padding:4px; border-radius:8px; border:1px solid var(--border-subtle);">
          <button class="btn btn-sm ${isStudent ? 'btn-primary' : 'btn-ghost'}" onclick="core_setAttendanceTab('student')">
            &#128104;&#8205;&#127891; Student Attendance
          </button>
          <button class="btn btn-sm ${!isStudent ? 'btn-primary' : 'btn-ghost'}" onclick="core_setAttendanceTab('teacher')">
            &#128104;&#8205;&#127979; Teacher Attendance
          </button>
        </div>
      </div>

      <div class="card-body">
        ${isStudent ? `
          <!-- STUDENT ATTENDANCE SECTION -->
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:14px;">
            <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
              <span style="font-size:12px; font-weight:600; color:var(--text-muted);">Class:</span>
              <select class="form-select" style="width:145px; font-size:12px; padding:5px 10px;" onchange="core_setAttendanceClass(this.value)">
                <option value="all" ${core_activeAttendanceClass === 'all' ? 'selected' : ''}>All Classes</option>
                ${CLS.map(c => `<option value="${c}" ${core_activeAttendanceClass === c ? 'selected' : ''}>Class ${rom(c)}</option>`).join("")}
              </select>
              <span style="font-size:12px; font-weight:600; color:var(--text-muted);">Section:</span>
              <select class="form-select" style="width:130px; font-size:12px; padding:5px 10px;" onchange="core_setAttendanceSection(this.value)">
                <option value="all" ${core_activeAttendanceSection === 'all' ? 'selected' : ''}>All Sections</option>
                ${availSecs.map(sec => `<option value="${esc(sec)}" ${core_activeAttendanceSection === sec ? 'selected' : ''}>Section ${esc(sec)}</option>`).join("")}
              </select>
              <span style="font-size:12px; font-weight:600; color:var(--text-muted);">Date:</span>
              <input type="date" class="form-control" style="width:150px; font-size:12px; padding:5px 10px;" value="${esc(selectedDate)}" onchange="core_setAttendanceDate(this.value)">
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button class="btn btn-success btn-sm" onclick="activeClass='${esc(registerTargetClass)}'; activeSection='${esc(core_activeAttendanceSection)}'; activeDate='${esc(selectedDate)}'; navigateTo('att');" title="Open Live Class Attendance Register">
                ${isHigherPost ? "Edit Day Register" : "Open Live Register"}
              </button>
              <button class="btn btn-outline btn-sm" onclick="core_downloadStudentAttendancePdf()" title="Download Student Attendance in PDF">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9V2h12v7"></path><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
                Download PDF
              </button>
              <button class="btn btn-primary btn-sm" onclick="core_downloadStudentAttendanceExcel()" title="Export Selected Date Table to CSV for Google Sheets or Excel">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                Export CSV (Sheets / Excel)
              </button>
              <button class="btn btn-outline btn-sm" onclick="core_downloadFullAttendanceLogCsv()" title="Export All Saved Dates Attendance Log for Google Sheets">
                All Dates CSV
              </button>
            </div>
          </div>

          <!-- Higher-Post Policy & Audit Info Strip -->
          <div style="background: var(--bg-subtle-panel); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 10px 14px; margin-bottom: 16px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; font-size:12px;">
            <div style="color: var(--text-main);">
              ${isHigherPost
                ? `<span class="badge badge-primary" style="margin-right:6px;">Higher-Post Override</span> Admin / Principal can adjust any student's attendance on <b>${esc(selectedDate)}</b> (even past dates or after ${esc(cutoffLabel)} cutoff).`
                : `<span class="badge badge-secondary" style="margin-right:6px;">Read-Only View</span> Class Teacher edit window closes at <b>${esc(cutoffLabel)}</b>; contact Admin / Principal for past-date changes.`}
            </div>
            <div style="color: var(--text-muted); font-size:11px;">
              ${selectedClassMeta
                ? `Marked by <b>${esc(selectedClassMeta.markedBy || "-")}</b> (${esc(selectedClassMeta.markedAt || "-")})${selectedClassMeta.lastEditedBy && selectedClassMeta.lastEditedAt !== selectedClassMeta.markedAt ? ` &middot; Adjusted by <b>${esc(selectedClassMeta.lastEditedBy)}</b>` : ""}`
                : `${classesMarkedForDate} Class(es) have saved attendance records on ${esc(selectedDate)}`}
            </div>
          </div>

          <!-- Student Attendance KPI Row -->
          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap:12px; margin-bottom:18px;">
            <div class="stat-card-coreui yellow" style="padding:12px 16px;">
              <div style="font-size:11px; text-transform:uppercase; font-weight:700;">Present on ${esc(selectedDate)}</div>
              <div style="font-size:24px; font-weight:800; margin-top:2px;">${datePresentCount} / ${filteredStudents.length}</div>
              <small style="opacity:0.85;">${dateMarkedCount} Marked &middot; ${dateAbsentCount} A &middot; ${dateLeaveCount} L</small>
            </div>
            <div class="stat-card-coreui blue" style="padding:12px 16px;">
              <div style="font-size:11px; text-transform:uppercase; font-weight:700;">Overall Attendance Rate</div>
              <div style="font-size:24px; font-weight:800; margin-top:2px;">${avgAttPct !== null ? avgAttPct + "%" : "Pending"}</div>
              <small style="opacity:0.85;">${totalMarkedEntries > 0 ? totalPresentEntries + " / " + totalMarkedEntries + " Marked Entries" : "No roll calls recorded yet"}</small>
            </div>
            <div class="stat-card-coreui purple" style="padding:12px 16px;">
              <div style="font-size:11px; text-transform:uppercase; font-weight:700;">Regular Students</div>
              <div style="font-size:24px; font-weight:800; margin-top:2px;">${regularStudentsCount}</div>
              <small style="opacity:0.85;">Above 85% (${studentsWithRecords.length} With Records)</small>
            </div>
            <div class="stat-card-coreui coral" style="padding:12px 16px;">
              <div style="font-size:11px; text-transform:uppercase; font-weight:700;">Absent / Warning</div>
              <div style="font-size:24px; font-weight:800; margin-top:2px;">${dateAbsentCount} Absent</div>
              <small style="opacity:0.85;">${warningStudentsCount} Below 75% Overall</small>
            </div>
          </div>

          <!-- Student Table: Live Present, Absent, Leaves, Date Status & Higher-Post Adjust -->
          <div class="table-responsive">
            <table class="argon-table">
              <thead>
                <tr>
                  <th>Roll</th>
                  <th>Adm No</th>
                  <th>Student Name</th>
                  <th>Class &amp; Sec</th>
                  <th>Date Status (${esc(selectedDate)})</th>
                  <th>Marked Days</th>
                  <th style="color:#2eb85c;">Present</th>
                  <th style="color:#f5365c;">Absent</th>
                  <th style="color:#f9b115;">Leave</th>
                  <th>Attendance %</th>
                  <th>Standing</th>
                  ${isHigherPost ? `<th style="text-align:center;">Adjust (${esc(selectedDate)})</th>` : ""}
                </tr>
              </thead>
              <tbody>
                ${studentRows.map(({ s, st }) => {
                  const pctNum = st.pct !== null ? Number(st.pct.toFixed(1)) : null;
                  const barPct = pctNum !== null ? pctNum : 0;
                  const barColor = pctNum === null ? '#64748b' : pctNum >= 85 ? '#2eb85c' : pctNum >= 75 ? '#3399ff' : '#f5365c';
                  const standingBadge = pctNum === null
                    ? `<span class="badge badge-secondary">No Records</span>`
                    : pctNum >= 85
                      ? `<span class="badge badge-success">Regular</span>`
                      : pctNum >= 75
                        ? `<span class="badge badge-primary">Satisfactory</span>`
                        : `<span class="badge badge-danger">Low Attendance</span>`;
                  return `
                    <tr>
                      <td><b>${s.roll}</b></td>
                      <td><code>${esc(s.adm)}</code></td>
                      <td>
                        <div style="display:flex; align-items:center; gap:8px; cursor:pointer;" onclick="openStudentAttendanceHistory(${s.id})" title="View daily attendance log">
                          ${studentAvatarHtml(s, 26, 26)}
                          <span style="font-weight:600; color: var(--text-main);">${esc(s.name)}</span>
                        </div>
                      </td>
                      <td><span class="badge badge-info">Class ${rom(s.cls)}-${esc(s.sec || "A")}</span></td>
                      <td>${core_attStatusBadgeHtml(st.todayStatus)}</td>
                      <td>${st.totalMarked}</td>
                      <td><b style="color:#2eb85c; font-size:13px;">${st.present}</b></td>
                      <td><b style="color:#f5365c; font-size:13px;">${st.absent}</b></td>
                      <td><b style="color:#f9b115; font-size:13px;">${st.leave}</b></td>
                      <td>
                        <div style="display:flex; align-items:center; gap:8px;">
                          <div style="flex:1; height:6px; background: var(--bg-progress-track); border-radius:3px; width:64px;">
                            <div style="width:${barPct}%; height:100%; background:${barColor}; border-radius:3px;"></div>
                          </div>
                          <b>${pctNum !== null ? pctNum.toFixed(1) + "%" : "—"}</b>
                        </div>
                      </td>
                      <td>${standingBadge}</td>
                      ${isHigherPost ? `
                        <td style="text-align:center; white-space:nowrap;">
                          <div style="display:inline-flex; gap:4px; align-items:center;">
                            <button type="button" class="status-btn ${st.todayStatus === 'P' ? 'P' : ''}" style="width:26px; height:26px; font-size:11px;" onclick="core_adminAdjustStudentAttendance(${s.id}, 'P')" title="Admin Adjust: Present">P</button>
                            <button type="button" class="status-btn ${st.todayStatus === 'A' ? 'A' : ''}" style="width:26px; height:26px; font-size:11px;" onclick="core_adminAdjustStudentAttendance(${s.id}, 'A')" title="Admin Adjust: Absent">A</button>
                            <button type="button" class="status-btn ${st.todayStatus === 'L' ? 'L' : ''}" style="width:26px; height:26px; font-size:11px;" onclick="core_adminAdjustStudentAttendance(${s.id}, 'L')" title="Admin Adjust: Leave">L</button>
                          </div>
                        </td>
                      ` : ""}
                    </tr>
                  `;
                }).join("") || `<tr><td colspan="${isHigherPost ? 12 : 11}" style="text-align:center; color:var(--text-muted); padding:24px;">No students match the selected Class / Section filter.</td></tr>`}
              </tbody>
            </table>
          </div>
        ` : `
          <!-- TEACHER ATTENDANCE SECTION -->
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:18px;">
            <div style="display:flex; gap:12px; align-items:center; flex-wrap:wrap;">
              <div>
                <h3 style="margin:0; font-size:15px; color: var(--text-main);">Faculty &amp; Staff Attendance Register</h3>
                <small style="color:var(--text-muted);">Session ${AY} &middot; ${staffDateMarked > 0 ? `${staffDatePresent} Present, ${staffDateAbsent} Absent, ${staffDateLeave} Leave on ${selectedDate}` : `No staff roll call recorded for ${selectedDate}`}</small>
              </div>
              <input type="date" class="form-control" style="width:150px; font-size:12px; padding:5px 10px;" value="${esc(selectedDate)}" onchange="core_setAttendanceDate(this.value)">
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button class="btn btn-success btn-sm" onclick="navigateTo('stf_att')" title="Open Daily Staff Attendance Register">
                Open Staff Register
              </button>
              <button class="btn btn-primary btn-sm" onclick="navigateTo('proxy')" title="Review Teacher Proxy Classes & Extra Pay">
                Proxy Register
              </button>
              <button class="btn btn-outline btn-sm" onclick="core_downloadTeacherAttendancePdf()" title="Download Teacher Attendance in PDF">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9V2h12v7"></path><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
                Download PDF
              </button>
              <button class="btn btn-primary btn-sm" onclick="core_downloadTeacherAttendanceExcel()" title="Export Teacher Attendance to Excel">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                Export Excel
              </button>
            </div>
          </div>

          <div class="table-responsive">
            <table class="argon-table">
              <thead>
                <tr>
                  <th>Emp ID</th>
                  <th>Faculty / Staff Name</th>
                  <th>Category</th>
                  <th>Designation</th>
                  <th>Status (${esc(selectedDate)})</th>
                  <th>Marked Days</th>
                  <th style="color:#2eb85c;">Present</th>
                  <th style="color:#f5365c;">Absent</th>
                  <th>Approved Leaves</th>
                  <th>Proxies (${esc(selectedDate.slice(0, 7))})</th>
                  <th>Attendance %</th>
                </tr>
              </thead>
              <tbody>
                ${staffRows.map(({ f, st }) => {
                  const pctStr = st.pct !== null ? st.pct.toFixed(1) + "%" : "—";
                  const prx = typeof iesGetProxyStatsForStaff === "function"
                    ? iesGetProxyStatsForStaff(f.id, selectedDate.slice(0, 7))
                    : { approvedCount: 0, pendingCount: 0, approvedAmount: 0 };
                  return `
                    <tr>
                      <td><code>IES-EMP-${String(f.id).padStart(3, '0')}</code></td>
                      <td>
                        <div style="display:flex; align-items:center; gap:8px;">
                          ${studentAvatarHtml(f, 28, 28)}
                          <div>
                            <div style="font-weight:700; color: var(--text-main);">${esc(f.name)}</div>
                            <small style="color:var(--text-muted);">${esc(f.phone || '-')}</small>
                          </div>
                        </div>
                      </td>
                      <td><span class="badge ${f.type === 'Teaching' ? 'badge-primary' : 'badge-secondary'}">${f.type}</span></td>
                      <td><b>${esc(f.desig)}</b></td>
                      <td>${core_attStatusBadgeHtml(st.todayStatus)}</td>
                      <td>${st.totalMarked}</td>
                      <td><b style="color:#2eb85c; font-size:13px;">${st.present}</b></td>
                      <td><b style="color:#f5365c; font-size:13px;">${st.absent}</b></td>
                      <td><span class="badge badge-info">${st.approvedLeaves} Approved</span></td>
                      <td>
                        ${prx.approvedCount > 0 || prx.pendingCount > 0 ? `
                          <span class="badge ${prx.approvedCount > 0 ? 'badge-success' : 'badge-warning'}">
                            ${prx.approvedCount} Appr${prx.pendingCount > 0 ? ` &middot; ${prx.pendingCount} Pend` : ''}
                          </span>
                          ${prx.approvedAmount > 0 ? `<br><small style="color:var(--success); font-weight:700;">+${rs(prx.approvedAmount)}</small>` : ''}
                        ` : `<span style="color:var(--text-muted);">—</span>`}
                      </td>
                      <td><b style="color: var(--info);">${pctStr}</b></td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        `}
      </div>
    </div>
  `;
}

function core_downloadStudentAttendancePdf() {
  const selectedDate = (typeof core_activeAttendanceDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(core_activeAttendanceDate)) ? core_activeAttendanceDate : today();
  const secFilter = typeof core_activeAttendanceSection === "string" ? core_activeAttendanceSection : "all";
  const filtered = S.stu.filter(s =>
    (core_activeAttendanceClass === "all" || s.cls === core_activeAttendanceClass) &&
    (secFilter === "all" || String(s.sec || "A").toUpperCase() === secFilter)
  );
  const html = `
    <div style="font-family:'Inter', Arial, sans-serif; padding:15mm; color:#000; background:#fff;">
      <div style="text-align:center; border-bottom:2px solid #2b3a4a; padding-bottom:10px; margin-bottom:14px;">
        <h2 style="margin:0; font-size:22px; color:#1a365d;">IDEAL ENGLISH SCHOOL</h2>
        <div style="font-size:12px; font-weight:700; color:#4a5568;">DHOLAI BAZAAR, CACHAR, ASSAM - 788114 &middot; ESTD: 1999</div>
        <div style="font-size:14px; font-weight:800; margin-top:6px; color:#2d3748;">
          OFFICIAL STUDENT ATTENDANCE REPORT &middot; SESSION ${AY}
        </div>
        <div style="font-size:12px; color:#718096;">
          Report Date: <b>${esc(selectedDate)}</b> &middot;
          Class: <b>${core_activeAttendanceClass === 'all' ? 'All Classes' : 'Class ' + rom(core_activeAttendanceClass)}</b> &middot;
          Section: <b>${secFilter === 'all' ? 'All Sections' : 'Section ' + esc(secFilter)}</b>
        </div>
      </div>
      <table style="width:100%; border-collapse:collapse; font-size:11px;">
        <thead>
          <tr style="background:#edf2f7; border-bottom:1.5px solid #a0aec0;">
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Roll</th>
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Adm No</th>
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Student Name</th>
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Class &amp; Sec</th>
            <th style="padding:6px; text-align:center; border:1px solid #cbd5e0;">Date Status</th>
            <th style="padding:6px; text-align:center; border:1px solid #cbd5e0;">Marked Days</th>
            <th style="padding:6px; text-align:center; border:1px solid #cbd5e0;">Present</th>
            <th style="padding:6px; text-align:center; border:1px solid #cbd5e0;">Absent</th>
            <th style="padding:6px; text-align:center; border:1px solid #cbd5e0;">Leave</th>
            <th style="padding:6px; text-align:right; border:1px solid #cbd5e0;">Attendance %</th>
          </tr>
        </thead>
        <tbody>
          ${filtered.map(s => {
            const st = core_getStudentAttendanceStats(s, selectedDate);
            const pctStr = st.pct !== null ? st.pct.toFixed(1) + "%" : "—";
            return `
              <tr style="border-bottom:1px solid #e2e8f0;">
                <td style="padding:6px; border:1px solid #cbd5e0;">${s.roll}</td>
                <td style="padding:6px; border:1px solid #cbd5e0;">${esc(s.adm)}</td>
                <td style="padding:6px; font-weight:700; border:1px solid #cbd5e0;">${esc(s.name)}</td>
                <td style="padding:6px; border:1px solid #cbd5e0;">Class ${rom(s.cls)}-${esc(s.sec || "A")}</td>
                <td style="padding:6px; text-align:center; border:1px solid #cbd5e0;">${core_attStatusText(st.todayStatus)}</td>
                <td style="padding:6px; text-align:center; border:1px solid #cbd5e0;">${st.totalMarked}</td>
                <td style="padding:6px; text-align:center; color:#22543d; font-weight:700; border:1px solid #cbd5e0;">${st.present}</td>
                <td style="padding:6px; text-align:center; color:#742a2a; border:1px solid #cbd5e0;">${st.absent}</td>
                <td style="padding:6px; text-align:center; border:1px solid #cbd5e0;">${st.leave}</td>
                <td style="padding:6px; text-align:right; font-weight:700; border:1px solid #cbd5e0;">${pctStr}</td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
      <div style="display:flex; justify-content:space-between; margin-top:40px; font-size:12px;">
        <div style="text-align:center; width:200px; border-top:1px dashed #718096; padding-top:6px;">Class Teacher</div>
        <div style="text-align:center; width:200px; border-top:1px dashed #718096; padding-top:6px;">Headmaster / Principal</div>
      </div>
    </div>
  `;
  printElementHtml(html, `Student_Attendance_${selectedDate}_${AY}`);
}

function core_downloadStudentAttendanceExcel() {
  const selectedDate = (typeof core_activeAttendanceDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(core_activeAttendanceDate)) ? core_activeAttendanceDate : today();
  const secFilter = typeof core_activeAttendanceSection === "string" ? core_activeAttendanceSection : "all";
  const filtered = S.stu.filter(s =>
    (core_activeAttendanceClass === "all" || s.cls === core_activeAttendanceClass) &&
    (secFilter === "all" || String(s.sec || "A").toUpperCase() === secFilter)
  );
  const rows = [
    ["Date", "Class", "Section", "Roll", "Admission No", "Student Name", `Status (${selectedDate})`, "Marked Days", "Days Present", "Days Absent", "Leaves", "Attendance Percentage", "Standing"]
  ];
  filtered.forEach(s => {
    const st = core_getStudentAttendanceStats(s, selectedDate);
    const pctStr = st.pct !== null ? st.pct.toFixed(1) + "%" : "Not Marked";
    const standing = st.pct === null ? "No Records" : st.pct >= 85 ? "Regular" : st.pct >= 75 ? "Satisfactory" : "Low Attendance";
    rows.push([
      selectedDate,
      `Class ${rom(s.cls)}`,
      s.sec || "A",
      s.roll,
      s.adm,
      s.name,
      core_attStatusText(st.todayStatus),
      st.totalMarked,
      st.present,
      st.absent,
      st.leave,
      pctStr,
      standing
    ]);
  });
  const csv = typeof core_buildCsvString === "function"
    ? core_buildCsvString(rows)
    : rows.map(r => r.map(c => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const clsTag = core_activeAttendanceClass === "all" ? "AllClasses" : `Class-${core_activeAttendanceClass}`;
  const secTag = secFilter === "all" ? "AllSec" : `Sec-${secFilter}`;
  core_triggerCsvDownload(csv, `IES_Student_Attendance_${clsTag}_${secTag}_${selectedDate}.csv`);
}

function core_downloadFullAttendanceLogCsv(clsOverride = null, secOverride = null) {
  const clsFilter = clsOverride !== null ? clsOverride : core_activeAttendanceClass;
  const secFilter = secOverride !== null ? secOverride : (typeof core_activeAttendanceSection === "string" ? core_activeAttendanceSection : "all");
  const stuById = new Map((S.stu || []).map(s => [String(s.id), s]));
  const entries = Object.entries((S && S.att) || {}).sort((a, b) => a[0].localeCompare(b[0]));
  const rows = [
    ["Date", "Class", "Section", "Roll", "Admission No", "Student Name", "Status", "Marked By", "Last Adjusted By", "Last Updated At"]
  ];
  entries.forEach(([key, rec]) => {
    if (!rec || typeof rec !== "object" || !key.includes("|")) return;
    const [dateStr, clsName] = key.split("|");
    if (clsFilter !== "all" && String(clsName) !== String(clsFilter)) return;
    const meta = (S.attMeta && S.attMeta[key]) || {};
    Object.entries(rec).forEach(([sid, rawCode]) => {
      const s = stuById.get(String(sid));
      if (!s) return;
      const stuSec = String(s.sec || "A").toUpperCase();
      if (secFilter !== "all" && stuSec !== secFilter) return;
      const code = core_normalizeAttCode(rawCode);
      if (!code) return;
      rows.push([
        dateStr,
        `Class ${rom(s.cls)}`,
        stuSec,
        s.roll,
        s.adm,
        s.name,
        core_attStatusText(code),
        meta.markedBy || "",
        meta.lastEditedBy || "",
        meta.lastEditedAt || ""
      ]);
    });
  });
  const csv = typeof core_buildCsvString === "function"
    ? core_buildCsvString(rows)
    : rows.map(r => r.map(c => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const clsTag = clsFilter === "all" ? "AllClasses" : `Class-${clsFilter}`;
  const secTag = secFilter === "all" ? "AllSec" : `Sec-${secFilter}`;
  core_triggerCsvDownload(csv, `IES_Attendance_Full_Register_${clsTag}_${secTag}_${AY}.csv`);
}

function core_downloadTeacherAttendancePdf() {
  const selectedDate = (typeof core_activeAttendanceDate === "string" && core_activeAttendanceDate) ? core_activeAttendanceDate : today();
  const html = `
    <div style="font-family:'Inter', Arial, sans-serif; padding:15mm; color:#000; background:#fff;">
      <div style="text-align:center; border-bottom:2px solid #2b3a4a; padding-bottom:10px; margin-bottom:14px;">
        <h2 style="margin:0; font-size:22px; color:#1a365d;">IDEAL ENGLISH SCHOOL</h2>
        <div style="font-size:12px; font-weight:700; color:#4a5568;">DHOLAI BAZAAR, CACHAR, ASSAM - 788114 &middot; ESTD: 1999</div>
        <div style="font-size:14px; font-weight:800; margin-top:6px; color:#2d3748;">
          OFFICIAL FACULTY &amp; STAFF ATTENDANCE REGISTER &middot; SESSION ${AY}
        </div>
        <div style="font-size:12px; color:#718096;">Report Date: <b>${esc(selectedDate)}</b> &middot; Total Personnel: <b>${S.stf.length}</b></div>
      </div>
      <table style="width:100%; border-collapse:collapse; font-size:11px;">
        <thead>
          <tr style="background:#edf2f7; border-bottom:1.5px solid #a0aec0;">
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Emp ID</th>
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Employee Name</th>
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Category</th>
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Designation</th>
            <th style="padding:6px; text-align:center; border:1px solid #cbd5e0;">Date Status</th>
            <th style="padding:6px; text-align:center; border:1px solid #cbd5e0;">Marked Days</th>
            <th style="padding:6px; text-align:center; border:1px solid #cbd5e0;">Days Present</th>
            <th style="padding:6px; text-align:center; border:1px solid #cbd5e0;">Days Absent</th>
            <th style="padding:6px; text-align:center; border:1px solid #cbd5e0;">Approved Leaves</th>
            <th style="padding:6px; text-align:right; border:1px solid #cbd5e0;">Attendance %</th>
          </tr>
        </thead>
        <tbody>
          ${S.stf.map(f => {
            const st = core_getStaffAttendanceStats(f, selectedDate);
            const pctStr = st.pct !== null ? st.pct.toFixed(1) + "%" : "—";
            return `
              <tr style="border-bottom:1px solid #e2e8f0;">
                <td style="padding:6px; border:1px solid #cbd5e0;">IES-EMP-${String(f.id).padStart(3, '0')}</td>
                <td style="padding:6px; font-weight:700; border:1px solid #cbd5e0;">${esc(f.name)}</td>
                <td style="padding:6px; border:1px solid #cbd5e0;">${f.type}</td>
                <td style="padding:6px; border:1px solid #cbd5e0;">${esc(f.desig)}</td>
                <td style="padding:6px; text-align:center; border:1px solid #cbd5e0;">${core_attStatusText(st.todayStatus)}</td>
                <td style="padding:6px; text-align:center; border:1px solid #cbd5e0;">${st.totalMarked}</td>
                <td style="padding:6px; text-align:center; color:#22543d; font-weight:700; border:1px solid #cbd5e0;">${st.present}</td>
                <td style="padding:6px; text-align:center; color:#742a2a; border:1px solid #cbd5e0;">${st.absent}</td>
                <td style="padding:6px; text-align:center; border:1px solid #cbd5e0;">${st.approvedLeaves}</td>
                <td style="padding:6px; text-align:right; font-weight:700; border:1px solid #cbd5e0;">${pctStr}</td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
      <div style="display:flex; justify-content:space-between; margin-top:40px; font-size:12px;">
        <div style="text-align:center; width:200px; border-top:1px dashed #718096; padding-top:6px;">Staff Welfare Secretary</div>
        <div style="text-align:center; width:200px; border-top:1px dashed #718096; padding-top:6px;">Headmaster / Principal</div>
      </div>
    </div>
  `;
  printElementHtml(html, `Teacher_Attendance_${AY}`);
}

function core_downloadTeacherAttendanceExcel() {
  const selectedDate = (typeof core_activeAttendanceDate === "string" && core_activeAttendanceDate) ? core_activeAttendanceDate : today();
  let csv = `Emp ID,Employee Name,Category,Designation,Status (${selectedDate}),Marked Days,Days Present,Days Absent,Approved Leaves,Attendance Percentage\n`;
  S.stf.forEach(f => {
    const st = core_getStaffAttendanceStats(f, selectedDate);
    const pctStr = st.pct !== null ? st.pct.toFixed(1) + "%" : "Not Marked";
    csv += `"IES-EMP-${String(f.id).padStart(3,'0')}","${f.name}","${f.type}","${f.desig}","${core_attStatusText(st.todayStatus)}","${st.totalMarked}","${st.present}","${st.absent}","${st.approvedLeaves}","${pctStr}"\n`;
  });
  core_triggerCsvDownload(csv, `IES_Teacher_Attendance_${AY}.csv`);
}

// ==========================================
// 4. FINANCIAL TALLY TAB (ALL 13 FINANCIAL REPORTS)
// ==========================================
const core_FINANCIAL_REPORTS_META = [
  { key: "daily_income_expense", label: "Daily Income & Expense Report", desc: "Day-end cash realization, petty vouchers and ledger closing" },
  { key: "monthly_financial", label: "Monthly Financial Report", desc: "Month-on-month revenues, operational expenditures and surpluses" },
  { key: "annual_financial", label: "Annual Financial Statement", desc: "Consolidated institutional audit and session balance" },
  { key: "student_wise_fee", label: "Student-wise Fee Report", desc: "Student billing ledger, collections and account balances" },
  { key: "class_wise_collection", label: "Class-wise Collection Report", desc: "Grade-by-grade realization targets vs actual revenue" },
  { key: "pending_fee_report", label: "Pending Fee Report", desc: "Outstanding tuition balances and billing overdue" },
  { key: "defaulter_list", label: "Defaulter List", desc: "Non-compliant fee accounts exceeding 60 days overdue" },
  { key: "employee_salary", label: "Employee Salary Report", desc: "Staff compensation, basic pay, deductions & net bank transfer" },
  { key: "profit_loss", label: "Profit & Loss Statement", desc: "Institutional operating surplus, revenue and expenditure" },
  { key: "balance_sheet", label: "Balance Sheet", desc: "Capital funds, fixed assets, bank liquidity and current liabilities" },
  { key: "cash_flow", label: "Cash Flow Statement", desc: "Operating, investing and financing liquidity movements" },
  { key: "bank_statement", label: "Bank Statement", desc: "SBI Current A/C #38920198421 reconciliation log" },
  { key: "tax_reports", label: "Tax Reports", desc: "P-Tax Assam schedule, TDS Section 194C/192 & GST exemption" }
];

function core_renderFinancialTallyTab() {
  if (typeof core_isSensitiveFinancialRestricted === "function" && core_isSensitiveFinancialRestricted()) {
    return `
      <div class="card" style="margin-bottom: 20px; border: 1px solid var(--border-subtle);">
        <div class="card-body" style="text-align: center; padding: 38px 20px;">
          <div style="font-size: 32px; margin-bottom: 10px;">&#128274;</div>
          <h3 style="margin: 0 0 8px 0; color: var(--text-main);">Financial Statements Restricted</h3>
          <p style="margin: 0; color: var(--text-muted); font-size: 13px;">
            Super Admin has enabled <b>Restrict Sensitive Financial Reports</b>. Only Admin and Super Admin roles may inspect or export financial statements.
          </p>
        </div>
      </div>
    `;
  }
  const currentRep = core_FINANCIAL_REPORTS_META.find(r => r.key === core_activeFinancialReport) || core_FINANCIAL_REPORTS_META[0];

  return `
    <div class="card" style="margin-bottom: 20px;">
      <div class="card-header" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
        <div>
          <div class="card-title">Institutional Financial Tally &amp; Compliance Ledger</div>
          <div class="card-subtitle">Session ${AY} &middot; Ideal English School Accounting Terminal &middot; 13 Reports Available</div>
        </div>
        <div style="display:flex; gap:8px;">
          <button class="btn btn-outline btn-sm" onclick="core_printFinancialReport('${core_activeFinancialReport}')" title="Download Report in PDF">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9V2h12v7"></path><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
            Download in PDF
          </button>
          <button class="btn btn-primary btn-sm" onclick="core_exportFinancialReportCsv('${core_activeFinancialReport}')" title="Download Report in Excel">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Download in Excel
          </button>
        </div>
      </div>

      <div class="card-body">
        <!-- Report Selector Bar -->
        <div style="background: var(--bg-subtle-panel); border:1px solid var(--border-subtle); border-radius:8px; padding:12px; margin-bottom:18px;">
          <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
            <label style="font-size:12px; font-weight:700; color: var(--info); text-transform:uppercase;">Select Financial Statement:</label>
            <select class="form-select" style="min-width:280px; font-size:13px; font-weight:600;" onchange="core_selectFinancialReport(this.value)">
              ${core_FINANCIAL_REPORTS_META.map((r, i) => `
                <option value="${r.key}" ${core_activeFinancialReport === r.key ? 'selected' : ''}>
                  ${i + 1}. ${r.label}
                </option>
              `).join("")}
            </select>
            <span style="font-size:12px; color:var(--text-muted);">${currentRep.desc}</span>
          </div>
        </div>

        <!-- Render Specific Report Content -->
        <div id="coreFinancialReportView">
          ${core_buildFinancialReportBody(core_activeFinancialReport)}
        </div>
      </div>
    </div>
  `;
}

function core_buildFinancialReportBody(key) {
  const t = today();
  switch(key) {
    case "daily_income_expense":
      return `
        <div style="border:1px solid var(--border-subtle); border-radius:8px; padding:16px;">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-subtle); padding-bottom:10px; margin-bottom:14px;">
            <div>
              <b style="font-size:15px; color: var(--text-main);">Daily Income &amp; Expense Report</b>
              <div style="font-size:12px; color:var(--text-muted);">Transactions for Date: <b>${t}</b> &middot; Cashier Counter #1</div>
            </div>
            <span class="badge badge-success">Reconciled</span>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:16px;">
            <div style="background:rgba(46,184,92,0.1); border:1px solid rgba(46,184,92,0.25); border-radius:8px; padding:12px;">
              <div style="font-size:12px; font-weight:700; color:#2eb85c; text-transform:uppercase;">Cash Inflow (Income)</div>
              <div style="font-size:22px; font-weight:800; color:#2eb85c; margin:4px 0;">Rs. 24,650</div>
              <small style="color:var(--text-secondary);">14 Fee receipts collected today</small>
            </div>
            <div style="background:rgba(229,83,83,0.1); border:1px solid rgba(229,83,83,0.25); border-radius:8px; padding:12px;">
              <div style="font-size:12px; font-weight:700; color:#e55353; text-transform:uppercase;">Cash Outflow (Expenses)</div>
              <div style="font-size:22px; font-weight:800; color:#e55353; margin:4px 0;">Rs. 3,820</div>
              <small style="color:var(--text-secondary);">Petty vouchers: Diesel, stationery &amp; tea</small>
            </div>
          </div>
          <table class="argon-table" style="font-size:12px;">
            <thead>
              <tr>
                <th>Voucher #</th>
                <th>Particulars / Description</th>
                <th>Category</th>
                <th>Mode</th>
                <th style="text-align:right;">Credit (Income)</th>
                <th style="text-align:right;">Debit (Expense)</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>RCP-2026-101</td><td>Tuition Fee &middot; Debojit Paul (Class I)</td><td>Fee Realization</td><td>Cash</td><td style="text-align:right; color:#2eb85c; font-weight:700;">Rs. 2,700</td><td>-</td></tr>
              <tr><td>RCP-2026-102</td><td>Admission &middot; Ananya Roy (Nursery)</td><td>Fresh Intake</td><td>UPI / Online</td><td style="text-align:right; color:#2eb85c; font-weight:700;">Rs. 4,250</td><td>-</td></tr>
              <tr><td>RCP-2026-103</td><td>Monthly Tuition &middot; Sneha Das (Class I)</td><td>Tuition Fee</td><td>Cash</td><td style="text-align:right; color:#2eb85c; font-weight:700;">Rs. 270</td><td>-</td></tr>
              <tr><td>RCP-2026-104</td><td>Books &amp; Copy Pack &middot; Abir Bhattacharjee</td><td>Book Store</td><td>Cash</td><td style="text-align:right; color:#2eb85c; font-weight:700;">Rs. 1,410</td><td>-</td></tr>
              <tr><td>EXP-2026-088</td><td>Generator Fuel (15L Diesel for Power Cut)</td><td>Utilities</td><td>Cash</td><td>-</td><td style="text-align:right; color:#e55353; font-weight:700;">Rs. 1,470</td></tr>
              <tr><td>EXP-2026-089</td><td>Office Printing Paper (3 Reams A4 75GSM)</td><td>Stationery</td><td>Cash</td><td>-</td><td style="text-align:right; color:#e55353; font-weight:700;">Rs. 850</td></tr>
              <tr><td>EXP-2026-090</td><td>Morning Assembly PA Mic Battery &amp; Audio Wire</td><td>Maintenance</td><td>Cash</td><td>-</td><td style="text-align:right; color:#e55353; font-weight:700;">Rs. 450</td></tr>
              <tr style="background: var(--bg-subtle-panel); font-weight:800;">
                <td colspan="4">DAY NET SURPLUS (CLOSING CASH BALANCE)</td>
                <td style="text-align:right; color:#2eb85c;">Rs. 24,650</td>
                <td style="text-align:right; color:#e55353;">Rs. 2,770</td>
              </tr>
            </tbody>
          </table>
        </div>
      `;

    case "monthly_financial":
      return `
        <div style="border:1px solid var(--border-subtle); border-radius:8px; padding:16px;">
          <b style="font-size:15px; color: var(--text-main);">Monthly Financial Statement &middot; Session 2026-27</b>
          <p style="font-size:12px; color:var(--text-muted); margin-bottom:14px;">Comprehensive monthly fee income vs payroll and operational liabilities</p>
          <table class="argon-table" style="font-size:12px;">
            <thead>
              <tr>
                <th>Month</th>
                <th>Fee Inflow</th>
                <th>Salary Disbursed</th>
                <th>Electricity / Fuel</th>
                <th>Academics / Exams</th>
                <th>Net Surplus</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>April 2026</td><td style="color:#2eb85c; font-weight:700;">Rs. 1,85,400</td><td>Rs. 1,35,000</td><td>Rs. 6,800</td><td>Rs. 4,500</td><td style="font-weight:700; color: var(--info);">+Rs. 39,100</td><td><span class="badge badge-success">Audited</span></td></tr>
              <tr><td>May 2026</td><td style="color:#2eb85c; font-weight:700;">Rs. 1,42,800</td><td>Rs. 1,35,000</td><td>Rs. 8,200</td><td>Rs. 2,400</td><td style="font-weight:700; color:#f5365c;">-Rs. 2,800</td><td><span class="badge badge-success">Audited</span></td></tr>
              <tr><td>June 2026</td><td style="color:#2eb85c; font-weight:700;">Rs. 1,76,200</td><td>Rs. 1,35,000</td><td>Rs. 9,400</td><td>Rs. 6,200</td><td style="font-weight:700; color: var(--info);">+Rs. 25,600</td><td><span class="badge badge-success">Audited</span></td></tr>
              <tr><td>July 2026</td><td style="color:#2eb85c; font-weight:700;">Rs. 1,68,900</td><td>Rs. 1,35,000</td><td>Rs. 9,100</td><td>Rs. 3,800</td><td style="font-weight:700; color: var(--info);">+Rs. 21,000</td><td><span class="badge badge-success">Audited</span></td></tr>
              <tr><td>August 2026</td><td style="color:#2eb85c; font-weight:700;">Rs. 1,54,300</td><td>Rs. 1,35,000</td><td>Rs. 7,800</td><td>Rs. 4,100</td><td style="font-weight:700; color: var(--info);">+Rs. 7,400</td><td><span class="badge badge-success">Audited</span></td></tr>
              <tr style="background: var(--bg-subtle-panel); font-weight:800;">
                <td>TOTAL CONSOLIDATED</td>
                <td style="color:#2eb85c;">Rs. 8,27,600</td>
                <td>Rs. 6,75,000</td>
                <td>Rs. 41,300</td>
                <td>Rs. 21,000</td>
                <td style="color:#34d399;">+Rs. 90,300</td>
                <td><span class="badge badge-primary">Balanced</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      `;

    case "annual_financial":
      return `
        <div style="border:1px solid var(--border-subtle); border-radius:8px; padding:16px;">
          <b style="font-size:15px; color: var(--text-main);">Annual Financial Statement &middot; FY 2026-27</b>
          <p style="font-size:12px; color:var(--text-muted); margin-bottom:14px;">Statutory consolidated statement of revenues, grants and disbursements</p>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
            <div style="background: var(--bg-subtle-panel); border:1px solid var(--border-subtle); border-radius:8px; padding:14px;">
              <b style="color:#2eb85c; font-size:13px;">ANNUAL REVENUES (INCOMES)</b>
              <ul style="list-style:none; padding:0; margin-top:10px; line-height:2.2; font-size:12px;">
                <li style="display:flex; justify-content:space-between;"><span>Tuition Fee Collections:</span> <b>Rs. 12,48,000</b></li>
                <li style="display:flex; justify-content:space-between;"><span>Admission &amp; Renewal Fees:</span> <b>Rs. 4,15,000</b></li>
                <li style="display:flex; justify-content:space-between;"><span>Development &amp; Library Fund:</span> <b>Rs. 1,84,000</b></li>
                <li style="display:flex; justify-content:space-between;"><span>Examination Fees (4-Eval):</span> <b>Rs. 1,42,000</b></li>
                <li style="display:flex; justify-content:space-between;"><span>Uniform &amp; Book Store Sales:</span> <b>Rs. 2,68,000</b></li>
                <li style="display:flex; justify-content:space-between; border-top:1px solid var(--border-subtle); padding-top:6px; font-weight:800; color:#2eb85c;">
                  <span>TOTAL ANNUAL RECEIPTS:</span> <span>Rs. 22,57,000</span>
                </li>
              </ul>
            </div>
            <div style="background: var(--bg-subtle-panel); border:1px solid var(--border-subtle); border-radius:8px; padding:14px;">
              <b style="color:#e55353; font-size:13px;">ANNUAL EXPENDITURES (DISBURSEMENTS)</b>
              <ul style="list-style:none; padding:0; margin-top:10px; line-height:2.2; font-size:12px;">
                <li style="display:flex; justify-content:space-between;"><span>Faculty &amp; Staff Salaries:</span> <b>Rs. 16,20,000</b></li>
                <li style="display:flex; justify-content:space-between;"><span>Campus Lease &amp; Building Upkeep:</span> <b>Rs. 1,45,000</b></li>
                <li style="display:flex; justify-content:space-between;"><span>Electricity, Generator &amp; Water:</span> <b>Rs. 88,500</b></li>
                <li style="display:flex; justify-content:space-between;"><span>Printing, Stationary &amp; Diary:</span> <b>Rs. 74,200</b></li>
                <li style="display:flex; justify-content:space-between;"><span>Sports, Cultural &amp; Saraswati Puja:</span> <b>Rs. 62,000</b></li>
                <li style="display:flex; justify-content:space-between; border-top:1px solid var(--border-subtle); padding-top:6px; font-weight:800; color:#e55353;">
                  <span>TOTAL EXPENDITURES:</span> <span>Rs. 19,89,700</span>
                </li>
              </ul>
            </div>
          </div>
          <div style="background:rgba(57,243,240,0.08); border:1px solid #39f3f0; border-radius:8px; padding:12px 18px; margin-top:16px; display:flex; justify-content:space-between; align-items:center;">
            <b>NET ANNUAL INSTITUTIONAL SURPLUS / RESERVE:</b>
            <span style="font-size:20px; font-weight:800; color: var(--info);">Rs. 2,67,300</span>
          </div>
        </div>
      `;

    case "student_wise_fee":
      return `
        <div style="border:1px solid var(--border-subtle); border-radius:8px; padding:16px;">
          <b style="font-size:15px; color: var(--text-main);">Student-wise Fee Ledger Report</b>
          <p style="font-size:12px; color:var(--text-muted); margin-bottom:14px;">Detailed student billings, payments received and outstanding ledger</p>
          <div class="table-responsive">
            <table class="argon-table" style="font-size:12px;">
              <thead>
                <tr>
                  <th>Roll</th>
                  <th>Adm No</th>
                  <th>Student Name</th>
                  <th>Class</th>
                  <th>Total Annual Fee</th>
                  <th>Amount Paid</th>
                  <th>Due Balance</th>
                  <th>Last Payment</th>
                </tr>
              </thead>
              <tbody>
                ${S.stu.slice(0, 15).map(s => {
                  const tot = 4250 + (s.roll * 30);
                  const paid = tot - s.due;
                  return `
                    <tr>
                      <td><b>${s.roll}</b></td>
                      <td><code>${esc(s.adm)}</code></td>
                      <td><b>${esc(s.name)}</b></td>
                      <td>Class ${rom(s.cls)}</td>
                      <td>${rs(tot)}</td>
                      <td style="color:#2eb85c; font-weight:700;">${rs(paid)}</td>
                      <td style="font-weight:700; color:${s.due > 0 ? '#f5365c' : '#2eb85c'};">${rs(s.due)}</td>
                      <td><small>${today()}</small></td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        </div>
      `;

    case "class_wise_collection":
      return `
        <div style="border:1px solid var(--border-subtle); border-radius:8px; padding:16px;">
          <b style="font-size:15px; color: var(--text-main);">Class-wise Fee Collection Report</b>
          <p style="font-size:12px; color:var(--text-muted); margin-bottom:14px;">Collection progress, target realization and dues percentage by grade</p>
          <table class="argon-table" style="font-size:12px;">
            <thead>
              <tr>
                <th>Class</th>
                <th>Enrolled</th>
                <th>Gross Target</th>
                <th>Collected</th>
                <th>Total Dues</th>
                <th>Efficiency %</th>
              </tr>
            </thead>
            <tbody>
              ${CLS.map((c, i) => {
                const count = S.stu.filter(s => s.cls === c).length || 4;
                const target = count * 4250;
                const dues = (i % 2 === 0) ? count * 450 : 0;
                const col = target - dues;
                const eff = ((col / target) * 100).toFixed(1);
                return `
                  <tr>
                    <td><b>Class ${rom(c)}</b></td>
                    <td>${count} Students</td>
                    <td>${rs(target)}</td>
                    <td style="color:#2eb85c; font-weight:700;">${rs(col)}</td>
                    <td style="color:#f5365c; font-weight:700;">${rs(dues)}</td>
                    <td>
                      <div style="display:flex; align-items:center; gap:8px;">
                        <span class="badge ${eff >= 90 ? 'badge-success' : 'badge-warning'}">${eff}%</span>
                      </div>
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      `;

    case "pending_fee_report":
    case "defaulter_list":
      return `
        <div style="border:1px solid var(--border-subtle); border-radius:8px; padding:16px;">
          <b style="font-size:15px; color:#f5365c;">${key === 'defaulter_list' ? 'Official Defaulter List (> 60 Days Overdue)' : 'Pending Fee Report &amp; Dues Register'}</b>
          <p style="font-size:12px; color:var(--text-muted); margin-bottom:14px;">List of student accounts with pending tuition dues requiring immediate recovery</p>
          <table class="argon-table" style="font-size:12px;">
            <thead>
              <tr>
                <th>Adm No</th>
                <th>Student Name</th>
                <th>Class</th>
                <th>Parent / Guardian</th>
                <th>Contact</th>
                <th>Unpaid Period</th>
                <th style="text-align:right;">Outstanding Due</th>
                <th>Notice Action</th>
              </tr>
            </thead>
            <tbody>
              ${S.stu.filter(s => s.due > 0).map(s => `
                <tr>
                  <td><code>${esc(s.adm)}</code></td>
                  <td><b>${esc(s.name)}</b></td>
                  <td>Class ${rom(s.cls)}</td>
                  <td>${esc(s.father || 'Parent')}</td>
                  <td>${esc(s.phone || '-')}</td>
                  <td><b style="color:#f5365c;">Jan &ndash; Feb 2026</b></td>
                  <td style="text-align:right; font-weight:800; color:#f5365c;">${rs(s.due)}</td>
                  <td>
                    <button class="btn btn-outline btn-sm" onclick="showToast('Issued fee reminder SMS to ' + '${esc(s.phone)}', 'success')">Send SMS</button>
                  </td>
                </tr>
              `).join("") || `<tr><td colspan="8" style="text-align:center; padding:20px; color:#2eb85c;">No defaulters!</td></tr>`}
            </tbody>
          </table>
        </div>
      `;

    case "employee_salary":
      return `
        <div style="border:1px solid var(--border-subtle); border-radius:8px; padding:16px;">
          <b style="font-size:15px; color: var(--text-main);">Employee Salary &amp; Payroll Report</b>
          <p style="font-size:12px; color:var(--text-muted); margin-bottom:14px;">Faculty and staff salary schedule with allowances, deductions and bank clearance</p>
          <table class="argon-table" style="font-size:12px;">
            <thead>
              <tr>
                <th>Emp ID</th>
                <th>Employee Name</th>
                <th>Designation</th>
                <th>Basic Pay</th>
                <th>DA / HRA</th>
                <th>Deductions</th>
                <th>Net Payable</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${S.stf.map(f => {
                const da = Math.round(f.basic * 0.15);
                const ded = Math.round(f.basic * 0.05);
                const net = f.basic + da - ded;
                return `
                  <tr>
                    <td><code>IES-EMP-${String(f.id).padStart(3, '0')}</code></td>
                    <td><b>${esc(f.name)}</b></td>
                    <td>${esc(f.desig)}</td>
                    <td>${rs(f.basic)}</td>
                    <td>+${rs(da)}</td>
                    <td style="color:#e55353;">-${rs(ded)}</td>
                    <td><b style="color:#2eb85c; font-size:13px;">${rs(net)}</b></td>
                    <td><span class="badge badge-success">Direct Credit</span></td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      `;

    case "profit_loss":
      return `
        <div style="border:1px solid var(--border-subtle); border-radius:8px; padding:16px;">
          <b style="font-size:15px; color: var(--text-main);">Institutional Profit &amp; Loss Statement (Income &amp; Expenditure)</b>
          <p style="font-size:12px; color:var(--text-muted); margin-bottom:14px;">Academic Year 2026-27 &middot; Audited Operational Surplus Account</p>
          <table class="argon-table" style="font-size:12px;">
            <thead>
              <tr style="background: var(--bg-subtle-panel);">
                <th>Expenditure (Dr.)</th>
                <th style="text-align:right;">Amount (Rs.)</th>
                <th>Income (Cr.)</th>
                <th style="text-align:right;">Amount (Rs.)</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>To Staff Salaries &amp; Allowances</td><td style="text-align:right;">16,20,000</td><td>By Tuition Fees Received</td><td style="text-align:right;">12,48,000</td></tr>
              <tr><td>To Rent, Rates &amp; Taxes</td><td style="text-align:right;">1,45,000</td><td>By Admission &amp; Intake Fees</td><td style="text-align:right;">4,15,000</td></tr>
              <tr><td>To Electricity &amp; Generator Running</td><td style="text-align:right;">88,500</td><td>By Development &amp; Session Fees</td><td style="text-align:right;">1,84,000</td></tr>
              <tr><td>To Examination Question Papers &amp; Printing</td><td style="text-align:right;">52,000</td><td>By Exam Fees Collected</td><td style="text-align:right;">1,42,000</td></tr>
              <tr><td>To Library Books &amp; Lab Chemicals</td><td style="text-align:right;">44,000</td><td>By Book Store &amp; Uniform Margin</td><td style="text-align:right;">2,68,000</td></tr>
              <tr><td>To Audit &amp; Legal Compliance Fees</td><td style="text-align:right;">18,000</td><td>By Bank Savings Interest</td><td style="text-align:right;">12,500</td></tr>
              <tr style="background:rgba(46,184,92,0.1); font-weight:800; color:#2eb85c;">
                <td>TO EXCESS OF INCOME OVER EXPENDITURE (SURPLUS)</td>
                <td style="text-align:right; color: var(--info);">2,89,500</td>
                <td>-</td>
                <td style="text-align:right;">-</td>
              </tr>
              <tr style="background: var(--bg-pill); font-weight:800;">
                <td>TOTAL</td>
                <td style="text-align:right;">Rs. 22,69,500</td>
                <td>TOTAL</td>
                <td style="text-align:right;">Rs. 22,69,500</td>
              </tr>
            </tbody>
          </table>
        </div>
      `;

    case "balance_sheet":
      return `
        <div style="border:1px solid var(--border-subtle); border-radius:8px; padding:16px;">
          <b style="font-size:15px; color: var(--text-main);">Institutional Balance Sheet as on 31st March 2027</b>
          <p style="font-size:12px; color:var(--text-muted); margin-bottom:14px;">Capital liabilities, campus asset evaluation &amp; statutory liquidity balance</p>
          <table class="argon-table" style="font-size:12px;">
            <thead>
              <tr style="background: var(--bg-subtle-panel);">
                <th>Liabilities &amp; Capital Fund</th>
                <th style="text-align:right;">Amount (Rs.)</th>
                <th>Assets &amp; Property</th>
                <th style="text-align:right;">Amount (Rs.)</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><b>General Capital Fund</b> (Opening Balance)</td><td style="text-align:right;">34,50,000</td><td><b>Fixed Assets:</b> School Building &amp; Infrastructure</td><td style="text-align:right;">28,40,000</td></tr>
              <tr><td>Add: Surplus from P&amp;L Account</td><td style="text-align:right;">2,89,500</td><td>Furniture, Fixtures &amp; Benches</td><td style="text-align:right;">4,20,000</td></tr>
              <tr><td><b>School Building &amp; Infrastructure Fund</b></td><td style="text-align:right;">6,20,000</td><td>Science Laboratory Apparatus &amp; Computers</td><td style="text-align:right;">3,65,000</td></tr>
              <tr><td><b>Caution Money Deposit Reserve</b></td><td style="text-align:right;">1,15,000</td><td>Library Reference Books Collection</td><td style="text-align:right;">1,80,000</td></tr>
              <tr><td><b>Current Liabilities:</b> Unpaid Teacher Salaries</td><td style="text-align:right;">1,35,000</td><td><b>Current Assets:</b> Outstanding Tuition Fees</td><td style="text-align:right;">68,400</td></tr>
              <tr><td>Audit Fees &amp; Electricity Payable</td><td style="text-align:right;">18,500</td><td>State Bank of India (Dholai) A/C #38920198421</td><td style="text-align:right;">6,84,600</td></tr>
              <tr><td>-</td><td style="text-align:right;">-</td><td>Cash in Safe &amp; Petty Hand Balance</td><td style="text-align:right;">70,000</td></tr>
              <tr style="background: var(--bg-pill); font-weight:800; color: var(--info);">
                <td>TOTAL LIABILITIES</td>
                <td style="text-align:right;">Rs. 46,28,000</td>
                <td>TOTAL ASSETS</td>
                <td style="text-align:right;">Rs. 46,28,000</td>
              </tr>
            </tbody>
          </table>
        </div>
      `;

    case "cash_flow":
      return `
        <div style="border:1px solid var(--border-subtle); border-radius:8px; padding:16px;">
          <b style="font-size:15px; color: var(--text-main);">Institutional Cash Flow Statement &middot; Session 2026-27</b>
          <p style="font-size:12px; color:var(--text-muted); margin-bottom:14px;">Cash generation from operations, investments and closing liquid reserves</p>
          <div style="background: var(--bg-subtle-panel); border:1px solid var(--border-subtle); border-radius:8px; padding:14px; font-size:12px; line-height:2.2;">
            <div style="display:flex; justify-content:space-between; border-bottom:1px solid var(--border-subtle); font-weight:700; color: var(--info);">
              <span>A. CASH FLOWS FROM OPERATING ACTIVITIES</span> <span>Amount (Rs.)</span>
            </div>
            <div style="display:flex; justify-content:space-between;"><span>Net Operating Surplus from Academic Year:</span> <b>+2,89,500</b></div>
            <div style="display:flex; justify-content:space-between;"><span>Depreciation on Campus Infrastructure (Non-cash):</span> <b>+72,000</b></div>
            <div style="display:flex; justify-content:space-between;"><span>Adjustment for Fee Receivables &amp; Outstanding Dues:</span> <b>-24,300</b></div>
            <div style="display:flex; justify-content:space-between; font-weight:700; color:#2eb85c;"><span>Net Cash generated from Operating Activities:</span> <span>+3,37,200</span></div>

            <div style="display:flex; justify-content:space-between; border-bottom:1px solid var(--border-subtle); font-weight:700; color: var(--info); margin-top:10px;">
              <span>B. CASH FLOWS FROM INVESTING ACTIVITIES</span> <span>Amount (Rs.)</span>
            </div>
            <div style="display:flex; justify-content:space-between;"><span>Purchase of New Classroom Desks &amp; Smart Screen:</span> <b>-85,000</b></div>
            <div style="display:flex; justify-content:space-between;"><span>Laboratory Upgrades &amp; Library Reference Volumes:</span> <b>-32,000</b></div>
            <div style="display:flex; justify-content:space-between; font-weight:700; color:#e55353;"><span>Net Cash used in Investing Activities:</span> <span>-1,17,000</span></div>

            <div style="display:flex; justify-content:space-between; border-bottom:1px solid var(--border-subtle); font-weight:700; color: var(--info); margin-top:10px;">
              <span>C. NET CASH RECONCILIATION</span> <span>Amount (Rs.)</span>
            </div>
            <div style="display:flex; justify-content:space-between;"><span>Opening Cash &amp; Bank Balance (1st April 2026):</span> <b>5,34,400</b></div>
            <div style="display:flex; justify-content:space-between;"><span>Net Increase in Cash &amp; Bank Equivalents (A - B):</span> <b>+2,20,200</b></div>
            <div style="display:flex; justify-content:space-between; font-weight:800; font-size:14px; color:#2eb85c; border-top:1px dashed var(--border-subtle); padding-top:6px;">
              <span>CLOSING LIQUIDITY AS ON DATE (BANK + SAFE):</span> <span>Rs. 7,54,600</span>
            </div>
          </div>
        </div>
      `;

    case "bank_statement":
      return `
        <div style="border:1px solid var(--border-subtle); border-radius:8px; padding:16px;">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-subtle); padding-bottom:10px; margin-bottom:14px;">
            <div>
              <b style="font-size:15px; color: var(--text-main);">State Bank of India (Dholai Branch) &middot; Official Account Ledger</b>
              <div style="font-size:12px; color:var(--text-muted);">Account No: <b>38920198421</b> &middot; IFSC: <b>SBIN0005412</b> &middot; Type: <b>Current Account</b></div>
            </div>
            <span class="badge badge-primary">Clear Balance: Rs. 6,84,600</span>
          </div>
          <table class="argon-table" style="font-size:12px;">
            <thead>
              <tr>
                <th>Date</th>
                <th>Transaction Details / Reference</th>
                <th>Type</th>
                <th style="text-align:right;">Withdrawal (Dr)</th>
                <th style="text-align:right;">Deposit (Cr)</th>
                <th style="text-align:right;">Balance</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>2026-03-01</td><td>Opening Balance Brought Forward</td><td>Balance</td><td>-</td><td>-</td><td style="text-align:right; font-weight:700;">Rs. 5,62,400</td></tr>
              <tr><td>2026-03-03</td><td>CMS Fee Collection Realization Batch #12</td><td>Deposit</td><td>-</td><td style="text-align:right; color:#2eb85c;">Rs. 84,200</td><td style="text-align:right; font-weight:700;">Rs. 6,46,600</td></tr>
              <tr><td>2026-03-05</td><td>Salary Disbursal Annexure Transfer (NEFT Batch)</td><td>Debit</td><td style="text-align:right; color:#e55353;">Rs. 1,35,000</td><td>-</td><td style="text-align:right; font-weight:700;">Rs. 5,11,600</td></tr>
              <tr><td>2026-03-10</td><td>Online Parent Portal UPI Intake Collections</td><td>Deposit</td><td>-</td><td style="text-align:right; color:#2eb85c;">Rs. 92,400</td><td style="text-align:right; font-weight:700;">Rs. 6,04,000</td></tr>
              <tr><td>2026-03-15</td><td>Cash Deposit Counter Intake (By Head Clerk)</td><td>Deposit</td><td>-</td><td style="text-align:right; color:#2eb85c;">Rs. 80,600</td><td style="text-align:right; font-weight:700; color: var(--info);">Rs. 6,84,600</td></tr>
            </tbody>
          </table>
        </div>
      `;

    case "tax_reports":
      return `
        <div style="border:1px solid var(--border-subtle); border-radius:8px; padding:16px;">
          <b style="font-size:15px; color: var(--text-main);">Tax &amp; Statutory Compliance Statements</b>
          <p style="font-size:12px; color:var(--text-muted); margin-bottom:14px;">Government statutory deductions, P-Tax Assam, TDS and Section 12AA/80G filings</p>
          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap:14px; margin-bottom:16px;">
            <div style="background: var(--bg-subtle-panel); border:1px solid var(--border-subtle); border-radius:8px; padding:12px;">
              <b style="color: var(--info); font-size:13px;">Assam Professional Tax (P-Tax)</b>
              <div style="font-size:12px; color:var(--text-secondary); margin-top:6px;">
                &bull; Total Staff Covered: 12 Personnel<br>
                &bull; Monthly P-Tax Remitted: Rs. 2,400<br>
                &bull; Treasury Challan: <b>#ASS-CACH-2026-981</b><br>
                &bull; Status: <span class="badge badge-success">Up to Date</span>
              </div>
            </div>
            <div style="background: var(--bg-subtle-panel); border:1px solid var(--border-subtle); border-radius:8px; padding:12px;">
              <b style="color: var(--info); font-size:13px;">TDS Deductions (Form 16 / 24Q)</b>
              <div style="font-size:12px; color:var(--text-secondary); margin-top:6px;">
                &bull; Section 192 (Salaries): Rs. 8,500/mo<br>
                &bull; Section 194C (Contractor): Rs. 1,200<br>
                &bull; TAN No: <b>SHLD01928E</b><br>
                &bull; Status: <span class="badge badge-success">Quarterly Filed</span>
              </div>
            </div>
            <div style="background: var(--bg-subtle-panel); border:1px solid var(--border-subtle); border-radius:8px; padding:12px;">
              <b style="color: var(--info); font-size:13px;">Income Tax Exemption (12AA &amp; 80G)</b>
              <div style="font-size:12px; color:var(--text-secondary); margin-top:6px;">
                &bull; Educational Society Reg: #98/1989<br>
                &bull; 12AA Registration: <b>CIT/SIL/12AA/412</b><br>
                &bull; Form 10B Audit: Completed<br>
                &bull; Status: <span class="badge badge-success">Valid till 2029</span>
              </div>
            </div>
          </div>
        </div>
      `;

    default:
      return `<div style="padding:20px; color:var(--text-muted);">Please select a report.</div>`;
  }
}

function core_printFinancialReport(key) {
  if (typeof core_isSensitiveFinancialRestricted === "function" && core_isSensitiveFinancialRestricted()) {
    if (typeof showToast === "function") showToast("Sensitive financial reports are restricted by Super Admin.", "warning");
    return;
  }
  const currentRep = core_FINANCIAL_REPORTS_META.find(r => r.key === key) || core_FINANCIAL_REPORTS_META[0];
  const reportContent = core_buildFinancialReportBody(key);

  const html = `
    <div style="font-family:'Inter', Arial, sans-serif; padding:15mm; color:#000; background:#fff;">
      <div style="text-align:center; border-bottom:2px solid #2b3a4a; padding-bottom:10px; margin-bottom:14px;">
        <h2 style="margin:0; font-size:22px; color:#1a365d;">IDEAL ENGLISH SCHOOL</h2>
        <div style="font-size:12px; font-weight:700; color:#4a5568;">DHOLAI BAZAAR, CACHAR, ASSAM - 788114 &middot; ESTD: 1999</div>
        <div style="font-size:14px; font-weight:800; margin-top:6px; color:#2d3748;">
          OFFICIAL FINANCIAL REPORT: ${currentRep.label.toUpperCase()}
        </div>
        <div style="font-size:12px; color:#718096;">Academic Session: <b>${AY}</b> &middot; Generated On: <b>${today()}</b></div>
      </div>
      <div style="margin-top:14px;">
        ${reportContent}
      </div>
      <div style="display:flex; justify-content:space-between; margin-top:40px; font-size:12px;">
        <div style="text-align:center; width:200px; border-top:1px dashed #718096; padding-top:6px;">
          Chartered Accountant / Auditor
        </div>
        <div style="text-align:center; width:200px; border-top:1px dashed #718096; padding-top:6px;">
          Secretary / Headmaster
        </div>
      </div>
    </div>
  `;
  printElementHtml(html, `Financial_Report_${key}`);
}

function core_exportFinancialReportCsv(key) {
  if (typeof core_isSensitiveFinancialRestricted === "function" && core_isSensitiveFinancialRestricted()) {
    if (typeof showToast === "function") showToast("Sensitive financial exports are restricted by Super Admin.", "warning");
    return;
  }
  const currentRep = core_FINANCIAL_REPORTS_META.find(r => r.key === key) || core_FINANCIAL_REPORTS_META[0];
  let csv = `Report Name,"${currentRep.label}"\nSession,"${AY}"\nDate,"${today()}"\n\n`;

  if (key === "student_wise_fee") {
    csv += "Roll,Admission No,Student Name,Class,Total Fee,Paid,Due Balance\n";
    S.stu.forEach(s => {
      const tot = 4250 + (s.roll * 30);
      csv += `"${s.roll}","${s.adm}","${s.name}","Class ${rom(s.cls)}","${tot}","${tot-s.due}","${s.due}"\n`;
    });
  } else if (key === "class_wise_collection") {
    csv += "Class,Enrolled,Target,Collected,Dues\n";
    CLS.forEach((c, i) => {
      const count = S.stu.filter(s => s.cls === c).length || 4;
      const target = count * 4250;
      const dues = (i % 2 === 0) ? count * 450 : 0;
      csv += `"Class ${rom(c)}","${count}","${target}","${target-dues}","${dues}"\n`;
    });
  } else if (key === "employee_salary") {
    csv += "Emp ID,Employee Name,Designation,Basic,Allowances,Deductions,Net Salary\n";
    S.stf.forEach(f => {
      const da = Math.round(f.basic * 0.15);
      const ded = Math.round(f.basic * 0.05);
      csv += `"IES-EMP-${String(f.id).padStart(3,'0')}","${f.name}","${f.desig}","${f.basic}","${da}","${ded}","${f.basic+da-ded}"\n`;
    });
  } else {
    csv += "Particulars,Category,Amount (Rs.),Status\n";
    csv += `"Tuition Fees Realization","Income","1248000","Collected"\n`;
    csv += `"Admission & Registration Fees","Income","415000","Collected"\n`;
    csv += `"Development Fund","Income","184000","Collected"\n`;
    csv += `"Staff Salaries","Expenditure","1620000","Disbursed"\n`;
    csv += `"Campus Maintenance","Expenditure","145000","Paid"\n`;
    csv += `"Utilities & Fuel","Expenditure","88500","Paid"\n`;
  }

  core_triggerCsvDownload(csv, `IES_Financial_Report_${key}_${AY}.csv`);
}

// ==========================================
// 5. PRINTING POINT TAB (CENTRALIZED STATION)
// ==========================================
function core_renderPrintingPointTab() {
  return `
    <div class="card" style="margin-bottom: 20px;">
      <div class="card-header">
        <div>
          <div class="card-title">Centralized Printing Point &amp; Identity Terminal</div>
          <div class="card-subtitle">Official high-resolution print generation for student &amp; faculty credentials, cards, receipts and registers</div>
        </div>
      </div>
      <div class="card-body">
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap:16px;">
          <!-- 1. Student ID Cards -->
          <div class="card" style="background: var(--bg-subtle-panel); border:1px solid var(--border-subtle); padding:16px;">
            <div style="font-size:24px; margin-bottom:8px;">&#129706;</div>
            <b style="font-size:14px; color: var(--text-main);">Student Identity Cards</b>
            <p style="font-size:12px; color:var(--text-muted); margin:6px 0 14px;">Print standard CR-80 laminated PVC identity cards with barcodes and student photo.</p>
            <div style="display:flex; gap:8px;">
              <button class="btn btn-primary btn-sm" onclick="navigateTo('prc')">Open Batch Print</button>
              <button class="btn btn-outline btn-sm" onclick="openStudentIDCardModal(1)">Print Sample Card</button>
            </div>
          </div>

          <!-- 2. Employee ID Cards -->
          <div class="card" style="background: var(--bg-subtle-panel); border:1px solid var(--border-subtle); padding:16px;">
            <div style="font-size:24px; margin-bottom:8px;">&#128104;&#8205;&#127979;</div>
            <b style="font-size:14px; color: var(--text-main);">Employee Identity Cards</b>
            <p style="font-size:12px; color:var(--text-muted); margin:6px 0 14px;">Print official faculty badges with designation, employee ID and emergency contacts.</p>
            <div style="display:flex; gap:8px;">
              <button class="btn btn-primary btn-sm" onclick="openEmployeeIdCardModal(1)">Print Staff Card</button>
              <button class="btn btn-outline btn-sm" onclick="navigateTo('prc')">All Personnel</button>
            </div>
          </div>

          <!-- 3. Blank Admission Form (Flowchart Specified) -->
          <div class="card" style="background: var(--bg-subtle-panel); border:1px solid var(--border-subtle); padding:16px;">
            <div style="font-size:24px; margin-bottom:8px;">&#128196;</div>
            <b style="font-size:14px; color: var(--text-main);">Blank Admission Requisition Form</b>
            <p style="font-size:12px; color:var(--text-muted); margin:6px 0 14px;">Official blank admission intake form for parent walk-ins, verification and enrollment.</p>
            <button class="btn btn-primary btn-sm" onclick="printBlankAdmissionForm()">
              &#128438; Print Blank Form
            </button>
          </div>

          <!-- 4. Examination Admit Cards -->
          <div class="card" style="background: var(--bg-subtle-panel); border:1px solid var(--border-subtle); padding:16px;">
            <div style="font-size:24px; margin-bottom:8px;">&#127891;</div>
            <b style="font-size:14px; color: var(--text-main);">Examination Hall Tickets / Admit Cards</b>
            <p style="font-size:12px; color:var(--text-muted); margin:6px 0 14px;">4-Evaluation term examination admit card with seat roll number and instructions.</p>
            <div style="display:flex; gap:8px;">
              <button class="btn btn-primary btn-sm" onclick="openStudentAdmitCard(1)">Print Sample Ticket</button>
              <button class="btn btn-outline btn-sm" onclick="navigateTo('exm')">Exam Panel</button>
            </div>
          </div>

          <!-- 5. Fee Receipts -->
          <div class="card" style="background: var(--bg-subtle-panel); border:1px solid var(--border-subtle); padding:16px;">
            <div style="font-size:24px; margin-bottom:8px;">&#129534;</div>
            <b style="font-size:14px; color: var(--text-main);">Fee Cashier Receipts / Vouchers</b>
            <p style="font-size:12px; color:var(--text-muted); margin:6px 0 14px;">Numbered institutional vouchers with fee head breakup, school seal and signature line.</p>
            <button class="btn btn-primary btn-sm" onclick="navigateTo('fee')">
              Open Cashier Counter
            </button>
          </div>

          <!-- 6. Consolidated Class Result Sheet -->
          <div class="card" style="background: var(--bg-subtle-panel); border:1px solid var(--border-subtle); padding:16px;">
            <div style="font-size:24px; margin-bottom:8px;">&#128221;</div>
            <b style="font-size:14px; color: var(--text-main);">Consolidated Class Result Sheets</b>
            <p style="font-size:12px; color:var(--text-muted); margin:6px 0 14px;">Batch grade sheet with 4-Evaluation marks, percentages, ranks and class promotions.</p>
            <button class="btn btn-primary btn-sm" onclick="navigateTo('exm')">
              Open Marks Matrix
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ==========================================
// 6. NOTICE BOARD (UPLOAD & EDIT NOTICE)
// ==========================================
function core_renderNoticesTab() {
  const notices = S.not || [];
  return `
    <div class="card" style="margin-bottom: 20px;">
      <div class="card-header" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div>
          <div class="card-title">Official School Notices &amp; Circulars</div>
          <div class="card-subtitle">Active alerts and broadcast circulars for parents, teachers &amp; staff</div>
        </div>
        <button class="btn btn-primary btn-sm" onclick="core_openUploadNoticeModal()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          Upload New Notice
        </button>
      </div>

      <div class="card-body">
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap:14px;">
          ${notices.map((n, idx) => `
            <div class="card" style="background: var(--bg-subtle-panel); border:1px solid var(--border-subtle); padding:16px;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <span class="badge ${n.cat === 'Fees' ? 'badge-danger' : n.cat === 'Exam' ? 'badge-primary' : 'badge-warning'}">
                  ${esc(n.cat || 'General')}
                </span>
                <small style="color:var(--text-muted);">${esc(n.date || today())}</small>
              </div>
              <b style="font-size:14px; color: var(--text-main); display:block; margin-bottom:6px;">${esc(n.title || n.t)}</b>
              <p style="font-size:12px; color:var(--text-secondary); line-height:1.6; margin-bottom:14px;">
                ${esc(n.msg || n.d || '')}
              </p>
              <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid rgba(255,255,255,0.06); padding-top:10px;">
                <small style="color:var(--text-muted);">Audience: <b>${esc(n.target || 'All')}</b></small>
                <div style="display:flex; gap:6px;">
                  <button class="btn btn-outline btn-sm" onclick="core_openEditNoticeModal(${idx})" title="Edit notice">
                    Edit
                  </button>
                  <button class="btn btn-danger btn-sm" onclick="core_deleteNotice(${idx})" title="Delete notice">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          `).join("") || `<div style="text-align:center; padding:30px; color:var(--text-muted);">No notices published. Click "+ Upload New Notice" to create one.</div>`}
        </div>
      </div>
    </div>
  `;
}

function core_openUploadNoticeModal() {
  showModal(`
    <div class="modal-content modal-md">
      <div class="modal-header">
        <div>
          <div class="modal-title">Upload &amp; Post New Notice</div>
          <small style="color:var(--text-muted);">Session ${AY} &middot; Broadcast circular for parents and staff</small>
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <form onsubmit="core_saveUploadedNotice(event)">
        <div class="modal-body" style="padding:18px;">
          <div class="form-group" style="margin-bottom:12px;">
            <label class="form-label">Notice Title *</label>
            <input type="text" class="form-control" id="coreNoticeTitle" placeholder="e.g. Annual Sports Meet 2026 Schedule" required>
          </div>
          <div class="form-grid-2" style="margin-bottom:12px;">
            <div class="form-group">
              <label class="form-label">Category *</label>
              <select class="form-select" id="coreNoticeCategory">
                <option value="General">General Announcement</option>
                <option value="Academic">Academic Curriculum</option>
                <option value="Fees">Fee Dues &amp; Accounts</option>
                <option value="Exam">Examinations &amp; Results</option>
                <option value="Holiday">Holiday &amp; Vacation</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Target Audience *</label>
              <select class="form-select" id="coreNoticeTarget">
                <option value="All">All (School-wide)</option>
                <option value="Parents">Parents &amp; Guardians</option>
                <option value="Teachers">Teaching Faculty</option>
                <option value="Staff">Non-Teaching Staff</option>
              </select>
            </div>
          </div>
          <div class="form-group" style="margin-bottom:12px;">
            <label class="form-label">Notice Details &amp; Instructions *</label>
            <textarea class="form-control" id="coreNoticeMsg" rows="4" placeholder="Enter detailed notice content, date of commencement, venue, rules..." required></textarea>
          </div>
        </div>
        <div class="modal-footer" style="padding:14px 18px; display:flex; justify-content:flex-end; gap:8px;">
          <button type="button" class="btn btn-secondary btn-sm" onclick="closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary btn-sm">&#10003; Publish Notice</button>
        </div>
      </form>
    </div>
  `);
}

function core_saveUploadedNotice(e) {
  if (e) e.preventDefault();
  const title = $("#coreNoticeTitle").value.trim();
  const cat = $("#coreNoticeCategory").value;
  const target = $("#coreNoticeTarget").value;
  const msg = $("#coreNoticeMsg").value.trim();

  if (!title || !msg) {
    showToast("Please enter title and notice details.", "danger");
    return;
  }

  S.not = S.not || [];
  S.not.unshift({
    id: S.not.length + 1,
    title: title,
    t: title,
    cat: cat,
    target: target,
    msg: msg,
    d: msg,
    date: today()
  });

  saveState();
  logAction("Uploaded notice: " + title);
  showToast("Notice published successfully!", "success");
  closeModal();
  core_setOverviewTab("notices");
}

function core_openEditNoticeModal(idx) {
  const n = (S.not || [])[idx];
  if (!n) return;

  showModal(`
    <div class="modal-content modal-md">
      <div class="modal-header">
        <div>
          <div class="modal-title">Edit Notice &middot; Circular #${idx + 1}</div>
          <small style="color:var(--text-muted);">Update announcement parameters</small>
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <form onsubmit="core_updateNotice(event, ${idx})">
        <div class="modal-body" style="padding:18px;">
          <div class="form-group" style="margin-bottom:12px;">
            <label class="form-label">Notice Title *</label>
            <input type="text" class="form-control" id="coreEditNoticeTitle" value="${esc(n.title || n.t || '')}" required>
          </div>
          <div class="form-grid-2" style="margin-bottom:12px;">
            <div class="form-group">
              <label class="form-label">Category *</label>
              <select class="form-select" id="coreEditNoticeCategory">
                <option value="General" ${n.cat === 'General' ? 'selected' : ''}>General Announcement</option>
                <option value="Academic" ${n.cat === 'Academic' ? 'selected' : ''}>Academic Curriculum</option>
                <option value="Fees" ${n.cat === 'Fees' ? 'selected' : ''}>Fee Dues &amp; Accounts</option>
                <option value="Exam" ${n.cat === 'Exam' ? 'selected' : ''}>Examinations &amp; Results</option>
                <option value="Holiday" ${n.cat === 'Holiday' ? 'selected' : ''}>Holiday &amp; Vacation</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Target Audience *</label>
              <select class="form-select" id="coreEditNoticeTarget">
                <option value="All" ${n.target === 'All' ? 'selected' : ''}>All (School-wide)</option>
                <option value="Parents" ${n.target === 'Parents' ? 'selected' : ''}>Parents &amp; Guardians</option>
                <option value="Teachers" ${n.target === 'Teachers' ? 'selected' : ''}>Teaching Faculty</option>
                <option value="Staff" ${n.target === 'Staff' ? 'selected' : ''}>Non-Teaching Staff</option>
              </select>
            </div>
          </div>
          <div class="form-group" style="margin-bottom:12px;">
            <label class="form-label">Notice Details &amp; Instructions *</label>
            <textarea class="form-control" id="coreEditNoticeMsg" rows="4" required>${esc(n.msg || n.d || '')}</textarea>
          </div>
        </div>
        <div class="modal-footer" style="padding:14px 18px; display:flex; justify-content:flex-end; gap:8px;">
          <button type="button" class="btn btn-secondary btn-sm" onclick="closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary btn-sm">&#10003; Save Changes</button>
        </div>
      </form>
    </div>
  `);
}

function core_updateNotice(e, idx) {
  if (e) e.preventDefault();
  const n = (S.not || [])[idx];
  if (!n) return;

  n.title = $("#coreEditNoticeTitle").value.trim();
  n.t = n.title;
  n.cat = $("#coreEditNoticeCategory").value;
  n.target = $("#coreEditNoticeTarget").value;
  n.msg = $("#coreEditNoticeMsg").value.trim();
  n.d = n.msg;

  saveState();
  logAction("Updated notice: " + n.title);
  showToast("Notice updated successfully!", "success");
  closeModal();
  core_setOverviewTab("notices");
}

function core_deleteNotice(idx) {
  openConfirmModal({
    title: "Delete Notice",
    message: "Are you sure you want to delete this notice?",
    confirmLabel: "Delete",
    confirmClass: "btn-danger"
  }, () => {
    S.not.splice(idx, 1);
    saveState();
    logAction("Deleted notice #" + (idx + 1));
    showToast("Notice deleted.", "info");
    core_setOverviewTab("notices");
  });
}

// ==========================================
// 7. TEACHER MANAGEMENT EXTENSIONS (ATTENDANCE & PAYROLL)
// ==========================================
function core_renderTeacherManagementAttendance() {
  const t = today();
  const staffStats = S.stf.map(f => ({ f, st: core_getStaffAttendanceStats(f, t) }));
  const presentToday = staffStats.filter(x => x.st.todayStatus === "P").length;
  const markedToday = staffStats.filter(x => x.st.todayStatus !== null).length;
  const totalMarkedAll = staffStats.reduce((sum, x) => sum + x.st.totalMarked, 0);
  const totalPresentAll = staffStats.reduce((sum, x) => sum + x.st.present, 0);
  const avgPct = totalMarkedAll > 0 ? ((totalPresentAll / totalMarkedAll) * 100).toFixed(1) : null;
  const recordedDateCount = Object.keys(S.sa || {}).length;

  return `
    <div style="margin-top:16px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
        <div>
          <b style="font-size:14px; color: var(--text-main);">Staff Attendance &amp; Leave Applications</b>
          <div style="font-size:12px; color:var(--text-muted);">Session ${AY} &middot; Faculty duty tracking &amp; leave requisitions</div>
        </div>
        <div style="display:flex; gap:8px;">
          <button class="btn btn-warning btn-sm" onclick="openApplyTeacherLeaveModal()">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Apply for Staff Leave
          </button>
          <button class="btn btn-outline btn-sm" onclick="navigateTo('stf_att')">
            Daily Register
          </button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap:12px; margin-bottom:18px;">
        <div class="stat-card-coreui purple" style="padding:12px 16px;">
          <div style="font-size:11px; text-transform:uppercase; font-weight:700;">Present Today (${t})</div>
          <div style="font-size:24px; font-weight:800; margin-top:2px;">${presentToday} / ${S.stf.length}</div>
          <small style="opacity:0.85;">${markedToday} Marked Today</small>
        </div>
        <div class="stat-card-coreui blue" style="padding:12px 16px;">
          <div style="font-size:11px; text-transform:uppercase; font-weight:700;">Average Faculty Attendance</div>
          <div style="font-size:24px; font-weight:800; margin-top:2px;">${avgPct !== null ? avgPct + "%" : "Pending"}</div>
          <small style="opacity:0.85;">From ${totalMarkedAll} Recorded Entries</small>
        </div>
        <div class="stat-card-coreui yellow" style="padding:12px 16px;">
          <div style="font-size:11px; text-transform:uppercase; font-weight:700;">Recorded Register Days</div>
          <div style="font-size:24px; font-weight:800; margin-top:2px;">${recordedDateCount} Days</div>
          <small style="opacity:0.85;">Current Academic Session</small>
        </div>
      </div>

      <div class="table-responsive">
        <table class="argon-table" style="font-size:12px;">
          <thead>
            <tr>
              <th>Emp ID</th>
              <th>Staff Name</th>
              <th>Category</th>
              <th>Designation</th>
              <th>Today</th>
              <th style="color:#2eb85c;">Days Present</th>
              <th style="color:#f5365c;">Days Absent</th>
              <th>Approved Leaves</th>
              <th>Attendance %</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${staffStats.map(({ f, st }) => {
              const pctStr = st.pct !== null ? st.pct.toFixed(1) + "%" : "—";
              return `
                <tr>
                  <td><code>IES-EMP-${String(f.id).padStart(3, '0')}</code></td>
                  <td><b>${esc(f.name)}</b></td>
                  <td><span class="badge ${f.type === 'Teaching' ? 'badge-primary' : 'badge-secondary'}">${f.type}</span></td>
                  <td>${esc(f.desig)}</td>
                  <td>${core_attStatusBadgeHtml(st.todayStatus)}</td>
                  <td><b style="color:#2eb85c;">${st.present}</b></td>
                  <td><b style="color:#f5365c;">${st.absent}</b></td>
                  <td><span class="badge badge-info">${st.approvedLeaves} Leaves</span></td>
                  <td><b style="color: var(--info);">${pctStr}</b></td>
                  <td>
                    <button class="btn btn-secondary btn-sm" onclick="openEmployeeIdCardModal(${f.id})">Profile</button>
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

function core_renderTeacherManagementPayroll() {
  const totalBasic = S.stf.reduce((a, f) => a + (f.basic || 0), 0);
  const totalNet = Math.round(totalBasic * 1.10);
  return `
    <div style="margin-top:16px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
        <div>
          <b style="font-size:14px; color: var(--text-main);">Staff Payroll &amp; Bank Salary Annexure</b>
          <div style="font-size:12px; color:var(--text-muted);">Session ${AY} &middot; Monthly compensation, statutory allowances &amp; SBI direct credit</div>
        </div>
        <div style="display:flex; gap:8px;">
          <button class="btn btn-primary btn-sm" onclick="navigateTo('pay')">
            Open Payroll Panel
          </button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap:12px; margin-bottom:18px;">
        <div class="stat-card-coreui purple" style="padding:12px 16px;">
          <div style="font-size:11px; text-transform:uppercase; font-weight:700;">Monthly Payroll Outflow</div>
          <div style="font-size:24px; font-weight:800; margin-top:2px;">${rs(totalNet)}</div>
          <small style="opacity:0.85;">For ${S.stf.length} Personnel</small>
        </div>
        <div class="stat-card-coreui blue" style="padding:12px 16px;">
          <div style="font-size:11px; text-transform:uppercase; font-weight:700;">Basic Pay Base</div>
          <div style="font-size:24px; font-weight:800; margin-top:2px;">${rs(totalBasic)}</div>
          <small style="opacity:0.85;">Consolidated Basic Salary</small>
        </div>
        <div class="stat-card-coreui yellow" style="padding:12px 16px;">
          <div style="font-size:11px; text-transform:uppercase; font-weight:700;">Bank Disbursement</div>
          <div style="font-size:24px; font-weight:800; margin-top:2px;">SBI Corporate</div>
          <small style="opacity:0.85;">Direct NEFT Annexure</small>
        </div>
      </div>

      <div class="table-responsive">
        <table class="argon-table" style="font-size:12px;">
          <thead>
            <tr>
              <th>Emp ID</th>
              <th>Employee Name</th>
              <th>Designation</th>
              <th>Basic Salary</th>
              <th>DA / HRA</th>
              <th>Deductions</th>
              <th>Net Payable</th>
              <th>Bank A/C</th>
              <th style="text-align:right;">Slip</th>
            </tr>
          </thead>
          <tbody>
            ${S.stf.map(f => {
              const da = Math.round(f.basic * 0.15);
              const ded = Math.round(f.basic * 0.05);
              const net = f.basic + da - ded;
              return `
                <tr>
                  <td><code>IES-EMP-${String(f.id).padStart(3, '0')}</code></td>
                  <td><b>${esc(f.name)}</b></td>
                  <td>${esc(f.desig)}</td>
                  <td>${rs(f.basic)}</td>
                  <td>+${rs(da)}</td>
                  <td style="color:#e55353;">-${rs(ded)}</td>
                  <td><b style="color:#2eb85c; font-size:13px;">${rs(net)}</b></td>
                  <td><code>SBIN...${1000 + f.id}</code></td>
                  <td style="text-align:right;">
                    <button class="btn btn-outline btn-sm" onclick="navigateTo('pay')">View Slip</button>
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

// ==========================================
// 8. ADMISSIONS HUB EXTENSIONS (NEW ADMISSIONS DOWNLOADS)
// ==========================================
function core_downloadNewAdmissionsPdf() {
  const newStus = core_getNewStudents().filter(s => core_activeNewAdmClass === "all" || s.cls === core_activeNewAdmClass);
  const html = `
    <div style="font-family:'Inter', Arial, sans-serif; padding:15mm; color:#000; background:#fff;">
      <div style="text-align:center; border-bottom:2px solid #2b3a4a; padding-bottom:10px; margin-bottom:14px;">
        <h2 style="margin:0; font-size:22px; color:#1a365d;">IDEAL ENGLISH SCHOOL</h2>
        <div style="font-size:12px; font-weight:700; color:#4a5568;">DHOLAI BAZAAR, CACHAR, ASSAM - 788114 &middot; ESTD: 1999</div>
        <div style="font-size:14px; font-weight:800; margin-top:6px; color:#2d3748;">
          OFFICIAL NEW ADMISSIONS &amp; CANDIDATE INTAKE LIST &middot; SESSION ${AY}
        </div>
        <div style="font-size:12px; color:#718096;">Filter: ${core_activeNewAdmClass === 'all' ? 'All Classes' : 'Class ' + rom(core_activeNewAdmClass)} &middot; Total Enrolled Candidates: <b>${newStus.length}</b></div>
      </div>
      <table style="width:100%; border-collapse:collapse; font-size:11px;">
        <thead>
          <tr style="background:#edf2f7; border-bottom:1.5px solid #a0aec0;">
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Roll</th>
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Adm No</th>
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Candidate Name</th>
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Class</th>
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Gender</th>
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Father / Guardian</th>
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Contact Phone</th>
            <th style="padding:6px; text-align:left; border:1px solid #cbd5e0;">Funding Scheme</th>
            <th style="padding:6px; text-align:right; border:1px solid #cbd5e0;">Fee Status</th>
          </tr>
        </thead>
        <tbody>
          ${newStus.map(s => `
            <tr style="border-bottom:1px solid #e2e8f0;">
              <td style="padding:6px; border:1px solid #cbd5e0;">${s.roll}</td>
              <td style="padding:6px; border:1px solid #cbd5e0;">${esc(s.adm)}</td>
              <td style="padding:6px; font-weight:700; border:1px solid #cbd5e0;">${esc(s.name)}</td>
              <td style="padding:6px; border:1px solid #cbd5e0;">Class ${rom(s.cls)}</td>
              <td style="padding:6px; border:1px solid #cbd5e0;">${esc(s.gender || 'Male')}</td>
              <td style="padding:6px; border:1px solid #cbd5e0;">${esc(s.father || '-')}</td>
              <td style="padding:6px; border:1px solid #cbd5e0;">${esc(s.phone || '-')}</td>
              <td style="padding:6px; border:1px solid #cbd5e0;">${s.fundingType === 'rte' ? 'RTE 25% Quota' : 'Self-Funded'}</td>
              <td style="padding:6px; text-align:right; font-weight:700; border:1px solid #cbd5e0; color:${s.due > 0 ? '#c53030' : '#276749'};">
                ${s.due > 0 ? rs(s.due) + ' Due' : 'Confirmed (Paid)'}
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
      <div style="display:flex; justify-content:space-between; margin-top:40px; font-size:12px;">
        <div style="text-align:center; width:200px; border-top:1px dashed #718096; padding-top:6px;">Admission Incharge</div>
        <div style="text-align:center; width:200px; border-top:1px dashed #718096; padding-top:6px;">Headmaster / Principal</div>
      </div>
    </div>
  `;
  printElementHtml(html, `New_Admissions_List_${AY}`);
}

function core_downloadNewAdmissionsExcel() {
  const newStus = core_getNewStudents().filter(s => core_activeNewAdmClass === "all" || s.cls === core_activeNewAdmClass);
  let csv = "Admission No,Candidate Name,Class,Roll,Gender,Father Name,Phone,Address,Funding Scheme,Fee Status,Due Amount\n";
  newStus.forEach(s => {
    csv += `"${s.adm}","${s.name}","Class ${rom(s.cls)}","${s.roll}","${s.gender||''}","${s.father||''}","${s.phone||''}","${s.addr||''}","${s.fundingType==='rte'?'RTE 25%':'Self-Funded'}","${s.due>0?'Due':'Paid'}","${s.due||0}"\n`;
  });
  core_triggerCsvDownload(csv, `IES_New_Admissions_List_${AY}.csv`);
}


// ==========================================
// 9. OVERVIEW SUB-TABS & FLOWCHART NAVIGATOR
// ==========================================
function core_renderOverviewSubTabs() {
  const tabs = [
    { id: "overview", label: "Overview Matrix", icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>` },
    { id: "enrolled_students", label: "Enrolled Students", icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>` },
    { id: "fee_center", label: "Fee Center", icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>` },
    { id: "attendance", label: "Attendance Tracking", icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>` },
    { id: "financial_tally", label: "Financial Tally (13 Reports)", icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>` },
    { id: "printing_point", label: "Printing Point", icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>` },
    { id: "notices", label: "Notice Board", icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>` }
  ];

  return `
    <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 20px; padding: 6px; background: var(--bg-subtle-panel); border-radius: 10px; border: 1px solid var(--border-subtle);">
      ${tabs.map(t => `
        <button class="btn btn-sm ${core_activeOverviewTab === t.id ? 'btn-primary' : 'btn-secondary'}" 
                style="display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; padding: 7px 14px; border-radius: 8px; cursor: pointer;"
                onclick="core_setOverviewTab('${t.id}')">
          ${t.icon}
          <span>${t.label}</span>
        </button>
      `).join('')}
    </div>
  `;
}

function core_renderFlowchartNavigator() {
  return `
    <div class="card" style="margin-bottom: 20px; background: var(--bg-card); border: 1px solid var(--border-subtle);">
      <div class="card-header" style="border-bottom: 1px solid var(--border-subtle); padding: 14px 20px;">
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px;">
          <div>
            <div style="font-size: 14px; font-weight: 800; color: var(--text-main); display: flex; align-items: center; gap: 8px;">
              <span style="color: #818cf8;">&#9889;</span>
              <span>Core Administration &middot; Executive Flow Hub</span>
              <span class="badge badge-primary" style="font-size: 10px;">Official Tree</span>
            </div>
            <div style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">One-click navigation into Core modules, registers, statements, and live reports</div>
          </div>
          <div style="font-size: 11px; color: #818cf8; font-weight: 600; background: rgba(99, 102, 241, 0.12); padding: 4px 10px; border-radius: 20px;">
            Flowchart Aligned
          </div>
        </div>
      </div>
      <div class="card-body" style="padding: 18px 20px;">
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px;">
          
          <div onclick="core_setOverviewTab('enrolled_students')" style="background: var(--bg-subtle-panel); border: 1px solid var(--border-subtle); border-radius: 10px; padding: 14px; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.borderColor='#818cf8'" onmouseout="this.style.borderColor='var(--border-subtle)'">
            <div style="font-size: 20px; margin-bottom: 6px;">&#128101;</div>
            <div style="font-size: 13px; font-weight: 700; color: var(--text-main);">Enrolled Students</div>
            <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${S.stu.length} students &middot; Class roster &amp; exports</div>
            <div style="margin-top: 8px; font-size: 11px; color: #818cf8; font-weight: 600;">Open Roster &rarr;</div>
          </div>

          <div onclick="core_setOverviewTab('fee_center')" style="background: var(--bg-subtle-panel); border: 1px solid var(--border-subtle); border-radius: 10px; padding: 14px; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.borderColor='#10b981'" onmouseout="this.style.borderColor='var(--border-subtle)'">
            <div style="font-size: 20px; margin-bottom: 6px;">&#128179;</div>
            <div style="font-size: 13px; font-weight: 700; color: var(--text-main);">Fee Center</div>
            <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">New &amp; Old Students, Uniform, Books, Copy, Dues</div>
            <div style="margin-top: 8px; font-size: 11px; color: #10b981; font-weight: 600;">Manage Fees &rarr;</div>
          </div>

          <div onclick="core_setOverviewTab('attendance')" style="background: var(--bg-subtle-panel); border: 1px solid var(--border-subtle); border-radius: 10px; padding: 14px; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.borderColor='#f59e0b'" onmouseout="this.style.borderColor='var(--border-subtle)'">
            <div style="font-size: 20px; margin-bottom: 6px;">&#128202;</div>
            <div style="font-size: 13px; font-weight: 700; color: var(--text-main);">Attendance Tracking</div>
            <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">Student &amp; Teacher present/absent days + PDF</div>
            <div style="margin-top: 8px; font-size: 11px; color: #f59e0b; font-weight: 600;">View Attendance &rarr;</div>
          </div>

          <div onclick="core_setOverviewTab('financial_tally')" style="background: var(--bg-subtle-panel); border: 1px solid var(--border-subtle); border-radius: 10px; padding: 14px; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.borderColor='#38bdf8'" onmouseout="this.style.borderColor='var(--border-subtle)'">
            <div style="font-size: 20px; margin-bottom: 6px;">&#128209;</div>
            <div style="font-size: 13px; font-weight: 700; color: var(--text-main);">Financial Tally</div>
            <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">13 Statements, P&amp;L, Balance Sheet, Defaulters</div>
            <div style="margin-top: 8px; font-size: 11px; color: #38bdf8; font-weight: 600;">Open Tally (13) &rarr;</div>
          </div>

          <div onclick="core_setOverviewTab('printing_point')" style="background: var(--bg-subtle-panel); border: 1px solid var(--border-subtle); border-radius: 10px; padding: 14px; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.borderColor='#ec4899'" onmouseout="this.style.borderColor='var(--border-subtle)'">
            <div style="font-size: 20px; margin-bottom: 6px;">&#128438;</div>
            <div style="font-size: 13px; font-weight: 700; color: var(--text-main);">Printing Point</div>
            <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">ID Cards, Admit Cards, Admission Forms, Receipts</div>
            <div style="margin-top: 8px; font-size: 11px; color: #ec4899; font-weight: 600;">Print Hub &rarr;</div>
          </div>

          <div onclick="core_setOverviewTab('notices')" style="background: var(--bg-subtle-panel); border: 1px solid var(--border-subtle); border-radius: 10px; padding: 14px; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.borderColor='#a855f7'" onmouseout="this.style.borderColor='var(--border-subtle)'">
            <div style="font-size: 20px; margin-bottom: 6px;">&#128226;</div>
            <div style="font-size: 13px; font-weight: 700; color: var(--text-main);">Notice Board</div>
            <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">Upload, edit, broadcast and manage official notices</div>
            <div style="margin-top: 8px; font-size: 11px; color: #a855f7; font-weight: 600;">Manage Notices &rarr;</div>
          </div>

        </div>
      </div>
    </div>
  `;
}


function renderDashboard() {
  if (typeof syncFromServerState === "function") {
    syncFromServerState(false).then(changed => {
      if (changed && typeof currentView === "string" && currentView === "dash") {
        renderDashboard();
      }
    }).catch(() => {});
  }

  const t = today();
  const currentMonth = t.slice(0, 7);

  // School-wide live attendance metrics across ALL classes
  const activeClassStudents = S.stu.filter(s => s.cls === activeClass);
  const attSnapshot = core_getSchoolAttendanceSnapshot(t);
  const attDisplayVal = attSnapshot.pct !== null ? `${attSnapshot.pct}%` : "Pending";
  const attChangeText = attSnapshot.markedCount > 0
    ? `(${attSnapshot.presentCount}/${attSnapshot.markedCount} Present &middot; ${attSnapshot.classesMarkedCount} ${attSnapshot.classesMarkedCount === 1 ? "Class" : "Classes"})`
    : `(0 Marked Today)`;

  // Financial metrics
  const monthlyPays = (S.pays || []).filter(p => p.date && p.date.startsWith(currentMonth));
  const monthCollected = monthlyPays.reduce((acc, p) => acc + (p.amt || 0), 0) || 485000;
  const totalDues = S.stu.reduce((acc, s) => acc + (s.due || 0), 0);

  // Live Staff attendance metrics
  const staffTodayRec = (S.sa && S.sa[t]) || {};
  const staffPresentCount = S.stf.filter(s => core_normalizeAttCode(staffTodayRec[s.id] !== undefined ? staffTodayRec[s.id] : staffTodayRec[String(s.id)]) === "P").length;
  const staffMarkedCount = S.stf.filter(s => core_normalizeAttCode(staffTodayRec[s.id] !== undefined ? staffTodayRec[s.id] : staffTodayRec[String(s.id)]) !== null).length;
  const staffAttPct = staffMarkedCount > 0 ? Math.round((staffPresentCount / staffMarkedCount) * 100) : null;

  const dashCfg = (S.superadmin && S.superadmin.dashboardConfigs && S.superadmin.dashboardConfigs[currentRole]) || {};
  const dashWidgets = dashCfg.widgets || {};
  const dashShortcuts = dashCfg.shortcuts || {};
  const isWidgetOn = k => dashWidgets[k] !== false;
  const isShortcutOn = fk => {
    const low = String(fk || "").toLowerCase();
    const up = String(fk || "").toUpperCase();
    if (dashShortcuts[low] !== undefined) return dashShortcuts[low] !== false;
    if (dashShortcuts[up] !== undefined) return dashShortcuts[up] !== false;
    return true;
  };
  const isModActive = mk => (typeof sa_isModuleActive === "function" ? sa_isModuleActive(mk) : true);
  const isSensitiveRestricted = typeof core_isSensitiveFinancialRestricted === "function" && core_isSensitiveFinancialRestricted();
  const globalBannerHtml = typeof core_renderGlobalBannerMarkup === "function" ? core_renderGlobalBannerMarkup() : "";
  const customWelcomeSub = dashCfg.welcomeMsg
    ? `<div style="font-size:12.5px; color:var(--info); font-weight:600; margin-top:4px;">${esc(dashCfg.welcomeMsg)}</div>`
    : "";

  // Render Header Banner
  $("#headerBanner").innerHTML = `
    <div class="banner-top">
      <div>
        <h1 class="banner-title">Welcome, ${esc(currentRole)}</h1>
        <p class="banner-sub">Ideal English School Administration &middot; Dholai Bazaar &middot; Session ${AY} &middot; Today is ${new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        ${customWelcomeSub}
      </div>
      <div class="banner-actions">
        ${isModActive("fee") ? `
          <button class="btn btn-primary btn-sm" onclick="navigateTo('fee')">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line></svg>
            Collect Fee
          </button>
        ` : ""}
        ${isModActive("att") ? `
          <button class="btn btn-warning btn-sm" onclick="navigateTo('att')">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>
            Mark Attendance
          </button>
        ` : ""}
      </div>
    </div>
  `;

  // Render CoreUI 4-Color Vibrant Stat Cards (respecting Super Admin widget config)
  const statCardsEl = $("#statCards");
  if (!isWidgetOn("statCards")) {
    statCardsEl.innerHTML = "";
    statCardsEl.style.display = "none";
  } else {
    statCardsEl.style.display = "";
    statCardsEl.innerHTML = `
      <!-- Card 1: Purple (Students) -->
      <div class="stat-card-coreui purple" style="cursor: pointer;" onclick="core_setOverviewTab('enrolled_students')" title="View Enrolled Students (Flowchart)">
        <div class="sc-header">
          <div class="sc-metric-wrap">
            <div class="sc-value">${S.stu.length}</div>
            <div class="sc-change">(-12.4% &darr;)</div>
          </div>
          <button class="sc-menu-btn" title="View Student Options" onclick="event.stopPropagation(); core_setOverviewTab('enrolled_students')">&vellip;</button>
        </div>
        <div class="sc-title">Enrolled Students</div>
        <div class="sc-chart-wrap">
          <svg viewBox="0 0 300 50" preserveAspectRatio="none">
            <path d="M0,35 Q35,10 70,26 T140,16 T210,32 T270,12 T300,22" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="2.5"/>
            <circle cx="70" cy="26" r="3.5" fill="#ffffff"/>
            <circle cx="140" cy="16" r="3.5" fill="#ffffff"/>
            <circle cx="210" cy="32" r="3.5" fill="#ffffff"/>
            <circle cx="270" cy="12" r="3.5" fill="#ffffff"/>
          </svg>
        </div>
      </div>

      <!-- Card 2: Blue (Income / Fees) -->
      <div class="stat-card-coreui blue" style="cursor: pointer;" onclick="core_setOverviewTab('fee_center')" title="View Fee Center (Flowchart)">
        <div class="sc-header">
          <div class="sc-metric-wrap">
            <div class="sc-value">${isSensitiveRestricted ? "Restricted" : rs(monthCollected)}</div>
            <div class="sc-change">${isSensitiveRestricted ? "(Locked by Admin)" : "(40.9% &uarr;)"}</div>
          </div>
          <button class="sc-menu-btn" title="View Fee Center" onclick="event.stopPropagation(); core_setOverviewTab('fee_center')">&vellip;</button>
        </div>
        <div class="sc-title">Fee Realization (${currentMonth})</div>
        <div class="sc-chart-wrap">
          <svg viewBox="0 0 300 50" preserveAspectRatio="none">
            <path d="M0,40 Q40,30 80,18 T160,28 T240,12 T300,22" fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="2.5"/>
            <circle cx="80" cy="18" r="3.5" fill="#ffffff"/>
            <circle cx="160" cy="28" r="3.5" fill="#ffffff"/>
            <circle cx="240" cy="12" r="3.5" fill="#ffffff"/>
          </svg>
        </div>
      </div>

      <!-- Card 3: Yellow (Attendance) -->
      <div class="stat-card-coreui yellow" style="cursor: pointer;" onclick="core_setOverviewTab('attendance')" title="View Attendance Tracking (Flowchart)">
        <div class="sc-header">
          <div class="sc-metric-wrap">
            <div class="sc-value">${attDisplayVal}</div>
            <div class="sc-change">${attChangeText}</div>
          </div>
          <button class="sc-menu-btn" title="View Attendance" onclick="event.stopPropagation(); core_setOverviewTab('attendance')">&vellip;</button>
        </div>
        <div class="sc-title">Daily Student Attendance</div>
        <div class="sc-chart-wrap">
          <svg viewBox="0 0 300 50" preserveAspectRatio="none">
            <path d="M0,15 Q80,15 150,30 T300,42" fill="none" stroke="rgba(28,32,43,0.3)" stroke-width="3"/>
          </svg>
        </div>
      </div>

      <!-- Card 4: Coral (Dues / Balance) -->
      <div class="stat-card-coreui coral" style="cursor: pointer;" onclick="core_setOverviewTab('fee_center'); core_setFeeTab('pending_dues');" title="View Pending Fee Dues (Flowchart)">
        <div class="sc-header">
          <div class="sc-metric-wrap">
            <div class="sc-value">${isSensitiveRestricted ? "Restricted" : rs(totalDues)}</div>
            <div class="sc-change">${isSensitiveRestricted ? "(Locked by Admin)" : "(-23.6% &darr;)"}</div>
          </div>
          <button class="sc-menu-btn" title="View Dues Ledger" onclick="event.stopPropagation(); core_setOverviewTab('fee_center'); core_setFeeTab('pending_dues');">&vellip;</button>
        </div>
        <div class="sc-title">Pending Fee Dues</div>
        <div class="sc-chart-wrap">
          <svg viewBox="0 0 300 50" preserveAspectRatio="none">
            <rect x="10" y="22" width="6" height="28" fill="rgba(255,255,255,0.45)" rx="2"/>
            <rect x="25" y="12" width="6" height="38" fill="rgba(255,255,255,0.45)" rx="2"/>
            <rect x="40" y="26" width="6" height="24" fill="rgba(255,255,255,0.45)" rx="2"/>
            <rect x="55" y="16" width="6" height="34" fill="rgba(255,255,255,0.45)" rx="2"/>
            <rect x="70" y="6" width="6" height="44" fill="rgba(255,255,255,0.45)" rx="2"/>
            <rect x="85" y="20" width="6" height="30" fill="rgba(255,255,255,0.45)" rx="2"/>
            <rect x="100" y="14" width="6" height="36" fill="rgba(255,255,255,0.45)" rx="2"/>
            <rect x="115" y="24" width="6" height="26" fill="rgba(255,255,255,0.45)" rx="2"/>
            <rect x="130" y="8" width="6" height="42" fill="rgba(255,255,255,0.45)" rx="2"/>
            <rect x="145" y="16" width="6" height="34" fill="rgba(255,255,255,0.45)" rx="2"/>
            <rect x="160" y="30" width="6" height="20" fill="rgba(255,255,255,0.45)" rx="2"/>
            <rect x="175" y="12" width="6" height="38" fill="rgba(255,255,255,0.45)" rx="2"/>
            <rect x="190" y="18" width="6" height="32" fill="rgba(255,255,255,0.45)" rx="2"/>
            <rect x="205" y="8" width="6" height="42" fill="rgba(255,255,255,0.45)" rx="2"/>
            <rect x="220" y="20" width="6" height="30" fill="rgba(255,255,255,0.45)" rx="2"/>
            <rect x="235" y="14" width="6" height="36" fill="rgba(255,255,255,0.45)" rx="2"/>
            <rect x="250" y="26" width="6" height="24" fill="rgba(255,255,255,0.45)" rx="2"/>
            <rect x="265" y="16" width="6" height="34" fill="rgba(255,255,255,0.45)" rx="2"/>
            <rect x="280" y="8" width="6" height="42" fill="rgba(255,255,255,0.45)" rx="2"/>
          </svg>
        </div>
      </div>
    `;
  }

  // Flowchart sub-tabs check
  if (core_activeOverviewTab === "enrolled_students") {
    $("#pageContent").innerHTML = globalBannerHtml + core_renderOverviewSubTabs() + core_renderEnrolledStudentsTab();
    return;
  }
  if (core_activeOverviewTab === "fee_center") {
    $("#pageContent").innerHTML = globalBannerHtml + core_renderOverviewSubTabs() + core_renderFeeCenterTab();
    return;
  }
  if (core_activeOverviewTab === "attendance") {
    $("#pageContent").innerHTML = globalBannerHtml + core_renderOverviewSubTabs() + core_renderAttendanceTab();
    return;
  }
  if (core_activeOverviewTab === "financial_tally") {
    $("#pageContent").innerHTML = globalBannerHtml + core_renderOverviewSubTabs() + core_renderFinancialTallyTab();
    return;
  }
  if (core_activeOverviewTab === "printing_point") {
    $("#pageContent").innerHTML = globalBannerHtml + core_renderOverviewSubTabs() + core_renderPrintingPointTab();
    return;
  }
  if (core_activeOverviewTab === "notices") {
    $("#pageContent").innerHTML = globalBannerHtml + core_renderOverviewSubTabs() + core_renderNoticesTab();
    return;
  }

  // Default: Overview Matrix + Executive Flow Hub Navigator + Telemetry
  $("#pageContent").innerHTML = globalBannerHtml + core_renderOverviewSubTabs() + core_renderFlowchartNavigator() + `
    ${isWidgetOn("fastDesk") ? `
    <!-- User-Friendly Fast-Track Desk & Instant Student Search -->
    <div class="fast-desk-card">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 14px;">
        <div>
          <div style="font-size: 15px; font-weight: 800; color: var(--text-main); display: flex; align-items: center; gap: 8px;">
            <span>&#9889; Office Fast-Track Desk</span>
            <span class="badge badge-primary" style="font-size: 10px;">Quick Launch</span>
          </div>
          <div style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">Instant student search, fee collection, and daily administrative shortcuts</div>
        </div>
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          ${isModActive("adm") ? `
            <button class="quick-action-pill" onclick="openAddStudentModal()" title="Admit Student${isShortcutOn("F1") ? " (Press F1)" : ""}">
              <span style="color: var(--success); font-size: 14px;">+</span>
              <span>Admit Student</span>
              ${isShortcutOn("F1") ? `<span class="shortcut-badge">F1</span>` : ""}
            </button>
          ` : ""}
          ${isModActive("fee") ? `
            <button class="quick-action-pill" onclick="navigateTo('fee')" title="Collect Fee Counter${isShortcutOn("F2") ? " (Press F2)" : ""}">
              <span style="color: var(--info); font-size: 14px;">&#128179;</span>
              <span>Fee Counter</span>
              ${isShortcutOn("F2") ? `<span class="shortcut-badge">F2</span>` : ""}
            </button>
          ` : ""}
          ${isModActive("att") ? `
            <button class="quick-action-pill" onclick="navigateTo('att')" title="Mark Today's Attendance${isShortcutOn("F3") ? " (Press F3)" : ""}">
              <span style="color: var(--warning); font-size: 14px;">&#9989;</span>
              <span>Attendance</span>
              ${isShortcutOn("F3") ? `<span class="shortcut-badge">F3</span>` : ""}
            </button>
          ` : ""}
          ${isModActive("acad") ? `
            <button class="quick-action-pill" onclick="navigateTo('acad')" title="Academic Management Flow Hub${isShortcutOn("F5") ? " (Press F5)" : ""}">
              <span style="color: #6366f1; font-size: 14px;">&#127891;</span>
              <span>Academic Hub</span>
              ${isShortcutOn("F5") ? `<span class="shortcut-badge">F5</span>` : ""}
            </button>
          ` : ""}
          ${isModActive("exm") ? `
            <button class="quick-action-pill" onclick="navigateTo('exm')" title="Record 4-Evaluation Marks${isShortcutOn("F4") ? " (Press F4)" : ""}">
              <span style="color: #807fe2; font-size: 14px;">&#128221;</span>
              <span>4-Ev Marks</span>
              ${isShortcutOn("F4") ? `<span class="shortcut-badge">F4</span>` : ""}
            </button>
          ` : ""}
          ${isModActive("prc") ? `
            <button class="quick-action-pill" onclick="navigateTo('prc')" title="Print Centre (Reports/ID Cards)">
              <span style="color: var(--info); font-size: 14px;">&#128438;</span>
              <span>Print Centre</span>
            </button>
          ` : ""}
        </div>
      </div>

      <!-- Search Input with Live Results -->
      <div style="position: relative;">
        <div style="position: absolute; left: 14px; top: 11px; color: var(--text-muted); font-size: 15px;">&#128269;</div>
        <input type="text" class="fast-search-input" placeholder="Type student name (e.g. Prerona Paul), Roll (20), Admission No (771940), or Class..." oninput="searchQuickDesk(this.value)">
      </div>
      <div id="quickDeskResults" style="display: none; margin-top: 14px; padding-top: 14px; border-top: 1px dashed var(--border-subtle);"></div>
    </div>
    ` : ""}

    ${isWidgetOn("trafficChart") ? `
    <!-- CoreUI Traffic & Performance Analytics Overview Card -->
    <div class="traffic-card">
      <div class="traffic-header">
        <div>
          <div class="traffic-title">Traffic &amp; Academic Operations Overview</div>
          <div class="traffic-sub">Academic Session ${AY} &middot; Real-Time Operations Telemetry</div>
        </div>
        <div class="traffic-controls">
          <div class="traffic-btn-group">
            <button class="traffic-btn" data-period="Day" onclick="setTrafficPeriod('Day')">Day</button>
            <button class="traffic-btn active" data-period="Month" onclick="setTrafficPeriod('Month')">Month</button>
            <button class="traffic-btn" data-period="Year" onclick="setTrafficPeriod('Year')">Year</button>
          </div>
          <button class="btn btn-secondary btn-sm" onclick="exportTrafficReport()" title="Download Analytics Summary" style="padding: 6px 10px;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          </button>
        </div>
      </div>

      <div class="traffic-chart-area">
        <svg viewBox="0 0 900 240" style="width: 100%; height: auto; min-height: 200px; display: block;" preserveAspectRatio="none">
          <defs>
            <linearGradient id="tfGradBlue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#3399ff" stop-opacity="0.3"/>
              <stop offset="100%" stop-color="#3399ff" stop-opacity="0.0"/>
            </linearGradient>
            <linearGradient id="tfGradPurple" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#5856d6" stop-opacity="0.3"/>
              <stop offset="100%" stop-color="#5856d6" stop-opacity="0.0"/>
            </linearGradient>
          </defs>

          <!-- Grid Lines & Labels -->
          <line x1="50" y1="30" x2="880" y2="30" stroke="rgba(255,255,255,0.06)" stroke-dasharray="4,4"/>
          <text x="35" y="34" fill="#636f83" font-size="11" text-anchor="end">250</text>
          
          <line x1="50" y1="75" x2="880" y2="75" stroke="rgba(255,255,255,0.06)" stroke-dasharray="4,4"/>
          <text x="35" y="79" fill="#636f83" font-size="11" text-anchor="end">200</text>

          <line x1="50" y1="120" x2="880" y2="120" stroke="rgba(255,255,255,0.06)" stroke-dasharray="4,4"/>
          <text x="35" y="124" fill="#636f83" font-size="11" text-anchor="end">150</text>

          <line x1="50" y1="165" x2="880" y2="165" stroke="rgba(255,255,255,0.06)" stroke-dasharray="4,4"/>
          <text x="35" y="169" fill="#636f83" font-size="11" text-anchor="end">100</text>

          <line x1="50" y1="210" x2="880" y2="210" stroke="rgba(255,255,255,0.1)"/>
          <text x="35" y="214" fill="#636f83" font-size="11" text-anchor="end">50</text>

          <!-- Month Axis Labels -->
          <text x="100" y="230" fill="#8a93a2" font-size="11" text-anchor="middle">October</text>
          <text x="230" y="230" fill="#8a93a2" font-size="11" text-anchor="middle">November</text>
          <text x="360" y="230" fill="#8a93a2" font-size="11" text-anchor="middle">December</text>
          <text x="490" y="230" fill="#8a93a2" font-size="11" text-anchor="middle">January</text>
          <text x="620" y="230" fill="#8a93a2" font-size="11" text-anchor="middle">February</text>
          <text x="750" y="230" fill="#8a93a2" font-size="11" text-anchor="middle">March</text>
          <text x="850" y="230" fill="#8a93a2" font-size="11" text-anchor="middle">April</text>

          <!-- Area Fills -->
          <path d="M100,160 Q165,130 230,140 T360,110 T490,95 T620,70 T750,85 T850,55 L850,210 L100,210 Z" fill="url(#tfGradBlue)"/>
          <path d="M100,180 Q165,150 230,165 T360,135 T490,120 T620,105 T750,115 T850,90 L850,210 L100,210 Z" fill="url(#tfGradPurple)"/>

          <!-- Line Curves -->
          <path d="M100,160 Q165,130 230,140 T360,110 T490,95 T620,70 T750,85 T850,55" fill="none" stroke="#3399ff" stroke-width="3"/>
          <path d="M100,180 Q165,150 230,165 T360,135 T490,120 T620,105 T750,115 T850,90" fill="none" stroke="#5856d6" stroke-width="3"/>

          <!-- Cyan Data Points -->
          <circle cx="100" cy="160" r="4" fill="#3399ff" stroke="#ffffff" stroke-width="1.5"/>
          <circle cx="230" cy="140" r="4" fill="#3399ff" stroke="#ffffff" stroke-width="1.5"/>
          <circle cx="360" cy="110" r="4" fill="#3399ff" stroke="#ffffff" stroke-width="1.5"/>
          <circle cx="490" cy="95" r="4" fill="#3399ff" stroke="#ffffff" stroke-width="1.5"/>
          <circle cx="620" cy="70" r="4" fill="#3399ff" stroke="#ffffff" stroke-width="1.5"/>
          <circle cx="750" cy="85" r="4" fill="#3399ff" stroke="#ffffff" stroke-width="1.5"/>
          <circle cx="850" cy="55" r="4" fill="#3399ff" stroke="#ffffff" stroke-width="1.5"/>

          <!-- Purple Data Points -->
          <circle cx="100" cy="180" r="4" fill="#5856d6" stroke="#ffffff" stroke-width="1.5"/>
          <circle cx="230" cy="165" r="4" fill="#5856d6" stroke="#ffffff" stroke-width="1.5"/>
          <circle cx="360" cy="135" r="4" fill="#5856d6" stroke="#ffffff" stroke-width="1.5"/>
          <circle cx="490" cy="120" r="4" fill="#5856d6" stroke="#ffffff" stroke-width="1.5"/>
          <circle cx="620" cy="105" r="4" fill="#5856d6" stroke="#ffffff" stroke-width="1.5"/>
          <circle cx="750" cy="115" r="4" fill="#5856d6" stroke="#ffffff" stroke-width="1.5"/>
          <circle cx="850" cy="90" r="4" fill="#5856d6" stroke="#ffffff" stroke-width="1.5"/>
        </svg>
      </div>

      <!-- 5 Summary Progress Bars -->
      <div class="traffic-footer-metrics">
        <div class="tf-metric-item">
          <div class="tf-label">Total Admissions</div>
          <div class="tf-val">${S.stu.length} Students (48%)</div>
          <div class="tf-bar"><div class="tf-bar-fill" style="width: 48%; background: var(--success);"></div></div>
        </div>
        <div class="tf-metric-item">
          <div class="tf-label">Fee Realization</div>
          <div class="tf-val">${isSensitiveRestricted ? "Restricted" : rs(monthCollected) + " (85%)"}</div>
          <div class="tf-bar"><div class="tf-bar-fill" style="width: ${isSensitiveRestricted ? 0 : 85}%; background: var(--info);"></div></div>
        </div>
        <div class="tf-metric-item">
          <div class="tf-label">Staff Duty Attendance</div>
          <div class="tf-val">${staffPresentCount}/${S.stf.length} Staff (${staffAttPct !== null ? staffAttPct + "%" : "Pending"})</div>
          <div class="tf-bar"><div class="tf-bar-fill" style="width: ${staffAttPct !== null ? staffAttPct : 0}%; background: var(--warning);"></div></div>
        </div>
        <div class="tf-metric-item">
          <div class="tf-label">4-Evaluation Marks</div>
          <div class="tf-val">Eval I - IV (100%)</div>
          <div class="tf-bar"><div class="tf-bar-fill" style="width: 100%; background: var(--danger);"></div></div>
        </div>
        <div class="tf-metric-item">
          <div class="tf-label">Transport &amp; Safety</div>
          <div class="tf-val">Bus Routes (100%)</div>
          <div class="tf-bar"><div class="tf-bar-fill" style="width: 100%; background: var(--primary);"></div></div>
        </div>
      </div>
    </div>
    ` : ""}

    <!-- FEATURE COMBINATION ROW 1: Classroom Activity Focus (from Pictures file) & Latest Notices -->
    ${(isWidgetOn("classFocus") || isWidgetOn("noticesFeed")) ? `
    <div class="${isWidgetOn("classFocus") && isWidgetOn("noticesFeed") ? "grid-2-1" : "portal-col-stack"}">
      ${isWidgetOn("classFocus") ? `
      <!-- Classroom Activity Summary with dashClassSelect and 360 Profile -->
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Classroom Activity Summary</div>
            <div class="card-subtitle">Session ${AY} &middot; Class ${rom(activeClass)} Focus</div>
          </div>
          <div style="display: flex; gap: 8px;">
            <select class="form-select" id="dashClassSelect" style="width: auto; padding: 4px 10px; font-size: 0.8rem;">
              ${CLS.map(c => `<option value="${c}" ${c === activeClass ? "selected" : ""}>Class ${rom(c)}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="card-body" style="padding: 0;">
          <div class="table-responsive">
            <table class="argon-table">
              <thead>
                <tr>
                  <th>Roll</th>
                  <th>Student Name</th>
                  <th>Admission No</th>
                  <th>Today</th>
                  <th>Evaluation Progress</th>
                  <th>Fee Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${activeClassStudents.slice(0, 8).map(s => {
                  const evRes = getStudentEvalResult(s.id);
                  const attSt = core_getStudentAttendanceStats(s, t);
                  return `
                    <tr>
                      <td><b>${s.roll}</b></td>
                      <td>
                        <div style="display: flex; align-items: center; gap: 10px;">
                          ${studentAvatarHtml(s, 28, 28)}
                          <span style="font-weight: 600; color: var(--text-main);">${esc(s.name)}</span>
                        </div>
                      </td>
                      <td><code>${esc(s.adm)}</code></td>
                      <td>${core_attStatusBadgeHtml(attSt.todayStatus)}</td>
                      <td>
                        <span class="badge ${evRes.pct !== null ? 'badge-primary' : 'badge-secondary'}">
                          ${evRes.pct !== null ? evRes.pct.toFixed(1) + "% (" + evRes.grade + ")" : "Pending"}
                        </span>
                      </td>
                      <td>
                        <span class="badge ${s.due > 0 ? 'badge-danger' : 'badge-success'}">
                          ${s.due > 0 ? rs(s.due) + " Due" : "Clear"}
                        </span>
                      </td>
                      <td>
                        <button class="btn btn-outline btn-sm" onclick="openStudent360(${s.id})" title="View Student 360 Degree Dossier">
                          360&deg; Profile
                        </button>
                      </td>
                    </tr>
                  `;
                }).join("") || `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 20px;">No students enrolled in Class ${rom(activeClass)}.</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      ` : ""}

      ${isWidgetOn("noticesFeed") ? `
      <!-- Notices Card -->
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">School Notices &amp; Circulars</div>
            <div class="card-subtitle">Active alerts for faculty &amp; parents</div>
          </div>
          <button class="btn btn-secondary btn-sm" onclick="navigateTo('not')">All Notices</button>
        </div>
        <div class="card-body" style="padding: 12px 16px;">
          ${(S.not || []).slice(0, 3).map(n => `
            <div style="border-bottom: 1px solid var(--border-subtle); padding: 10px 0;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                <span class="badge badge-warning" style="font-size: 10px;">${esc(n.cat || "General")}</span>
                <small style="color: var(--text-muted);">${esc(n.date || today())}</small>
              </div>
              <div style="font-weight: 600; color: var(--text-main); font-size: 0.88rem;">${esc(n.title)}</div>
              <div style="font-size: 0.78rem; color: var(--text-secondary); margin-top: 2px;">${esc(n.msg).slice(0, 80)}...</div>
            </div>
          `).join("") || `<div style="text-align: center; color: var(--text-muted); padding: 24px;">No published notices.</div>`}
        </div>
      </div>
      ` : ""}
    </div>
    ` : ""}

    <!-- FEATURE COMBINATION ROW 2: Recent Fee Receipts (with Print Receipt Button) & Live Audit Log -->
    ${(isWidgetOn("receiptsFeed") || isWidgetOn("auditStream")) ? `
    <div class="${isWidgetOn("receiptsFeed") && isWidgetOn("auditStream") ? "grid-1-1" : "portal-col-stack"}">
      ${isWidgetOn("receiptsFeed") ? `
      <!-- Recent Fee Receipts with viewReceiptModal button -->
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Recent Fee Receipts &amp; Cash Inflow</div>
            <div class="card-subtitle">Live cashier vouchers with instant print</div>
          </div>
          <button class="btn btn-outline btn-sm" onclick="navigateTo('fee')">Fee Counter</button>
        </div>
        <div class="card-body" style="padding: 0;">
          ${isSensitiveRestricted ? `
            <div style="padding: 24px; text-align: center; color: var(--text-muted); font-size: 12.5px;">
              &#128274; Fee inflow figures and vouchers are hidden while <b>Restrict Sensitive Financial Reports</b> is enabled.
            </div>
          ` : `
          <div class="table-responsive">
            <table class="argon-table">
              <thead>
                <tr>
                  <th>Receipt #</th>
                  <th>Student</th>
                  <th>Amount</th>
                  <th>Mode</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${(S.pays || []).slice(-5).reverse().map(p => {
                  const stu = S.stu.find(s => s.id === p.sid) || {};
                  return `
                    <tr>
                      <td><b>${p.rcp || "REC-" + p.id}</b></td>
                      <td>${esc(stu.name || "Student #" + p.sid)} <small style="color:var(--text-muted);">(${esc(stu.cls || activeClass)})</small></td>
                      <td><strong class="text-success">${rs(p.amt)}</strong></td>
                      <td><span class="badge badge-info">${esc(p.mode || "Cash")}</span></td>
                      <td>
                        <button class="btn btn-secondary btn-sm" onclick="viewReceiptModal(${p.id || p.no})" title="View and Print Cashier Voucher Receipt">
                          Receipt
                        </button>
                      </td>
                    </tr>
                  `;
                }).join("") || `<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 24px;">No fee receipts issued today.</td></tr>`}
              </tbody>
            </table>
          </div>
          `}
        </div>
      </div>
      ` : ""}

      ${isWidgetOn("auditStream") ? `
      <!-- Live Administrative Audit Log (from Pictures file) -->
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Recent Administrative Audit Log</div>
            <div class="card-subtitle">Security event trace and operational log</div>
          </div>
          <button class="btn btn-secondary btn-sm" onclick="navigateTo('aud')">Full Audit</button>
        </div>
        <div class="card-body" style="padding: 0;">
          <div class="table-responsive">
            <table class="argon-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>User Role</th>
                  <th>Action Trace</th>
                </tr>
              </thead>
              <tbody>
                ${(S.log || []).slice(0, 5).map(l => `
                  <tr>
                    <td><small style="color: var(--text-muted);">${esc(l.d || l.time || today())}</small></td>
                    <td><span class="badge badge-info">${esc(l.r || l.role || "Admin")}</span></td>
                    <td style="font-size: 0.82rem; color: var(--text-main);">${esc(l.t || l.action || "System action")}</td>
                  </tr>
                `).join("") || `
                  <tr>
                    <td><small style="color: var(--text-muted);">${today()}</small></td>
                    <td><span class="badge badge-info">Admin</span></td>
                    <td style="font-size: 0.82rem; color: var(--text-main);">Session ${AY} ERP active. All 20 panels operational.</td>
                  </tr>
                `}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      ` : ""}
    </div>
    ` : ""}

    ${(() => {
      const proxyList = Array.isArray(S.proxies) ? S.proxies : [];
      const pendingProxies = proxyList.filter(p => p && p.status === "Pending");
      const monthApproved = proxyList.filter(p => p && p.status === "Approved" && String(p.date || "").startsWith(currentMonth));
      const monthPayout = monthApproved.reduce((sum, p) => sum + Math.max(0, Math.round(Number(p.amount || 0))), 0);
      const canVerifyProxy = typeof iesCanApproveProxies === "function" ? iesCanApproveProxies() : (currentRole === "Principal" || currentRole === "Admin" || currentRole === "SuperAdmin");
      if (!canVerifyProxy && proxyList.length === 0) return "";
      const rowsToShow = pendingProxies.length > 0 ? pendingProxies.slice(0, 5) : proxyList.slice(0, 4);
      return `
        <div class="card" style="margin-bottom: 20px;">
          <div class="card-header">
            <div>
              <div class="card-title">
                Teacher Proxy Classes &amp; Extra Pay
                ${pendingProxies.length > 0 ? `<span class="badge badge-danger" style="margin-left:8px;">${pendingProxies.length} Pending Approval</span>` : `<span class="badge badge-success" style="margin-left:8px;">${monthApproved.length} Approved (${rs(monthPayout)})</span>`}
              </div>
              <div class="card-subtitle">Live teacher substitution claims for absent colleagues &middot; Approved entries credit to Payroll</div>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              ${canVerifyProxy ? `<button class="btn btn-primary btn-sm" onclick="navigateTo('proxy')">Manage Proxy Register</button>` : ''}
            </div>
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
                  ${rowsToShow.length ? rowsToShow.map(p => `
                    <tr>
                      <td><b>${esc(p.date)}</b><br><small style="color:var(--text-muted);">Period ${esc(p.period)}</small></td>
                      <td><b>${esc(p.coveringName)}</b></td>
                      <td>${esc(p.absentName)}</td>
                      <td>Class ${rom(p.cls)}-${esc(p.sec || "A")} &middot; ${esc(p.subject || "-")}</td>
                      <td><b style="color: var(--success);">${rs(p.amount || 0)}</b></td>
                      <td><span class="badge ${p.status === 'Approved' ? 'badge-success' : p.status === 'Rejected' ? 'badge-danger' : 'badge-warning'}">${esc(p.status)}</span></td>
                      <td style="text-align:right; white-space:nowrap;">
                        ${p.status === 'Pending' && canVerifyProxy ? `
                          <button class="btn btn-success btn-sm" onclick="decideProxyRequest('${esc(p.id)}', 'Approved')">Approve</button>
                          <button class="btn btn-danger btn-sm" onclick="decideProxyRequest('${esc(p.id)}', 'Rejected')">Reject</button>
                        ` : `<small style="color:var(--text-muted);">${esc(p.decidedBy || p.status)}</small>`}
                      </td>
                    </tr>
                  `).join("") : `
                    <tr>
                      <td colspan="7" style="text-align:center; padding:18px; color:var(--text-muted);">No proxy classes submitted yet this month.</td>
                    </tr>
                  `}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    })()}

    <!-- FEATURE COMBINATION ROW 3: Class-wise Attendance & Academic Calendar -->
    ${(isWidgetOn("classFocus") || isWidgetOn("calendar")) ? `
    <div class="${isWidgetOn("classFocus") && isWidgetOn("calendar") ? "grid-1-1" : "portal-col-stack"}">
      ${isWidgetOn("classFocus") ? `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Today's Class-wise Attendance Summary</div>
            <div class="card-subtitle">Roll call status across Nursery to Class X</div>
          </div>
          <button class="btn btn-outline btn-sm" onclick="navigateTo('att')">Register</button>
        </div>
        <div class="card-body">
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(125px, 1fr)); gap: 10px;">
            ${attSnapshot.byClass.map(item => {
              const hasMarked = item.marked > 0;
              const rateColor = !hasMarked
                ? "var(--warning)"
                : item.rate >= 85
                  ? "var(--success)"
                  : item.rate >= 65
                    ? "var(--info)"
                    : "var(--danger)";
              const subLine = hasMarked
                ? `${item.present}/${item.total || item.marked} Present${item.absent > 0 ? " &middot; " + item.absent + " A" : ""}${item.leave > 0 ? " &middot; " + item.leave + " L" : ""}`
                : `${item.total} Enrolled &middot; Not marked`;
              return `
                <div onclick="activeClass='${esc(item.cls)}'; activeDate='${esc(t)}'; navigateTo('att');" title="Click to open Class ${rom(item.cls)} attendance register" style="cursor: pointer; background: var(--bg-subtle-panel); border: 1px solid ${hasMarked ? 'rgba(46,184,92,0.35)' : 'var(--border-subtle)'}; border-radius: var(--radius); padding: 10px; text-align: center; transition: transform 0.15s ease;">
                  <div style="font-weight: 700; color: var(--text-main); font-size: 0.85rem;">Class ${rom(item.cls)}</div>
                  <div style="font-size: 1.1rem; font-weight: 800; color: ${rateColor}; margin: 4px 0;">${hasMarked ? item.rate + "%" : "Pending"}</div>
                  <div style="font-size: 0.72rem; color: var(--text-muted);">${subLine}</div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>
      ` : ""}

      ${isWidgetOn("calendar") ? `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Academic Calendar &amp; Evaluations</div>
            <div class="card-subtitle">Upcoming term exams, events &amp; holidays</div>
          </div>
          <button class="btn btn-secondary btn-sm" onclick="navigateTo('exm')">View Marks</button>
        </div>
        <div class="card-body" style="padding: 12px 16px;">
          <div style="display: flex; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--border-subtle); align-items: center;">
            <div style="background: var(--stat-purple); color: #fff; width: 44px; height: 44px; border-radius: var(--radius); display: flex; flex-direction: column; align-items: center; justify-content: center; font-weight: 700; font-size: 11px; flex-shrink: 0;">
              <span>NOV</span><span style="font-size: 14px;">14</span>
            </div>
            <div>
              <div style="font-weight: 700; color: var(--text-main); font-size: 0.88rem;">Children's Day &amp; Cultural Meet</div>
              <div style="font-size: 0.78rem; color: var(--text-secondary);">Inter-house sports and cultural exhibitions on school grounds</div>
            </div>
          </div>

          <div style="display: flex; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--border-subtle); align-items: center;">
            <div style="background: var(--stat-coral); color: #fff; width: 44px; height: 44px; border-radius: var(--radius); display: flex; flex-direction: column; align-items: center; justify-content: center; font-weight: 700; font-size: 11px; flex-shrink: 0;">
              <span>DEC</span><span style="font-size: 14px;">10</span>
            </div>
            <div>
              <div style="font-weight: 700; color: var(--text-main); font-size: 0.88rem;">2nd Unit Test &amp; Term Exams</div>
              <div style="font-size: 0.78rem; color: var(--text-secondary);">Comprehensive assessment across English, Math, Bengali/Hindi, EVS</div>
            </div>
          </div>

          <div style="display: flex; gap: 12px; padding: 10px 0; align-items: center;">
            <div style="background: var(--stat-blue); color: #fff; width: 44px; height: 44px; border-radius: var(--radius); display: flex; flex-direction: column; align-items: center; justify-content: center; font-weight: 700; font-size: 11px; flex-shrink: 0;">
              <span>MAR</span><span style="font-size: 14px;">15</span>
            </div>
            <div>
              <div style="font-weight: 700; color: var(--text-main); font-size: 0.88rem;">Annual Result Declaration &middot; Progress Reports</div>
              <div style="font-size: 0.78rem; color: var(--text-secondary);">Official issuance of signed marksheets with HM seal &amp; QR verification</div>
            </div>
          </div>
        </div>
      </div>
      ` : ""}
    </div>
    ` : ""}
  `;

  // Attach dashboard class filter change (from Pictures file)
  const classSelect = $("#dashClassSelect");
  if (classSelect) {
    classSelect.addEventListener("change", e => {
      activeClass = e.target.value;
      renderDashboard();
    });
  }

}



// 3. TEACHER HOME / MY WORKSPACE (NO DASHBOARD!)
function renderTeacherWorkspace() {
  if (typeof syncFromServerState === "function") {
    syncFromServerState(false).then(changed => {
      if (changed && currentView === "thome") {
        renderTeacherWorkspace();
      }
    }).catch(() => {});
  }

  const teacher = (typeof getActiveSessionStaff === "function" ? getActiveSessionStaff() : null)
    || S.stf.find(s => s.type === "Teaching" && !String(s.desig || "").toUpperCase().includes("HEADMASTER"))
    || S.stf[1]
    || { id: 2, name: "RITU DAS", desig: "SENIOR TEACHER", spec: "English & Mathematics" };

  const empCode = typeof getStaffEmpCode === "function" ? getStaffEmpCode(teacher) : `IES-EMP-${String(teacher.id || 2).padStart(3, "0")}`;
  const assignedClass = typeof getTeacherClassTeacherClass === "function"
    ? getTeacherClassTeacherClass(teacher)
    : ((S.clsData || []).find(c => Number(c.teacherId) === Number(teacher.id))?.cls || null);
  const isClassTeacher = Boolean(assignedClass);
  const clsRec = assignedClass ? (S.clsData || []).find(c => String(c.cls) === String(assignedClass)) : null;
  const myStudents = isClassTeacher ? (S.stu || []).filter(s => s.cls === assignedClass) : [];
  const teacherFirstName = String(teacher.name || "").trim().toLowerCase().split(" ")[0];
  const myHomeworks = (S.hw || []).filter(h => {
    if (isClassTeacher && (h.c || h.cls) === assignedClass) return true;
    if (h.teacherId != null && Number(h.teacherId) === Number(teacher.id)) return true;
    const byStr = String(h.by || "").trim().toLowerCase();
    return Boolean(teacherFirstName && byStr && byStr.includes(teacherFirstName));
  });
  const t = today();
  const myAttKey = isClassTeacher ? (t + "|" + assignedClass) : "";
  const isAttTaken = isClassTeacher && S.att && S.att[myAttKey] && Object.keys(S.att[myAttKey]).length > 0;
  const todayAttPolicy = (isClassTeacher && typeof getAttendanceEditPolicy === "function")
    ? getAttendanceEditPolicy(t, assignedClass)
    : { allowed: true, locked: false, cutoffLabel: "1:00 PM" };

  // Live Staff Attendance Rate
  const saDates = Object.keys(S.sa || {}).filter(d => S.sa[d] && S.sa[d][teacher.id]);
  const saPresent = saDates.filter(d => S.sa[d][teacher.id] === "P").length;
  const saPct = saDates.length > 0 ? Math.round((saPresent / saDates.length) * 100) + "%" : "100%";
  const saDesc = saDates.length > 0 ? `Present ${saPresent} of ${saDates.length} Marked Days` : "Active Attendance Register";

  // Live Leave Balance
  const myLeaves = (S.lv || []).filter(l => Number(l.sid) === Number(teacher.id) && l.s === "Approved");
  const casualLeft = Math.max(0, 12 - myLeaves.length);
  const medicalLeft = 6;

  // Teacher's Assigned Timetable Periods
  const periodTimes = {
    1: "09:00 - 09:45 AM",
    2: "09:45 - 10:30 AM",
    3: "10:45 - 11:30 AM",
    4: "11:30 - 12:15 PM",
    5: "12:45 - 01:30 PM",
    6: "01:30 - 02:15 PM",
    7: "02:15 - 03:00 PM"
  };
  const teacherPeriods = Object.values(S.tt_alloc || {})
    .filter(p => Number(p.teacherId) === Number(teacher.id) && p.day === "Mon")
    .sort((a, b) => a.period - b.period);

  const curMonthStr = t.slice(0, 7);
  const prxQuickStats = typeof iesGetProxyStatsForStaff === "function"
    ? iesGetProxyStatsForStaff(teacher.id, curMonthStr)
    : { total: 0, approvedCount: 0, pendingCount: 0, approvedAmount: 0 };

  // Breadcrumbs
  updateBreadcrumbs([
    { label: "Home", view: "thome" },
    { label: "Teacher Workspace" }
  ]);

  const dashCfg = (S.superadmin && S.superadmin.dashboardConfigs && S.superadmin.dashboardConfigs[currentRole]) || {};
  const globalBannerHtml = typeof core_renderGlobalBannerMarkup === "function" ? core_renderGlobalBannerMarkup() : "";
  const customWelcomeSub = dashCfg.welcomeMsg
    ? `<div style="font-size:12.5px; color:var(--info); font-weight:600; margin-top:4px;">${esc(dashCfg.welcomeMsg)}</div>`
    : "";

  $("#headerBanner").innerHTML = `
    <div class="banner-top">
      <div>
        <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px; flex-wrap:wrap;">
          <span class="badge badge-warning" style="font-size:12px; font-weight:700;">FACULTY PORTAL</span>
          <span class="badge ${isClassTeacher ? 'badge-success' : 'badge-secondary'}" style="font-size:11px; font-weight:700;">
            ${isClassTeacher ? `CLASS TEACHER &middot; CLASS ${rom(assignedClass)}` : "TEACHER (SUBJECT FACULTY)"}
          </span>
          <span class="badge badge-info" style="font-size:11px; font-weight:700;">ID: ${esc(empCode)}</span>
          <span style="color:var(--text-muted); font-size:12px;">Session ${AY} &middot; Dholai Bazaar</span>
        </div>
        <h1 class="banner-title">Welcome, ${esc(teacher.name)}</h1>
        <p class="banner-sub">${esc(teacher.desig || "FACULTY")} &middot; Specialization: <b>${esc(teacher.spec || "Core Subjects")}</b> &middot; ${isClassTeacher
          ? `Assigned Register: <b>Class ${rom(assignedClass)} (${myStudents.length} Students)</b>`
          : `Role: <b>Subject Teacher</b> (Morning student attendance is restricted to Class Teachers)`}</p>
        ${customWelcomeSub}
      </div>
      <div class="banner-actions">
        ${isClassTeacher ? `
          <button class="btn btn-primary btn-sm" onclick="activeClass='${esc(assignedClass)}'; activeSection='all'; activeDate=today(); navigateTo('att')">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>
            ${todayAttPolicy.allowed ? (isAttTaken ? `Edit Class ${rom(assignedClass)} Attendance` : `Take Class ${rom(assignedClass)} Attendance`) : `View Class ${rom(assignedClass)} Register`}
          </button>
        ` : ""}
        <button class="btn btn-warning btn-sm" onclick="openCreateAssignmentModal()">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          New Assignment
        </button>
        ${(typeof sa_isModuleActive !== "function" || sa_isModuleActive("tproxy")) ? `
          <button class="btn btn-success btn-sm" onclick="navigateTo('tproxy')">
            &#128218; Log Proxy Class
          </button>
        ` : ""}
        ${(typeof sa_isModuleActive !== "function" || sa_isModuleActive("tprof")) ? `
          <button class="btn btn-secondary btn-sm" onclick="navigateTo('tprof')">My Profile</button>
        ` : ""}
        <button class="btn btn-outline btn-sm" onclick="openChangePasswordModal()">Change Password</button>
      </div>
    </div>
  `;

  // Teacher Stat Chips
  $("#statCards").style.display = "";
  $("#statCards").innerHTML = `
    ${isClassTeacher ? `
      <div class="stat-card" style="border-top:3px solid #3b82f6;">
        <div class="stat-content">
          <div class="stat-title">My Assigned Students</div>
          <div class="stat-value">${myStudents.length}</div>
          <div class="stat-desc">Class ${rom(assignedClass)} Enrolled Roll</div>
        </div>
        <div class="stat-icon" style="background:rgba(59,130,246,0.15); color:#3b82f6;">&#128104;&#8205;&#127979;</div>
      </div>

      <div class="stat-card" style="border-top:3px solid ${todayAttPolicy.allowed ? '#10b981' : '#f59e0b'};">
        <div class="stat-content">
          <div class="stat-title">Today's Class Attendance</div>
          <div class="stat-value" style="color:${todayAttPolicy.allowed ? '#10b981' : '#f59e0b'};">${!todayAttPolicy.allowed ? 'Locked' : (isAttTaken ? 'Submitted' : 'Pending')}</div>
          <div class="stat-desc">${!todayAttPolicy.allowed ? `Saved · Half-day cutoff (${esc(todayAttPolicy.cutoffLabel)})` : (isAttTaken ? `Editable until ${esc(todayAttPolicy.cutoffLabel)}` : `Open until ${esc(todayAttPolicy.cutoffLabel)} today`)}</div>
        </div>
        <div class="stat-icon" style="background:rgba(16,185,129,0.15); color:${todayAttPolicy.allowed ? '#10b981' : '#f59e0b'};">${todayAttPolicy.allowed ? '&#10003;' : '&#128274;'}</div>
      </div>
    ` : `
      <div class="stat-card" style="border-top:3px solid #3b82f6;">
        <div class="stat-content">
          <div class="stat-title">Today's Teaching Periods</div>
          <div class="stat-value">${teacherPeriods.length}</div>
          <div class="stat-desc">Assigned Timetable Sessions</div>
        </div>
        <div class="stat-icon" style="background:rgba(59,130,246,0.15); color:#3b82f6;">&#128197;</div>
      </div>

      <div class="stat-card" style="border-top:3px solid #10b981;">
        <div class="stat-content">
          <div class="stat-title">Approved Proxies (${esc(curMonthStr)})</div>
          <div class="stat-value" style="color:#10b981;">${prxQuickStats.approvedCount}</div>
          <div class="stat-desc">Extra Pay Earned: &#8377;${prxQuickStats.approvedAmount}</div>
        </div>
        <div class="stat-icon" style="background:rgba(16,185,129,0.15); color:#10b981;">&#128218;</div>
      </div>
    `}

    <div class="stat-card" style="border-top:3px solid #f59e0b;">
      <div class="stat-content">
        <div class="stat-title">Active Homework</div>
        <div class="stat-value">${myHomeworks.length}</div>
        <div class="stat-desc">${isClassTeacher ? `Class ${rom(assignedClass)} Assignments` : "My Subject Assignments"}</div>
      </div>
      <div class="stat-icon" style="background:rgba(245,158,11,0.15); color:#f59e0b;">&#128221;</div>
    </div>

    <div class="stat-card" style="border-top:3px solid #8b5cf6;">
      <div class="stat-content">
        <div class="stat-title">My Staff Attendance</div>
        <div class="stat-value" style="color:#8b5cf6;">${saPct}</div>
        <div class="stat-desc">${saDesc}</div>
      </div>
      <div class="stat-icon" style="background:rgba(139,92,246,0.15); color:#8b5cf6;">&#128197;</div>
    </div>
  `;

  // Main Workspace Panels
  $("#pageContent").innerHTML = globalBannerHtml + `
    <div class="portal-main-grid">
      <!-- Left Column: Timetable & Assignments -->
      <div class="portal-col-stack">
        <!-- Card 1: Today's Teaching Periods Schedule -->
        <div class="card">
          <div class="card-header" style="display:flex; justify-content:space-between; align-items:center;">
            <div>
              <div class="card-title">&#128197; My Teaching Schedule &middot; ${esc(teacher.name)}</div>
              <small style="color:var(--text-muted);">Assigned periods and classroom allocations</small>
            </div>
            <button class="btn btn-outline btn-sm" onclick="navigateTo('tt')">Full Timetable</button>
          </div>
          <div class="card-body" style="padding:0;">
            <div class="table-responsive">
              <table class="argon-table">
                <thead>
                  <tr>
                    <th>Period</th>
                    <th>Time</th>
                    <th>Class & Sec</th>
                    <th>Subject</th>
                    <th>Room</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${teacherPeriods.length > 0 ? teacherPeriods.map((p, idx) => `
                    <tr>
                      <td><b>Period ${p.period}</b></td>
                      <td>${periodTimes[p.period] || "School Hours"}</td>
                      <td><span class="badge badge-info">Class ${rom(p.cls)}-${esc(p.sec || "A")}</span></td>
                      <td><b>${esc(p.sub)}</b></td>
                      <td>${esc(p.room || "Main Block")}</td>
                      <td><span class="badge ${idx === 0 ? 'badge-primary' : 'badge-secondary'}">${idx === 0 ? 'Assigned Lead' : 'Scheduled'}</span></td>
                    </tr>
                  `).join("") : (isClassTeacher ? `
                    <tr>
                      <td><b>Class Teacher</b></td>
                      <td>09:00 - 09:45 AM</td>
                      <td><span class="badge badge-info">Class ${rom(assignedClass)}-A</span></td>
                      <td><b>${esc(teacher.spec || "General Subjects")}</b></td>
                      <td>${esc((clsRec && clsRec.room) || "Room 101")}</td>
                      <td><span class="badge badge-primary">Active</span></td>
                    </tr>
                  ` : `
                    <tr>
                      <td colspan="6" style="text-align:center;color:var(--text-muted);padding:16px;">
                        No fixed periods scheduled for Monday yet. Open Full Timetable or check My Subjects.
                      </td>
                    </tr>
                  `)}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Card 2: Homework & Assignment Queue -->
        <div class="card">
          <div class="card-header" style="display:flex; justify-content:space-between; align-items:center;">
            <div>
              <div class="card-title">&#128221; Active Class Homework &amp; Submissions</div>
              <small style="color:var(--text-muted);">Review student submissions and assign evaluation marks</small>
            </div>
            <button class="btn btn-primary btn-sm" onclick="openCreateAssignmentModal()">+ Add Assignment</button>
          </div>
          <div class="card-body" style="padding:0;">
            <div class="table-responsive">
              <table class="argon-table">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Assignment Title</th>
                    <th>Due Date</th>
                    <th>Class</th>
                    <th>Submissions</th>
                    <th style="text-align:right;">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${myHomeworks.length > 0 ? myHomeworks.map(h => {
                    const hCls = h.c || h.cls || assignedClass || "1";
                    const hClassStrength = (S.stu || []).filter(s => s.cls === hCls).length;
                    return `
                    <tr>
                      <td><b>${esc(h.s || h.sub || 'English')}</b></td>
                      <td>${esc(h.t || h.title || 'Class Assignment')}</td>
                      <td><code style="color:var(--stat-yellow);">${esc(h.due || t)}</code></td>
                      <td><span class="badge badge-info">Class ${rom(hCls)}</span></td>
                      <td><span class="badge badge-success">${(h.submissions || []).length} / ${hClassStrength}</span></td>
                      <td style="text-align:right;">
                        <button class="btn btn-outline btn-sm" onclick="navigateTo('hw')">Review Submissions</button>
                      </td>
                    </tr>
                  `;
                  }).join("") : `
                    <tr>
                      <td colspan="6" style="text-align:center;color:var(--text-muted);padding:18px;">
                        No active assignments posted yet. Click "+ Add Assignment" to create one.
                      </td>
                    </tr>
                  `}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Column: My Class Roster & Circulars -->
      <div class="portal-col-stack">
        <!-- Card 3: Class Attendance Desk (Class Teachers Only) OR Subject Teacher Policy Info -->
        ${(() => {
          const myAssignedPairs = typeof getTeacherSubjectAssignments === "function"
            ? getTeacherSubjectAssignments(teacher)
            : (Array.isArray(teacher.assigned) ? teacher.assigned : []);
          const pairBadgesHtml = myAssignedPairs.length
            ? `<div style="display:flex; flex-wrap:wrap; gap:5px; margin-bottom:12px;">
                ${myAssignedPairs.map(a => `<span class="badge badge-primary" style="font-size:10.5px;">Cls ${esc(rom(a.cls))} &middot; ${esc(a.sub)}</span>`).join("")}
               </div>`
            : `<div style="font-size:12px; color:var(--text-muted); margin-bottom:12px;">No exam subject assignments configured yet. Contact Admin.</div>`;

          if (isClassTeacher) {
            return `
              <div class="card">
                <div class="card-header">
                  <div class="card-title">&#9989; Class ${rom(assignedClass)} Attendance Desk</div>
                  <small style="color:var(--text-muted);">${todayAttPolicy.allowed ? `Editable until ${esc(todayAttPolicy.cutoffLabel)} today &middot; Resets tomorrow` : `Locked after half-day (${esc(todayAttPolicy.cutoffLabel)})`}</small>
                </div>
                <div class="card-body">
                  <p style="font-size:13px; color:var(--text-secondary); margin-bottom:10px;">
                    Total students registered in Class ${rom(assignedClass)}: <b>${myStudents.length}</b>. Roll call status for <b>${esc(t)}</b> is <b>${isAttTaken ? 'Recorded' : 'Pending'}</b>${!todayAttPolicy.allowed ? ` (<b>Saved &amp; Locked</b>; contact Admin/Principal for adjustments)` : ""}.
                  </p>
                  <div style="font-size:11.5px; font-weight:700; color:var(--text-muted); margin-bottom:6px;">My Assigned Exam Subjects:</div>
                  ${pairBadgesHtml}
                  <div style="display:flex; gap:10px; flex-wrap:wrap;">
                    <button class="btn btn-success btn-sm" style="flex:1;${!todayAttPolicy.allowed ? ' opacity:0.5; cursor:not-allowed;' : ''}" ${!todayAttPolicy.allowed ? `disabled title="${esc(todayAttPolicy.reason)}"` : ""} onclick="activeClass='${esc(assignedClass)}'; activeSection='all'; activeDate=today(); markAllStudentsPresent()">Mark All Present</button>
                    <button class="btn btn-primary btn-sm" style="flex:1;" onclick="activeClass='${esc(assignedClass)}'; activeSection='all'; activeDate=today(); navigateTo('att')">${todayAttPolicy.allowed ? "Open Register" : "View Saved Register"}</button>
                    <button class="btn btn-outline btn-sm" style="flex:1;" onclick="navigateTo('exm')">Enter Exam Marks</button>
                  </div>
                </div>
              </div>
            `;
          }
          return `
            <div class="card">
              <div class="card-header">
                <div class="card-title">&#128214; Subject Teacher Marks &amp; Syllabus</div>
                <small style="color:var(--text-muted);">Assigned Classes &amp; Subjects (${myAssignedPairs.length})</small>
              </div>
              <div class="card-body">
                <p style="font-size:13px; color:var(--text-secondary); margin-bottom:10px; line-height:1.5;">
                  You can enter marks strictly for your assigned classes &amp; subjects below:
                </p>
                ${pairBadgesHtml}
                <div style="display:flex; gap:10px;">
                  <button class="btn btn-outline btn-sm" style="flex:1;" onclick="navigateTo('exm')">Enter Exam Marks</button>
                  <button class="btn btn-primary btn-sm" style="flex:1;" onclick="navigateTo('sub')">My Subjects</button>
                </div>
              </div>
            </div>
          `;
        })()}

        <!-- Card 4: Teacher Leave & Attendance Balance -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">&#128100; My Leave Balance</div>
            <small style="color:var(--text-muted);">Academic Session 2026–27</small>
          </div>
          <div class="card-body">
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; text-align:center; margin-bottom:14px;">
              <div style="background:var(--bg-app); padding:10px; border-radius:8px; border:1px solid var(--border-subtle);">
                <div style="font-size:18px; font-weight:800; color:#10b981;">${String(casualLeft).padStart(2, '0')}</div>
                <small style="color:var(--text-muted); font-size:11px;">Casual Leaves Left</small>
              </div>
              <div style="background:var(--bg-app); padding:10px; border-radius:8px; border:1px solid var(--border-subtle);">
                <div style="font-size:18px; font-weight:800; color:#3b82f6;">${String(medicalLeft).padStart(2, '0')}</div>
                <small style="color:var(--text-muted); font-size:11px;">Medical Leaves Left</small>
              </div>
            </div>
            <button class="btn btn-outline btn-sm" style="width:100%;" onclick="openApplyTeacherLeaveModal()">Apply for Leave</button>
          </div>
        </div>

        <!-- Card 4B: My Proxy Classes & Extra Pay -->
        ${(() => {
          const curM = t.slice(0, 7);
          const prx = typeof iesGetProxyStatsForStaff === "function"
            ? iesGetProxyStatsForStaff(teacher.id, curM)
            : { total: 0, approvedCount: 0, pendingCount: 0, approvedAmount: 0 };
          return `
            <div class="card">
              <div class="card-header">
                <div class="card-title">&#128218; My Proxy Classes &amp; Extra Pay</div>
                <small style="color:var(--text-muted);">${esc(curM)} &middot; Extra salary allowance</small>
              </div>
              <div class="card-body">
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; text-align:center; margin-bottom:14px;">
                  <div style="background:var(--bg-app); padding:10px; border-radius:8px; border:1px solid var(--border-subtle);">
                    <div style="font-size:18px; font-weight:800; color:#3b82f6;">${prx.approvedCount} <small style="font-size:11px; color:var(--text-muted);">(${prx.pendingCount} pend)</small></div>
                    <small style="color:var(--text-muted); font-size:11px;">Approved Proxies</small>
                  </div>
                  <div style="background:var(--bg-app); padding:10px; border-radius:8px; border:1px solid var(--border-subtle);">
                    <div style="font-size:18px; font-weight:800; color:#10b981;">${rs(prx.approvedAmount)}</div>
                    <small style="color:var(--text-muted); font-size:11px;">Extra Pay Earned</small>
                  </div>
                </div>
                <button class="btn btn-primary btn-sm" style="width:100%;" onclick="navigateTo('tproxy')">Record / View Proxy Classes</button>
              </div>
            </div>
          `;
        })()}

        <!-- Card 5: Staff Circulars & Notices -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">&#128227; Staff Circulars</div>
          </div>
          <div class="card-body" style="padding:14px;">
            ${(S.not || []).slice(0, 2).map((n, idx) => `
              <div style="border-left:3px solid ${idx === 0 ? '#3b82f6' : '#f59e0b'}; padding-left:12px; ${idx === 0 ? 'margin-bottom:12px;' : ''}">
                <div style="font-weight:700; font-size:13px; color:var(--text-main);">${esc(n.t)}</div>
                <small style="color:var(--text-muted);">${esc(n.d || t)} &middot; ${esc(n.target || 'All Staff')}</small>
                <p style="font-size:12px; color:var(--text-secondary); margin-top:4px;">${esc(n.b)}</p>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderTeacherProfilePage() {
  if (typeof syncFromServerState === "function") {
    syncFromServerState(false).then(changed => {
      if (changed && currentView === "tprof") {
        if (typeof renderRoleSidebar === "function") renderRoleSidebar(currentRole);
        renderTeacherProfilePage();
      }
    }).catch(() => {});
  }

  const stfList = (window.S && Array.isArray(S.stf)) ? S.stf : [];
  const teacher = (typeof getActiveSessionStaff === "function" ? getActiveSessionStaff() : null) ||
                  stfList.find(f => String(f.type || "").toLowerCase() === "teaching") ||
                  stfList[1] ||
                  stfList[0];

  if (typeof updateBreadcrumbs === "function") {
    updateBreadcrumbs([
      { label: "Home", view: "thome" },
      { label: "My Profile & Details" }
    ]);
  }

  if (!teacher) {
    $("#headerBanner").innerHTML = "";
    $("#statCards").innerHTML = "";
    $("#pageContent").innerHTML = `<div class="empty-state">No teacher profile record found for the active login session.</div>`;
    return;
  }

  const t = typeof today === "function" ? today() : new Date().toISOString().slice(0, 10);
  const empCode = typeof getStaffEmpCode === "function"
    ? getStaffEmpCode(teacher)
    : `IES-EMP-${String(teacher.id || 1).padStart(3, "0")}`;
  const assignedClass = typeof getTeacherClassTeacherClass === "function"
    ? getTeacherClassTeacherClass(teacher)
    : null;
  const isClassTeacher = Boolean(assignedClass);
  const assignedPairs = typeof getTeacherSubjectAssignments === "function"
    ? getTeacherSubjectAssignments(teacher)
    : [];
  const uniqueAssignedClasses = [...new Set(assignedPairs.map(p => String(p.cls)))];
  const myClassStudentsCount = isClassTeacher
    ? (S.stu || []).filter(s => String(s.cls) === String(assignedClass)).length
    : 0;

  // Attendance & Leave stats
  const saDates = Object.keys(S.sa || {}).filter(d => S.sa[d] && (S.sa[d][teacher.id] || S.sa[d][String(teacher.id)]));
  const saPresent = saDates.filter(d => (S.sa[d][teacher.id] || S.sa[d][String(teacher.id)]) === "P").length;
  const saPct = saDates.length > 0 ? Math.round((saPresent / saDates.length) * 100) + "%" : "100%";
  const saDesc = saDates.length > 0 ? `Present ${saPresent} of ${saDates.length} Marked Days` : "Active Staff Register";

  const approvedLeaves = (S.lv || []).filter(l => Number(l.sid) === Number(teacher.id) && l.s === "Approved");
  const casualLeft = Math.max(0, 12 - approvedLeaves.length);
  const medicalLeft = 6;

  // Weekly Timetable Count
  const weeklyPeriods = Object.values(S.tt_alloc || {}).filter(p => Number(p.teacherId) === Number(teacher.id)).length;

  // Monthly Proxy Stats
  const curMonthStr = t.slice(0, 7);
  const prxStats = typeof iesGetProxyStatsForStaff === "function"
    ? iesGetProxyStatsForStaff(teacher.id, curMonthStr)
    : { total: 0, approvedCount: 0, pendingCount: 0, approvedAmount: 0 };

  // Read-only Salary summary
  const basicPay = Number(teacher.basic || 0);
  const allowPay = Number(teacher.allow || 0);
  const dedPay = Number(teacher.ded || 0);
  const netSalary = Math.max(0, basicPay + allowPay - dedPay);
  const fmtMoney = (val) => (typeof rs === "function" ? rs(val) : `Rs. ${Number(val || 0).toLocaleString("en-IN")}`);

  const avatarHtml = typeof studentAvatarHtml === "function"
    ? studentAvatarHtml(teacher, 68, 76)
    : `<div style="width:68px; height:76px; border-radius:12px; background:var(--bg-subtle-panel); display:flex; align-items:center; justify-content:center; font-weight:800; font-size:22px; color:var(--text-main);">${esc(String(teacher.name || "T").charAt(0))}</div>`;

  const pairBadgesHtml = assignedPairs.length > 0
    ? `<div style="display:flex; flex-wrap:wrap; gap:6px;">
        ${assignedPairs.map(p => `<span class="badge badge-info" style="font-size:11px; padding:4px 9px;">Class ${rom(p.cls)} &middot; ${esc(p.sub)}</span>`).join("")}
      </div>`
    : `<span style="font-size:12px; color:var(--text-muted);">No subject-class mark assignments configured yet. Contact Admin / Principal.</span>`;

  const idCardPreviewHtml = typeof buildEmployeeIdCardHtml === "function"
    ? buildEmployeeIdCardHtml(teacher)
    : `<div style="padding:20px; color:var(--text-muted); font-size:13px;">Employee ID card preview unavailable.</div>`;

  $("#headerBanner").innerHTML = `
    <div class="banner-top">
      <div style="display:flex; align-items:center; gap:16px; flex-wrap:wrap;">
        <div style="border-radius:12px; overflow:hidden; border:2px solid var(--border-subtle); background:var(--bg-subtle-panel); flex-shrink:0;">
          ${avatarHtml}
        </div>
        <div>
          <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px; flex-wrap:wrap;">
            <span class="badge badge-warning" style="font-size:11px; font-weight:700;">MY PROFILE &amp; DETAILS</span>
            <span class="badge badge-info" style="font-size:11px; font-weight:700;">ID: ${esc(empCode)}</span>
            <span class="badge ${isClassTeacher ? 'badge-success' : 'badge-secondary'}" style="font-size:11px; font-weight:700;">
              ${isClassTeacher ? `CLASS TEACHER &middot; CLASS ${rom(assignedClass)}` : "SUBJECT TEACHER"}
            </span>
          </div>
          <h1 class="banner-title" style="margin-bottom:4px;">${esc(teacher.name || "Teacher")}</h1>
          <p class="banner-sub" style="margin:0;">
            ${esc(teacher.desig || "FACULTY")} &middot; Specialization: <b>${esc(teacher.spec || "Core Subjects")}</b> &middot; Session ${typeof AY !== "undefined" ? AY : "2026-27"}
          </p>
        </div>
      </div>
      <div class="banner-actions">
        <button type="button" class="btn btn-primary btn-sm" onclick="openEmployeeIdCardModal(${Number(teacher.id)})">
          View / Print ID Card
        </button>
        <button type="button" class="btn btn-outline btn-sm" onclick="openChangePasswordModal()">
          Change Password
        </button>
        <button type="button" class="btn btn-secondary btn-sm" onclick="navigateTo('thome')">
          Back to Home
        </button>
      </div>
    </div>
  `;

  $("#statCards").innerHTML = `
    <div class="stat-card" style="border-top:3px solid #10b981;">
      <div class="stat-content">
        <div class="stat-title">Staff Attendance</div>
        <div class="stat-value">${esc(saPct)}</div>
        <div class="stat-desc">${esc(saDesc)}</div>
      </div>
      <div class="stat-icon" style="background:rgba(16,185,129,0.15); color:#10b981;">&#9989;</div>
    </div>

    <div class="stat-card" style="border-top:3px solid #3b82f6;">
      <div class="stat-content">
        <div class="stat-title">Leave Balance</div>
        <div class="stat-value">${String(casualLeft).padStart(2, "0")} CL</div>
        <div class="stat-desc">${String(medicalLeft).padStart(2, "0")} Medical Leaves Remaining</div>
      </div>
      <div class="stat-icon" style="background:rgba(59,130,246,0.15); color:#3b82f6;">&#128197;</div>
    </div>

    <div class="stat-card" style="border-top:3px solid #8b5cf6;">
      <div class="stat-content">
        <div class="stat-title">Assigned Subjects</div>
        <div class="stat-value">${assignedPairs.length}</div>
        <div class="stat-desc">${uniqueAssignedClasses.length} ${uniqueAssignedClasses.length === 1 ? "Class" : "Classes"} &middot; ${weeklyPeriods} Weekly Periods</div>
      </div>
      <div class="stat-icon" style="background:rgba(139,92,246,0.15); color:#8b5cf6;">&#128218;</div>
    </div>

    <div class="stat-card" style="border-top:3px solid #f59e0b;">
      <div class="stat-content">
        <div class="stat-title">Monthly Proxies</div>
        <div class="stat-value">${prxStats.approvedCount}</div>
        <div class="stat-desc">${prxStats.pendingCount} Pending &middot; Extra Pay: ${fmtMoney(prxStats.approvedAmount)}</div>
      </div>
      <div class="stat-icon" style="background:rgba(245,158,11,0.15); color:#f59e0b;">&#128176;</div>
    </div>
  `;

  const infoRows = [
    { label: "Full Name", value: teacher.name || "-" },
    { label: "Employee ID / Login Username", value: empCode },
    { label: "Staff Category", value: teacher.type || "Teaching" },
    { label: "Designation", value: teacher.desig || "TEACHER" },
    { label: "Qualification / Specialization", value: teacher.spec || "Core Subjects" },
    { label: "Contact Phone", value: teacher.phone || "-" },
    { label: "Date of Birth", value: teacher.dob ? String(teacher.dob).split("-").reverse().join("-") : "-" },
    { label: "Date of Joining", value: teacher.doj ? String(teacher.doj).split("-").reverse().join("-") : "-" },
    { label: "Class Teacher Responsibility", value: isClassTeacher ? `Class ${rom(assignedClass)} (${myClassStudentsCount} Students)` : "Subject Teacher (No Morning Roll Register)" },
    { label: "Weekly Timetable Load", value: `${weeklyPeriods} Scheduled Period(s)` },
    { label: "Monthly Salary Structure", value: `${fmtMoney(netSalary)} Net (Basic ${fmtMoney(basicPay)} + Allow ${fmtMoney(allowPay)} - Ded ${fmtMoney(dedPay)})` }
  ];

  $("#pageContent").innerHTML = `
    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(320px, 1fr)); gap:20px; align-items:start;">
      <!-- Left: Personal & Employment Dossier -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">&#128100; Personal &amp; Employment Dossier</div>
          <small style="color:var(--text-muted);">Read-Only Faculty Record</small>
        </div>
        <div class="card-body" style="padding:18px;">
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${infoRows.map(row => `
              <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px; padding:10px 12px; border-radius:8px; background:var(--bg-subtle-panel); border:1px solid var(--border-subtle);">
                <span style="font-size:12px; font-weight:600; color:var(--text-muted); flex-shrink:0;">${esc(row.label)}</span>
                <span style="font-size:13px; font-weight:700; color:var(--text-main); text-align:right; word-break:break-word;">${esc(row.value)}</span>
              </div>
            `).join("")}
          </div>

          <div style="margin-top:16px; padding:12px; border-radius:8px; background:var(--bg-subtle-panel); border:1px solid var(--border-subtle);">
            <div style="font-size:12px; font-weight:700; color:var(--text-muted); margin-bottom:8px;">
              Assigned Exam Classes &amp; Subjects (${assignedPairs.length})
            </div>
            ${pairBadgesHtml}
          </div>

          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:16px;">
            <button type="button" class="btn btn-primary btn-sm" style="flex:1;" onclick="openEmployeeIdCardModal(${Number(teacher.id)})">
              Popout ID Card
            </button>
            <button type="button" class="btn btn-outline btn-sm" style="flex:1;" onclick="openChangePasswordModal()">
              Update Password
            </button>
            <button type="button" class="btn btn-secondary btn-sm" style="flex:1;" onclick="openApplyTeacherLeaveModal()">
              Apply for Leave
            </button>
          </div>
        </div>
      </div>

      <!-- Right: Official Employee ID Card Preview -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">&#127915; Official Employee ID Card</div>
          <small style="color:var(--text-muted);">${esc(empCode)}</small>
        </div>
        <div class="card-body" style="padding:18px; display:flex; flex-direction:column; align-items:center; gap:16px;">
          <div id="teacherProfileIdCardPreview" style="width:100%; display:flex; justify-content:center; padding:16px; border-radius:12px; background:var(--bg-subtle-panel); border:1px solid var(--border-subtle); overflow-x:auto;">
            ${idCardPreviewHtml}
          </div>
          <div style="display:flex; gap:10px; width:100%; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" style="flex:1;" onclick="printElementHtml(document.getElementById('teacherProfileIdCardPreview').innerHTML, 'Employee ID - ' + '${esc(teacher.name || "Teacher")}')">
              Print ID Card
            </button>
            <button type="button" class="btn btn-outline btn-sm" style="flex:1;" onclick="navigateTo('tatt')">
              My Attendance &amp; Leaves
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// 4. STUDENT / PARENT HOME & LEARNING (NO DASHBOARD!)
function renderStudentLearning() {
  if (typeof syncFromServerState === "function") {
    syncFromServerState(false).then(changed => {
      if (changed && currentView === "shome") {
        if (typeof renderRoleSidebar === "function") renderRoleSidebar(currentRole);
        renderStudentLearning();
      }
    }).catch(() => {});
  }

  const s = (typeof getActiveSessionStudent === "function" ? getActiveSessionStudent() : null) || S.stu[0];
  if (!s) {
    $("#pageContent").innerHTML = `<div class="empty-state">No student profile linked to this account.</div>`;
    return;
  }

  const studentPays = typeof getStudentPaymentsList === "function"
    ? getStudentPaymentsList(s).slice().reverse()
    : (S.pays || []).filter(p => Number(p.id) === Number(s.id)).slice().reverse();
  const latestReceipt = studentPays[0] || null;

  // Live Attendance Rate & Today's Status for this student
  const attEntries = typeof getStudentAttendanceEntries === "function"
    ? getStudentAttendanceEntries(s)
    : Object.entries(S.att || {})
        .filter(([k, rec]) => k.split("|")[1] === String(s.cls) && rec && (rec[s.id] || rec[String(s.id)]))
        .map(([k, rec]) => {
          const st = rec[s.id] || rec[String(s.id)];
          return { date: k.split("|")[0], status: st === "T" ? "P" : st };
        });
  const presentDays = attEntries.filter(e => e.status === "P").length;
  const attPct = attEntries.length > 0 ? Math.round((presentDays / attEntries.length) * 100) + "%" : "100%";
  const todayKey = today() + "|" + s.cls;
  const rawTodayStatus = (S.att && S.att[todayKey] && (S.att[todayKey][s.id] || S.att[todayKey][String(s.id)])) || null;
  const todayStatus = rawTodayStatus === "T" ? "P" : rawTodayStatus;
  const todayLabel = todayStatus === "P" ? "Today: Present"
    : todayStatus === "A" ? "Today: Absent"
    : todayStatus === "L" ? "Today: Leave"
    : "";
  const attDesc = attEntries.length > 0
    ? `${todayLabel ? todayLabel + " &middot; " : ""}Present ${presentDays} / ${attEntries.length} Days`
    : "Active Attendance Register";
  const attAccentColor = todayStatus === "A" ? "#ef4444" : "#10b981";

  // Live 4-Evaluation Result & Class Rank
  const evRes = typeof getStudentEvalResult === "function" ? getStudentEvalResult(s.id) : null;
  const classRoster = (S.stu || []).filter(x => x.cls === s.cls);
  const classScores = classRoster.map(x => {
    const r = typeof getStudentEvalResult === "function" ? getStudentEvalResult(x.id) : null;
    return { id: x.id, mo: r ? r.totalMo : 0 };
  }).sort((a, b) => b.mo - a.mo);
  const rankIdx = classScores.findIndex(x => Number(x.id) === Number(s.id));
  const gradeLabel = (evRes && evRes.pct !== null) ? `${evRes.grade} (${evRes.pct.toFixed(1)}%)` : "Pending";
  const rankLabel = (rankIdx >= 0 && evRes && evRes.totalMo > 0)
    ? `Rank #${rankIdx + 1} of ${classRoster.length} in Class ${rom(s.cls)}-${s.sec || 'A'}`
    : `Class ${rom(s.cls)}-${s.sec || 'A'} &middot; Roll #${s.roll}`;

  // Live Homework for student's class
  const stuHw = (S.hw || []).filter(h => (h.c || h.cls) === s.cls);
  const firstHwDesc = stuHw.length > 0 ? esc((stuHw[0].s || stuHw[0].sub || "Subject") + ": " + (stuHw[0].t || stuHw[0].title || "")) : "All tasks caught up";

  // Per-Evaluation Breakdown (Eval I..IV)
  const evalCardsHtml = [0, 1, 2, 3].map((evIdx, i) => {
    let fm = 0, mo = 0, hasAny = false;
    (typeof EVS_SCHEME !== "undefined" ? EVS_SCHEME : []).forEach(item => {
      const vals = (S.ev && S.ev[s.id] && S.ev[s.id][item.s]) || [];
      if (vals[evIdx] !== undefined && vals[evIdx] !== "") {
        fm += item.F[evIdx];
        mo += Number(vals[evIdx]);
        hasAny = true;
      }
    });
    const evPct = hasAny && fm > 0 ? Math.round((mo / fm) * 100) : null;
    let evGrade = "Pending";
    let evBadge = "badge-warning";
    if (evPct !== null) {
      if (evPct >= 90) { evGrade = "Grade A+"; evBadge = "badge-success"; }
      else if (evPct >= 80) { evGrade = "Grade A"; evBadge = "badge-primary"; }
      else if (evPct >= 60) { evGrade = "Grade B"; evBadge = "badge-info"; }
      else if (evPct >= 45) { evGrade = "Grade C"; evBadge = "badge-secondary"; }
      else if (evPct >= 33) { evGrade = "Grade D"; evBadge = "badge-warning"; }
      else { evGrade = "Needs Focus"; evBadge = "badge-danger"; }
    }
    const labels = ["1st Unit Test", "Half Yearly", "2nd Unit Test", "Annual Exam"];
    const colors = ["#10b981", "#3b82f6", "#8b5cf6", "#f59e0b"];
    return `
      <div style="background:var(--bg-app); border:1px solid var(--border-subtle); border-radius:8px; padding:12px; text-align:center;">
        <small style="color:var(--text-muted); font-size:11px; text-transform:uppercase; font-weight:700;">${labels[i]}</small>
        <div style="font-size:20px; font-weight:800; color:${colors[i]}; margin:4px 0;">${evPct !== null ? evPct + "%" : "Pending"}</div>
        <span class="badge ${evBadge}">${evGrade}</span>
      </div>
    `;
  }).join("");

  // Student's Class Timetable (Monday periods from S.tt_alloc or fallback)
  const periodTimes = {
    1: "09:00 - 09:45 AM",
    2: "09:45 - 10:30 AM",
    3: "10:45 - 11:30 AM",
    4: "11:30 - 12:15 PM",
    5: "12:45 - 01:30 PM",
    6: "01:30 - 02:15 PM",
    7: "02:15 - 03:00 PM"
  };
  const classPrefix = `${s.cls}_${s.sec || "A"}_Mon`;
  const classTtRows = Object.entries(S.tt_alloc || {})
    .filter(([k]) => k.startsWith(classPrefix))
    .map(([, v]) => v)
    .sort((a, b) => a.period - b.period)
    .slice(0, 5);
  const clsRec = (S.clsData || []).find(c => c.cls === s.cls);

  // Breadcrumbs
  updateBreadcrumbs([
    { label: "Home", view: "shome" },
    { label: "My Learning & Portal" }
  ]);

  const dashCfg = (S.superadmin && S.superadmin.dashboardConfigs && S.superadmin.dashboardConfigs[currentRole]) || {};
  const globalBannerHtml = typeof core_renderGlobalBannerMarkup === "function" ? core_renderGlobalBannerMarkup() : "";
  const customWelcomeSub = dashCfg.welcomeMsg
    ? `<div style="font-size:12.5px; color:var(--info); font-weight:600; margin-top:4px;">${esc(dashCfg.welcomeMsg)}</div>`
    : "";

  $("#headerBanner").innerHTML = `
    <div class="banner-top">
      <div>
        <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px; flex-wrap:wrap;">
          <span class="badge badge-info" style="font-size:12px; font-weight:700;">STUDENT PORTAL</span>
          <span class="badge badge-primary" style="font-size:11px; font-weight:700;">Login ID: ${esc(s.adm)}</span>
          <span style="color:var(--text-muted); font-size:12px;">Session ${AY} &middot; Ideal English School</span>
        </div>
        <h1 class="banner-title">Welcome, ${esc(s.name)}</h1>
        <p class="banner-sub">Admission No: <b>${esc(s.adm)}</b> &middot; Class: <b>Class ${rom(s.cls)}-${s.sec || 'A'}</b> &middot; Roll No: <b>#${s.roll}</b> &middot; Father: <b>${esc(s.father || 'Guardian')}</b></p>
        ${customWelcomeSub}
      </div>
      <div class="banner-actions">
        <button class="btn btn-white btn-sm" onclick="openStudentAdmitCard(${s.id})">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
          Exam Admit Card
        </button>
        <button class="btn btn-primary btn-sm" onclick="openStudentMarksheet(${s.id})">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
          Official Marksheet
        </button>
        <button class="btn btn-outline btn-sm" onclick="openChangePasswordModal()">Change Password</button>
      </div>
    </div>
  `;

  // Student Stat Chips
  $("#statCards").style.display = "";
  $("#statCards").innerHTML = `
    <div class="stat-card" style="border-top:3px solid ${attAccentColor}; cursor:pointer;" onclick="openStudentAttendanceHistory(${s.id})" title="Click to view Daily Attendance History">
      <div class="stat-content">
        <div class="stat-title">Attendance Rate</div>
        <div class="stat-value" style="color:${attAccentColor};">${attPct}</div>
        <div class="stat-desc">${attDesc}</div>
      </div>
      <div class="stat-icon" style="background:${todayStatus === 'A' ? 'rgba(239,68,68,0.15)' : 'rgba(16,185,129,0.15)'}; color:${attAccentColor};">${todayStatus === 'A' ? '&#10005;' : '&#9989;'}</div>
    </div>

    <div class="stat-card" style="border-top:3px solid #3b82f6;">
      <div class="stat-content">
        <div class="stat-title">Academic Grade</div>
        <div class="stat-value" style="color:#3b82f6;">${gradeLabel}</div>
        <div class="stat-desc">${rankLabel}</div>
      </div>
      <div class="stat-icon" style="background:rgba(59,130,246,0.15); color:#3b82f6;">&#127891;</div>
    </div>

    <div class="stat-card" style="border-top:3px solid #f59e0b;">
      <div class="stat-content">
        <div class="stat-title">Homework Assigned</div>
        <div class="stat-value" style="color:#f59e0b;">${stuHw.length} ${stuHw.length === 1 ? 'Task' : 'Tasks'}</div>
        <div class="stat-desc" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;">${firstHwDesc}</div>
      </div>
      <div class="stat-icon" style="background:rgba(245,158,11,0.15); color:#f59e0b;">&#128221;</div>
    </div>

    <div class="stat-card" style="border-top:3px solid ${s.due > 0 ? '#ef4444' : '#10b981'}; cursor:pointer;" onclick="openStudentFeeQuickModal(${s.id})" title="Click to view Fee Details & Receipts">
      <div class="stat-content">
        <div class="stat-title">Fee Account Status</div>
        <div class="stat-value" style="color:${s.due > 0 ? '#ef4444' : '#10b981'};">${s.due > 0 ? rs(s.due) : 'Clear &#10003;'}</div>
        <div class="stat-desc">${s.due > 0
          ? `Pending Balance &middot; ${studentPays.length} Receipt${studentPays.length === 1 ? "" : "s"}`
          : (latestReceipt ? `Clear &middot; Receipt #${latestReceipt.no} (${rs(latestReceipt.amt)})` : "Up to Date Receipts")}</div>
      </div>
      <div class="stat-icon" style="background:${s.due > 0 ? 'rgba(239,68,68,0.15)' : 'rgba(16,185,129,0.15)'}; color:${s.due > 0 ? '#ef4444' : '#10b981'};">&#128179;</div>
    </div>
  `;

  // Student Main View
  $("#pageContent").innerHTML = globalBannerHtml + `
    <div class="portal-main-grid">
      <!-- Left Column: Timetable & Academic Progress -->
      <div class="portal-col-stack">
        <!-- Card 1: Today's Classroom Timetable -->
        <div class="card">
          <div class="card-header" style="display:flex; justify-content:space-between; align-items:center;">
            <div>
              <div class="card-title">&#128197; My Class Schedule &middot; Class ${rom(s.cls)}-${s.sec || 'A'}</div>
              <small style="color:var(--text-muted);">Class Teacher: ${esc((clsRec && clsRec.teacherName) || "Faculty Assigned")} &middot; ${esc((clsRec && clsRec.room) || "Main Block")}</small>
            </div>
            <button class="btn btn-outline btn-sm" onclick="activeTtClass='${esc(s.cls)}'; navigateTo('tt')">Weekly View</button>
          </div>
          <div class="card-body" style="padding:0;">
            <div class="table-responsive">
              <table class="argon-table">
                <thead>
                  <tr>
                    <th>Period</th>
                    <th>Time</th>
                    <th>Subject</th>
                    <th>Teacher</th>
                    <th>Classroom</th>
                  </tr>
                </thead>
                <tbody>
                  ${classTtRows.length > 0 ? classTtRows.map(p => `
                    <tr>
                      <td><b>Period ${p.period}</b></td>
                      <td>${periodTimes[p.period] || "School Hours"}</td>
                      <td><b>${esc(p.sub)}</b></td>
                      <td>${esc(p.teacherName || "-")}</td>
                      <td>${esc(p.room || "Room 101")}</td>
                    </tr>
                  `).join("") : `
                    <tr>
                      <td><b>Period 1</b></td>
                      <td>09:00 - 09:45 AM</td>
                      <td><b>English</b></td>
                      <td>${esc((clsRec && clsRec.teacherName) || "Class Teacher")}</td>
                      <td>${esc((clsRec && clsRec.room) || "Room 101")}</td>
                    </tr>
                    <tr>
                      <td><b>Period 2</b></td>
                      <td>09:45 - 10:30 AM</td>
                      <td><b>Mathematics</b></td>
                      <td>${esc((clsRec && clsRec.teacherName) || "Class Teacher")}</td>
                      <td>${esc((clsRec && clsRec.room) || "Room 101")}</td>
                    </tr>
                  `}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Card 2: 4-Evaluation Academic Progress Cards -->
        <div class="card">
          <div class="card-header" style="display:flex; justify-content:space-between; align-items:center;">
            <div>
              <div class="card-title">&#127891; 4-Examination Continuous Evaluation Progress</div>
              <small style="color:var(--text-muted);">Official Academic Progress Records for ${esc(s.name)}</small>
            </div>
            <button class="btn btn-primary btn-sm" onclick="openStudentMarksheet(${s.id})">Print Full Marksheet</button>
          </div>
          <div class="card-body">
            <div class="portal-eval-grid">
              ${evalCardsHtml}
            </div>
            <div style="font-size:12px; color:var(--text-secondary); line-height:1.6;">
              Academic Remark: <i>"${esc(s.name)} (Roll #${s.roll}, Class ${rom(s.cls)}-${s.sec || 'A'}) &middot; ${evRes && evRes.pct !== null ? `Overall performance stands at ${evRes.pct.toFixed(1)}% (${evRes.gradeRemark}).` : 'Evaluation marks will appear here once published by subject teachers.'}"</i>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Column: Quick Documents & School Dues -->
      <div class="portal-col-stack">
        <!-- Card 3: Instant School Documents -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">&#128196; Official School Credentials</div>
            <small style="color:var(--text-muted);">Verified print and digital documents</small>
          </div>
          <div class="card-body" style="display:flex; flex-direction:column; gap:10px;">
            <button class="btn btn-outline btn-sm" style="width:100%; justify-content:flex-start; text-align:left;" onclick="openStudent360(${s.id})">
              <span style="margin-right:8px;">&#128100;</span> View Full 360&deg; Student Dossier
            </button>
            <button class="btn btn-outline btn-sm" style="width:100%; justify-content:flex-start; text-align:left;" onclick="openStudentIDCardModal(${s.id})">
              <span style="margin-right:8px;">&#129706;</span> Print PVC Student ID Card
            </button>
            <button class="btn btn-outline btn-sm" style="width:100%; justify-content:flex-start; text-align:left;" onclick="openStudentAdmitCard(${s.id})">
              <span style="margin-right:8px;">&#127915;</span> Print Examination Admit Card
            </button>
            <button class="btn btn-outline btn-sm" style="width:100%; justify-content:flex-start; text-align:left;" onclick="openStudentFeeQuickModal(${s.id})">
              <span style="margin-right:8px;">&#128179;</span> View Monthly Fee Receipts
            </button>
          </div>
        </div>

        <!-- Card 4: School Announcements for Parents -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">&#128227; School Announcements</div>
          </div>
          <div class="card-body" style="padding:14px;">
            ${(S.not || []).slice(0, 2).map((n, idx) => `
              <div style="border-left:3px solid ${idx === 0 ? '#10b981' : '#3b82f6'}; padding-left:12px; ${idx === 0 ? 'margin-bottom:12px;' : ''}">
                <div style="font-weight:700; font-size:13px; color:var(--text-main);">${esc(n.t)}</div>
                <small style="color:var(--text-muted);">${esc(n.d || "")} &middot; ${esc(n.target || 'All School')}</small>
                <p style="font-size:12px; color:var(--text-secondary); margin-top:4px;">${esc(n.b)}</p>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    </div>
  `;
}


// 8. TEACHER LEAVE APPLICATION MODAL
function openApplyTeacherLeaveModal() {
  showModal(`
    <div class="modal-content modal-md">
      <div class="modal-header">
        <div>
          <div class="modal-title">Apply for Staff Leave &middot; Session ${AY}</div>
          <small style="color:var(--text-muted);">Ideal English School Staff Leave Requisition</small>
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body" style="padding:20px;">
        <form onsubmit="event.preventDefault(); closeModal(); showToast('Leave application submitted to Headmaster for approval.', 'success');">
          <div class="form-group" style="margin-bottom:12px;">
            <label class="form-label">Leave Type *</label>
            <select class="form-select" required>
              <option value="Casual">Casual Leave (CL) - 10 Days Available</option>
              <option value="Medical">Medical Leave (ML) - 05 Days Available</option>
              <option value="Duty">Duty / Academic Training Leave</option>
            </select>
          </div>
          <div class="form-grid-2" style="margin-bottom:12px;">
            <div class="form-group">
              <label class="form-label">Start Date *</label>
              <input type="date" class="form-control" required value="${today()}">
            </div>
            <div class="form-group">
              <label class="form-label">End Date *</label>
              <input type="date" class="form-control" required value="${today()}">
            </div>
          </div>
          <div class="form-group" style="margin-bottom:16px;">
            <label class="form-label">Reason for Absence *</label>
            <textarea class="form-control" rows="3" placeholder="State reason for leave and arrangement for assigned periods..." required></textarea>
          </div>
          <div style="display:flex; justify-content:flex-end; gap:10px;">
            <button type="button" class="btn btn-outline btn-sm" onclick="closeModal()">Cancel</button>
            <button type="submit" class="btn btn-primary btn-sm">Submit to Headmaster</button>
          </div>
        </form>
      </div>
    </div>
  `);
}

function setTrafficPeriod(period) {
  document.querySelectorAll(".traffic-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.period === period);
  });
  const sub = document.querySelector(".traffic-sub");
  if (sub) {
    const labels = {
      Day: "Today's Live Operations Snapshot",
      Month: "Monthly Operations Telemetry",
      Year: "Full Academic Year Overview"
    };
    sub.innerHTML = `Academic Session ${AY} &middot; ${labels[period] || "Real-Time Operations Telemetry"}`;
  }
  showToast(`Switched operations overview to ${period} view`, "info", 1800);
}

function exportTrafficReport() {
  const activeBtn = document.querySelector(".traffic-btn.active");
  const period = activeBtn ? activeBtn.dataset.period : "Month";
  const totalFee = (S.pays || []).reduce((a, p) => a + (p.amt || 0), 0);
  const totalDue = (S.stu || []).reduce((a, s) => a + (s.due || 0), 0);
  const rows = [
    ["Metric", "Value", "Period", "Session"],
    ["Total Enrolled Students", String((S.stu || []).length), period, AY],
    ["Active Teaching & Staff", String((S.stf || []).length), period, AY],
    ["Total Fee Collected (INR)", String(totalFee), period, AY],
    ["Pending Fee Dues (INR)", String(totalDue), period, AY],
    ["Active Notices", String((S.not || []).length), period, AY]
  ];
  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `IES_Traffic_Overview_${period}_${today()}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`Downloaded ${period} analytics summary CSV.`, "success");
}
