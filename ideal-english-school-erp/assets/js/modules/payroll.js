// ==========================================
// MODULE 10: FINANCE, PAYROLL & BANK ANNEXURE (Flowcharts 01 to 11)
// ==========================================
// ==========================================================================
// FINANCE, PAYROLL & BANK ANNEXURE UI CONTROLLER (Flowcharts 01 to 11)
// ==========================================================================

function getPayrollMonthOptions() {
  const cur = typeof today === "function" ? today().slice(0, 7) : "2026-11";
  const set = new Set([cur, activeSalaryMonth, "2026-11", "2026-10", "2026-09", "2026-08"]);
  if (typeof S !== "undefined" && S) {
    if (Array.isArray(S.proxies)) {
      S.proxies.forEach(p => {
        const m = String((p && p.date) || "").slice(0, 7);
        if (/^\d{4}-\d{2}$/.test(m)) set.add(m);
      });
    }
    if (S.pr) {
      Object.keys(S.pr).forEach(m => {
        if (/^\d{4}-\d{2}$/.test(m)) set.add(m);
      });
    }
  }
  return Array.from(set).filter(Boolean).sort().reverse();
}

function renderPayroll(initialTab) {
  ensureFinancePayrollState();
  if (initialTab) activePayrollTab = initialTab;

  const currentMonth = activeSalaryMonth;
  const currentPayroll = S.pr ? S.pr[currentMonth] : null;

  $("#headerBanner").innerHTML = `
    <div class="banner-top">
      <div>
        <h1 class="banner-title">Finance, Payroll & Bank Annexure Hub</h1>
        <p class="banner-sub">Single Source of Truth: Automated Attendance Deductions, Multi-Tier Approvals, Verified Bank Annexures & Confidential Payslips</p>
      </div>
      <div class="banner-actions">
        <button class="btn btn-white btn-sm" onclick="openRunPayrollModal('${currentMonth}')">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
          Process Monthly Payroll
        </button>
        <button class="btn btn-success btn-sm" onclick="openBankAnnexureModal('${currentMonth}')">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line></svg>
          Bank Salary Annexure
        </button>
      </div>
    </div>
  `;
  $("#statCards").innerHTML = "";

  // 6 Tab Navigation matching PDF Flowchart Architecture
  const tabs = [
    { id: "flow", label: "Operational Architecture", icon: "&#9881;", badge: "Flow 01-11" },
    { id: "proc", label: "Monthly Payroll Processing", icon: "&#128181;", badge: currentPayroll ? currentPayroll.status : "Pending" },
    { id: "annex", label: "Bank Salary Annexure", icon: "&#127974;", badge: Object.keys(S.monthlyBankAnnexures || {}).length + " Month(s)" },
    { id: "tmpl", label: "Configurable Templates", icon: "&#128196;", badge: S.bankTemplates.length + " Banks" },
    { id: "struct", label: "Salary Structures & Bank Profiles", icon: "&#128104;&#8205;&#127979;", badge: S.stf.length + " Staff" },
    { id: "slips", label: "Staff Portal Payslips", icon: "&#128220;", badge: "Confidential" }
  ];

  let bodyContent = `
    <div class="nav-tabs" style="margin-bottom: 20px; border-bottom: 1px solid var(--border-subtle);">
      ${tabs.map(t => `
        <button class="nav-tab ${activePayrollTab === t.id ? 'active' : ''}" onclick="switchPayrollTab('${t.id}')" style="display: inline-flex; align-items: center; gap: 8px;">
          <span>${t.icon}</span>
          <span>${t.label}</span>
          <span class="badge ${activePayrollTab === t.id ? 'badge-primary' : 'badge-secondary'}" style="font-size: 10px; padding: 2px 6px;">${t.badge}</span>
        </button>
      `).join("")}
    </div>
    <div id="payrollTabContainer">
  `;

  if (activePayrollTab === "flow") {
    bodyContent += renderPayrollFlowchartHtml();
  } else if (activePayrollTab === "proc") {
    bodyContent += renderPayrollProcessingHtml();
  } else if (activePayrollTab === "annex") {
    bodyContent += renderBankAnnexureHtml();
  } else if (activePayrollTab === "tmpl") {
    bodyContent += renderBankTemplatesHtml();
  } else if (activePayrollTab === "struct") {
    bodyContent += renderSalaryStructuresHtml();
  } else if (activePayrollTab === "slips") {
    bodyContent += renderStaffPayslipsHtml();
  }

  bodyContent += `</div>`;
  $("#pageContent").innerHTML = bodyContent;
}

function switchPayrollTab(tabId) {
  activePayrollTab = tabId;
  renderPayroll();
}

function openRunPayrollModal(monthStr) {
  if (monthStr) activeSalaryMonth = monthStr;
  renderPayroll("proc");
  showToast(`Loaded monthly payroll worksheet for ${activeSalaryMonth}. Review deductions and submit or approve.`, "info");
}

function openBankAnnexureModal(monthStr) {
  if (monthStr) activeSalaryMonth = monthStr;
  renderPayroll("annex");
  showToast(`Opened Bank Salary Annexure generator for ${activeSalaryMonth}.`, "info");
}

// ==========================================================================
// TAB 1: OPERATIONAL ARCHITECTURE & MONTHLY LIFECYCLE (Flowcharts 01, 10, 11)
// ==========================================================================
function renderPayrollFlowchartHtml() {
  const currentMonth = activeSalaryMonth;
  const currentPr = S.pr ? S.pr[currentMonth] : null;
  const isApproved = currentPr && currentPr.status === "Approved & Locked";
  const unverifiedCount = S.stf.filter(f => f.bankVerified === false).length;

  return `
    <div class="card" style="margin-bottom: 20px; background: linear-gradient(180deg, #1e2433 0%, #171b26 100%); border: 1px solid rgba(59,130,246,0.3);">
      <div class="card-header" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
        <div>
          <div class="card-title" style="display: flex; align-items: center; gap: 10px;">
            <span style="font-size: 20px;">&#128188;</span>
            <span>Finance, Payroll & Bank Annexure &middot; End-to-End Operational Lifecycle</span>
          </div>
          <p style="font-size: 12px; color: var(--text-muted); margin: 4px 0 0 0;">
            Implementation of Flowchart 01 (System Architecture), 10 (Monthly Operational Cycle), and 11 (Logical Database Relationships).
          </p>
        </div>

        <div style="display: flex; align-items: center; gap: 10px;">
          <select class="form-select" onchange="activeSalaryMonth=this.value; renderPayroll('flow');" style="width: auto; font-weight: 700;">
            ${getPayrollMonthOptions().map(m => `<option value="${m}" ${m === activeSalaryMonth ? 'selected' : ''}>${m}</option>`).join("")}
          </select>
          <span class="badge ${isApproved ? 'badge-success' : 'badge-warning'}">
            ${isApproved ? '&#10003; Approved & Locked' : '&#9888; Payroll Draft Stage'}
          </span>
        </div>
      </div>

      <div class="card-body">
        <!-- Core Design Principle Banner -->
        <div style="background: rgba(99,102,241,0.12); border-left: 4px solid #6366f1; padding: 12px 18px; border-radius: 4px; margin-bottom: 24px;">
          <b style="color: var(--primary); font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;">Core Architecture Principle:</b>
          <p style="margin: 4px 0 0 0; font-size: 13px; color: var(--text-main); line-height: 1.5;">
            <i>"Approved payroll is the single source of truth for payslips, salary expenditure, and bank annexures. The annexure must never use unverified bank details or unapproved salary amounts."</i>
          </p>
        </div>

        <!-- 8-Stage Operational Flowchart Cards -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; margin-bottom: 20px;">
          
          <!-- Stage 1 -->
          <div style="background: #1b202e; border: 1px solid #3b82f6; border-radius: 8px; padding: 14px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <b style="color: #60a5fa; font-size: 13px;">1. Staff Profiles & Bank Details</b>
              <span class="badge ${unverifiedCount === 0 ? 'badge-success' : 'badge-danger'}">
                ${unverifiedCount === 0 ? 'All Verified' : unverifiedCount + ' Pending'}
              </span>
            </div>
            <div style="font-size: 12px; color: var(--text-muted); line-height: 1.6;">
              &bull; Employment categories (Regular, Contractual)<br>
              &bull; Account No, IFSC & Branch verification<br>
              &bull; Strict validation check before salary processing
            </div>
            <button class="btn btn-outline btn-sm" style="width: 100%; margin-top: 10px;" onclick="switchPayrollTab('struct')">
              Manage Bank Details
            </button>
          </div>

          <!-- Stage 2 -->
          <div style="background: #1b202e; border: 1px solid #10b981; border-radius: 8px; padding: 14px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <b style="color: #34d399; font-size: 13px;">2. Attendance & Absent Deductions</b>
              <span class="badge badge-info">26 Days/Month</span>
            </div>
            <div style="font-size: 12px; color: var(--text-muted); line-height: 1.6;">
              &bull; Fetches daily attendance register (S.sa)<br>
              &bull; Automatic formula: Absent Day = Basic &divide; 26<br>
              &bull; Dynamic deduction calculation per employee
            </div>
            <button class="btn btn-outline btn-sm" style="width: 100%; margin-top: 10px;" onclick="navigateTo('stf_att')">
              View Attendance
            </button>
          </div>

          <!-- Stage 3 -->
          <div style="background: #1b202e; border: 1px solid #f59e0b; border-radius: 8px; padding: 14px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <b style="color: #fbbf24; font-size: 13px;">3. Payroll Draft & Validation</b>
              <span class="badge badge-warning">Review Stage</span>
            </div>
            <div style="font-size: 12px; color: var(--text-muted); line-height: 1.6;">
              &bull; Basic + DA + HRA + Conveyance + Medical<br>
              &bull; Statutory PF (12%) + Professional Tax (₹200)<br>
              &bull; Automatic data integrity check
            </div>
            <button class="btn btn-outline btn-sm" style="width: 100%; margin-top: 10px;" onclick="switchPayrollTab('proc')">
              Open Payroll Draft
            </button>
          </div>

          <!-- Stage 4 -->
          <div style="background: #1b202e; border: 1px solid #ec4899; border-radius: 8px; padding: 14px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <b style="color: #f472b6; font-size: 13px;">4. Multi-Tier Approval Workflow</b>
              <span class="badge ${isApproved ? 'badge-success' : 'badge-danger'}">
                ${isApproved ? 'Approved' : 'Pending Principal'}
              </span>
            </div>
            <div style="font-size: 12px; color: var(--text-muted); line-height: 1.6;">
              &bull; Finance/HR creates and reviews draft<br>
              &bull; Principal reviews & issues Approval / Rejection<br>
              &bull; <b>Locks approved version as Single Source of Truth</b>
            </div>
            <button class="btn btn-outline btn-sm" style="width: 100%; margin-top: 10px;" onclick="switchPayrollTab('proc')">
              Approval Dashboard
            </button>
          </div>

          <!-- Stage 5 -->
          <div style="background: #1b202e; border: 1px solid #8b5cf6; border-radius: 8px; padding: 14px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <b style="color: #a78bfa; font-size: 13px;">5. Bank Salary Annexure</b>
              <span class="badge badge-primary">Excel / CSV / PDF</span>
            </div>
            <div style="font-size: 12px; color: var(--text-muted); line-height: 1.6;">
              &bull; Dual check: Verified Bank + Approved Net Pay<br>
              &bull; Configurable templates: SBI, AGVB, HDFC, PNB<br>
              &bull; Total beneficiary count & salary lock
            </div>
            <button class="btn btn-outline btn-sm" style="width: 100%; margin-top: 10px;" onclick="switchPayrollTab('annex')">
              Generate Annexure
            </button>
          </div>

          <!-- Stage 6 -->
          <div style="background: #1b202e; border: 1px solid #06b6d4; border-radius: 8px; padding: 14px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <b style="color: #22d3ee; font-size: 13px;">6. Payslip & Staff Portal</b>
              <span class="badge badge-info">Confidential Access</span>
            </div>
            <div style="font-size: 12px; color: var(--text-muted); line-height: 1.6;">
              &bull; Auto-generated from approved payroll records<br>
              &bull; Staff Portal: Private employee access only<br>
              &bull; Official printable PDF with IES crest & stamp
            </div>
            <button class="btn btn-outline btn-sm" style="width: 100%; margin-top: 10px;" onclick="switchPayrollTab('slips')">
              View Payslips
            </button>
          </div>

          <!-- Stage 7 -->
          <div style="background: #1b202e; border: 1px solid #14b8a6; border-radius: 8px; padding: 14px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <b style="color: #2dd4bf; font-size: 13px;">7. Finance Ledger Posting</b>
              <span class="badge badge-success">Automated Entry</span>
            </div>
            <div style="font-size: 12px; color: var(--text-muted); line-height: 1.6;">
              &bull; Posts disbursement to Accounts Expenditure ledger<br>
              &bull; Debits selected school bank account (SBI/AGVB)<br>
              &bull; Real-time updates to financial cash book
            </div>
            <button class="btn btn-outline btn-sm" style="width: 100%; margin-top: 10px;" onclick="navigateTo('exp')">
              Expenditure Ledger
            </button>
          </div>

          <!-- Stage 8 -->
          <div style="background: #1b202e; border: 1px solid #64748b; border-radius: 8px; padding: 14px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <b style="color: #94a3b8; font-size: 13px;">8. Immutable Audit Trail</b>
              <span class="badge badge-secondary">Security & Logs</span>
            </div>
            <div style="font-size: 12px; color: var(--text-muted); line-height: 1.6;">
              &bull; User ID, timestamp, module, and record ID<br>
              &bull; Traceable salary adjustments & approver signatures<br>
              &bull; Full historical export for statutory audit
            </div>
            <button class="btn btn-outline btn-sm" style="width: 100%; margin-top: 10px;" onclick="navigateTo('aud')">
              Audit Trail
            </button>
          </div>

        </div>
      </div>
    </div>
  `;
}

// ==========================================================================
// TAB 2: MONTHLY PAYROLL PROCESSING & APPROVALS (Flowcharts 03, 08)
// ==========================================================================
function renderPayrollProcessingHtml() {
  const currentMonth = activeSalaryMonth;
  S.pr = S.pr || {};
  let currentPr = S.pr[currentMonth];

  // Auto-recompute live when unlocked or auto-seeded so attendance & approved proxy bonuses reflect immediately
  const shouldLiveCompute = !currentPr || !currentPr.locked || currentPr._autoSeeded || !Array.isArray(currentPr.staffRecords);
  const staffRecords = shouldLiveCompute
    ? S.stf.map(f => computeDetailedStaffSalary(f, currentMonth))
    : currentPr.staffRecords;
  if (currentPr && currentPr._autoSeeded) {
    currentPr.staffRecords = staffRecords;
    currentPr.totalGross = staffRecords.reduce((acc, r) => acc + r.gross, 0);
    currentPr.totalDeductions = staffRecords.reduce((acc, r) => acc + r.totalDeductions, 0);
    currentPr.totalNet = staffRecords.reduce((acc, r) => acc + r.netPay, 0);
    currentPr.staffCount = staffRecords.length;
  }

  const totalGross = staffRecords.reduce((acc, r) => acc + r.gross, 0);
  const totalDed = staffRecords.reduce((acc, r) => acc + r.totalDeductions, 0);
  const totalNet = staffRecords.reduce((acc, r) => acc + r.netPay, 0);
  const totalProxyPay = staffRecords.reduce((acc, r) => acc + (Number(r.proxyAllowance) || 0), 0);
  const totalProxyCls = staffRecords.reduce((acc, r) => acc + (Number(r.proxyCount) || 0), 0);

  const status = currentPr ? currentPr.status : "Draft (Unprocessed)";
  const isApproved = status === "Approved & Locked";
  const isUnderReview = status === "Under Review";

  return `
    <div class="card" style="margin-bottom: 20px;">
      <div class="card-header" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
        <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
          <div class="form-group" style="margin-bottom: 0;">
            <select class="form-select" onchange="activeSalaryMonth=this.value; renderPayroll('proc');" style="font-weight: 700;">
              ${getPayrollMonthOptions().map(m => `<option value="${m}" ${m === activeSalaryMonth ? 'selected' : ''}>Salary Month: ${m}</option>`).join("")}
            </select>
          </div>
          <span class="badge ${isApproved ? 'badge-success' : isUnderReview ? 'badge-warning' : 'badge-secondary'}" style="font-size: 11px;">
            ${status}
          </span>
          ${currentPr && currentPr.approvedBy ? `<small style="color: #8898aa;">Approved by: <b>${currentPr.approvedBy}</b></small>` : ''}
        </div>

        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <label style="display: flex; align-items: center; gap: 6px; font-size: 0.82rem; font-weight: 600; margin-right: 8px;">
            <input type="checkbox" id="pfToggleBtn" ${S.cfg.pf ? "checked" : ""} onchange="togglePfDeduction(this.checked)">
            Statutory PF (12%)
          </label>

          ${!isApproved ? `
            <button class="btn btn-warning btn-sm" onclick="submitPayrollForReview('${currentMonth}')">
              &#128228; Submit for Review
            </button>
            <button class="btn btn-success btn-sm" onclick="openApprovalDecisionModal('${currentMonth}')">
              &#10003; Principal Approval / Review
            </button>
          ` : `
            <button class="btn btn-secondary btn-sm" onclick="recalculateLockedPayroll('${currentMonth}')" title="Re-sync latest attendance & approved proxy allowances">
              &#8635; Sync Proxy &amp; Attendance
            </button>
            <button class="btn btn-outline btn-sm" onclick="openBankAnnexureModal('${currentMonth}')">
              &#127974; Proceed to Bank Annexure &rarr;
            </button>
          `}
        </div>
      </div>

      <!-- Financial Summary KPI Bar -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; padding: 16px 20px; background: var(--bg-subtle-panel); border-bottom: 1px solid var(--border-subtle);">
        <div>
          <small style="color: #8898aa; text-transform: uppercase; font-size: 11px;">Total Eligible Staff</small>
          <div style="font-size: 18px; font-weight: 800; color: var(--text-main);">${staffRecords.length} Employees</div>
        </div>
        <div>
          <small style="color: #8898aa; text-transform: uppercase; font-size: 11px;">Gross Salary Pool</small>
          <div style="font-size: 18px; font-weight: 800; color: #60a5fa;">${rs(totalGross)}</div>
        </div>
        <div>
          <small style="color: #8898aa; text-transform: uppercase; font-size: 11px;">Proxy Extra Pay (${totalProxyCls} Cls)</small>
          <div style="font-size: 18px; font-weight: 800; color: #a78bfa;">+${rs(totalProxyPay)}</div>
        </div>
        <div>
          <small style="color: #8898aa; text-transform: uppercase; font-size: 11px;">Total Deductions (PF/PT/Abs)</small>
          <div style="font-size: 18px; font-weight: 800; color: #f87171;">${rs(totalDed)}</div>
        </div>
        <div>
          <small style="color: #8898aa; text-transform: uppercase; font-size: 11px;">Total Net Disbursement</small>
          <div style="font-size: 18px; font-weight: 800; color: #4ade80;">${rs(totalNet)}</div>
        </div>
      </div>

      <!-- Staff Detailed Calculation Table -->
      <div class="card-body" style="padding: 0;">
        <div class="table-responsive">
          <table class="argon-table">
            <thead>
              <tr>
                <th>Emp ID / Name</th>
                <th>Category</th>
                <th>Basic Pay</th>
                <th>Allowances</th>
                <th>Proxy Bonus</th>
                <th>Gross</th>
                <th>Absent Deduct</th>
                <th>PF (12%)</th>
                <th>PT (Assam)</th>
                <th>Total Deductions</th>
                <th>Net Payable</th>
                <th style="text-align: right;">Action</th>
              </tr>
            </thead>
            <tbody>
              ${staffRecords.map(r => {
                const baseAllowances = (Number(r.totalAllowances) || 0) - (Number(r.proxyAllowance) || 0);
                return `
                <tr>
                  <td>
                    <b>${r.name}</b><br>
                    <small style="color: #8898aa;"><code>${r.empCode}</code> &middot; ${r.desig}</small>
                  </td>
                  <td><span class="badge ${r.category === 'Regular' ? 'badge-primary' : 'badge-secondary'}">${r.category}</span></td>
                  <td>${rs(r.basic)}</td>
                  <td>${rs(baseAllowances)}</td>
                  <td>
                    ${(Number(r.proxyAllowance) || 0) > 0 ? `
                      <span class="badge badge-success">+${rs(r.proxyAllowance)}</span><br>
                      <small style="color: #8898aa;">(${r.proxyCount} ${r.proxyCount === 1 ? 'class' : 'classes'})</small>
                    ` : `<span style="color: #8898aa;">0</span>`}
                  </td>
                  <td><b>${rs(r.gross)}</b></td>
                  <td>
                    ${r.absentDays > 0 ? `
                      <span style="color: #f87171; font-weight: 600;">-${rs(r.absentDeduction)}</span><br>
                      <small style="color: #8898aa;">(${r.absentDays} days)</small>
                    ` : `<span style="color: #4ade80;">0</span>`}
                  </td>
                  <td>${rs(r.pf)}</td>
                  <td>${rs(r.pt)}</td>
                  <td style="color: #f87171; font-weight: 700;">-${rs(r.totalDeductions)}</td>
                  <td><b style="color: var(--success); font-size: 1.05rem;">${rs(r.netPay)}</b></td>
                  <td style="text-align: right; white-space: nowrap;">
                    <button class="btn btn-secondary btn-sm" onclick="openPayslipModal(${r.empId}, '${currentMonth}')">
                      Payslip
                    </button>
                    <button class="btn btn-outline btn-sm" onclick="openSalaryStructureModal(${r.empId})">
                      Scale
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

function recalculateLockedPayroll(monthStr) {
  S.pr = S.pr || {};
  const recs = S.stf.map(f => computeDetailedStaffSalary(f, monthStr));
  const grossSum = recs.reduce((acc, r) => acc + r.gross, 0);
  const dedSum = recs.reduce((acc, r) => acc + r.totalDeductions, 0);
  const netSum = recs.reduce((acc, r) => acc + r.netPay, 0);
  if (S.pr[monthStr]) {
    S.pr[monthStr].staffRecords = recs;
    S.pr[monthStr].staffCount = recs.length;
    S.pr[monthStr].totalGross = grossSum;
    S.pr[monthStr].totalDeductions = dedSum;
    S.pr[monthStr].totalNet = netSum;
  }
  saveState({ immediate: true });
  logAction(`Recalculated payroll for ${monthStr} with latest attendance & approved proxy allowances`);
  showToast(`Payroll synced with latest attendance & approved proxy bonuses for ${monthStr}.`, "success");
  renderPayroll("proc");
}

function togglePfDeduction(checked) {
  S.cfg.pf = checked;
  saveState();
  logAction(`Updated statutory PF deduction setting to ${checked}`);
  renderPayroll("proc");
}

function submitPayrollForReview(monthStr) {
  if (typeof guardActionPerm === "function" && !guardActionPerm("create", "submit payroll for review", "pay")) return;
  S.pr = S.pr || {};
  const recs = S.stf.map(f => computeDetailedStaffSalary(f, monthStr));
  const grossSum = recs.reduce((acc, r) => acc + r.gross, 0);
  const dedSum = recs.reduce((acc, r) => acc + r.totalDeductions, 0);
  const netSum = recs.reduce((acc, r) => acc + r.netPay, 0);

  S.pr[monthStr] = {
    month: monthStr,
    status: "Under Review",
    createdAt: today(),
    createdBy: currentRole + " (" + (ROLE_PERMISSIONS[currentRole] ? ROLE_PERMISSIONS[currentRole].user : "Finance") + ")",
    reviewedBy: "Sunita Devi (Accountant)",
    locked: false,
    totalGross: grossSum,
    totalDeductions: dedSum,
    totalNet: netSum,
    staffCount: recs.length,
    staffRecords: recs
  };

  saveState();
  logAction(`Submitted payroll draft for ${monthStr} to Principal / Headmaster for approval`);
  showToast(`Payroll for ${monthStr} submitted for Principal review!`, "info");
  renderPayroll("proc");
}

function openApprovalDecisionModal(monthStr) {
  S.pr = S.pr || {};
  let currentPr = S.pr[monthStr];
  if (!currentPr) {
    submitPayrollForReview(monthStr);
    currentPr = S.pr[monthStr];
  }

  showModal(`
    <div class="modal-content modal-md">
      <div class="modal-header">
        <div>
          <div class="modal-title">&#128220; Principal / Authorised Payroll Approval</div>
          <small style="color: #8898aa;">Flowchart 08: Multi-Tier Review, Rejection & Locking Workflow</small>
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body" style="padding: 20px;">
        <div style="background: var(--bg-subtle-panel); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 14px; margin-bottom: 16px;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
            <span>Salary Month:</span>
            <b>${monthStr}</b>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
            <span>Total Beneficiaries:</span>
            <b>${currentPr.staffCount} Staff Members</b>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
            <span>Total Gross Pay:</span>
            <b>${rs(currentPr.totalGross)}</b>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span>Net Salary Disbursement:</span>
            <b style="color: #4ade80; font-size: 16px;">${rs(currentPr.totalNet)}</b>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Reviewer / Approver Comments</label>
          <textarea class="form-control" id="approvalRemarks" placeholder="Optional notes for approval or mandatory explanation if rejecting...">Verified with attendance register and statutory deductions. Approved for bank annexure generation.</textarea>
        </div>

        <div style="display: flex; gap: 10px; margin-top: 20px;">
          <button type="button" class="btn btn-success" style="flex: 1;" onclick="executePayrollApproval('${monthStr}', true)">
            &#10003; Approve & Lock Payroll
          </button>
          <button type="button" class="btn btn-danger" style="flex: 1;" onclick="executePayrollApproval('${monthStr}', false)">
            &#10007; Reject & Return for Correction
          </button>
        </div>
      </div>
    </div>
  `);
}

function executePayrollApproval(monthStr, isApprove) {
  if (typeof guardActionPerm === "function" && !guardActionPerm("approve", "approve or reject payroll", "pay")) return;
  const remarks = $("#approvalRemarks").value.trim();
  S.pr = S.pr || {};
  let currentPr = S.pr[monthStr];
  if (!currentPr) return;

  if (isApprove) {
    currentPr.status = "Approved & Locked";
    currentPr.locked = true;
    currentPr._autoSeeded = false;
    currentPr.approvedBy = "L. Makhan Singha (Headmaster)";
    currentPr.approvedAt = new Date().toLocaleString("en-IN");
    currentPr.approvalRemarks = remarks;

    // Automatically post salary disbursement to financial ledger (Flowchart 02 & 08)
    S.exp = S.exp || [];
    // Avoid duplicate ledger postings for same month
    const existingExp = S.exp.find(e => e.cat === "Salary" && e.desc.includes(monthStr));
    if (!existingExp) {
      S.exp.push({
        id: S.exp.length + 1,
        date: today(),
        cat: "Salary",
        desc: `Staff Payroll Disbursement (${monthStr}) - ${currentPr.staffCount} Personnel`,
        amt: currentPr.totalNet,
        mode: "Bank Transfer",
        payee: "Ideal English School Staff Payroll",
        by: currentPr.approvedBy
      });
    }

    saveState();
    logAction(`Approved & Locked payroll for ${monthStr} (Net: ${rs(currentPr.totalNet)}). Posted to Expenditure Ledger.`);
    closeModal();
    showToast(`Payroll for ${monthStr} successfully Approved & Locked! Single Source of Truth established.`, "success");
    renderPayroll("proc");
  } else {
    if (!remarks) {
      showToast("Please enter a rejection reason so the creator knows what to correct.", "warning");
      return;
    }
    currentPr.status = "Rejected";
    currentPr.locked = false;
    currentPr.rejectionReason = remarks;
    currentPr.rejectedAt = new Date().toLocaleString("en-IN");

    saveState();
    logAction(`Rejected payroll draft for ${monthStr}. Reason: ${remarks}`);
    closeModal();
    showToast(`Payroll returned for correction with comments.`, "warning");
    renderPayroll("proc");
  }
}

// ==========================================================================
// TAB 3: BANK SALARY ANNEXURE GENERATION (Official Printable Sheet + Bulk CSV)
// ==========================================================================
let _annexSaveTimer = null;
let _annexShowHeaderSettings = false;
let _annexShowLivePreview = true;

function scheduleAnnexSave() {
  if (_annexSaveTimer) clearTimeout(_annexSaveTimer);
  _annexSaveTimer = setTimeout(() => {
    if (typeof saveState === "function") saveState();
  }, 300);
}

function renderBankAnnexureHtml() {
  ensureFinancePayrollState();
  const mode = typeof activeBankAnnexureMode !== "undefined" ? activeBankAnnexureMode : "official";

  const modeBar = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:16px; padding:12px 16px; background: var(--bg-subtle-panel); border:1px solid var(--border-subtle); border-radius:10px;">
      <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
        <button class="btn ${mode === 'official' ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="activeBankAnnexureMode='official'; renderPayroll('annex');">
          &#128196; Monthly Bank Annexure (Edit &amp; Print Layout)
        </button>
        <button class="btn ${mode === 'workflow' ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="activeBankAnnexureMode='workflow'; renderPayroll('annex');">
          &#127974; Bulk Bank CSV &amp; Approval Workflow
        </button>
      </div>
      <div style="font-size:12px; color:var(--text-muted);">
        ${mode === 'official'
          ? 'Edit staff rows, salaries, bank accounts, or header details and print in the official School Bank Annexure layout.'
          : 'Flowchart 06: Multi-bank bulk CSV export &amp; Principal-locked payroll disbursement check.'}
      </div>
    </div>
  `;

  if (mode === "workflow") {
    return modeBar + renderBankAnnexureWorkflowHtml();
  }
  return modeBar + renderOfficialBankAnnexureHtml();
}

function setOfficialAnnexureMonthParts(yearVal, monthNumStr) {
  const yr = String(yearVal || "").replace(/\D/g, "").slice(0, 4) || String(new Date().getFullYear());
  const mo = String(monthNumStr || "11").padStart(2, "0");
  const newKey = `${yr}-${mo}`;
  activeSalaryMonth = newKey;
  const sheet = ensureMonthlyBankAnnexureSheet(newKey);
  if (sheet) {
    sheet.monthLabel = getBankAnnexureMonthLabel(newKey);
    sheet.updatedAt = today();
    if (typeof saveState === "function") saveState();
  }
  renderPayroll("annex");
}

function selectSavedBankAnnexureMonth(monthKey) {
  if (!monthKey) return;
  activeSalaryMonth = monthKey;
  ensureMonthlyBankAnnexureSheet(monthKey);
  renderPayroll("annex");
}

function getOfficialAnnexureTotal(sheet) {
  if (!sheet || !Array.isArray(sheet.rows)) return 0;
  return sheet.rows.reduce((sum, r) => sum + (Number(r.salary) || 0), 0);
}

function buildOfficialBankAnnexureSheetInnerHtml(sheet) {
  const rows = Array.isArray(sheet.rows) ? sheet.rows : [];
  const total = getOfficialAnnexureTotal(sheet);
  const words = iesAmountToIndianWords(total);

  return `
    <div class="ies-annex-paper-inner" style="font-family:'Times New Roman', Times, Georgia, serif; color:#000; background:#fff; max-width:740px; margin:0 auto;">
      <div style="text-align:center; font-weight:700; line-height:1.35; margin-bottom:10px; color:#000;">
        <div style="font-size:16px; text-decoration:underline; letter-spacing:0.4px;">${esc(sheet.headingTitle || "BANK ANNEXURE")}</div>
        <div style="font-size:17px; margin-top:2px; letter-spacing:0.2px;">${esc(sheet.schoolTitle || "IDEAL ENGLISH SCHOOL, DHOLAI BAZAR, CACHAR")}</div>
        <div style="font-size:13.5px; margin-top:2px;">${esc(sheet.subHeadingPrefix || "STAFF SALARIES FOR THE MONTH OF")} ${esc(sheet.monthLabel || "")}</div>
        <div style="font-size:13px; margin-top:2px;">Ideal English School Bank A/C No.: ${esc(sheet.schoolBankAc || "2035050001137")}</div>
      </div>

      <table style="width:100%; border-collapse:collapse; font-size:12px; color:#000; font-family:'Times New Roman', Times, Georgia, serif;">
        <thead>
          <tr style="background:#dce4ee; -webkit-print-color-adjust:exact; print-color-adjust:exact;">
            <th style="border:1px solid #222; padding:4px 6px; text-align:center; font-weight:700; width:9%;">Sl. No.</th>
            <th style="border:1px solid #222; padding:4px 8px; text-align:center; font-weight:700; width:31%;">Name of the Staff</th>
            <th style="border:1px solid #222; padding:4px 6px; text-align:center; font-weight:700; width:14%;">Designation</th>
            <th style="border:1px solid #222; padding:4px 8px; text-align:center; font-weight:700; width:24%;">Bank A/C No.</th>
            <th style="border:1px solid #222; padding:4px 8px; text-align:center; font-weight:700; width:22%;">Current Salary (&#8377;)</th>
          </tr>
        </thead>
        <tbody>
          ${rows.length === 0 ? `
            <tr>
              <td colspan="5" style="border:1px solid #222; padding:14px; text-align:center; color:#555; font-style:italic;">
                No staff rows added yet. Use "+ Add Staff Row" to add staff members.
              </td>
            </tr>
          ` : rows.map((r, i) => `
            <tr>
              <td style="border:1px solid #222; padding:2.5px 6px; text-align:center;">${i + 1}</td>
              <td style="border:1px solid #222; padding:2.5px 8px; text-align:left;">${esc(r.name || "")}</td>
              <td style="border:1px solid #222; padding:2.5px 6px; text-align:center;">${esc(r.desig || "")}</td>
              <td style="border:1px solid #222; padding:2.5px 8px; text-align:center;">${esc(r.accountNo || "")}</td>
              <td style="border:1px solid #222; padding:2.5px 8px; text-align:right;">${iesFormatIndianAmount(r.salary)}</td>
            </tr>
          `).join("")}
        </tbody>
        <tfoot>
          <tr style="background:#dce4ee; -webkit-print-color-adjust:exact; print-color-adjust:exact; font-weight:700;">
            <td style="border:1px solid #222; padding:4px 6px;"></td>
            <td style="border:1px solid #222; padding:4px 8px;"></td>
            <td style="border:1px solid #222; padding:4px 6px;"></td>
            <td style="border:1px solid #222; padding:4px 8px; text-align:center; font-weight:700;">TOTAL</td>
            <td style="border:1px solid #222; padding:4px 8px; text-align:right; font-weight:700;">${iesFormatIndianAmount(total)}</td>
          </tr>
        </tfoot>
      </table>

      <div style="margin-top:10px; font-size:12.5px; font-weight:700; font-style:italic; text-align:left; color:#000;">
        (Rupees ${esc(words)})
      </div>

      <div style="margin-top:46px; border-top:1px solid #000; padding-top:4px; display:flex; justify-content:space-between; align-items:flex-start; font-size:12.5px; font-weight:700; line-height:1.3; color:#000; page-break-inside:avoid;">
        <div style="text-align:left;">
          <div>${esc(sheet.signLeftLine1 || "Authorised Signatory")}</div>
          <div>${esc(sheet.signLeftLine2 || "Secretary / Manager")}</div>
          <div>${esc(sheet.signLeftLine3 || "IDEAL ENGLISH SCHOOL")}</div>
        </div>
        <div style="text-align:right;">
          <div>${esc(sheet.signRightLine1 || "Authorised Signatory")}</div>
          <div>${esc(sheet.signRightLine2 || "President")}</div>
          <div>${esc(sheet.signRightLine3 || "IDEAL ENGLISH SCHOOL")}</div>
        </div>
      </div>
    </div>
  `;
}

function refreshOfficialBankAnnexureLiveTotalsAndPreview(monthKey) {
  const sheet = ensureMonthlyBankAnnexureSheet(monthKey);
  if (!sheet) return;
  const total = getOfficialAnnexureTotal(sheet);
  const words = iesAmountToIndianWords(total);

  const totalEl = document.getElementById("annexEditorTotalCell");
  if (totalEl) totalEl.innerHTML = iesFormatIndianAmount(total);

  const wordsEl = document.getElementById("annexEditorWordsBanner");
  if (wordsEl) wordsEl.textContent = `(Rupees ${words})`;

  const countEl = document.getElementById("annexStaffCountBadge");
  if (countEl) countEl.textContent = `${sheet.rows.length} Staff`;

  const previewEl = document.getElementById("annexLivePreviewBox");
  if (previewEl) previewEl.innerHTML = buildOfficialBankAnnexureSheetInnerHtml(sheet);
}

function updateOfficialAnnexRowField(monthKey, idx, field, value) {
  const sheet = ensureMonthlyBankAnnexureSheet(monthKey);
  if (!sheet || !sheet.rows[idx]) return;
  if (field === "salary") {
    const parsed = parseFloat(value);
    sheet.rows[idx].salary = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  } else {
    sheet.rows[idx][field] = String(value || "");
  }
  sheet.updatedAt = today();
  refreshOfficialBankAnnexureLiveTotalsAndPreview(monthKey);
  scheduleAnnexSave();
}

function updateOfficialAnnexMetaField(monthKey, field, value) {
  const sheet = ensureMonthlyBankAnnexureSheet(monthKey);
  if (!sheet) return;
  sheet[field] = String(value || "");
  sheet.updatedAt = today();
  refreshOfficialBankAnnexureLiveTotalsAndPreview(monthKey);
  scheduleAnnexSave();
}

function saveAnnexHeaderAsDefault(monthKey) {
  const sheet = ensureMonthlyBankAnnexureSheet(monthKey);
  if (!sheet) return;
  S.bankAnnexureDefaults = {
    headingTitle: sheet.headingTitle,
    schoolTitle: sheet.schoolTitle,
    subHeadingPrefix: sheet.subHeadingPrefix,
    schoolBankAc: sheet.schoolBankAc,
    signLeftLine1: sheet.signLeftLine1,
    signLeftLine2: sheet.signLeftLine2,
    signLeftLine3: sheet.signLeftLine3,
    signRightLine1: sheet.signRightLine1,
    signRightLine2: sheet.signRightLine2,
    signRightLine3: sheet.signRightLine3
  };
  saveState();
  showToast("School Bank Annexure header & signatory details saved as default for future months.", "success");
}

function addOfficialBankAnnexureRow(monthKey) {
  const sheet = ensureMonthlyBankAnnexureSheet(monthKey);
  if (!sheet) return;
  sheet.rows.push({ name: "", desig: "A/T", accountNo: "", salary: 0 });
  sheet.updatedAt = today();
  saveState();
  renderPayroll("annex");
  const newIdx = sheet.rows.length - 1;
  setTimeout(() => {
    const inp = document.getElementById(`annexNameInp_${newIdx}`);
    if (inp) {
      inp.focus();
      inp.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, 40);
}

function moveOfficialBankAnnexureRow(monthKey, idx, dir) {
  const sheet = ensureMonthlyBankAnnexureSheet(monthKey);
  if (!sheet) return;
  const target = idx + dir;
  if (target < 0 || target >= sheet.rows.length) return;
  const temp = sheet.rows[idx];
  sheet.rows[idx] = sheet.rows[target];
  sheet.rows[target] = temp;
  sheet.updatedAt = today();
  saveState();
  renderPayroll("annex");
}

function removeOfficialBankAnnexureRow(monthKey, idx) {
  const sheet = ensureMonthlyBankAnnexureSheet(monthKey);
  if (!sheet || !sheet.rows[idx]) return;
  const removed = sheet.rows.splice(idx, 1)[0];
  sheet.updatedAt = today();
  saveState();
  renderPayroll("annex");
  showToast(`Removed ${removed.name || "row #" + (idx + 1)} from ${sheet.monthLabel || monthKey}.`, "info");
}

function loadDefaultOfficialRosterIntoMonth(monthKey) {
  const sheet = ensureMonthlyBankAnnexureSheet(monthKey);
  if (!sheet) return;
  sheet.rows = IES_DEFAULT_BANK_ANNEXURE_ROWS.map(r => ({ ...r }));
  sheet.updatedAt = today();
  saveState();
  logAction(`Loaded 30-staff official Bank Annexure roster for ${monthKey}`);
  renderPayroll("annex");
  showToast("Loaded official 30-staff Bank Annexure roster!", "success");
}

function importActiveStaffIntoBankAnnexure(monthKey) {
  const sheet = ensureMonthlyBankAnnexureSheet(monthKey);
  if (!sheet || !Array.isArray(S.stf)) return;
  sheet.rows = S.stf.map(f => {
    const comp = computeDetailedStaffSalary(f, monthKey);
    return {
      name: f.name || "",
      desig: f.desig || "",
      accountNo: f.accountNo || "",
      salary: Number(comp.netPay) || 0
    };
  });
  sheet.updatedAt = today();
  saveState();
  logAction(`Imported ${sheet.rows.length} staff salaries from Active Payroll for ${monthKey}`);
  renderPayroll("annex");
  showToast(`Imported ${sheet.rows.length} staff rows from Payroll Directory.`, "success");
}

function openCopyBankAnnexureMonthModal(targetMonthKey) {
  const allKeys = Object.keys(S.monthlyBankAnnexures || {}).filter(k => k !== targetMonthKey).sort().reverse();
  showModal(`
    <div class="modal-content modal-sm">
      <div class="modal-header">
        <div class="modal-title">Copy Staff Sheet to ${esc(getBankAnnexureMonthLabel(targetMonthKey))}</div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body" style="padding:18px;">
        ${allKeys.length === 0 ? `
          <p style="font-size:13px; color:var(--text-muted); margin-bottom:14px;">
            No other saved months found yet. You can load the official 30-staff roster or import from your active staff directory.
          </p>
          <button class="btn btn-primary" style="width:100%;" onclick="closeModal(); loadDefaultOfficialRosterIntoMonth('${esc(targetMonthKey)}');">
            Load Official 30-Staff Roster
          </button>
        ` : `
          <div class="form-group">
            <label class="form-label">Select Source Month to Copy Rows From</label>
            <select class="form-select" id="copyAnnexSourceMonth">
              ${allKeys.map(k => {
                const s = S.monthlyBankAnnexures[k];
                const cnt = s && s.rows ? s.rows.length : 0;
                const tot = getOfficialAnnexureTotal(s);
                return `<option value="${esc(k)}">${esc(getBankAnnexureMonthLabel(k))} (${cnt} staff &middot; &#8377;${iesFormatIndianAmount(tot)})</option>`;
              }).join("")}
            </select>
          </div>
          <button class="btn btn-primary" style="width:100%;" onclick="executeCopyBankAnnexureMonth('${esc(targetMonthKey)}')">
            Copy Staff &amp; Salaries to ${esc(getBankAnnexureMonthLabel(targetMonthKey))}
          </button>
        `}
      </div>
    </div>
  `);
}

function executeCopyBankAnnexureMonth(targetMonthKey) {
  const srcKey = document.getElementById("copyAnnexSourceMonth")?.value;
  const src = srcKey && S.monthlyBankAnnexures ? S.monthlyBankAnnexures[srcKey] : null;
  const dst = ensureMonthlyBankAnnexureSheet(targetMonthKey);
  if (!src || !dst) return;
  dst.rows = (src.rows || []).map(r => ({
    name: String(r.name || ""),
    desig: String(r.desig || ""),
    accountNo: String(r.accountNo || ""),
    salary: Number(r.salary) || 0
  }));
  dst.updatedAt = today();
  saveState();
  closeModal();
  renderPayroll("annex");
  showToast(`Copied ${dst.rows.length} staff rows from ${getBankAnnexureMonthLabel(srcKey)}!`, "success");
}

function clearOfficialBankAnnexureRows(monthKey) {
  const sheet = ensureMonthlyBankAnnexureSheet(monthKey);
  if (!sheet) return;
  showModal(`
    <div class="modal-content modal-sm">
      <div class="modal-header">
        <div class="modal-title">Clear Monthly Sheet Rows?</div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body" style="padding:18px;">
        <p style="font-size:13px; color:var(--text-muted); margin-bottom:16px;">
          This will remove all ${sheet.rows.length} rows from <b>${esc(sheet.monthLabel || monthKey)}</b> so you can enter a fresh list from scratch.
        </p>
        <div style="display:flex; gap:10px;">
          <button class="btn btn-secondary" style="flex:1;" onclick="closeModal()">Cancel</button>
          <button class="btn btn-danger" style="flex:1;" onclick="confirmClearOfficialBankAnnexureRows('${esc(monthKey)}')">Clear All Rows</button>
        </div>
      </div>
    </div>
  `);
}

function confirmClearOfficialBankAnnexureRows(monthKey) {
  const sheet = ensureMonthlyBankAnnexureSheet(monthKey);
  if (!sheet) return;
  sheet.rows = [];
  sheet.updatedAt = today();
  saveState();
  closeModal();
  renderPayroll("annex");
  showToast("Cleared all rows. Click '+ Add Staff Row' to start adding entries.", "info");
}

function exportOfficialBankAnnexureCsv(monthKey) {
  const sheet = ensureMonthlyBankAnnexureSheet(monthKey);
  if (!sheet) return;
  const total = getOfficialAnnexureTotal(sheet);
  const escCsv = v => `"${String(v ?? "").replace(/"/g, '""')}"`;

  let csv = "";
  csv += [sheet.headingTitle || "BANK ANNEXURE"].map(escCsv).join(",") + "\r\n";
  csv += [sheet.schoolTitle || "IDEAL ENGLISH SCHOOL, DHOLAI BAZAR, CACHAR"].map(escCsv).join(",") + "\r\n";
  csv += [`${sheet.subHeadingPrefix || "STAFF SALARIES FOR THE MONTH OF"} ${sheet.monthLabel || ""}`].map(escCsv).join(",") + "\r\n";
  csv += [`Ideal English School Bank A/C No.: ${sheet.schoolBankAc || ""}`].map(escCsv).join(",") + "\r\n";
  csv += "\r\n";
  csv += ["Sl. No.", "Name of the Staff", "Designation", "Bank A/C No.", "Current Salary (INR)"].map(escCsv).join(",") + "\r\n";

  (sheet.rows || []).forEach((r, idx) => {
    csv += [
      idx + 1,
      r.name || "",
      r.desig || "",
      r.accountNo || "",
      iesFormatIndianAmount(r.salary)
    ].map(escCsv).join(",") + "\r\n";
  });

  csv += ["", "", "", "TOTAL", iesFormatIndianAmount(total)].map(escCsv).join(",") + "\r\n";
  csv += [`(Rupees ${iesAmountToIndianWords(total)})`].map(escCsv).join(",") + "\r\n";

  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `Bank_Annexure_${monthKey}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(`Exported Bank_Annexure_${monthKey}.csv`, "success");
}

function printOfficialBankAnnexure(monthKey) {
  const sheet = ensureMonthlyBankAnnexureSheet(monthKey);
  if (!sheet) return;
  if (typeof saveState === "function") saveState();

  const innerHtml = buildOfficialBankAnnexureSheetInnerHtml(sheet);
  const fullDoc = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Bank Annexure - ${esc(sheet.monthLabel || monthKey)} - Ideal English School</title>
  <style>
    @page { size: A4 portrait; margin: 14mm 18mm; }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #000000;
      font-family: 'Times New Roman', Times, Georgia, serif;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .print-page-wrap {
      width: 100%;
      max-width: 174mm;
      margin: 0 auto;
    }
    .print-page-wrap .ies-annex-paper-inner {
      max-width: none !important;
      width: 100% !important;
    }
    @media print {
      tr { page-break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="print-page-wrap">
    ${innerHtml}
  </div>
</body>
</html>`;

  printFullDocumentHtml(fullDoc);
}

function renderOfficialBankAnnexureHtml() {
  const monthKey = /^\d{4}-\d{2}$/.test(String(activeSalaryMonth || "")) ? String(activeSalaryMonth) : today().slice(0, 7);
  const sheet = ensureMonthlyBankAnnexureSheet(monthKey);
  const [yrPart, moPart] = monthKey.split("-");
  const total = getOfficialAnnexureTotal(sheet);
  const words = iesAmountToIndianWords(total);
  const savedKeys = Object.keys(S.monthlyBankAnnexures || {}).sort().reverse();

  return `
    <datalist id="iesDesigSuggestions">
      <option value="H/M">
      <option value="Sc/T">
      <option value="A/T">
      <option value="H/T">
      <option value="Gr-IV">
      <option value="Clerk">
      <option value="M/T">
      <option value="P/T">
    </datalist>

    <div class="card" style="margin-bottom:20px;">
      <div class="card-header" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
        <div>
          <div class="card-title" style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span>Monthly Bank Annexure Sheet</span>
            <span class="badge badge-primary" id="annexStaffCountBadge">${sheet.rows.length} Staff</span>
            <span class="badge badge-success">${esc(sheet.monthLabel || monthKey)}</span>
          </div>
          <p style="font-size:12px; color:var(--text-muted); margin:3px 0 0 0;">
            Fill, add, edit, reorder, or remove staff rows below — prints directly in the official Ideal English School Bank Annexure layout.
          </p>
        </div>

        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <select class="form-select" id="annexMonthSelect" style="width:auto; font-weight:700;"
            onchange="setOfficialAnnexureMonthParts(document.getElementById('annexYearInput').value, this.value)">
            ${IES_BANK_ANNEXURE_MONTH_NAMES.map((mName, idx) => {
              const mNum = String(idx + 1).padStart(2, "0");
              return `<option value="${mNum}" ${mNum === moPart ? "selected" : ""}>${mName}</option>`;
            }).join("")}
          </select>
          <input type="number" class="form-control" id="annexYearInput" value="${esc(yrPart)}" min="2020" max="2040"
            style="width:90px; font-weight:700;"
            onchange="setOfficialAnnexureMonthParts(this.value, document.getElementById('annexMonthSelect').value)">
          ${savedKeys.length > 1 ? `
            <select class="form-select" style="width:auto;" onchange="if(this.value) selectSavedBankAnnexureMonth(this.value)">
              <option value="">Saved Months (${savedKeys.length})</option>
              ${savedKeys.map(k => `<option value="${esc(k)}" ${k === monthKey ? "selected" : ""}>${esc(getBankAnnexureMonthLabel(k))}</option>`).join("")}
            </select>
          ` : ""}
        </div>
      </div>

      <!-- Action Toolbar -->
      <div style="padding:12px 18px; background:rgba(0,0,0,0.18); border-bottom:1px solid var(--border-subtle); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" onclick="addOfficialBankAnnexureRow('${esc(monthKey)}')">
            + Add Staff Row
          </button>
          <button type="button" class="btn btn-outline btn-sm" onclick="_annexShowHeaderSettings = !_annexShowHeaderSettings; renderPayroll('annex');">
            &#9881; ${_annexShowHeaderSettings ? "Hide Header &amp; Signatories" : "Edit Header / Bank A/C / Signatories"}
          </button>
          <button type="button" class="btn btn-outline btn-sm" onclick="openCopyBankAnnexureMonthModal('${esc(monthKey)}')">
            &#128203; Copy From Month
          </button>
          <button type="button" class="btn btn-outline btn-sm" onclick="importActiveStaffIntoBankAnnexure('${esc(monthKey)}')">
            &#8635; Sync From Payroll Staff
          </button>
          <button type="button" class="btn btn-outline btn-sm" onclick="loadDefaultOfficialRosterIntoMonth('${esc(monthKey)}')">
            Load 30-Staff Official List
          </button>
          <button type="button" class="btn btn-outline btn-sm" onclick="clearOfficialBankAnnexureRows('${esc(monthKey)}')" style="color:#f87171; border-color:rgba(248,113,113,0.4);">
            Clear Rows
          </button>
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-outline btn-sm" onclick="_annexShowLivePreview = !_annexShowLivePreview; renderPayroll('annex');">
            &#128065; ${_annexShowLivePreview ? "Hide Print Preview" : "Show Print Preview"}
          </button>
          <button type="button" class="btn btn-outline btn-sm" onclick="exportOfficialBankAnnexureCsv('${esc(monthKey)}')">
            &#128190; Download CSV
          </button>
          <button type="button" class="btn btn-success btn-sm" onclick="printOfficialBankAnnexure('${esc(monthKey)}')">
            &#128438; Print Bank Annexure
          </button>
        </div>
      </div>

      ${_annexShowHeaderSettings ? `
        <div style="padding:16px 20px; background:rgba(99,102,241,0.06); border-bottom:1px solid var(--border-subtle);">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:12px;">
            <b style="font-size:13px; color:#a5b4fc; text-transform:uppercase; letter-spacing:0.4px;">Document Header, School Bank A/C &amp; Signatories</b>
            <button type="button" class="btn btn-outline btn-sm" onclick="saveAnnexHeaderAsDefault('${esc(monthKey)}')">
              Save as Default for Future Months
            </button>
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:12px;">
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label">Document Heading</label>
              <input type="text" class="form-control" value="${esc(sheet.headingTitle || "")}"
                oninput="updateOfficialAnnexMetaField('${esc(monthKey)}', 'headingTitle', this.value)">
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label">School Name &amp; Address</label>
              <input type="text" class="form-control" value="${esc(sheet.schoolTitle || "")}"
                oninput="updateOfficialAnnexMetaField('${esc(monthKey)}', 'schoolTitle', this.value)">
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label">Salary Line Prefix</label>
              <input type="text" class="form-control" value="${esc(sheet.subHeadingPrefix || "")}"
                oninput="updateOfficialAnnexMetaField('${esc(monthKey)}', 'subHeadingPrefix', this.value)">
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label">Month / Year Text (e.g. NOVEMBER/2026)</label>
              <input type="text" class="form-control" value="${esc(sheet.monthLabel || "")}"
                oninput="updateOfficialAnnexMetaField('${esc(monthKey)}', 'monthLabel', this.value)">
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label">School Bank A/C No.</label>
              <input type="text" class="form-control" value="${esc(sheet.schoolBankAc || "")}"
                oninput="updateOfficialAnnexMetaField('${esc(monthKey)}', 'schoolBankAc', this.value)">
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label">Left Signatory (Line 1 / 2 / 3)</label>
              <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px;">
                <input type="text" class="form-control" value="${esc(sheet.signLeftLine1 || "")}"
                  oninput="updateOfficialAnnexMetaField('${esc(monthKey)}', 'signLeftLine1', this.value)">
                <input type="text" class="form-control" value="${esc(sheet.signLeftLine2 || "")}"
                  oninput="updateOfficialAnnexMetaField('${esc(monthKey)}', 'signLeftLine2', this.value)">
                <input type="text" class="form-control" value="${esc(sheet.signLeftLine3 || "")}"
                  oninput="updateOfficialAnnexMetaField('${esc(monthKey)}', 'signLeftLine3', this.value)">
              </div>
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label">Right Signatory (Line 1 / 2 / 3)</label>
              <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px;">
                <input type="text" class="form-control" value="${esc(sheet.signRightLine1 || "")}"
                  oninput="updateOfficialAnnexMetaField('${esc(monthKey)}', 'signRightLine1', this.value)">
                <input type="text" class="form-control" value="${esc(sheet.signRightLine2 || "")}"
                  oninput="updateOfficialAnnexMetaField('${esc(monthKey)}', 'signRightLine2', this.value)">
                <input type="text" class="form-control" value="${esc(sheet.signRightLine3 || "")}"
                  oninput="updateOfficialAnnexMetaField('${esc(monthKey)}', 'signRightLine3', this.value)">
              </div>
            </div>
          </div>
        </div>
      ` : ""}

      <!-- Editable Staff Table -->
      <div class="card-body" style="padding:0;">
        <div class="table-responsive">
          <table class="argon-table" style="margin-bottom:0;">
            <thead>
              <tr>
                <th style="width:60px; text-align:center;">Sl. No.</th>
                <th style="min-width:200px;">Name of the Staff</th>
                <th style="width:120px; text-align:center;">Designation</th>
                <th style="min-width:170px; text-align:center;">Bank A/C No.</th>
                <th style="width:160px; text-align:right;">Current Salary (&#8377;)</th>
                <th style="width:120px; text-align:center;">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${sheet.rows.length === 0 ? `
                <tr>
                  <td colspan="6" style="text-align:center; padding:24px; color:var(--text-muted);">
                    No entries in this month's Bank Annexure. Click <b>+ Add Staff Row</b> or <b>Load 30-Staff Official List</b> above.
                  </td>
                </tr>
              ` : sheet.rows.map((r, idx) => `
                <tr>
                  <td style="text-align:center; font-weight:700;">${idx + 1}</td>
                  <td>
                    <input type="text" class="form-control" id="annexNameInp_${idx}" value="${esc(r.name || "")}"
                      placeholder="Staff Full Name"
                      style="min-width:170px; padding:6px 10px;"
                      oninput="updateOfficialAnnexRowField('${esc(monthKey)}', ${idx}, 'name', this.value)">
                  </td>
                  <td>
                    <input type="text" class="form-control" list="iesDesigSuggestions" value="${esc(r.desig || "")}"
                      placeholder="e.g. A/T"
                      style="text-align:center; padding:6px 8px;"
                      oninput="updateOfficialAnnexRowField('${esc(monthKey)}', ${idx}, 'desig', this.value)">
                  </td>
                  <td>
                    <input type="text" class="form-control" value="${esc(r.accountNo || "")}"
                      placeholder="Bank Account Number"
                      style="font-family:monospace; text-align:center; padding:6px 10px;"
                      oninput="updateOfficialAnnexRowField('${esc(monthKey)}', ${idx}, 'accountNo', this.value)">
                  </td>
                  <td>
                    <input type="number" step="0.01" min="0" class="form-control" value="${Number(r.salary) || 0}"
                      style="text-align:right; font-weight:700; padding:6px 10px;"
                      oninput="updateOfficialAnnexRowField('${esc(monthKey)}', ${idx}, 'salary', this.value)">
                  </td>
                  <td style="text-align:center; white-space:nowrap;">
                    <button type="button" class="btn btn-outline btn-sm" title="Move Up" style="padding:4px 7px;"
                      ${idx === 0 ? "disabled" : ""}
                      onclick="moveOfficialBankAnnexureRow('${esc(monthKey)}', ${idx}, -1)">&#8593;</button>
                    <button type="button" class="btn btn-outline btn-sm" title="Move Down" style="padding:4px 7px;"
                      ${idx === sheet.rows.length - 1 ? "disabled" : ""}
                      onclick="moveOfficialBankAnnexureRow('${esc(monthKey)}', ${idx}, 1)">&#8595;</button>
                    <button type="button" class="btn btn-outline btn-sm" title="Remove Row" style="padding:4px 8px; color:#f87171; border-color:rgba(248,113,113,0.4);"
                      onclick="removeOfficialBankAnnexureRow('${esc(monthKey)}', ${idx})">&times;</button>
                  </td>
                </tr>
              `).join("")}
            </tbody>
            <tfoot>
              <tr style="background:rgba(94,114,228,0.12); font-weight:800;">
                <td colspan="3">
                  <button type="button" class="btn btn-primary btn-sm" onclick="addOfficialBankAnnexureRow('${esc(monthKey)}')">
                    + Add Another Staff Row
                  </button>
                </td>
                <td style="text-align:center; font-size:14px;">TOTAL</td>
                <td style="text-align:right; font-size:15px; color:#4ade80;" id="annexEditorTotalCell">${iesFormatIndianAmount(total)}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <div style="padding:12px 18px; border-top:1px solid var(--border-subtle); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div style="font-style:italic; font-weight:700; color:var(--text-main);" id="annexEditorWordsBanner">
          (Rupees ${esc(words)})
        </div>
        <div style="display:flex; gap:8px;">
          <button type="button" class="btn btn-success btn-sm" onclick="printOfficialBankAnnexure('${esc(monthKey)}')">
            &#128438; Print Official Bank Annexure
          </button>
        </div>
      </div>
    </div>

    ${_annexShowLivePreview ? `
      <div class="card" style="margin-bottom:20px;">
        <div class="card-header" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <div class="card-title">Live Printable Layout Preview (A4 Official Format)</div>
            <p style="font-size:12px; color:var(--text-muted); margin:3px 0 0 0;">
              Exact preview of how your Bank Annexure prints on paper — updates live as you edit above.
            </p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" onclick="printOfficialBankAnnexure('${esc(monthKey)}')">
            &#128438; Print This Document
          </button>
        </div>
        <div class="card-body" style="background:#cbd5e1; padding:24px 16px; overflow-x:auto;">
          <div id="annexLivePreviewBox" style="background:#ffffff; max-width:800px; margin:0 auto; padding:28px 32px; box-shadow:0 8px 30px rgba(0,0,0,0.22); border-radius:2px;">
            ${buildOfficialBankAnnexureSheetInnerHtml(sheet)}
          </div>
        </div>
      </div>
    ` : ""}
  `;
}

function renderBankAnnexureWorkflowHtml() {
  const currentMonth = activeSalaryMonth;
  const currentPr = S.pr ? S.pr[currentMonth] : null;
  const isApproved = currentPr && currentPr.status === "Approved & Locked";

  // Pre-Check 1: Bank Details Verified?
  const unverifiedStaff = S.stf.filter(f => f.bankVerified === false);
  const isBankVerified = unverifiedStaff.length === 0;

  // Pre-Check 2: Approved Net Salary Available?
  const isSalaryApproved = isApproved && currentPr.totalNet > 0;

  const canGenerate = isBankVerified && isSalaryApproved;

  const templates = S.bankTemplates || [];
  const selectedTemplate = templates.find(t => t.id === selectedBankTemplateId) || templates[0];

  return `
    <div class="card" style="margin-bottom: 20px;">
      <div class="card-header" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
        <div>
          <div class="card-title">Bank Salary Annexure Generation Desk</div>
          <p style="font-size: 12px; color: var(--text-muted); margin: 3px 0 0 0;">
            Flowchart 06: Verified Bank Details &middot; Single Source of Truth &middot; Multi-Format Export (Excel/CSV/PDF)
          </p>
        </div>

        <div style="display: flex; align-items: center; gap: 10px;">
          <select class="form-select" onchange="activeSalaryMonth=this.value; renderPayroll('annex');" style="width: auto; font-weight: 700;">
            ${getPayrollMonthOptions().map(m => `<option value="${m}" ${m === activeSalaryMonth ? 'selected' : ''}>Month: ${m}</option>`).join("")}
          </select>
          <select class="form-select" onchange="selectedBankTemplateId=this.value; renderPayroll('annex');" style="width: auto;">
            ${templates.map(t => `<option value="${t.id}" ${t.id === selectedBankTemplateId ? 'selected' : ''}>${t.name}</option>`).join("")}
          </select>
        </div>
      </div>

      <!-- Flowchart Pre-Checks Validation Banner -->
      <div style="padding: 16px 20px; background: var(--bg-subtle-panel); border-bottom: 1px solid var(--border-subtle);">
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px;">
          
          <!-- Check 1: Bank Details Verified -->
          <div style="background: ${isBankVerified ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.15)'}; border: 1px solid ${isBankVerified ? '#22c55e' : '#ef4444'}; border-radius: 6px; padding: 12px;">
            <div style="display: flex; align-items: center; justify-content: space-between;">
              <b style="color: ${isBankVerified ? '#4ade80' : '#f87171'}; font-size: 13px;">
                ${isBankVerified ? '&#10003; Pre-Check 1: Bank Details Verified' : '&#9888; Pre-Check 1: Unverified Bank Details!'}
              </b>
              <span class="badge ${isBankVerified ? 'badge-success' : 'badge-danger'}">
                ${isBankVerified ? 'Verified' : unverifiedStaff.length + ' Pending'}
              </span>
            </div>
            <p style="margin: 4px 0 0 0; font-size: 12px; color: #cbd5e1;">
              ${isBankVerified ? 'All staff have valid Account Number and IFSC codes on file.' : `Return to HR: ${unverifiedStaff.map(s => s.name).join(', ')} require bank verification.`}
            </p>
          </div>

          <!-- Check 2: Approved Net Salary Available -->
          <div style="background: ${isSalaryApproved ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.15)'}; border: 1px solid ${isSalaryApproved ? '#22c55e' : '#ef4444'}; border-radius: 6px; padding: 12px;">
            <div style="display: flex; align-items: center; justify-content: space-between;">
              <b style="color: ${isSalaryApproved ? '#4ade80' : '#f87171'}; font-size: 13px;">
                ${isSalaryApproved ? '&#10003; Pre-Check 2: Approved Net Salary' : '&#9888; Pre-Check 2: Unapproved Payroll!'}
              </b>
              <span class="badge ${isSalaryApproved ? 'badge-success' : 'badge-danger'}">
                ${isSalaryApproved ? 'Approved' : 'Unapproved'}
              </span>
            </div>
            <p style="margin: 4px 0 0 0; font-size: 12px; color: #cbd5e1;">
              ${isSalaryApproved ? `Single Source of Truth: Locked by ${currentPr.approvedBy}.` : 'Bank Annexure is blocked until Principal executes final approval.'}
            </p>
          </div>

        </div>
      </div>

      <!-- Action & Generation Toolbar -->
      <div class="card-body" style="padding: 16px 20px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; background: rgba(0,0,0,0.2);">
        <div>
          <b>Selected Template:</b> <span style="color: #60a5fa;">${selectedTemplate.name}</span> &middot; 
          <b>Debit Account:</b> <code>${selectedTemplate.debitAccount}</code> &middot;
          <b>Beneficiaries:</b> <span style="color: #4ade80;">${S.stf.length} Personnel</span>
        </div>

        <div style="display: flex; gap: 8px;">
          <button class="btn btn-outline btn-sm" onclick="exportBankAnnexureCsv('${currentMonth}', '${selectedTemplate.id}')" ${!canGenerate ? 'disabled' : ''}>
            &#128190; Download Bank CSV / Excel
          </button>
          <button class="btn btn-primary btn-sm" onclick="printBankAnnexurePdf('${currentMonth}', '${selectedTemplate.id}')" ${!canGenerate ? 'disabled' : ''}>
            &#128438; Print Bank Covering Letter & Schedule
          </button>
          <button class="btn btn-success btn-sm" onclick="recordBankSubmissionModal('${currentMonth}', '${selectedTemplate.id}')" ${!canGenerate ? 'disabled' : ''}>
            &#10003; Record Bank Submission & Reconciliation
          </button>
        </div>
      </div>

      <!-- Live Bank Annexure Preview Grid -->
      <div class="card-body" style="padding: 0;">
        <div class="table-responsive">
          <table class="argon-table">
            <thead>
              <tr>
                <th>Sl No</th>
                <th>Beneficiary Name</th>
                <th>Employee Code</th>
                <th>Bank & Branch</th>
                <th>Account Number</th>
                <th>IFSC Code</th>
                <th>Net Salary (INR)</th>
                <th>Verification Status</th>
              </tr>
            </thead>
            <tbody>
              ${S.stf.map((f, idx) => {
                const comp = computeDetailedStaffSalary(f, currentMonth);
                return `
                  <tr>
                    <td><b>#${idx + 1}</b></td>
                    <td>
                      <div style="font-weight: 700; color: var(--heading);">${f.name}</div>
                      <small style="color: #8898aa;">${f.desig}</small>
                    </td>
                    <td><code>IES-EMP-${String(f.id).padStart(3, '0')}</code></td>
                    <td>${f.bank}<br><small style="color: #8898aa;">${f.bankBranch}</small></td>
                    <td><b style="font-family: monospace; font-size: 13px;">${f.accountNo}</b></td>
                    <td><code>${f.ifsc}</code></td>
                    <td><b style="color: var(--success); font-size: 14px;">${rs(comp.netPay)}</b></td>
                    <td>
                      <span class="badge ${f.bankVerified !== false ? 'badge-success' : 'badge-danger'}">
                        ${f.bankVerified !== false ? '&#10003; Verified' : '&#9888; Unverified'}
                      </span>
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
            <tfoot>
              <tr style="background: var(--bg-subtle-panel); font-weight: 800;">
                <td colspan="6" style="text-align: right;">GRAND TOTAL DISBURSEMENT AMOUNT:</td>
                <td colspan="2" style="color: #4ade80; font-size: 16px;">
                  ${rs(S.stf.reduce((acc, f) => acc + computeDetailedStaffSalary(f, currentMonth).netPay, 0))}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  `;
}

// Export formatted Bank CSV matching Template columns
function exportBankAnnexureCsv(monthStr, templateId) {
  const templates = S.bankTemplates || [];
  const template = templates.find(t => t.id === templateId) || templates[0];
  const staff = S.stf;

  let csvContent = "";
  // Header row
  csvContent += template.columns.map(c => `"${c.label}"`).join(",") + "\r\n";

  staff.forEach((f, idx) => {
    const comp = computeDetailedStaffSalary(f, monthStr);
    const row = template.columns.map(col => {
      if (col.key === "sl") return idx + 1;
      if (col.key === "empId") return comp.empCode;
      if (col.key === "name") return comp.name;
      if (col.key === "desig") return comp.desig;
      if (col.key === "bank") return comp.bank;
      if (col.key === "accountNo") return comp.accountNo;
      if (col.key === "ifsc") return comp.ifsc;
      if (col.key === "gross") return comp.gross;
      if (col.key === "deductions") return comp.totalDeductions;
      if (col.key === "netPay") return comp.netPay;
      if (col.key === "narration") return `${template.narration} ${monthStr}`;
      if (col.key === "debitAccount") return template.debitAccount;
      if (col.key === "payType") return "NEFT";
      if (col.key === "refNo") return `IES/${monthStr.replace('-', '')}/${comp.empId}`;
      return "";
    });
    csvContent += row.map(v => `"${v}"`).join(",") + "\r\n";
  });

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `Bank_Salary_Annexure_${template.bankName.replace(/\s+/g, '_')}_${monthStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showToast("Bank Salary Annexure CSV downloaded successfully!", "success");
}

// Print Bank Covering Letter & Official Schedule PDF
function printBankAnnexurePdf(monthStr, templateId) {
  const templates = S.bankTemplates || [];
  const template = templates.find(t => t.id === templateId) || templates[0];
  const staff = S.stf;
  const totalNet = staff.reduce((acc, f) => acc + computeDetailedStaffSalary(f, monthStr).netPay, 0);

  let rows = "";
  staff.forEach((f, idx) => {
    const comp = computeDetailedStaffSalary(f, monthStr);
    rows += `
      <tr>
        <td style="text-align:center;">${idx + 1}</td>
        <td><b>${comp.name}</b><br><small>${comp.desig}</small></td>
        <td style="text-align:center; font-family:monospace;">${comp.empCode}</td>
        <td>${comp.bank} (${comp.bankBranch})</td>
        <td style="text-align:center; font-family:monospace; font-weight:bold;">${comp.accountNo}</td>
        <td style="text-align:center; font-family:monospace;">${comp.ifsc}</td>
        <td style="text-align:right; font-weight:bold;">${rs(comp.netPay)}</td>
      </tr>
    `;
  });

  const printHtml = `
    <html>
      <head>
        <title>Bank Salary Annexure - ${monthStr} - Ideal English School</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 30px; color: #111; line-height: 1.4; }
          .header { text-align: center; border-bottom: 2px solid #222; padding-bottom: 12px; margin-bottom: 20px; }
          .header h2 { margin: 0; font-size: 22px; text-transform: uppercase; }
          .header p { margin: 4px 0 0 0; font-size: 13px; color: #444; }
          .letter-body { margin-bottom: 20px; font-size: 13px; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 12px; }
          th, td { border: 1px solid #444; padding: 6px 8px; }
          th { background: #f2f2f2; }
          .footer { margin-top: 40px; display: flex; justify-content: space-between; page-break-inside: avoid; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>IDEAL ENGLISH SCHOOL</h2>
          <p>Dholai Bazaar, Cachar, Assam &ndash; 788114 &middot; Email: contact@iesdholai.edu.in</p>
          <p><b>OFFICIAL BANK SALARY ANNEXURE &amp; DISBURSEMENT ADVICE</b></p>
        </div>

        <div class="letter-body">
          <p>Ref: <b>IES/FIN/SAL/${monthStr.replace('-', '/')}/01</b> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Date: <b>${today()}</b></p>
          <p>To,<br>
          The Branch Manager,<br>
          <b>${template.bankName}</b>,<br>
          Dholai / Silchar Branch, Cachar, Assam.</p>
          
          <p><b>Subject:</b> Request to Debit School Current A/C <b>${template.debitAccount}</b> and Credit Staff Salary Accounts for the Month of <b>${monthStr}</b>.</p>

          <p>Dear Sir/Madam,<br>
          Please find enclosed the salary disbursement schedule for teaching and non-teaching personnel of Ideal English School for the month of <b>${monthStr}</b>. Kindly debit our School Account Number <b>${template.debitAccount}</b> with the total amount of <b>${rs(totalNet)}</b> and credit the respective beneficiaries' accounts as per the Annexure below.</p>
        </div>

        <table>
          <thead>
            <tr>
              <th>Sl</th>
              <th>Employee Name &amp; Designation</th>
              <th>Emp ID</th>
              <th>Bank &amp; Branch</th>
              <th>Account Number</th>
              <th>IFSC Code</th>
              <th>Net Salary Amount</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
          <tfoot>
            <tr style="background:#eee; font-weight:bold;">
              <td colspan="6" style="text-align:right;">TOTAL AMOUNT TO BE DISBURSED:</td>
              <td style="text-align:right; font-size:13px;">${rs(totalNet)}</td>
            </tr>
          </tfoot>
        </table>

        <div class="footer">
          <div>
            <p>Prepared by:<br><br><br><b>Sunita Devi</b><br>Accountant / Finance</p>
          </div>
          <div>
            <p>Verified by:<br><br><br><b>School Secretary / Committee</b><br>Managing Committee</p>
          </div>
          <div style="text-align:right;">
            <p>Authorised Signatory:<br><br><br><b>L. Makhan Singha</b><br>Headmaster / Principal<br>Ideal English School, Dholai</p>
          </div>
        </div>
      </body>
    </html>
  `;

  printFullDocumentHtml(printHtml);
}

function recordBankSubmissionModal(monthStr, templateId) {
  const currentPr = S.pr[monthStr];
  showModal(`
    <div class="modal-content modal-md">
      <div class="modal-header">
        <div class="modal-title">&#127974; Record Bank Submission & Reconciliation</div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <form id="recordBankSubForm">
          <div class="form-group">
            <label class="form-label">Salary Month</label>
            <input type="text" class="form-control" value="${monthStr}" disabled>
          </div>
          <div class="form-group">
            <label class="form-label">Total Disbursement Amount</label>
            <input type="text" class="form-control" value="${rs(currentPr.totalNet)}" disabled>
          </div>
          <div class="form-group">
            <label class="form-label">Bank Reference / UTR Number *</label>
            <input type="text" class="form-control" id="bankUtr" placeholder="e.g. SBI/NEFT/2026/8940291" required>
          </div>
          <div class="form-group">
            <label class="form-label">Reconciliation Status *</label>
            <select class="form-select" id="bankRecStatus">
              <option value="Reconciled & Paid">Reconciled & Paid (All Credits Cleared)</option>
              <option value="Submitted to Bank">Submitted to Bank (Pending Settlement)</option>
            </select>
          </div>
          <button type="submit" class="btn btn-primary" style="width: 100%;">
            &#10003; Save Bank Reconciliation Record
          </button>
        </form>
      </div>
    </div>
  `);

  $("#recordBankSubForm").addEventListener("submit", e => {
    e.preventDefault();
    if (typeof guardActionPerm === "function" && !guardActionPerm("create", "record bank payroll submission", "pay")) return;
    const utr = $("#bankUtr").value.trim();
    const st = $("#bankRecStatus").value;

    S.bankAnnexures = S.bankAnnexures || [];
    S.bankAnnexures.unshift({
      id: "ANNEX-" + monthStr.replace("-", "") + "-00" + (S.bankAnnexures.length + 1),
      month: monthStr,
      templateId: templateId,
      templateName: "Bank Salary Annexure",
      bankName: "State Bank of India",
      beneficiaryCount: currentPr.staffCount,
      totalAmount: currentPr.totalNet,
      status: st,
      createdAt: new Date().toLocaleString("en-IN"),
      createdBy: currentRole,
      bankReference: utr,
      reconciledAt: new Date().toLocaleString("en-IN"),
      locked: true
    });

    saveState();
    logAction(`Recorded bank submission & reconciliation for ${monthStr}. UTR: ${utr}`);
    closeModal();
    showToast(`Bank annexure submission & reconciliation recorded!`, "success");
    renderPayroll("annex");
  });
}

// ==========================================================================
// TAB 4: CONFIGURABLE BANK TEMPLATES (Flowchart 07)
// ==========================================================================
function renderBankTemplatesHtml() {
  const templates = S.bankTemplates || [];

  return `
    <div class="card" style="margin-bottom: 20px;">
      <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <div class="card-title">Configurable Bank Annexure Templates</div>
          <p style="font-size: 12px; color: var(--text-muted); margin: 3px 0 0 0;">
            Flowchart 07: Bank-Specific Excel, CSV & PDF Layout Configurations
          </p>
        </div>
        <button class="btn btn-primary btn-sm" onclick="openAddBankTemplateModal()">
          + Add Bank Template
        </button>
      </div>

      <div class="card-body">
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px;">
          ${templates.map(t => `
            <div style="background: var(--bg-subtle-panel); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 16px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                <b style="font-size: 14px; color: #60a5fa;">${t.name}</b>
                <span class="badge badge-info">${t.format}</span>
              </div>
              <div style="font-size: 12px; color: #cbd5e1; margin-bottom: 12px; line-height: 1.5;">
                <b>Bank:</b> ${t.bankName}<br>
                <b>Debit A/C:</b> <code>${t.debitAccount}</code><br>
                <b>Narration:</b> <code>${t.narration}</code>
              </div>
              <div style="background: rgba(0,0,0,0.3); padding: 8px 12px; border-radius: 6px; font-size: 11px; margin-bottom: 14px;">
                <b style="color: #a5b4fc;">Configured Columns (${t.columns.length}):</b><br>
                ${t.columns.map(c => `<span class="badge badge-secondary" style="margin: 2px 2px 0 0;">${c.label}</span>`).join("")}
              </div>
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <button class="btn btn-outline btn-sm" onclick="previewSampleAnnexure('${t.id}')">
                  Preview Sample
                </button>
                <button class="btn btn-secondary btn-sm" onclick="openEditBankTemplateModal('${t.id}')">
                  Configure Layout
                </button>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    </div>
  `;
}

function previewSampleAnnexure(tmplId) {
  selectedBankTemplateId = tmplId;
  switchPayrollTab("annex");
}

function openAddBankTemplateModal() {
  showModal(`
    <div class="modal-content modal-md">
      <div class="modal-header">
        <div class="modal-title">Create Bank Annexure Template</div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <form id="newBankTemplateForm">
          <div class="form-group">
            <label class="form-label">Template Name *</label>
            <input type="text" class="form-control" id="tmplName" placeholder="e.g. Canara Bank Corporate Format" required>
          </div>
          <div class="form-group">
            <label class="form-label">Bank Name *</label>
            <input type="text" class="form-control" id="tmplBank" placeholder="e.g. Canara Bank" required>
          </div>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">School Debit Account *</label>
              <input type="text" class="form-control" id="tmplDebit" value="38491029481" required>
            </div>
            <div class="form-group">
              <label class="form-label">Export Format *</label>
              <select class="form-select" id="tmplFormat">
                <option value="Excel / CSV">Excel / CSV</option>
                <option value="CSV">CSV Only</option>
                <option value="Excel / PDF">Excel / PDF</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Default Narration / Remarks</label>
            <input type="text" class="form-control" id="tmplNarration" value="SALARY IES DHOLAI">
          </div>
          <button type="submit" class="btn btn-primary" style="width: 100%;">Save Bank Template</button>
        </form>
      </div>
    </div>
  `);

  $("#newBankTemplateForm").addEventListener("submit", e => {
    e.preventDefault();
    if (typeof guardActionPerm === "function" && !guardActionPerm("create", "add bank template", "pay")) return;
    const name = $("#tmplName").value.trim();
    const bank = $("#tmplBank").value.trim();
    const debit = $("#tmplDebit").value.trim();
    const fmt = $("#tmplFormat").value;
    const nar = $("#tmplNarration").value.trim();

    S.bankTemplates = S.bankTemplates || [];
    const id = "tmpl_" + Date.now();
    S.bankTemplates.push({
      id: id,
      name: name,
      bankName: bank,
      debitAccount: debit,
      narration: nar,
      format: fmt,
      columns: [
        { key: "accountNo", label: "Account Number", width: 20 },
        { key: "name", label: "Beneficiary Name", width: 24 },
        { key: "netPay", label: "Amount", width: 16 },
        { key: "ifsc", label: "IFSC", width: 14 }
      ]
    });

    saveState();
    logAction(`Created configurable bank annexure template: ${name}`);
    closeModal();
    showToast(`Bank template '${name}' added!`, "success");
    renderPayroll("tmpl");
  });
}

function openEditBankTemplateModal(tmplId) {
  const tmpl = (S.bankTemplates || []).find(t => t.id === tmplId);
  if (!tmpl) return;

  showModal(`
    <div class="modal-content modal-md">
      <div class="modal-header">
        <div class="modal-title">Configure Bank Template &middot; ${tmpl.name}</div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <form id="editBankTemplateForm">
          <div class="form-group">
            <label class="form-label">Template Name</label>
            <input type="text" class="form-control" id="editTmplName" value="${tmpl.name}" required>
          </div>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">School Debit Account</label>
              <input type="text" class="form-control" id="editTmplDebit" value="${tmpl.debitAccount}" required>
            </div>
            <div class="form-group">
              <label class="form-label">Default Narration</label>
              <input type="text" class="form-control" id="editTmplNarration" value="${tmpl.narration}" required>
            </div>
          </div>
          <button type="submit" class="btn btn-primary" style="width: 100%;">Update Template</button>
        </form>
      </div>
    </div>
  `);

  $("#editBankTemplateForm").addEventListener("submit", e => {
    e.preventDefault();
    if (typeof guardActionPerm === "function" && !guardActionPerm("edit", "update bank template", "pay")) return;
    tmpl.name = $("#editTmplName").value.trim();
    tmpl.debitAccount = $("#editTmplDebit").value.trim();
    tmpl.narration = $("#editTmplNarration").value.trim();
    saveState();
    logAction(`Updated bank template configuration for ${tmpl.name}`);
    closeModal();
    showToast(`Bank template updated!`, "success");
    renderPayroll("tmpl");
  });
}

// ==========================================================================
// TAB 5: SALARY STRUCTURES & STAFF BANK PROFILES (Flowchart 04)
// ==========================================================================
function renderSalaryStructuresHtml() {
  const staff = S.stf;

  return `
    <div class="card" style="margin-bottom: 20px;">
      <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <div class="card-title">Staff Salary Structures & Bank Profiles</div>
          <p style="font-size: 12px; color: var(--text-muted); margin: 3px 0 0 0;">
            Flowchart 04: Employment Types, Components, Effective Dates & Bank Verification Status
          </p>
        </div>
      </div>

      <div class="card-body" style="padding: 0;">
        <div class="table-responsive">
          <table class="argon-table">
            <thead>
              <tr>
                <th>Employee / Designation</th>
                <th>Category</th>
                <th>Bank & Account Number</th>
                <th>IFSC Code</th>
                <th>Bank Verification</th>
                <th>Basic Pay</th>
                <th>Allowances</th>
                <th>Effective Date</th>
                <th style="text-align: right;">Action</th>
              </tr>
            </thead>
            <tbody>
              ${staff.map(f => {
                const s = f.salaryStructure || { basic: f.basic, da: 0, hra: 0, conveyance: 0, medical: 0 };
                const totalAllow = (s.da || 0) + (s.hra || 0) + (s.conveyance || 0) + (s.medical || 0);

                return `
                  <tr>
                    <td>
                      <b>${f.name}</b><br>
                      <small style="color: #8898aa;"><code>IES-EMP-${String(f.id).padStart(3, '0')}</code> &middot; ${f.desig}</small>
                    </td>
                    <td><span class="badge ${f.empCategory === 'Regular' ? 'badge-primary' : 'badge-secondary'}">${f.empCategory || 'Regular'}</span></td>
                    <td>
                      <b>${f.bank}</b><br>
                      <small style="font-family: monospace;">A/C: ${f.accountNo}</small>
                    </td>
                    <td><code>${f.ifsc}</code></td>
                    <td>
                      <span class="badge ${f.bankVerified !== false ? 'badge-success' : 'badge-danger'}">
                        ${f.bankVerified !== false ? '&#10003; Verified' : '&#9888; Pending'}
                      </span>
                    </td>
                    <td><b>${rs(s.basic || f.basic)}</b></td>
                    <td>${rs(totalAllow)}</td>
                    <td><small style="color: #8898aa;">${s.effectiveDate || '2026-04-01'}</small></td>
                    <td style="text-align: right; white-space: nowrap;">
                      <button class="btn btn-outline btn-sm" onclick="openSalaryStructureModal(${f.id})">
                        Configure Structure
                      </button>
                      <button class="btn ${f.bankVerified !== false ? 'btn-secondary' : 'btn-success'} btn-sm" onclick="toggleBankVerification(${f.id})">
                        ${f.bankVerified !== false ? 'Mark Unverified' : 'Verify Bank'}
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

function toggleBankVerification(staffId) {
  const f = S.stf.find(x => x.id === staffId);
  if (f) {
    f.bankVerified = f.bankVerified === false ? true : false;
    saveState();
    logAction(`Updated bank verification status for ${f.name} to ${f.bankVerified}`);
    renderPayroll("struct");
  }
}

function openSalaryStructureModal(staffId) {
  const f = S.stf.find(x => x.id === staffId);
  if (!f) return;
  const s = f.salaryStructure || { basic: f.basic, da: 0, hra: 0, conveyance: 0, medical: 0, special: 0, pf: 0, pt: 200, effectiveDate: "2026-04-01" };

  showModal(`
    <div class="modal-content modal-lg">
      <div class="modal-header">
        <div>
          <div class="modal-title">Salary Structure Configuration &middot; ${f.name}</div>
          <small style="color: #8898aa;">Flowchart 04: Configure Basic, Allowances, Deductions & Bank Verification</small>
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>

      <div class="modal-body" style="padding: 20px;">
        <form id="salaryStructureForm">
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Employment Category *</label>
              <select class="form-select" id="structEmpCat">
                ${["Regular", "Contractual", "Part-time", "Temporary", "Guest faculty"].map(c => `<option value="${c}" ${c === f.empCategory ? 'selected' : ''}>${c}</option>`).join("")}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Effective Date *</label>
              <input type="date" class="form-control" id="structDate" value="${s.effectiveDate || '2026-04-01'}" required>
            </div>
          </div>

          <h4 style="margin: 14px 0 10px; font-size: 13px; color: #60a5fa; text-transform: uppercase;">1. Earnings & Allowances Components</h4>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-bottom: 14px;">
            <div class="form-group">
              <label class="form-label">Basic Pay (INR) *</label>
              <input type="number" class="form-control" id="structBasic" value="${s.basic || f.basic}" required>
            </div>
            <div class="form-group">
              <label class="form-label">Dearness Allowance (DA)</label>
              <input type="number" class="form-control" id="structDa" value="${s.da || 0}">
            </div>
            <div class="form-group">
              <label class="form-label">House Rent Allowance (HRA)</label>
              <input type="number" class="form-control" id="structHra" value="${s.hra || 0}">
            </div>
            <div class="form-group">
              <label class="form-label">Conveyance Allowance</label>
              <input type="number" class="form-control" id="structConv" value="${s.conveyance || 0}">
            </div>
            <div class="form-group">
              <label class="form-label">Medical Allowance</label>
              <input type="number" class="form-control" id="structMed" value="${s.medical || 0}">
            </div>
          </div>

          <h4 style="margin: 14px 0 10px; font-size: 13px; color: #f87171; text-transform: uppercase;">2. Deductions & Statutory Recoveries</h4>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-bottom: 14px;">
            <div class="form-group">
              <label class="form-label">Statutory PF Deduction (INR)</label>
              <input type="number" class="form-control" id="structPf" value="${s.pf || Math.round((s.basic || f.basic) * 0.12)}">
            </div>
            <div class="form-group">
              <label class="form-label">Professional Tax (PT Assam)</label>
              <input type="number" class="form-control" id="structPt" value="${s.pt || 200}">
            </div>
            <div class="form-group">
              <label class="form-label">TDS Tax Deduction</label>
              <input type="number" class="form-control" id="structTds" value="${s.tds || 0}">
            </div>
          </div>

          <h4 style="margin: 14px 0 10px; font-size: 13px; color: #34d399; text-transform: uppercase;">3. Bank Account & Verification</h4>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Bank Name</label>
              <input type="text" class="form-control" id="structBank" value="${f.bank || 'State Bank of India'}">
            </div>
            <div class="form-group">
              <label class="form-label">Account Number</label>
              <input type="text" class="form-control" id="structAc" value="${f.accountNo || ''}">
            </div>
            <div class="form-group">
              <label class="form-label">IFSC Code</label>
              <input type="text" class="form-control" id="structIfsc" value="${f.ifsc || 'SBIN0007421'}">
            </div>
            <div class="form-group">
              <label class="form-label">Bank Branch</label>
              <input type="text" class="form-control" id="structBranch" value="${f.bankBranch || 'Dholai Bazar'}">
            </div>
          </div>

          <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 14px;">
            Save Approved Salary Structure (Versioned)
          </button>
        </form>
      </div>
    </div>
  `);

  $("#salaryStructureForm").addEventListener("submit", e => {
    e.preventDefault();
    if (typeof guardActionPerm === "function" && !guardActionPerm("edit", "update staff salary structure", "pay")) return;
    f.empCategory = $("#structEmpCat").value;
    f.bank = $("#structBank").value.trim();
    f.accountNo = $("#structAc").value.trim();
    f.ifsc = $("#structIfsc").value.trim();
    f.bankBranch = $("#structBranch").value.trim();
    f.bankVerified = true; // Auto-verify upon formal HR review save

    f.salaryStructure = f.salaryStructure || {};
    const oldBasic = f.salaryStructure.basic || f.basic;
    const newBasic = parseInt($("#structBasic").value) || 15000;

    f.salaryStructure.basic = newBasic;
    f.basic = newBasic;
    f.salaryStructure.da = parseInt($("#structDa").value) || 0;
    f.salaryStructure.hra = parseInt($("#structHra").value) || 0;
    f.salaryStructure.conveyance = parseInt($("#structConv").value) || 0;
    f.salaryStructure.medical = parseInt($("#structMed").value) || 0;
    f.salaryStructure.pf = parseInt($("#structPf").value) || 0;
    f.salaryStructure.pt = parseInt($("#structPt").value) || 200;
    f.salaryStructure.tds = parseInt($("#structTds").value) || 0;
    f.salaryStructure.effectiveDate = $("#structDate").value;

    f.allow = f.salaryStructure.da + f.salaryStructure.hra + f.salaryStructure.conveyance + f.salaryStructure.medical;

    f.salaryStructure.versions = f.salaryStructure.versions || [];
    f.salaryStructure.versions.unshift({
      date: today(),
      basic: newBasic,
      changedBy: currentRole,
      reason: `Salary structure modified (Old: ${oldBasic}, New: ${newBasic})`
    });

    saveState();
    logAction(`Updated salary structure for ${f.name} (Effective: ${f.salaryStructure.effectiveDate})`);
    closeModal();
    showToast(`Salary structure saved and verified for ${f.name}!`, "success");
    renderPayroll("struct");
  });
}

// ==========================================================================
// TAB 6: PAYSLIP GENERATION & STAFF PORTAL (Flowchart 05)
// ==========================================================================
function renderStaffPayslipsHtml() {
  const currentMonth = activeSalaryMonth;
  const staff = S.stf;

  return `
    <div class="card" style="margin-bottom: 20px;">
      <div class="card-header" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
        <div>
          <div class="card-title">Staff Portal & Confidential Payslips</div>
          <p style="font-size: 12px; color: var(--text-muted); margin: 3px 0 0 0;">
            Flowchart 05: Private Employee Payslip Access & Single Source of Truth
          </p>
        </div>

        <select class="form-select" onchange="activeSalaryMonth=this.value; renderPayroll('slips');" style="width: auto; font-weight: 700;">
          ${getPayrollMonthOptions().map(m => `<option value="${m}" ${m === activeSalaryMonth ? 'selected' : ''}>Month: ${m}</option>`).join("")}
        </select>
      </div>

      <div class="card-body">
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px;">
          ${staff.map(f => {
            const comp = computeDetailedStaffSalary(f, currentMonth);
            return `
              <div style="background: var(--bg-subtle-panel); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 16px;">
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 12px;">
                  ${studentAvatarHtml(f, 36, 36)}
                  <div>
                    <div style="font-weight: 700; color: var(--heading);">${f.name}</div>
                    <small style="color: #8898aa;"><code>IES-EMP-${String(f.id).padStart(3, '0')}</code> &middot; ${f.desig}</small>
                  </div>
                </div>

                <div style="background: rgba(0,0,0,0.3); border-radius: 6px; padding: 10px 12px; font-size: 12px; margin-bottom: 14px;">
                  <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                    <span style="color: #8898aa;">Gross Earnings:</span>
                    <b>${rs(comp.gross)}</b>
                  </div>
                  ${comp.proxyAllowance > 0 ? `
                    <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                      <span style="color: #8898aa;">Proxy Bonus (${comp.proxyCount} cls):</span>
                      <span style="color: #4ade80;">+${rs(comp.proxyAllowance)}</span>
                    </div>
                  ` : ''}
                  <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                    <span style="color: #8898aa;">Total Deductions:</span>
                    <span style="color: #f87171;">-${rs(comp.totalDeductions)}</span>
                  </div>
                  <div style="display: flex; justify-content: space-between; border-top: 1px dashed rgba(255,255,255,0.1); padding-top: 4px;">
                    <span style="color: #8898aa;">Net Payable:</span>
                    <b style="color: #4ade80; font-size: 13px;">${rs(comp.netPay)}</b>
                  </div>
                </div>

                <button class="btn btn-primary btn-sm" style="width: 100%;" onclick="openPayslipModal(${f.id}, '${currentMonth}')">
                  &#128220; View / Download Confidential Payslip
                </button>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    </div>
  `;
}


function printPayslipArea() {
  const area = document.getElementById("payslipArea");
  if (!area) return;
  printFullDocumentHtml("<!DOCTYPE html><html><head><title>Payslip - Ideal English School</title><style>body{font-family:Arial,sans-serif;padding:30px;color:#111;}</style></head><body>" + area.innerHTML + "</body></html>");
}

function openPayslipModal(id, monthStr) {
  const f = S.stf.find(function(x) { return x.id === id; });
  if (!f) return;
  const comp = computeDetailedStaffSalary(f, monthStr);

  showModal(`
    <div class="modal-content" style="max-width: 540px;">
      <div class="modal-header">
        <div class="modal-title">Employee Salary Payslip &middot; ${monthStr}</div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body" id="payslipArea" style="padding: 16px;">
        <div style="border: 2px solid #172b4d; padding: 22px; border-radius: 8px; background: #fff; color: #111;">
          <div style="text-align: center; margin-bottom: 14px;">
            <img src="${LOGO}" style="width: 44px; height: 44px; border-radius: 50%;" alt="IES">
            <h3 style="font-family: 'Playfair Display', Georgia, serif; font-size: 19px; margin: 4px 0 2px; color: #111;">${SCHOOL_NAME}</h3>
            <small style="color: #525f7f; font-size: 11px;">${SCHOOL_FULL_ADDR}</small>
            <div style="font-weight: 700; margin-top: 6px; font-size: 12px; color: #1e3a8a; letter-spacing: 0.5px;">
              CONFIDENTIAL SALARY PAYSLIP &middot; ${monthStr}
            </div>
          </div>

          <hr style="border: 0; border-top: 1px solid #ddd; margin: 10px 0 14px 0;">

          <table style="width: 100%; font-size: 12px; line-height: 1.7; margin-bottom: 12px;">
            <tr>
              <td><b>Employee Name:</b></td>
              <td style="text-align: right;"><b>${esc(f.name)}</b></td>
            </tr>
            <tr>
              <td>Designation:</td>
              <td style="text-align: right;"><b style="color: #b3202f;">${esc(f.desig)}</b></td>
            </tr>
            <tr>
              <td>Employee Code:</td>
              <td style="text-align: right;"><code>${comp.empCode}</code></td>
            </tr>
            <tr>
              <td>Category &amp; Joining:</td>
              <td style="text-align: right;">${comp.category} &middot; ${f.join}</td>
            </tr>
            <tr>
              <td>Bank A/C &amp; IFSC:</td>
              <td style="text-align: right;">${comp.bank} &middot; <code>${comp.accountNo}</code> (${comp.ifsc})</td>
            </tr>
          </table>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px; border-top: 1px solid #222; border-bottom: 1px solid #222; padding: 10px 0; font-size: 12px;">
            <div>
              <b style="color: #1e3a8a; font-size: 11px; text-transform: uppercase;">Earnings</b>
              <div style="display:flex; justify-content:space-between; margin-top:4px;"><span>Basic Pay:</span> <span>${rs(comp.basic)}</span></div>
              <div style="display:flex; justify-content:space-between;"><span>DA:</span> <span>${rs(comp.da)}</span></div>
              <div style="display:flex; justify-content:space-between;"><span>HRA:</span> <span>${rs(comp.hra)}</span></div>
              <div style="display:flex; justify-content:space-between;"><span>Conveyance:</span> <span>${rs(comp.conveyance)}</span></div>
              <div style="display:flex; justify-content:space-between;"><span>Medical:</span> <span>${rs(comp.medical)}</span></div>
              ${comp.proxyAllowance > 0 ? `<div style="display:flex; justify-content:space-between; color:#15803d; font-weight:600;"><span>Proxy Classes (${comp.proxyCount}):</span> <span>+${rs(comp.proxyAllowance)}</span></div>` : ''}
              <div style="display:flex; justify-content:space-between; font-weight:bold; border-top:1px dashed #ccc; padding-top:4px; margin-top:4px;">
                <span>Total Gross:</span> <span>${rs(comp.gross)}</span>
              </div>
            </div>

            <div>
              <b style="color: #991b1b; font-size: 11px; text-transform: uppercase;">Deductions</b>
              <div style="display:flex; justify-content:space-between; margin-top:4px;"><span>Absent (${comp.absentDays}d):</span> <span style="color:#b91c1c;">-${rs(comp.absentDeduction)}</span></div>
              <div style="display:flex; justify-content:space-between;"><span>Statutory PF:</span> <span style="color:#b91c1c;">-${rs(comp.pf)}</span></div>
              <div style="display:flex; justify-content:space-between;"><span>Prof Tax (PT):</span> <span style="color:#b91c1c;">-${rs(comp.pt)}</span></div>
              <div style="display:flex; justify-content:space-between;"><span>TDS / Adv:</span> <span>-${rs(comp.tds + comp.advances)}</span></div>
              <div style="display:flex; justify-content:space-between; font-weight:bold; border-top:1px dashed #ccc; padding-top:4px; margin-top:4px;">
                <span>Total Deduct:</span> <span style="color:#b91c1c;">-${rs(comp.totalDeductions)}</span>
              </div>
            </div>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; font-size: 15px;">
            <b>NET SALARY DISBURSED:</b>
            <b style="color: #15803d; font-size: 18px;">${rs(comp.netPay)}</b>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 35px; font-size: 11px; color: #555;">
            <div>
              <span>Disbursement Mode: Bank NEFT</span><br>
              <small>Bank Ref: SBI/NEFT/${monthStr.replace('-', '')}</small>
            </div>
            <div style="text-align: center; border-top: 1px solid #444; padding-top: 3px; width: 140px;">
              <b>L. Makhan Singha</b><br>Headmaster Signature
            </div>
          </div>
        </div>

        <div style="display: flex; justify-content: space-between; margin-top: 14px;">
          <button class="btn btn-secondary btn-sm" onclick="closeModal()">Close</button>
          <button class="btn btn-primary btn-sm" onclick="printPayslipArea()">&#128438; Print / Download Payslip</button>
        </div>
      </div>
    </div>
  `);
}
