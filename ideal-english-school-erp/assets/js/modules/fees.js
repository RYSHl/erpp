// ==========================================
// MODULE 5: FEE COUNTER & CASHIER COLLECTION
// ==========================================
function feeClassCountMap() {
  const counts = {};
  (S.stu || []).forEach(s => {
    counts[s.cls] = (counts[s.cls] || 0) + 1;
  });
  return counts;
}

function feeStudentSortRank(s, q, qRoll) {
  if (!q) return 0;
  const rollStr = String(s.roll != null ? s.roll : "").toLowerCase();
  const nameStr = (s.name || "").toLowerCase();
  const admStr = (s.adm || "").toLowerCase();
  if (qRoll && rollStr === qRoll) return 0;
  if (qRoll && rollStr.startsWith(qRoll)) return 1;
  if (nameStr.startsWith(q)) return 2;
  if (admStr === q) return 3;
  return 4;
}

function filterFeeStudents(classVal, queryStr) {
  const q = (queryStr || "").trim().toLowerCase();
  const qRoll = q.replace(/^#/, "");
  return (S.stu || [])
    .filter(s => {
      if (classVal && classVal !== "all" && s.cls !== classVal) return false;
      if (!q) return true;
      const rollStr = String(s.roll != null ? s.roll : "").toLowerCase();
      const nameStr = (s.name || "").toLowerCase();
      const admStr = (s.adm || "").toLowerCase();
      return nameStr.includes(q) || (qRoll && rollStr.includes(qRoll)) || admStr.includes(q);
    })
    .sort((a, b) => {
      const rankDiff = feeStudentSortRank(a, q, qRoll) - feeStudentSortRank(b, q, qRoll);
      if (rankDiff !== 0) return rankDiff;
      const clsDiff = CLS.indexOf(a.cls) - CLS.indexOf(b.cls);
      if (clsDiff !== 0) return clsDiff;
      return (Number(a.roll) || 9999) - (Number(b.roll) || 9999) || (a.name || "").localeCompare(b.name || "");
    });
}

function buildFeeClassOptions(selectedVal) {
  const counts = feeClassCountMap();
  return [
    `<option value="all"${!selectedVal || selectedVal === "all" ? " selected" : ""}>All Classes (${(S.stu || []).length})</option>`,
    ...CLS.map(c => `<option value="${c}"${selectedVal === c ? " selected" : ""}>Class ${rom(c)} (${counts[c] || 0})</option>`)
  ].join("");
}

function populateFeeStudentSelect(selectEl, countEl, classVal, queryStr, preferredId) {
  if (!selectEl) return;
  const currentVal = preferredId != null ? String(preferredId) : selectEl.value;
  const matches = filterFeeStudents(classVal, queryStr);
  if (countEl) {
    countEl.textContent = `${matches.length} ${matches.length === 1 ? "student" : "students"} matched`;
  }
  if (!matches.length) {
    selectEl.innerHTML = `<option value="">No matching students found</option>`;
    return;
  }
  selectEl.innerHTML = matches.map(s => `
    <option value="${s.id}">
      Roll #${s.roll != null ? s.roll : "-"} &middot; ${esc(s.name)} (Class ${rom(s.cls)}-${esc(s.sec || "A")}) &middot; ${esc(s.adm)} &middot; Dues: ${rs(s.due)}
    </option>
  `).join("");
  if (currentVal && matches.some(s => String(s.id) === currentVal)) {
    selectEl.value = currentVal;
  } else {
    selectEl.value = String(matches[0].id);
  }
}

function renderPendingDuesRows() {
  const tbody = $("#pendingDuesTbody");
  const titleEl = $("#pendingDuesTitle");
  if (!tbody) return;

  const clsVal = ($("#duesClassFilter") && $("#duesClassFilter").value) || "all";
  const q = ($("#duesSearchInput") && $("#duesSearchInput").value) || "";
  const allPending = (S.stu || []).filter(s => (s.due || 0) > 0);
  const filteredPending = filterFeeStudents(clsVal, q).filter(s => (s.due || 0) > 0);

  if (titleEl) {
    titleEl.textContent = clsVal === "all" && !q.trim()
      ? `Pending Fee Dues (${allPending.length} Students)`
      : `Pending Fee Dues (${filteredPending.length} of ${allPending.length} Students)`;
  }

  tbody.innerHTML = filteredPending.length ? filteredPending.map(s => `
    <tr>
      <td><span class="badge badge-secondary">#${s.roll != null ? s.roll : "-"}</span></td>
      <td><code>${esc(s.adm)}</code></td>
      <td><b>${esc(s.name)}</b></td>
      <td>Class ${rom(s.cls)}-${esc(s.sec || "A")}</td>
      <td>${esc(s.father || s.guardian || "-")}</td>
      <td>${esc(s.phone || "-")}</td>
      <td><b style="color: var(--danger);">${rs(s.due)}</b></td>
      <td>
        <button class="btn btn-primary btn-sm" onclick="quickSelectStudentForPayment(${s.id})">Collect</button>
      </td>
    </tr>
  `).join("") : `
    <tr><td colspan="8" style="text-align: center; color: ${allPending.length ? "var(--text-muted)" : "var(--success)"}; padding: 25px;">${allPending.length ? "No pending dues match the selected class or name/roll filter." : "All student fees are fully cleared!"}</td></tr>
  `;
}

function renderReceiptRegisterRows() {
  const tbody = $("#receiptRegisterTbody");
  const titleEl = $("#receiptRegisterTitle");
  if (!tbody) return;

  const clsVal = ($("#receiptClassFilter") && $("#receiptClassFilter").value) || "all";
  const q = (($("#receiptSearchInput") && $("#receiptSearchInput").value) || "").trim().toLowerCase();
  const qClean = q.replace(/^#/, "");
  const allPays = (S.pays || []).slice().reverse();

  const stuById = {};
  (S.stu || []).forEach(s => { stuById[s.id] = s; });

  const filtered = allPays.filter(p => {
    if (clsVal && clsVal !== "all" && p.cls !== clsVal) return false;
    if (!q) return true;
    const stu = stuById[p.id];
    const rollStr = stu && stu.roll != null ? String(stu.roll).toLowerCase() : "";
    const admStr = stu && stu.adm ? stu.adm.toLowerCase() : "";
    return (p.name || "").toLowerCase().includes(q)
      || String(p.no || "").toLowerCase().includes(qClean)
      || (qClean && rollStr.includes(qClean))
      || admStr.includes(q);
  });

  const shown = (clsVal === "all" && !q) ? filtered.slice(0, 25) : filtered;
  if (titleEl) {
    titleEl.textContent = (clsVal === "all" && !q)
      ? `Receipt Register (${allPays.length} Collections)`
      : `Receipt Register (${filtered.length} of ${allPays.length} Collections)`;
  }

  tbody.innerHTML = shown.length ? shown.map(p => {
    const stu = stuById[p.id];
    const rollLabel = stu && stu.roll != null ? ` (Roll #${stu.roll})` : "";
    return `
      <tr>
        <td><b>#${p.no}</b></td>
        <td>${p.date}</td>
        <td><b>${esc(p.name)}</b><small style="color: var(--text-muted);">${esc(rollLabel)}</small></td>
        <td>Class ${rom(p.cls)}</td>
        <td><b style="color: ${p.amt < 0 ? "var(--danger)" : "var(--success)"};">${rs(p.amt)}</b></td>
        <td><span class="badge ${p.mode === "Refund" ? "badge-danger" : "badge-info"}">${p.mode}</span></td>
        <td>${esc(p.by || "Sunita Devi")}</td>
        <td><button class="btn btn-secondary btn-sm" onclick="viewReceiptModal(${p.no})">View / Print</button></td>
      </tr>
    `;
  }).join("") : `
    <tr><td colspan="8" style="text-align: center; color: var(--text-muted); padding: 24px;">No fee receipts match the current filter.</td></tr>
  `;
}

function renderFeeCounter() {
  if (typeof syncFromServerState === "function") {
    syncFromServerState(false).then(changed => {
      if (changed && typeof currentView === "string" && currentView === "fee" && (typeof _iesIsEditingInputActive !== "function" || !_iesIsEditingInputActive())) {
        renderFeeCounter();
      }
    }).catch(() => {});
  }

  const pendingStudents = S.stu.filter(s => (s.due || 0) > 0);
  const totalDueSum = pendingStudents.reduce((acc, s) => acc + s.due, 0);

  $("#headerBanner").innerHTML = `
    <div class="banner-top">
      <div>
        <h1 class="banner-title">Fee Collection Counter & Ledger</h1>
        <p class="banner-sub">Counter collections, instant receipts, concession grants, and audited refunds</p>
      </div>
      <div class="banner-actions">
        <button class="btn btn-white btn-sm" onclick="openFeeStructureEditorModal({ type: 'admission', cls: '1' })">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
          Edit Fee Structure
        </button>
        <button class="btn btn-white btn-sm" onclick="bulkGenerateMonthlyFees()">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 14 14"></polyline></svg>
          Generate Monthly Dues (All Students)
        </button>
      </div>
    </div>
  `;
  $("#statCards").innerHTML = "";

  $("#pageContent").innerHTML = `
    <!-- Top Fee Tier Reference Banner -->
    <div class="card" style="margin-bottom: 20px;">
      <div class="card-body" style="padding: 1rem 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
        <div style="font-size: 0.82rem; display: flex; align-items: center; flex-wrap: wrap; gap: 8px;">
          <b>Standard Monthly Fees:</b>
          <span>Nursery&ndash;UKG: <span class="badge badge-primary">${rs(getMonthlyFee("Nursery"))}</span></span>
          <span>Class 1&ndash;5: <span class="badge badge-primary">${rs(getMonthlyFee("1"))}</span></span>
          <span>Class 6&ndash;8: <span class="badge badge-primary">${rs(getMonthlyFee("6"))}</span></span>
          <span>Class 9&ndash;10: <span class="badge badge-primary">${rs(getMonthlyFee("9"))}</span></span>
          <button type="button" class="btn btn-outline btn-sm" onclick="openFeeStructureEditorModal({ type: 'admission', cls: '1', viewMode: 'matrix' })">
            View / Edit All Classes
          </button>
        </div>
        <div>
          <span style="font-size: 0.82rem; color: var(--text-muted);">Total Outstanding Across School: </span>
          <b style="color: var(--danger); font-size: 1.05rem;">${rs(totalDueSum)}</b>
        </div>
      </div>
    </div>

    <div class="grid-2-1">
      <!-- Cashier Collection Form -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">Counter Fee Collection</div>
          <small style="color: #8898aa;">Generates official stamped receipt</small>
        </div>
        <div class="card-body">
          <form id="cashierCollectForm">
            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label" for="feeClassFilter">1. Filter by Class</label>
                <select class="form-select" id="feeClassFilter">
                  ${buildFeeClassOptions("all")}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="feeStudentQuery">2. Search Name / Roll No.</label>
                <input type="text" class="form-control" id="feeStudentQuery" placeholder="Name, Roll No. (e.g. 20), or Adm No...">
              </div>
            </div>

            <div class="form-group">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                <label class="form-label" for="feeStudentSelect" style="margin-bottom: 0;">Select Student *</label>
                <small id="feeMatchCount" style="color: var(--text-muted); font-weight: 600;"></small>
              </div>
              <select class="form-select" id="feeStudentSelect" required></select>
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Amount to Collect (Rs. ) *</label>
                <input type="number" class="form-control" id="feeAmountInput" min="1" required style="font-size: 1.1rem; font-weight: 700; color: var(--success);">
              </div>
              <div class="form-group">
                <label class="form-label">Payment Mode *</label>
                <select class="form-select" id="feeModeSelect">
                  <option value="Cash">Cash (Counter)</option>
                  <option value="UPI">UPI / QR Transfer</option>
                  <option value="Bank Transfer">Bank Transfer (NEFT/IMPS)</option>
                  <option value="Cheque">Cheque / Demand Draft</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Transaction Reference / Remarks</label>
              <input type="text" class="form-control" id="feeRefInput" placeholder="e.g. Counter Cash, UTR / UPI Ref ID">
            </div>

            <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px;">
              <button type="submit" class="btn btn-success">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                Collect & Issue Receipt
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Concession & Refund Card -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">Concessions & Refund Adjustments</div>
          <span class="badge badge-warning">Admin Authorized</span>
        </div>
        <div class="card-body">
          <p style="font-size: 0.8rem; color: #525f7f; margin-bottom: 14px;">
            Apply approved concessions (sibling, staff child, EWS) or record authorized refund reversals with full audit tracking.
          </p>

          <form id="concessionRefundForm">
            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label" for="crClassFilter">Filter Class</label>
                <select class="form-select" id="crClassFilter">
                  ${buildFeeClassOptions("all")}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="crStudentQuery">Name / Roll No.</label>
                <input type="text" class="form-control" id="crStudentQuery" placeholder="Name or Roll No...">
              </div>
            </div>

            <div class="form-group">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                <label class="form-label" for="crStudentSelect" style="margin-bottom: 0;">Target Student</label>
                <small id="crMatchCount" style="color: var(--text-muted); font-weight: 600;"></small>
              </div>
              <select class="form-select" id="crStudentSelect"></select>
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Amount (Rs. )</label>
                <input type="number" class="form-control" id="crAmountInput" min="1" placeholder="Amount in Rs. ">
              </div>
              <div class="form-group">
                <label class="form-label">Reason / Justification</label>
                <input type="text" class="form-control" id="crReasonInput" placeholder="e.g. Merit, Sibling, Correction">
              </div>
            </div>

            <div style="display: flex; gap: 10px; margin-top: 14px;">
              <button type="button" class="btn btn-outline btn-sm" onclick="grantFeeConcession()">Apply Concession</button>
              <button type="button" class="btn btn-danger btn-sm" onclick="processFeeRefund()">Record Reversing Refund</button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Outstanding Dues Table -->
    <div class="card" style="margin-bottom: 24px;">
      <div class="card-header" style="flex-wrap: wrap; gap: 12px;">
        <div class="card-title" id="pendingDuesTitle">Pending Fee Dues (${pendingStudents.length} Students)</div>
        <div class="toolbar-filters" style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <select class="form-select" id="duesClassFilter" style="width: auto; min-width: 140px;" aria-label="Filter Pending Dues by Class">
            ${buildFeeClassOptions("all")}
          </select>
          <input type="text" class="form-control" id="duesSearchInput" placeholder="Search name or roll no..." style="width: 210px;" aria-label="Search Pending Dues by Name or Roll Number">
          <button class="btn btn-outline btn-sm" onclick="exportDuesCsv()">Export Dues CSV</button>
        </div>
      </div>
      <div class="card-body" style="padding: 0;">
        <div class="table-responsive">
          <table class="argon-table">
            <thead>
              <tr>
                <th style="width: 70px;">Roll</th>
                <th>Admission No</th>
                <th>Student Name</th>
                <th>Class</th>
                <th>Guardian</th>
                <th>Contact Phone</th>
                <th>Outstanding Due</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody id="pendingDuesTbody"></tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Receipts Log -->
    <div class="card">
      <div class="card-header" style="flex-wrap: wrap; gap: 12px;">
        <div class="card-title" id="receiptRegisterTitle">Receipt Register (${(S.pays || []).length} Collections)</div>
        <div class="toolbar-filters" style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <select class="form-select" id="receiptClassFilter" style="width: auto; min-width: 140px;" aria-label="Filter Receipt Register by Class">
            ${buildFeeClassOptions("all")}
          </select>
          <input type="text" class="form-control" id="receiptSearchInput" placeholder="Search name, roll no, receipt #..." style="width: 220px;" aria-label="Search Receipts by Name, Roll Number, or Receipt Number">
        </div>
      </div>
      <div class="card-body" style="padding: 0;">
        <div class="table-responsive">
          <table class="argon-table">
            <thead>
              <tr>
                <th>Receipt #</th>
                <th>Date</th>
                <th>Student Name</th>
                <th>Class</th>
                <th>Amount</th>
                <th>Mode</th>
                <th>Cashier</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody id="receiptRegisterTbody"></tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  // Wire Counter Fee Collection student selectors
  const feeClassEl = $("#feeClassFilter");
  const feeQueryEl = $("#feeStudentQuery");
  const feeSelect = $("#feeStudentSelect");
  const feeCountEl = $("#feeMatchCount");

  const updateDueField = () => {
    if (!feeSelect) return;
    const sid = parseInt(feeSelect.value, 10);
    const s = !isNaN(sid) ? S.stu.find(x => x.id === sid) : null;
    $("#feeAmountInput").value = s && s.due > 0 ? s.due : (s ? getMonthlyFee(s.cls) : "");
  };

  const refreshFeeStudentDropdown = (preferredId) => {
    populateFeeStudentSelect(feeSelect, feeCountEl, feeClassEl ? feeClassEl.value : "all", feeQueryEl ? feeQueryEl.value : "", preferredId);
    updateDueField();
  };

  if (feeClassEl) feeClassEl.addEventListener("change", () => refreshFeeStudentDropdown());
  if (feeQueryEl) feeQueryEl.addEventListener("input", () => refreshFeeStudentDropdown());
  if (feeSelect) feeSelect.addEventListener("change", updateDueField);
  refreshFeeStudentDropdown();

  // Wire Concession & Refund student selectors
  const crClassEl = $("#crClassFilter");
  const crQueryEl = $("#crStudentQuery");
  const crSelect = $("#crStudentSelect");
  const crCountEl = $("#crMatchCount");

  const refreshCrStudentDropdown = (preferredId) => {
    populateFeeStudentSelect(crSelect, crCountEl, crClassEl ? crClassEl.value : "all", crQueryEl ? crQueryEl.value : "", preferredId);
  };

  if (crClassEl) crClassEl.addEventListener("change", () => refreshCrStudentDropdown());
  if (crQueryEl) crQueryEl.addEventListener("input", () => refreshCrStudentDropdown());
  refreshCrStudentDropdown();

  // Wire Pending Fee Dues table filters
  const duesClassEl = $("#duesClassFilter");
  const duesSearchEl = $("#duesSearchInput");
  if (duesClassEl) duesClassEl.addEventListener("change", renderPendingDuesRows);
  if (duesSearchEl) duesSearchEl.addEventListener("input", renderPendingDuesRows);
  renderPendingDuesRows();

  // Wire Receipt Register table filters
  const receiptClassEl = $("#receiptClassFilter");
  const receiptSearchEl = $("#receiptSearchInput");
  if (receiptClassEl) receiptClassEl.addEventListener("change", renderReceiptRegisterRows);
  if (receiptSearchEl) receiptSearchEl.addEventListener("input", renderReceiptRegisterRows);
  renderReceiptRegisterRows();

  // Cashier form submit
  $("#cashierCollectForm").addEventListener("submit", e => {
    e.preventDefault();
    if (typeof guardActionPerm === "function" && !guardActionPerm("create", "collect fee payment", "fee")) return;
    const studentId = parseInt($("#feeStudentSelect").value, 10);
    const amount = parseInt($("#feeAmountInput").value, 10);
    const mode = $("#feeModeSelect").value;
    const ref = ($("#feeRefInput").value || "").trim();

    const s = S.stu.find(x => x.id === studentId);
    if (!s) {
      showToast("Please select a valid student first.", "warning");
      return;
    }
    if (!(amount > 0)) {
      showToast("Please enter a valid collection amount.", "warning");
      return;
    }

    const receiptNo = S.cfg.rno++;
    const paymentRecord = {
      no: receiptNo,
      date: today(),
      id: s.id,
      adm: s.adm,
      roll: s.roll,
      name: s.name,
      cls: s.cls,
      amt: amount,
      mode: mode,
      ref: ref || ("Counter-" + mode),
      by: currentRole === "Admin" ? "Administrator" : "Sunita Devi"
    };

    s.due = Math.max(0, (s.due || 0) - amount);
    S.pays.push(paymentRecord);
    _iesPersistFeeAction({
      action: "collect",
      studentId: s.id,
      adm: s.adm,
      due: s.due,
      payment: paymentRecord,
      nextReceiptNo: S.cfg.rno
    }, "Fee collection");
    logAction(`Fee ${rs(amount)} collected from ${s.name} (Receipt #${receiptNo})`);
    showToast(`&#10003; Fee ${rs(amount)} collected from ${esc(s.name)} (Receipt #${receiptNo})`, "success");

    renderFeeCounter();
    viewReceiptModal(receiptNo);
  });
}

async function _iesPersistFeeAction(payload, actionLabel) {
  if (typeof saveState === "function") {
    saveState({ immediate: true, skipServerSync: true });
  }
  try {
    if (typeof pushStateToServerNow === "function") {
      const pushRes = await pushStateToServerNow();
      if (pushRes && !pushRes.ok && !pushRes.skipped) {
        if (typeof reportServerSyncResult === "function") {
          reportServerSyncResult({ ok: false, status: pushRes.status || 0 }, pushRes.res, actionLabel);
        }
      } else if (pushRes && pushRes.res && pushRes.res.mode === "client-storage") {
        if (typeof reportServerSyncResult === "function") {
          reportServerSyncResult({ ok: true, status: 200 }, pushRes.res, actionLabel);
        }
        return;
      }
    }
    const resp = await fetch("api/fees/index.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      keepalive: true,
      body: JSON.stringify(payload)
    });
    const res = await resp.json().catch(() => null);
    if (typeof reportServerSyncResult === "function") {
      reportServerSyncResult(resp, res, actionLabel);
    }
  } catch (err) {
    if (typeof reportServerSyncResult === "function") {
      reportServerSyncResult(null, null, actionLabel);
    }
  }
}

function quickSelectStudentForPayment(id) {
  const s = S.stu.find(x => x.id === id);
  const feeClassEl = $("#feeClassFilter");
  const feeQueryEl = $("#feeStudentQuery");
  const feeSelect = $("#feeStudentSelect");
  const feeCountEl = $("#feeMatchCount");

  if (feeClassEl && s) feeClassEl.value = s.cls;
  if (feeQueryEl) feeQueryEl.value = "";
  if (feeSelect) {
    populateFeeStudentSelect(feeSelect, feeCountEl, feeClassEl ? feeClassEl.value : "all", "", id);
    feeSelect.value = String(id);
  }
  const amtInput = $("#feeAmountInput");
  if (amtInput) amtInput.value = s ? (s.due > 0 ? s.due : getMonthlyFee(s.cls)) : "";
  window.scrollTo({ top: 100, behavior: "smooth" });
}

function bulkGenerateMonthlyFees() {
  if (typeof guardActionPerm === "function" && !guardActionPerm("create", "generate monthly fee dues", "fee")) return;
  openConfirmModal({
    title: "Generate Monthly Fee Dues",
    message: "Generate one month's fee dues for every active student in the school?",
    confirmLabel: "Generate Dues",
    confirmClass: "btn-primary"
  }, () => {
    let count = 0;
    S.stu.forEach(s => {
      s.due = (s.due || 0) + getMonthlyFee(s.cls);
      count++;
    });
    _iesPersistFeeAction({
      action: "bulk_due",
      dues: S.stu.map(s => ({ id: s.id, due: s.due }))
    }, "Monthly fee generation");
    logAction(`Bulk generated monthly fee dues for ${count} students`);
    showToast(`&#10003; Generated monthly fees for ${count} students`, "success");
    renderFeeCounter();
  });
}

function grantFeeConcession() {
  if (typeof guardActionPerm === "function" && !guardActionPerm("approve", "grant fee concession", "fee")) return;
  const sid = parseInt($("#crStudentSelect").value, 10);
  const amt = parseInt($("#crAmountInput").value, 10);
  const reason = ($("#crReasonInput").value || "").trim();
  const s = S.stu.find(x => x.id === sid);
  if (!s || !(amt > 0) || !reason) {
    showToast("Please enter a valid concession amount and reason.", "warning");
    return;
  }
  s.due = Math.max(0, (s.due || 0) - amt);
  _iesPersistFeeAction({
    action: "concession",
    studentId: s.id,
    adm: s.adm,
    due: s.due
  }, "Fee concession");
  logAction(`Concession of ${rs(amt)} granted to ${s.name}: ${reason}`);
  showToast(`&#10003; Concession of ${rs(amt)} applied to ${s.name}`, "info");
  renderFeeCounter();
}

function processFeeRefund() {
  if (typeof guardActionPerm === "function" && !guardActionPerm("approve", "process fee refund", "fee")) return;
  const sid = parseInt($("#crStudentSelect").value, 10);
  const amt = parseInt($("#crAmountInput").value, 10);
  const reason = ($("#crReasonInput").value || "").trim();
  const s = S.stu.find(x => x.id === sid);
  if (!s || !(amt > 0) || !reason) {
    showToast("Please enter a valid refund amount and reason.", "warning");
    return;
  }

  const receiptNo = S.cfg.rno++;
  const refundRecord = {
    no: receiptNo,
    date: today(),
    id: s.id,
    adm: s.adm,
    roll: s.roll,
    name: s.name,
    cls: s.cls,
    amt: -amt,
    mode: "Refund",
    ref: "Authorized Reversal: " + reason,
    by: currentRole === "Admin" ? "Administrator" : "Principal"
  };

  S.pays.push(refundRecord);
  _iesPersistFeeAction({
    action: "refund",
    studentId: s.id,
    adm: s.adm,
    due: s.due,
    payment: refundRecord,
    nextReceiptNo: S.cfg.rno
  }, "Fee refund");
  logAction(`Authorized refund of ${rs(amt)} processed for ${s.name}: ${reason}`);
  showToast(`&#10003; Refund of ${rs(amt)} recorded for ${s.name}`, "warning");
  renderFeeCounter();
}

// Receipt Modal View
function viewReceiptModal(receiptNo) {
  const p = (S.pays || []).find(x => Number(x.no) === Number(receiptNo));
  if (!p) return;

  showModal(`
    <div class="modal-content" style="max-width: 480px;">
      <div class="modal-header">
        <div class="modal-title">Official Fee Receipt</div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body" id="printableReceiptArea">
        <div style="border: 2px dashed #172b4d; padding: 18px; border-radius: 8px; background: #fff; position: relative;">
          <!-- Top Watermark seal -->
          <div style="position: absolute; right: 15px; top: 15px; width: 65px; height: 65px; border: 1.5px dashed #2dce89; border-radius: 50%; display: flex; align-items: center; justify-content: center; transform: rotate(-15deg); color: #2dce89; font-weight: 800; font-size: 10px; text-align: center; pointer-events: none;">
            FEE PAID<br>IES DHOLAI
          </div>

          <div style="text-align: center; margin-bottom: 12px;">
            <img src="${LOGO}" style="width: 44px; height: 44px; border-radius: 50%;" alt="IES">
            <h3 style="font-family: 'Playfair Display', Georgia, serif; font-size: 18px; margin: 4px 0 2px;">${SCHOOL_NAME}</h3>
            <small style="color: #525f7f; font-size: 11px;">${SCHOOL_FULL_ADDR}</small>
          </div>

          <hr style="border: 0; border-top: 1px solid #ddd; margin: 10px 0;">

          <table style="width: 100%; font-size: 13px; line-height: 1.6;">
            <tr>
              <td style="color: #8898aa;">Receipt Number:</td>
              <td style="text-align: right;"><b>#${p.no}</b></td>
            </tr>
            <tr>
              <td style="color: #8898aa;">Payment Date:</td>
              <td style="text-align: right;">${p.date}</td>
            </tr>
            <tr>
              <td style="color: #8898aa;">Student Name:</td>
              <td style="text-align: right;"><b>${esc(p.name)}</b></td>
            </tr>
            <tr>
              <td style="color: #8898aa;">Class:</td>
              <td style="text-align: right;">Class ${rom(p.cls)}</td>
            </tr>
            <tr>
              <td style="color: #8898aa;">Payment Mode:</td>
              <td style="text-align: right;"><span class="badge badge-info">${p.mode}</span></td>
            </tr>
            <tr>
              <td style="color: #8898aa;">Reference:</td>
              <td style="text-align: right;">${esc(p.ref || 'Counter')}</td>
            </tr>
            <tr style="border-top: 1.5px solid #222; font-size: 15px;">
              <td style="padding-top: 8px;"><b>Amount Paid:</b></td>
              <td style="text-align: right; padding-top: 8px;"><b style="color: var(--success); font-size: 17px;">${rs(p.amt)}</b></td>
            </tr>
          </table>

          <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 35px; font-size: 11px; color: #555;">
            <div>
              <span>Cashier: ${esc(p.by || 'Sunita Devi')}</span><br>
              <small>Computer-generated receipt</small>
            </div>
            <div style="text-align: center; border-top: 1px solid #444; padding-top: 3px; width: 120px;">
              Authorized Seal
            </div>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary btn-sm" onclick="closeModal()">Close</button>
        <button class="btn btn-primary btn-sm" onclick="printElementHtml($('#printableReceiptArea').innerHTML, 'Receipt #' + ${p.no})">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
          Print Receipt
        </button>
      </div>
    </div>
  `);
}

// ==========================================
// CLASS-WISE FEE STRUCTURE EDITOR MODAL
// Allows editing amounts per class, renaming/switching frequency, and adding/removing fee items
// ==========================================
let _feeEditorDraft = null;

function _cloneFeeScheduleData(src) {
  return (src || []).map(item => ({
    id: item.id,
    name: item.name,
    frequency: item.frequency === "Monthly" ? "Monthly" : "Annual / Once",
    locked: Boolean(item.locked),
    amounts: Object.assign({}, item.amounts || {})
  }));
}

function openFeeStructureEditorModal(opts) {
  const cfg = opts || {};
  const schedules = ensureFeeSchedules() || {
    admission: cloneDefaultFeeItems("admission"),
    renewal: cloneDefaultFeeItems("renewal")
  };

  _feeEditorDraft = {
    type: cfg.type === "renewal" ? "renewal" : "admission",
    cls: CLS.includes(String(cfg.cls)) ? String(cfg.cls) : "1",
    viewMode: cfg.viewMode === "matrix" ? "matrix" : "single",
    returnTo: cfg.returnTo || null,
    schedules: {
      admission: _cloneFeeScheduleData(schedules.admission),
      renewal: _cloneFeeScheduleData(schedules.renewal)
    }
  };

  renderFeeStructureEditorModal();
}

function closeFeeStructureEditorModal() {
  const returnTo = _feeEditorDraft ? _feeEditorDraft.returnTo : null;
  _feeEditorDraft = null;
  if (returnTo === "admission_step2" && typeof renderAdmissionStep === "function") {
    renderAdmissionStep(2);
    return;
  }
  if (returnTo === "promotion_step2" && typeof renderPromotionStep === "function") {
    renderPromotionStep(2);
    return;
  }
  closeModal();
}

function switchFeeEditorScheduleType(type) {
  if (!_feeEditorDraft) return;
  _feeEditorDraft.type = type === "renewal" ? "renewal" : "admission";
  renderFeeStructureEditorModal();
}

function switchFeeEditorViewMode(mode) {
  if (!_feeEditorDraft) return;
  _feeEditorDraft.viewMode = mode === "matrix" ? "matrix" : "single";
  renderFeeStructureEditorModal();
}

function selectFeeEditorClass(cls) {
  if (!_feeEditorDraft || !CLS.includes(String(cls))) return;
  _feeEditorDraft.cls = String(cls);
  renderFeeStructureEditorModal();
}

function _computeDraftClassTotals(list, cls) {
  let monthlyTotal = 0;
  let annualOnceTotal = 0;
  let monthlyTuition = 0;
  let admissionFee = 0;

  (list || []).forEach(item => {
    const val = Math.max(0, Number(item.amounts && item.amounts[cls]) || 0);
    if (item.frequency === "Monthly") monthlyTotal += val;
    else annualOnceTotal += val;
    if (item.id === "tuition") monthlyTuition = val;
    if (item.id === "admission") admissionFee = val;
  });

  return {
    monthlyTuition,
    admissionFee,
    monthlyTotal,
    annualOnceTotal,
    totalAnnualCost: monthlyTotal + annualOnceTotal,
    firstVoucherAmount: monthlyTuition + admissionFee
  };
}

function refreshFeeEditorLiveTotals() {
  if (!_feeEditorDraft) return;
  const list = _feeEditorDraft.schedules[_feeEditorDraft.type] || [];

  if (_feeEditorDraft.viewMode === "single") {
    const sums = _computeDraftClassTotals(list, _feeEditorDraft.cls);
    const elTuition = document.getElementById("feeEdSumTuition");
    const elAdm = document.getElementById("feeEdSumAdm");
    const elVoucher = document.getElementById("feeEdSumVoucher");
    const elTotal = document.getElementById("feeEdSumTotal");
    if (elTuition) elTuition.textContent = rs(sums.monthlyTuition);
    if (elAdm) elAdm.textContent = rs(sums.admissionFee);
    if (elVoucher) elVoucher.textContent = rs(sums.firstVoucherAmount);
    if (elTotal) elTotal.textContent = rs(sums.totalAnnualCost);
  } else {
    CLS.forEach(c => {
      const sums = _computeDraftClassTotals(list, c);
      const cell = document.getElementById("feeMatrixColTotal_" + c);
      if (cell) cell.textContent = rs(sums.totalAnnualCost);
    });
  }
}

function updateFeeDraftItemField(idx, field, val) {
  if (!_feeEditorDraft) return;
  const list = _feeEditorDraft.schedules[_feeEditorDraft.type];
  if (!list || !list[idx]) return;
  if (field === "name") {
    list[idx].name = String(val || "").trim() || list[idx].name;
  } else if (field === "frequency") {
    list[idx].frequency = val === "Monthly" ? "Monthly" : "Annual / Once";
    refreshFeeEditorLiveTotals();
  }
}

function updateFeeDraftAmount(idx, cls, rawVal) {
  if (!_feeEditorDraft) return;
  const list = _feeEditorDraft.schedules[_feeEditorDraft.type];
  if (!list || !list[idx]) return;
  if (!list[idx].amounts) list[idx].amounts = {};
  const num = Math.max(0, parseInt(rawVal, 10) || 0);
  list[idx].amounts[cls] = num;
  refreshFeeEditorLiveTotals();
}

function applyFeeAmountToAllClasses(idx) {
  if (!_feeEditorDraft) return;
  const list = _feeEditorDraft.schedules[_feeEditorDraft.type];
  if (!list || !list[idx]) return;
  const cls = _feeEditorDraft.cls;
  const val = Math.max(0, Number(list[idx].amounts && list[idx].amounts[cls]) || 0);
  CLS.forEach(c => {
    list[idx].amounts[c] = val;
  });
  showToast(`Applied ${rs(val)} for "${esc(list[idx].name)}" to all classes.`, "info");
  refreshFeeEditorLiveTotals();
}

function copyFeeClassAmountsFromSource() {
  if (!_feeEditorDraft) return;
  const srcSelect = document.getElementById("feeEditorCopySrcClass");
  if (!srcSelect) return;
  const srcCls = srcSelect.value;
  const targetCls = _feeEditorDraft.cls;
  if (!srcCls || srcCls === targetCls) {
    showToast("Choose a different source class to copy from.", "warning");
    return;
  }
  const list = _feeEditorDraft.schedules[_feeEditorDraft.type] || [];
  list.forEach(item => {
    if (!item.amounts) item.amounts = {};
    item.amounts[targetCls] = Math.max(0, Number(item.amounts[srcCls]) || 0);
  });
  showToast(`Copied Class ${rom(srcCls)} fee structure into Class ${rom(targetCls)}.`, "success");
  renderFeeStructureEditorModal();
}

function addFeeDraftItem() {
  if (!_feeEditorDraft) return;
  const nameEl = document.getElementById("newFeeItemName");
  const freqEl = document.getElementById("newFeeItemFreq");
  const amtEl = document.getElementById("newFeeItemAmt");

  const itemName = (nameEl && nameEl.value || "").trim();
  const freq = (freqEl && freqEl.value) === "Monthly" ? "Monthly" : "Annual / Once";
  const defaultAmt = Math.max(0, parseInt(amtEl && amtEl.value, 10) || 0);

  if (!itemName) {
    showToast("Please enter a fee item name first.", "warning");
    if (nameEl) nameEl.focus();
    return;
  }

  const amounts = {};
  CLS.forEach(c => { amounts[c] = defaultAmt; });

  const list = _feeEditorDraft.schedules[_feeEditorDraft.type];
  list.push({
    id: "fee_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    name: itemName,
    frequency: freq,
    locked: false,
    amounts
  });

  showToast(`Added "${esc(itemName)}" (${rs(defaultAmt)}). Customize per class if needed.`, "success");
  renderFeeStructureEditorModal();
}

function removeFeeDraftItem(idx) {
  if (!_feeEditorDraft) return;
  const list = _feeEditorDraft.schedules[_feeEditorDraft.type];
  if (!list || !list[idx] || list[idx].locked) return;
  const removed = list.splice(idx, 1)[0];
  showToast(`Removed fee item "${esc(removed.name)}".`, "info");
  renderFeeStructureEditorModal();
}

function resetFeeDraftToDefaults() {
  if (!_feeEditorDraft) return;
  const type = _feeEditorDraft.type;
  _feeEditorDraft.schedules[type] = cloneDefaultFeeItems(type);
  showToast(`Restored 2026–27 default ${type === "renewal" ? "Renewal" : "Admission"} fee schedule in editor.`, "info");
  renderFeeStructureEditorModal();
}

function saveFeeStructureFromEditor() {
  if (typeof guardActionPerm === "function" && !guardActionPerm("edit", "save fee structure configuration", "fee")) return;
  if (!_feeEditorDraft) return;
  ensureFeeSchedules();

  // Sanitize item names before saving
  ["admission", "renewal"].forEach(type => {
    const cleaned = (_feeEditorDraft.schedules[type] || []).map((item, idx) => ({
      id: item.id || ("fee_" + idx),
      name: (item.name || "").trim() || `Fee Item ${idx + 1}`,
      frequency: item.frequency === "Monthly" ? "Monthly" : "Annual / Once",
      locked: Boolean(item.locked),
      amounts: Object.assign({}, item.amounts)
    }));
    S.cfg.feeSchedules[type] = cleaned;
  });

  syncTierConfigFromSchedules();
  saveState();
  logAction("Updated class-wise fee structure configuration");
  showToast("Class-wise fee structure saved across Admissions, Promotions & Fee Counter.", "success");

  const returnTo = _feeEditorDraft.returnTo;
  _feeEditorDraft = null;

  if (returnTo === "admission_step2" && typeof renderAdmissionStep === "function") {
    renderAdmissionStep(2);
    return;
  }
  if (returnTo === "promotion_step2" && typeof renderPromotionStep === "function") {
    renderPromotionStep(2);
    return;
  }

  closeModal();
  if (currentView === "fee") renderFeeCounter();
  else if (currentView === "set" && typeof renderSettings === "function") renderSettings();
  else if (currentView === "dash" && typeof renderDashboard === "function") renderDashboard();
  else if (currentView === "acad" && typeof renderAcademicHub === "function") renderAcademicHub();
}

function renderFeeStructureEditorModal() {
  if (!_feeEditorDraft) return;
  const d = _feeEditorDraft;
  const list = d.schedules[d.type] || [];
  const isRenewal = d.type === "renewal";
  const sums = _computeDraftClassTotals(list, d.cls);

  const singleEditorHtml = `
    <div style="display:flex; justify-content:space-between; align-items:flex-end; flex-wrap:wrap; gap:12px; margin-bottom:14px; background:var(--bg-card-header); border:1px solid var(--border-subtle); border-radius:10px; padding:12px 14px;">
      <div style="display:flex; align-items:flex-end; gap:12px; flex-wrap:wrap;">
        <div class="form-group" style="margin-bottom:0; min-width:190px;">
          <label class="form-label" for="feeEditorClassSelect" style="margin-bottom:4px;">Editing Class</label>
          <select class="form-select" id="feeEditorClassSelect" onchange="selectFeeEditorClass(this.value)">
            ${CLS.map(c => `<option value="${c}" ${c === d.cls ? "selected" : ""}>Class ${rom(c)}</option>`).join("")}
          </select>
        </div>

        <div class="form-group" style="margin-bottom:0; min-width:170px;">
          <label class="form-label" for="feeEditorCopySrcClass" style="margin-bottom:4px;">Copy Amounts From</label>
          <select class="form-select" id="feeEditorCopySrcClass">
            ${CLS.filter(c => c !== d.cls).map(c => `<option value="${c}">Class ${rom(c)}</option>`).join("")}
          </select>
        </div>

        <button type="button" class="btn btn-outline btn-sm" onclick="copyFeeClassAmountsFromSource()">Copy to Class ${rom(d.cls)}</button>
      </div>

      <div style="font-size:11.5px; color:var(--text-muted); max-width:340px;">
        Edit amounts specifically for <b>Class ${rom(d.cls)}</b>, rename any fee head, or click <b>All Classes</b> on a row to apply that amount school-wide.
      </div>
    </div>

    <div class="table-responsive" style="border:1px solid var(--border-subtle); border-radius:10px; margin-bottom:14px;">
      <table class="argon-table" style="margin:0; font-size:12.5px;">
        <thead>
          <tr>
            <th style="width:42px;">#</th>
            <th>Fee Item / Head Name</th>
            <th style="width:155px;">Frequency</th>
            <th style="width:165px;">Amount (Class ${rom(d.cls)})</th>
            <th style="width:185px; text-align:right;">Actions</th>
          </tr>
        </thead>
        <tbody>
          ${list.map((item, idx) => {
            const val = Math.max(0, Number(item.amounts && item.amounts[d.cls]) || 0);
            return `
              <tr>
                <td><b>${idx + 1}</b></td>
                <td>
                  <input type="text" class="form-control" value="${esc(item.name)}"
                    oninput="updateFeeDraftItemField(${idx}, 'name', this.value)"
                    style="padding:6px 10px; font-size:12.5px;">
                </td>
                <td>
                  <select class="form-select" onchange="updateFeeDraftItemField(${idx}, 'frequency', this.value)"
                    ${item.id === "tuition" ? "disabled title='Primary monthly tuition rate'" : ""}
                    style="padding:6px 8px; font-size:12px;">
                    <option value="Monthly" ${item.frequency === "Monthly" ? "selected" : ""}>Monthly</option>
                    <option value="Annual / Once" ${item.frequency !== "Monthly" ? "selected" : ""}>Annual / Once</option>
                  </select>
                </td>
                <td>
                  <div style="display:flex; align-items:center; gap:6px;">
                    <span style="color:var(--text-muted); font-weight:600;">Rs.</span>
                    <input type="number" min="0" class="form-control" value="${val}"
                      oninput="updateFeeDraftAmount(${idx}, '${esc(d.cls)}', this.value)"
                      style="padding:6px 10px; font-weight:700; text-align:right;">
                  </div>
                </td>
                <td style="text-align:right; white-space:nowrap;">
                  <button type="button" class="btn btn-outline btn-sm" onclick="applyFeeAmountToAllClasses(${idx})" title="Apply Rs. ${val} to all classes">All Classes</button>
                  <button type="button" class="btn btn-danger btn-sm" ${item.locked ? "disabled title='Core fee item cannot be deleted (set Rs. 0 instead)'" : ""} onclick="removeFeeDraftItem(${idx})">Remove</button>
                </td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    </div>

    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(170px, 1fr)); gap:10px; margin-bottom:16px;">
      <div style="background:var(--bg-card-header); border:1px solid var(--border-subtle); border-radius:8px; padding:10px 12px;">
        <small style="color:var(--text-muted); display:block; font-size:10.5px; text-transform:uppercase;">Monthly Tuition</small>
        <b id="feeEdSumTuition" style="font-size:16px; color:var(--info);">${rs(sums.monthlyTuition)}</b>
      </div>
      <div style="background:var(--bg-card-header); border:1px solid var(--border-subtle); border-radius:8px; padding:10px 12px;">
        <small style="color:var(--text-muted); display:block; font-size:10.5px; text-transform:uppercase;">Admission Fee</small>
        <b id="feeEdSumAdm" style="font-size:16px; color:var(--warning);">${rs(sums.admissionFee)}</b>
      </div>
      <div style="background:var(--bg-card-header); border:1px solid var(--border-subtle); border-radius:8px; padding:10px 12px;">
        <small style="color:var(--text-muted); display:block; font-size:10.5px; text-transform:uppercase;">1st Voucher (Tuition + Adm)</small>
        <b id="feeEdSumVoucher" style="font-size:16px; color:var(--primary);">${rs(sums.firstVoucherAmount)}</b>
      </div>
      <div style="background:var(--bg-card-header); border:1px solid var(--border-subtle); border-radius:8px; padding:10px 12px;">
        <small style="color:var(--text-muted); display:block; font-size:10.5px; text-transform:uppercase;">Total Schedule (Class ${rom(d.cls)})</small>
        <b id="feeEdSumTotal" style="font-size:16px; color:var(--success);">${rs(sums.totalAnnualCost)}</b>
      </div>
    </div>
  `;

  const matrixEditorHtml = `
    <div style="font-size:12px; color:var(--text-muted); margin-bottom:10px;">
      Edit fee values directly across every class from <b>Nursery</b> to <b>Class X</b>. Scroll horizontally to view all classes.
    </div>
    <div class="table-responsive" style="border:1px solid var(--border-subtle); border-radius:10px; margin-bottom:16px; max-height:420px; overflow:auto;">
      <table class="argon-table" style="margin:0; font-size:11.5px; min-width:1180px;">
        <thead>
          <tr>
            <th style="min-width:190px;">Fee Item / Head</th>
            <th style="min-width:105px;">Frequency</th>
            ${CLS.map(c => `<th style="text-align:center; min-width:74px;">${["Nursery", "LKG", "UKG"].includes(c) ? c : "Cl " + rom(c)}</th>`).join("")}
            <th style="width:76px; text-align:center;">Action</th>
          </tr>
        </thead>
        <tbody>
          ${list.map((item, idx) => `
            <tr>
              <td>
                <input type="text" class="form-control" value="${esc(item.name)}"
                  oninput="updateFeeDraftItemField(${idx}, 'name', this.value)"
                  style="padding:4px 8px; font-size:11.5px; min-width:165px;">
              </td>
              <td>
                <span class="badge ${item.frequency === "Monthly" ? "badge-info" : "badge-secondary"}">${item.frequency}</span>
              </td>
              ${CLS.map(c => `
                <td style="padding:4px 5px;">
                  <input type="number" min="0" class="form-control"
                    value="${Math.max(0, Number(item.amounts && item.amounts[c]) || 0)}"
                    oninput="updateFeeDraftAmount(${idx}, '${esc(c)}', this.value)"
                    style="padding:4px 6px; font-size:11.5px; text-align:right; width:68px;">
                </td>
              `).join("")}
              <td style="text-align:center;">
                <button type="button" class="btn btn-danger btn-sm" ${item.locked ? "disabled" : ""} onclick="removeFeeDraftItem(${idx})" style="padding:3px 7px; font-size:11px;">&times;</button>
              </td>
            </tr>
          `).join("")}
        </tbody>
        <tfoot>
          <tr style="background:var(--bg-card-header); font-weight:800;">
            <td colspan="2">Total Schedule Amount</td>
            ${CLS.map(c => `<td id="feeMatrixColTotal_${c}" style="text-align:right; color:var(--success); padding:8px;">${rs(_computeDraftClassTotals(list, c).totalAnnualCost)}</td>`).join("")}
            <td></td>
          </tr>
        </tfoot>
      </table>
    </div>
  `;

  showModal(`
    <div class="modal-content modal-xl" style="max-width:1120px;">
      <div class="modal-header">
        <div>
          <div class="modal-title" style="display:flex; align-items:center; gap:8px;">
            Class-Wise Fee Structure Editor &middot; Session ${AY}
          </div>
          <small style="color:var(--text-muted);">Set different fee amounts for any class, rename fee heads, or add new fee items</small>
        </div>
        <button class="modal-close" onclick="closeFeeStructureEditorModal()">&times;</button>
      </div>

      <div class="modal-body" style="padding:18px 22px; max-height:calc(86vh - 130px); overflow-y:auto;">
        <!-- Schedule Type & View Mode Tabs -->
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:16px;">
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn ${!isRenewal ? "btn-primary" : "btn-outline"} btn-sm" onclick="switchFeeEditorScheduleType('admission')">
              New Admission Fee Structure
            </button>
            <button type="button" class="btn ${isRenewal ? "btn-primary" : "btn-outline"} btn-sm" onclick="switchFeeEditorScheduleType('renewal')">
              Old / Renewal (Promotion) Structure
            </button>
          </div>

          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn ${d.viewMode === "single" ? "btn-info" : "btn-outline"} btn-sm" onclick="switchFeeEditorViewMode('single')">
              Class-by-Class Editor
            </button>
            <button type="button" class="btn ${d.viewMode === "matrix" ? "btn-info" : "btn-outline"} btn-sm" onclick="switchFeeEditorViewMode('matrix')">
              All Classes Matrix (Nursery &ndash; X)
            </button>
          </div>
        </div>

        ${d.viewMode === "matrix" ? matrixEditorHtml : singleEditorHtml}

        <!-- Add New Fee Item Bar -->
        <div style="background:var(--bg-card-header); border:1px dashed var(--border-subtle); border-radius:10px; padding:14px;">
          <div style="font-size:12.5px; font-weight:700; margin-bottom:10px;">+ Add New Fee Item</div>
          <div style="display:grid; grid-template-columns:2fr 1fr 1fr auto; gap:10px; align-items:end;">
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" for="newFeeItemName" style="margin-bottom:4px;">Fee Item Name</label>
              <input type="text" class="form-control" id="newFeeItemName" placeholder="e.g. Computer Lab Fee, Library Fee, Transport...">
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" for="newFeeItemFreq" style="margin-bottom:4px;">Frequency</label>
              <select class="form-select" id="newFeeItemFreq">
                <option value="Annual / Once">Annual / Once</option>
                <option value="Monthly">Monthly</option>
              </select>
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" for="newFeeItemAmt" style="margin-bottom:4px;">Default Amount (Rs.)</label>
              <input type="number" min="0" class="form-control" id="newFeeItemAmt" value="200">
            </div>
            <button type="button" class="btn btn-success btn-sm" onclick="addFeeDraftItem()" style="min-height:38px; padding:0 16px;">
              + Add Item
            </button>
          </div>
        </div>
      </div>

      <div class="modal-footer" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <button type="button" class="btn btn-outline btn-sm" onclick="resetFeeDraftToDefaults()">
          Reset ${isRenewal ? "Renewal" : "Admission"} to 2026&ndash;27 Defaults
        </button>
        <div style="display:flex; gap:10px;">
          <button type="button" class="btn btn-secondary btn-sm" onclick="closeFeeStructureEditorModal()">
            ${d.returnTo ? "Back Without Saving" : "Cancel"}
          </button>
          <button type="button" class="btn btn-success btn-sm" onclick="saveFeeStructureFromEditor()">
            Save Fee Structure
          </button>
        </div>
      </div>
    </div>
  `);
}

