// ==========================================
// MODULE 6: EXPENSES & SCHOOL ACCOUNTS
// ==========================================
function renderExpenses() {
  const totalCollections = (S.pays || []).reduce((acc, p) => acc + (p.amt || 0), 0);
  const totalExpenses = (S.exp || []).reduce((acc, e) => acc + (e.amt || 0), 0);
  const netBalance = totalCollections - totalExpenses;

  $("#headerBanner").innerHTML = `
    <div class="banner-top">
      <div>
        <h1 class="banner-title">Expenditures & Accounts Ledger</h1>
        <p class="banner-sub">Operating expenses, utility bills, educational materials, and cashier reconciliation</p>
      </div>
    </div>
  `;
  $("#statCards").innerHTML = "";

  const isSensitiveRestricted = typeof core_isSensitiveFinancialRestricted === "function" && core_isSensitiveFinancialRestricted();

  $("#pageContent").innerHTML = `
    ${isSensitiveRestricted ? `
      <div style="background: rgba(245, 54, 92, 0.1); border: 1px solid rgba(245, 54, 92, 0.35); border-left: 4px solid var(--danger); border-radius: 10px; padding: 10px 14px; margin-bottom: 14px; font-size: 12.5px; color: var(--text-main);">
        &#128274; Summary financial totals are hidden by Super Admin (<b>Restrict Sensitive Financial Reports</b>).
      </div>
    ` : ""}
    <div class="grid-3-col">
      <div class="card" style="padding: 1.25rem;">
        <div style="font-size: 0.72rem; font-weight: 700; color: #8898aa; text-transform: uppercase;">Total Fee Inflow</div>
        <div style="font-size: 1.4rem; font-weight: 700; color: var(--success); margin-top: 4px;">${isSensitiveRestricted ? "Restricted" : rs(totalCollections)}</div>
      </div>
      <div class="card" style="padding: 1.25rem;">
        <div style="font-size: 0.72rem; font-weight: 700; color: #8898aa; text-transform: uppercase;">Total Expenditures</div>
        <div style="font-size: 1.4rem; font-weight: 700; color: var(--danger); margin-top: 4px;">${isSensitiveRestricted ? "Restricted" : rs(totalExpenses)}</div>
      </div>
      <div class="card" style="padding: 1.25rem;">
        <div style="font-size: 0.72rem; font-weight: 700; color: #8898aa; text-transform: uppercase;">Net Cash Balance</div>
        <div style="font-size: 1.4rem; font-weight: 700; color: ${netBalance >= 0 ? 'var(--primary)' : 'var(--danger)'}; margin-top: 4px;">${isSensitiveRestricted ? "Restricted" : rs(netBalance)}</div>
      </div>
    </div>

    <div class="grid-1-2">
      <!-- Record Expense Card -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">Record Operating Expense</div>
        </div>
        <div class="card-body">
          <form id="recordExpenseForm">
            <div class="form-group">
              <label class="form-label">Expense Category *</label>
              <select class="form-select" id="expCat" required>
                <option value="Utilities">Utilities (Electricity, Water, Internet)</option>
                <option value="Supplies">Teaching Supplies & Stationery</option>
                <option value="Repairs">Infrastructure & Building Repairs</option>
                <option value="Transport">Vehicle & Fuel Expenses</option>
                <option value="Events">Annual Function & Sports</option>
                <option value="Salary">Staff Advance / Ad-hoc Wage</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Description / Purpose *</label>
              <input type="text" class="form-control" id="expDesc" placeholder="e.g. APDCL Dholai Meter Bill" required>
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Amount (Rs. ) *</label>
                <input type="number" class="form-control" id="expAmt" min="1" required>
              </div>
              <div class="form-group">
                <label class="form-label">Payment Mode</label>
                <select class="form-select" id="expMode">
                  <option value="Cash">Cash</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="UPI">UPI</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Paid To / Payee</label>
              <input type="text" class="form-control" id="expPayee" placeholder="Vendor or Person name">
            </div>

            <button type="submit" class="btn btn-danger" style="width: 100%; margin-top: 10px;">Post Expense Entry</button>
          </form>
        </div>
      </div>

      <!-- Expense Ledger Table -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">Expenditure Register (${(S.exp || []).length} Records)</div>
        </div>
        <div class="card-body" style="padding: 0;">
          <div class="table-responsive">
            <table class="argon-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Payee</th>
                  <th>Amount</th>
                  <th>Mode</th>
                </tr>
              </thead>
              <tbody>
                ${(S.exp || []).slice().reverse().map(e => `
                  <tr>
                    <td>${e.date}</td>
                    <td><span class="badge badge-warning">${e.cat}</span></td>
                    <td><b>${esc(e.desc)}</b></td>
                    <td>${esc(e.payee || '-')}</td>
                    <td><b style="color: var(--danger);">${rs(e.amt)}</b></td>
                    <td><span class="badge badge-secondary">${e.mode}</span></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;

  $("#recordExpenseForm").addEventListener("submit", e => {
    e.preventDefault();
    if (typeof guardActionPerm === "function" && !guardActionPerm("create", "record operating expenses", "exp")) return;
    const cat = $("#expCat").value;
    const desc = $("#expDesc").value.trim();
    const amt = parseInt($("#expAmt").value, 10);
    const mode = $("#expMode").value;
    const payee = $("#expPayee").value.trim();

    if (!desc || !(amt > 0)) return;

    S.exp = S.exp || [];
    S.exp.push({
      id: S.exp.length + 1,
      date: today(),
      cat,
      desc,
      amt,
      mode,
      payee,
      by: currentRole
    });

    saveState();
    logAction(`Recorded expense of ${rs(amt)} for ${desc} (${cat})`);
    renderExpenses();
  });
}
