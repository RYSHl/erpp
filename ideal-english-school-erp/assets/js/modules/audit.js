// ==========================================
// MODULE 18: AUDIT TRAIL
// ==========================================
function renderAuditLog() {
  $("#headerBanner").innerHTML = `
    <div class="banner-top">
      <div>
        <h1 class="banner-title">Security & Administrative Audit Trail</h1>
        <p class="banner-sub">Immutable chronological record of logins, marks submissions, fee collections, and staff approvals</p>
      </div>
    </div>
  `;
  $("#statCards").innerHTML = "";

  $("#pageContent").innerHTML = `
    <div class="card">
      <div class="card-header">
        <div class="card-title">System Activity Log (${(S.log || []).length} Recorded Events)</div>
        <button class="btn btn-outline btn-sm" onclick="clearOldAuditLogs()">Clear Archive</button>
      </div>
      <div class="card-body" style="padding: 0;">
        <div class="table-responsive">
          <table class="argon-table">
            <thead>
              <tr>
                <th style="width: 220px;">Timestamp</th>
                <th style="width: 140px;">User Role</th>
                <th>Action Details</th>
              </tr>
            </thead>
            <tbody>
              ${(S.log || []).map(l => `
                <tr>
                  <td><small style="color: #8898aa;">${l.d}</small></td>
                  <td><span class="badge badge-info">${esc(l.r)}</span></td>
                  <td>${esc(l.t)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function clearOldAuditLogs() {
  openConfirmModal({
    title: "Prune Audit Logs",
    message: "Retain only the last 20 audit events?",
    confirmLabel: "Prune Logs",
    confirmClass: "btn-warning"
  }, () => {
    S.log = (S.log || []).slice(0, 20);
    saveState();
    showToast("Retained latest 20 audit events.", "info");
    renderAuditLog();
  });
}


// ==========================================
// MODULE 19: SETTINGS & BACKUP / RESTORE
// ==========================================
function renderSettings() {
  $("#headerBanner").innerHTML = `
    <div class="banner-top">
      <div>
        <h1 class="banner-title">School Settings, Security & Data Backup</h1>
        <p class="banner-sub">Institutional profiles, fee tier configurations, database exports, and state restoration</p>
      </div>
    </div>
  `;
  $("#statCards").innerHTML = "";

  $("#pageContent").innerHTML = `
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px;">
      <!-- Institutional Configuration -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">School Profile & Parameters</div>
        </div>
        <div class="card-body">
          <form id="schoolConfigForm">
            <div class="form-group">
              <label class="form-label">School Name</label>
              <input type="text" class="form-control" id="cfgName" value="${esc(S.cfg.name)}">
            </div>

            <div class="form-group">
              <label class="form-label">Location / Town</label>
              <input type="text" class="form-control" id="cfgLoc" value="${esc(S.cfg.loc)}">
            </div>

            <div class="form-group">
              <label class="form-label">Postal Address</label>
              <input type="text" class="form-control" id="cfgAddr" value="${esc(S.cfg.addr)}">
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Academic Session</label>
                <input type="text" class="form-control" id="cfgSession" value="${esc(S.cfg.session)}">
              </div>
              <div class="form-group">
                <label class="form-label">Pass Mark Threshold (%)</label>
                <input type="number" class="form-control" id="cfgPass" value="${S.cfg.pass || 17}">
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Class Teacher Attendance Edit Cutoff (Half-Day Lock Time)</label>
              <input type="time" class="form-control" id="cfgAttCutoffTime" value="${esc((S.cfg && S.cfg.attCutoffTime) || '13:00')}">
              <small style="color: var(--text-muted); font-size: 0.74rem;">Class Teachers can edit today's attendance only until this time (${esc(typeof iesFormatCutoffTime12h === "function" ? iesFormatCutoffTime12h((S.cfg && S.cfg.attCutoffTime) || '13:00') : '1:00 PM')}); Admin &amp; Principal can adjust any date anytime.</small>
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin: 14px 0 10px;">
              <h4 style="margin: 0; font-size: 0.85rem;">Quick Monthly Tuition Tiers (Rs.)</h4>
              ${typeof openFeeStructureEditorModal === "function" ? `
                <button type="button" class="btn btn-outline btn-sm" onclick="openFeeStructureEditorModal({ type: 'admission', cls: '1' })">
                  Edit All Classes &amp; Fee Items
                </button>
              ` : ""}
            </div>
            <div class="form-grid-4">
              <div class="form-group">
                <label class="form-label">Nursery &ndash; UKG</label>
                <input type="number" class="form-control" id="feeE" value="${S.cfg.fee.e}">
              </div>
              <div class="form-group">
                <label class="form-label">Class 1 &ndash; 5</label>
                <input type="number" class="form-control" id="feeP" value="${S.cfg.fee.p}">
              </div>
              <div class="form-group">
                <label class="form-label">Class 6 &ndash; 8</label>
                <input type="number" class="form-control" id="feeM" value="${S.cfg.fee.m}">
              </div>
              <div class="form-group">
                <label class="form-label">Class 9-10</label>
                <input type="number" class="form-control" id="feeH" value="${S.cfg.fee.h}">
              </div>
            </div>

            <button type="submit" class="btn btn-primary" style="margin-top: 10px;">Save Configuration</button>
          </form>
        </div>
      </div>

      <!-- Backup & Restore -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">Database Backup & Recovery</div>
        </div>
        <div class="card-body">
          <p style="font-size: 0.82rem; color: #525f7f; margin-bottom: 12px;">
            Export the complete school database (students, staff, 4-evaluation marks, receipts, expenses, timetable) to a secure JSON file.
          </p>

          <button class="btn btn-success" onclick="downloadDatabaseBackupJson()" style="width: 100%; margin-bottom: 16px;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Download Database Backup (.json)
          </button>

          <hr style="border: 0; border-top: 1px solid var(--border); margin: 18px 0;">

          <h4 style="margin-bottom: 8px; font-size: 0.9rem;">Restore from Backup</h4>
          <p style="font-size: 0.8rem; color: #8898aa; margin-bottom: 10px;">Paste valid JSON backup text below or choose file to replace database:</p>

          <textarea class="form-control" id="restoreJsonInput" placeholder="Paste JSON backup text here..." style="min-height: 90px; font-family: monospace; font-size: 0.75rem;"></textarea>

          <div style="display: flex; gap: 10px; margin-top: 12px;">
            <button class="btn btn-warning btn-sm" onclick="restoreDatabaseFromJson()">Restore From Text</button>
            <button class="btn btn-danger btn-sm" onclick="resetDatabaseToFactorySeed()">Reset Demo Data</button>
          </div>
        </div>
      </div>
    </div>
  `;

  $("#schoolConfigForm").addEventListener("submit", e => {
    e.preventDefault();
    S.cfg.name = $("#cfgName").value.trim();
    S.cfg.loc = $("#cfgLoc").value.trim();
    S.cfg.addr = $("#cfgAddr").value.trim();
    S.cfg.session = $("#cfgSession").value.trim();
    S.cfg.pass = parseInt($("#cfgPass").value, 10) || 17;
    const rawCutoff = ($("#cfgAttCutoffTime") && $("#cfgAttCutoffTime").value || "13:00").trim();
    S.cfg.attCutoffTime = /^\d{2}:\d{2}$/.test(rawCutoff) ? rawCutoff : "13:00";
    S.cfg.fee.e = parseInt($("#feeE").value, 10) || 350;
    S.cfg.fee.p = parseInt($("#feeP").value, 10) || 450;
    S.cfg.fee.m = parseInt($("#feeM").value, 10) || 550;
    S.cfg.fee.h = parseInt($("#feeH").value, 10) || 700;

    if (typeof ensureFeeSchedules === "function") {
      const schedules = ensureFeeSchedules();
      const tuitionRow = schedules && schedules.admission && schedules.admission.find(it => it.id === "tuition");
      if (tuitionRow && tuitionRow.amounts) {
        ["Nursery", "LKG", "UKG"].forEach(c => { tuitionRow.amounts[c] = S.cfg.fee.e; });
        ["1", "2", "3", "4", "5"].forEach(c => { tuitionRow.amounts[c] = S.cfg.fee.p; });
        ["6", "7", "8"].forEach(c => { tuitionRow.amounts[c] = S.cfg.fee.m; });
        ["9", "10"].forEach(c => { tuitionRow.amounts[c] = S.cfg.fee.h; });
      }
    }

    saveState();
    logAction("Saved updated school parameters and fee tiers");
    showToast("School settings successfully updated!", "success");
    renderSettings();
  });
}

function downloadDatabaseBackupJson() {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(S, null, 2));
  const link = document.createElement("a");
  link.setAttribute("href", dataStr);
  link.setAttribute("download", `IES_ERP_Backup_${AY.replace('-','-')}_${today()}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  logAction("Exported complete database backup");
}

function restoreDatabaseFromJson() {
  const raw = $("#restoreJsonInput").value.trim();
  if (!raw) {
    showToast("Please paste backup JSON content first.", "warning");
    return;
  }
  try {
    const parsed = JSON.parse(raw);
    if (!parsed.stu || !parsed.stf || !parsed.cfg) {
      throw new Error("Invalid schema: missing core student or staff collections.");
    }
    openConfirmModal({
      title: "Restore Database Backup",
      message: "Warning: Restoring this backup will replace all current data. Continue?",
      confirmLabel: "Restore Backup",
      confirmClass: "btn-warning"
    }, () => {
      S = parsed;
      saveState();
      logAction("Database successfully restored from JSON backup");
      showToast("Database restored successfully!", "success");
      navigateTo("dash");
    });
  } catch (err) {
    showToast("Failed to parse backup text: " + esc(err.message), "danger");
  }
}

function resetDatabaseToFactorySeed() {
  openConfirmModal({
    title: "Reset Demo Database",
    message: "Reset database to factory sample data for Session 2026-27?",
    confirmLabel: "Reset Database",
    confirmClass: "btn-danger"
  }, () => {
    S = generateSeedDatabase();
    saveState();
    logAction("Database reset to factory initial state");
    showToast("Database has been reset to standard sample state.", "info");
    navigateTo("dash");
  });
}
