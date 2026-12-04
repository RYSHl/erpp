// ==========================================
// MODULE 17: REPORTS & EXCEL CSV EXPORT
// ==========================================
let rep_attClass = "all";
let rep_attSection = "all";
let rep_attDate = "";

function renderReports() {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(rep_attDate)) {
    rep_attDate = today();
  }
  const availSecs = typeof getClassAvailableSections === "function"
    ? getClassAvailableSections(rep_attClass)
    : ["A", "B"];
  if (rep_attSection !== "all" && !availSecs.includes(rep_attSection)) {
    rep_attSection = "all";
  }

  $("#headerBanner").innerHTML = `
    <div class="banner-top">
      <div>
        <h1 class="banner-title">Reports &amp; School Data Export</h1>
        <p class="banner-sub">Tabular data reports with 1-click Google Sheets &amp; Microsoft Excel CSV download</p>
      </div>
    </div>
  `;
  $("#statCards").innerHTML = "";

  $("#pageContent").innerHTML = `
    <div class="card">
      <div class="card-header">
        <div class="toolbar-filters" style="flex-wrap:wrap;">
          <select class="form-select" id="reportTypeSelect" style="width: auto;">
            <option value="stu">Student Enrollment Register</option>
            <option value="att">Student Attendance Summary</option>
            <option value="dues">Outstanding Fee Dues Report</option>
            <option value="pays">Fee Collection Register</option>
            <option value="stf">Staff &amp; HR Register</option>
            <option value="marks">Examination Results Summary</option>
          </select>

          <div id="repAttFilters" style="display:none; align-items:center; gap:8px; flex-wrap:wrap;">
            <select class="form-select" id="repAttClassSelect" style="width: auto;">
              <option value="all" ${rep_attClass === "all" ? "selected" : ""}>All Classes</option>
              ${CLS.map(c => `<option value="${c}" ${rep_attClass === c ? "selected" : ""}>Class ${rom(c)}</option>`).join("")}
            </select>
            <select class="form-select" id="repAttSecSelect" style="width: auto;">
              <option value="all" ${rep_attSection === "all" ? "selected" : ""}>All Sections</option>
              ${availSecs.map(sec => `<option value="${esc(sec)}" ${rep_attSection === sec ? "selected" : ""}>Section ${esc(sec)}</option>`).join("")}
            </select>
            <input type="date" class="form-control" id="repAttDateInput" value="${esc(rep_attDate)}" style="width: 155px;">
          </div>

          <button class="btn btn-primary btn-sm" onclick="downloadSelectedReportCsv()">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Download CSV (Sheets / Excel)
          </button>
          <button class="btn btn-outline btn-sm" id="repFullAttLogBtn" style="display:none;" onclick="downloadFullAttendanceLogFromReports()" title="Download All Saved Dates Register for Google Sheets">
            All Dates Log CSV
          </button>
        </div>
      </div>
      <div class="card-body" id="reportTableContainer" style="padding: 0;"></div>
    </div>
  `;

  const syncAttSectionOptions = () => {
    const secSel = $("#repAttSecSelect");
    if (!secSel) return;
    const secs = typeof getClassAvailableSections === "function" ? getClassAvailableSections(rep_attClass) : ["A", "B"];
    if (rep_attSection !== "all" && !secs.includes(rep_attSection)) rep_attSection = "all";
    secSel.innerHTML = `<option value="all" ${rep_attSection === "all" ? "selected" : ""}>All Sections</option>`
      + secs.map(sec => `<option value="${esc(sec)}" ${rep_attSection === sec ? "selected" : ""}>Section ${esc(sec)}</option>`).join("");
  };

  const refreshReportTable = () => {
    const t = $("#reportTypeSelect").value;
    const attFiltersEl = $("#repAttFilters");
    const fullLogBtn = $("#repFullAttLogBtn");
    if (attFiltersEl) attFiltersEl.style.display = t === "att" ? "flex" : "none";
    if (fullLogBtn) fullLogBtn.style.display = t === "att" ? "inline-flex" : "none";

    let html = "";

    if (t === "stu") {
      html = `
        <div class="table-responsive">
          <table class="argon-table">
            <thead>
              <tr><th>Adm No</th><th>Roll</th><th>Name</th><th>Class &amp; Sec</th><th>Father</th><th>Phone</th><th>Due</th></tr>
            </thead>
            <tbody>
              ${S.stu.map(s => `<tr><td>${esc(s.adm)}</td><td>${s.roll}</td><td><b>${esc(s.name)}</b></td><td>Class ${rom(s.cls)}-${esc(s.sec || "A")}</td><td>${esc(s.father)}</td><td>${esc(s.phone)}</td><td>${rs(s.due)}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      `;
    } else if (t === "att") {
      const targetDate = /^\d{4}-\d{2}-\d{2}$/.test(rep_attDate) ? rep_attDate : today();
      const filteredAttStu = S.stu.filter(s =>
        (rep_attClass === "all" || s.cls === rep_attClass) &&
        (rep_attSection === "all" || String(s.sec || "A").toUpperCase() === rep_attSection)
      );
      html = `
        <div class="table-responsive">
          <table class="argon-table">
            <thead>
              <tr><th>Adm No</th><th>Roll</th><th>Name</th><th>Class &amp; Sec</th><th>Status (${esc(targetDate)})</th><th>Marked Days</th><th>Present</th><th>Absent</th><th>Leave</th><th>Attendance %</th></tr>
            </thead>
            <tbody>
              ${filteredAttStu.length ? filteredAttStu.map(s => {
                const st = typeof core_getStudentAttendanceStats === "function"
                  ? core_getStudentAttendanceStats(s, targetDate)
                  : { todayStatus: null, totalMarked: 0, present: 0, absent: 0, leave: 0, pct: null };
                const tBadge = st.todayStatus === "P" ? '<span class="badge badge-success">Present</span>'
                  : st.todayStatus === "A" ? '<span class="badge badge-danger">Absent</span>'
                  : st.todayStatus === "L" ? '<span class="badge badge-warning">Leave</span>'
                  : '<span class="badge badge-secondary">Not Marked</span>';
                return `<tr><td>${esc(s.adm)}</td><td>${s.roll}</td><td><b>${esc(s.name)}</b></td><td>Class ${rom(s.cls)}-${esc(s.sec || "A")}</td><td>${tBadge}</td><td>${st.totalMarked}</td><td style="color:var(--success);font-weight:700;">${st.present}</td><td style="color:var(--danger);font-weight:700;">${st.absent}</td><td>${st.leave}</td><td><b>${st.pct !== null ? st.pct.toFixed(1) + "%" : "Pending"}</b></td></tr>`;
              }).join("") : `<tr><td colspan="10" style="text-align:center; padding:24px; color:var(--text-muted);">No students match the selected Class and Section filter.</td></tr>`}
            </tbody>
          </table>
        </div>
      `;
    } else if (t === "dues") {
      if (typeof core_isSensitiveFinancialRestricted === "function" && core_isSensitiveFinancialRestricted()) {
        html = `<div style="padding: 36px 20px; text-align: center; color: var(--text-muted);">&#128274; <b>Restricted Report:</b> Super Admin has restricted sensitive financial dues reports to Admin &amp; Super Admin roles.</div>`;
      } else {
        const dues = S.stu.filter(s => s.due > 0);
        html = `
          <div class="table-responsive">
            <table class="argon-table">
              <thead>
                <tr><th>Adm No</th><th>Name</th><th>Class</th><th>Contact</th><th>Outstanding Due</th></tr>
              </thead>
              <tbody>
                ${dues.map(s => `<tr><td>${esc(s.adm)}</td><td><b>${esc(s.name)}</b></td><td>Class ${rom(s.cls)}</td><td>${esc(s.phone)}</td><td style="color:var(--danger);font-weight:700;">${rs(s.due)}</td></tr>`).join("")}
              </tbody>
            </table>
          </div>
        `;
      }
    } else if (t === "pays") {
      if (typeof core_isSensitiveFinancialRestricted === "function" && core_isSensitiveFinancialRestricted()) {
        html = `<div style="padding: 36px 20px; text-align: center; color: var(--text-muted);">&#128274; <b>Restricted Report:</b> Super Admin has restricted fee collection ledgers to Admin &amp; Super Admin roles.</div>`;
      } else {
        html = `
          <div class="table-responsive">
            <table class="argon-table">
              <thead>
                <tr><th>Receipt #</th><th>Date</th><th>Student</th><th>Class</th><th>Mode</th><th>Amount</th></tr>
              </thead>
              <tbody>
                ${(S.pays || []).map(p => `<tr><td>#${p.no}</td><td>${esc(p.date)}</td><td><b>${esc(p.name)}</b></td><td>Class ${rom(p.cls)}</td><td>${esc(p.mode)}</td><td><b>${rs(p.amt)}</b></td></tr>`).join("")}
              </tbody>
            </table>
          </div>
        `;
      }
    } else if (t === "stf") {
      const maskPay = typeof core_isSensitiveFinancialRestricted === "function" && core_isSensitiveFinancialRestricted();
      html = `
        <div class="table-responsive">
          <table class="argon-table">
            <thead>
              <tr><th>ID</th><th>Name</th><th>Type</th><th>Designation</th><th>Phone</th><th>Basic</th></tr>
            </thead>
            <tbody>
              ${S.stf.map(f => `<tr><td>IES-EMP-${f.id}</td><td><b>${esc(f.name)}</b></td><td>${esc(f.type)}</td><td>${esc(f.desig)}</td><td>${esc(f.phone)}</td><td>${maskPay ? '<span class="badge badge-secondary">Restricted</span>' : rs(f.basic)}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      `;
    } else if (t === "marks") {
      html = `
        <div class="table-responsive">
          <table class="argon-table">
            <thead>
              <tr><th>Adm No</th><th>Name</th><th>Class</th><th>Total MO</th><th>Full Marks</th><th>Percent</th><th>Grade</th></tr>
            </thead>
            <tbody>
              ${S.stu.map(s => {
                const r = getStudentEvalResult(s.id);
                return `<tr><td>${esc(s.adm)}</td><td><b>${esc(s.name)}</b></td><td>Class ${rom(s.cls)}</td><td>${r.totalMo}</td><td>1200</td><td>${r.pct !== null ? r.pct.toFixed(1) + "%" : "-"}</td><td><b>${esc(r.grade)}</b></td></tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>
      `;
    }

    $("#reportTableContainer").innerHTML = html;
  };

  $("#reportTypeSelect").addEventListener("change", refreshReportTable);
  const clsSel = $("#repAttClassSelect");
  if (clsSel) {
    clsSel.addEventListener("change", e => {
      rep_attClass = e.target.value || "all";
      syncAttSectionOptions();
      refreshReportTable();
    });
  }
  const secSel = $("#repAttSecSelect");
  if (secSel) {
    secSel.addEventListener("change", e => {
      rep_attSection = e.target.value || "all";
      refreshReportTable();
    });
  }
  const dateInp = $("#repAttDateInput");
  if (dateInp) {
    dateInp.addEventListener("change", e => {
      rep_attDate = e.target.value || today();
      refreshReportTable();
    });
  }

  refreshReportTable();
}

function downloadFullAttendanceLogFromReports() {
  if (typeof core_downloadFullAttendanceLogCsv === "function") {
    core_downloadFullAttendanceLogCsv(rep_attClass, rep_attSection);
  }
}

function downloadSelectedReportCsv() {
  const t = $("#reportTypeSelect").value;
  const isSensitiveRestricted = typeof core_isSensitiveFinancialRestricted === "function" && core_isSensitiveFinancialRestricted();
  if (isSensitiveRestricted && (t === "dues" || t === "pays")) {
    showToast("Sensitive financial CSV exports are restricted by Super Admin.", "warning");
    return;
  }
  let csvRows = [];
  let filename = "IES_Report.csv";

  if (t === "stu") {
    filename = "IES_Student_Register_2026-27.csv";
    csvRows = [["Admission No", "Roll", "Name", "Class", "Section", "Gender", "Father", "Mother", "Phone", "Due"]];
    S.stu.forEach(s => csvRows.push([s.adm, s.roll, s.name, s.cls, s.sec || "A", s.gender, s.father, s.mother, s.phone, isSensitiveRestricted ? "Restricted" : s.due]));
  } else if (t === "att") {
    const targetDate = /^\d{4}-\d{2}-\d{2}$/.test(rep_attDate) ? rep_attDate : today();
    const clsTag = rep_attClass === "all" ? "AllClasses" : `Class-${rep_attClass}`;
    const secTag = rep_attSection === "all" ? "AllSec" : `Sec-${rep_attSection}`;
    filename = `IES_Student_Attendance_${clsTag}_${secTag}_${targetDate}.csv`;
    csvRows = [["Admission No", "Roll", "Name", "Class", "Section", `Status (${targetDate})`, "Marked Days", "Present", "Absent", "Leave", "Attendance %"]];
    const filteredAttStu = S.stu.filter(s =>
      (rep_attClass === "all" || s.cls === rep_attClass) &&
      (rep_attSection === "all" || String(s.sec || "A").toUpperCase() === rep_attSection)
    );
    filteredAttStu.forEach(s => {
      const st = typeof core_getStudentAttendanceStats === "function"
        ? core_getStudentAttendanceStats(s, targetDate)
        : { todayStatus: null, totalMarked: 0, present: 0, absent: 0, leave: 0, pct: null };
      const tLabel = st.todayStatus === "P" ? "Present" : st.todayStatus === "A" ? "Absent" : st.todayStatus === "L" ? "Leave" : "Not Marked";
      csvRows.push([s.adm, s.roll, s.name, `Class ${rom(s.cls)}`, s.sec || "A", tLabel, st.totalMarked, st.present, st.absent, st.leave, st.pct !== null ? st.pct.toFixed(1) + "%" : "Pending"]);
    });
  } else if (t === "dues") {
    filename = "IES_Fee_Dues.csv";
    csvRows = [["Admission No", "Name", "Class", "Phone", "Outstanding Due"]];
    S.stu.filter(s => s.due > 0).forEach(s => csvRows.push([s.adm, s.name, s.cls, s.phone, s.due]));
  } else if (t === "pays") {
    filename = "IES_Fee_Receipts.csv";
    csvRows = [["Receipt No", "Date", "Student Name", "Class", "Mode", "Reference", "Amount", "Cashier"]];
    (S.pays || []).forEach(p => csvRows.push([p.no, p.date, p.name, p.cls, p.mode, p.ref, p.amt, p.by]));
  } else if (t === "stf") {
    filename = "IES_Staff_Register.csv";
    csvRows = [["ID", "Name", "Category", "Designation", "Phone", "Joining Date", "Basic Pay"]];
    S.stf.forEach(f => csvRows.push([f.id, f.name, f.type, f.desig, f.phone, f.join, isSensitiveRestricted ? "Restricted" : f.basic]));
  } else if (t === "marks") {
    filename = "IES_Evaluation_Results.csv";
    csvRows = [["Admission No", "Roll", "Name", "Class", "Marks Obtained", "Max Marks", "Percentage", "Grade", "Result"]];
    S.stu.forEach(s => {
      const r = getStudentEvalResult(s.id);
      csvRows.push([s.adm, s.roll, s.name, s.cls, r.totalMo, 1200, r.pct !== null ? r.pct.toFixed(2) : "", r.grade, r.isPassed ? "Pass" : "Fail"]);
    });
  }

  const csvText = typeof core_buildCsvString === "function"
    ? core_buildCsvString(csvRows)
    : csvRows.map(e => e.map(cell => '"' + String(cell ?? '').replace(/"/g, '""') + '"').join(",")).join("\n");
  core_triggerCsvDownload(csvText, filename);
}

// Export helpers
function exportStudentsCsv() {
  $("#reportTypeSelect").value = "stu";
  downloadSelectedReportCsv();
}
function exportDuesCsv() {
  $("#reportTypeSelect").value = "dues";
  downloadSelectedReportCsv();
}
