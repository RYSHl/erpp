// ==========================================
// STUDENT DIRECTORY (MATCHING DIRECTORY WORKFLOW)
// [Roll | Admission No | Student Name | Class & Sec | Guardian / Father Contact | Phone]
// -> [360° Profile | Exam Admit Card | Marksheet | ID Card | Fee | Attendance History]
// ==========================================
function renderStudents() {
  const q = globalSearchQuery.toLowerCase().trim();
  const filtered = S.stu.filter(s => {
    const matchesClass = !activeClass || activeClass === "all" || s.cls === activeClass;
    const matchesSearch = !q || (
      s.name.toLowerCase().includes(q) ||
      s.adm.toLowerCase().includes(q) ||
      (s.phone && s.phone.includes(q)) ||
      (s.father && s.father.toLowerCase().includes(q))
    );
    return matchesClass && matchesSearch;
  });

  $("#headerBanner").innerHTML = `
    <div class="banner-top">
      <div>
        <h1 class="banner-title">Student Directory</h1>
        <p class="banner-sub">Session ${AY} &middot; Ideal English School &middot; Complete student roll, identity records, and examination lifecycle</p>
      </div>
      <div class="banner-actions">
        <button class="btn btn-white btn-sm" onclick="openAddStudentModal()">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          Admit New Student
        </button>
        <button class="btn btn-success btn-sm" onclick="openClassPromotionModal()">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 11 12 6 7 11"></polyline><polyline points="17 18 12 13 7 18"></polyline></svg>
          Annual Class Promotion
        </button>
      </div>
    </div>
  `;

  $("#statCards").innerHTML = "";

  $("#pageContent").innerHTML = `
    <div class="card">
      <div class="card-header">
        <div class="toolbar-filters">
          <select class="form-select" id="stuFilterClass" style="width: auto;">
            <option value="all">All Classes (${S.stu.length})</option>
            ${CLS.map(c => `<option value="${c}" ${c === activeClass ? "selected" : ""}>Class ${rom(c)}</option>`).join("")}
          </select>

          <input type="text" class="form-control" id="stuFilterSearch" placeholder="Search roll, admission no, name, phone..." value="${esc(globalSearchQuery)}" style="width: 270px;">
        </div>

        <div>
          <button class="btn btn-outline btn-sm" onclick="exportStudentsCsv()">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Export Directory CSV
          </button>
        </div>
      </div>

      <div class="card-body" style="padding: 0;">
        <div class="table-responsive">
          <table class="argon-table">
            <thead>
              <tr>
                <th style="width: 60px;">Roll</th>
                <th style="width: 110px;">Admission No</th>
                <th>Student Name</th>
                <th style="width: 100px;">Class &amp; Sec</th>
                <th>Guardian / Father Contact</th>
                <th style="width: 120px;">Phone</th>
                <th style="text-align: right; min-width: 420px;">Student Records &amp; Direct Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.length ? filtered.map(s => `
                <tr>
                  <td><span class="badge badge-secondary" style="font-weight: 700; font-size: 13px;">#${s.roll}</span></td>
                  <td><code style="background: var(--bg-pill); padding: 3px 6px; border-radius: 4px; color: var(--info); font-weight: 600;">${esc(s.adm)}</code></td>
                  <td>
                    <div style="display: flex; align-items: center; gap: 10px;">
                      ${studentAvatarHtml(s, 32, 32)}
                      <div>
                        <div style="font-weight: 700; color: var(--text-main); cursor: pointer;" onclick="openStudent360(${s.id})">${esc(s.name)}</div>
                        <small style="color: var(--text-muted);">DOB: ${s.dob || '05/04/2019'}</small>
                      </div>
                    </div>
                  </td>
                  <td><span class="badge badge-info">Class ${rom(s.cls)}-${s.sec || 'A'}</span></td>
                  <td>
                    <div style="font-weight: 600; color: var(--text-main);">${esc(s.father || s.guardian || 'Guardian')}</div>
                    <small style="color: var(--text-muted);">Father / Guardian</small>
                  </td>
                  <td>
                    <a href="tel:${esc(s.phone || '')}" style="color: var(--info); text-decoration: none; font-weight: 600; display: inline-flex; align-items: center; gap: 4px;">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                      ${esc(s.phone || '98540-12345')}
                    </a>
                  </td>
                  <td style="text-align: right; white-space: nowrap;">
                    <div style="display: flex; gap: 5px; flex-wrap: wrap; justify-content: flex-end;">
                      <button class="btn btn-primary btn-sm" onclick="openStudent360(${s.id})" title="View 360° Comprehensive Profile" style="padding: 4px 8px; font-size: 11px; font-weight: 600;">
                        360&deg; Profile
                      </button>
                      <button class="btn btn-info btn-sm" onclick="openStudentAdmitCard(${s.id})" title="Print Examination Admit Card / Hall Ticket" style="padding: 4px 8px; font-size: 11px; font-weight: 600; background: #39f3f0; color: #1c202b; border: none;">
                        Exam Admit Card
                      </button>
                      <button class="btn btn-outline btn-sm" onclick="openStudentMarksheet(${s.id})" title="Print 4-Evaluation Progress Report / Marksheet" style="padding: 4px 8px; font-size: 11px; font-weight: 600;">
                        Marksheet
                      </button>
                      <button class="btn btn-secondary btn-sm" onclick="openStudentIDCardModal(${s.id})" title="Print PVC Student Identity Card" style="padding: 4px 8px; font-size: 11px; font-weight: 600;">
                        ID Card
                      </button>
                      <button class="btn ${s.due > 0 ? 'btn-warning' : 'btn-success'} btn-sm" onclick="openStudentFeeQuickModal(${s.id})" title="Open Fee Desk & View Receipts" style="padding: 4px 8px; font-size: 11px; font-weight: 600;">
                        Fee ${s.due > 0 ? '(' + rs(s.due) + ')' : '&#10003;'}
                      </button>
                      <button class="btn btn-outline-info btn-sm" onclick="openStudentAttendanceHistory(${s.id})" title="View Attendance History & Calendar Register" style="padding: 4px 8px; font-size: 11px; font-weight: 600;">
                        Attendance History
                      </button>
                    </div>
                  </td>
                </tr>
              `).join("") : `
                <tr>
                  <td colspan="7">
                    <div class="empty-state">
                      <div class="empty-icon"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="8" y1="12" x2="16" y2="12"></line></svg></div>
                      <h3>No students found</h3>
                      <p>Adjust your class filter or search criteria to view records.</p>
                    </div>
                  </td>
                </tr>
              `}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  // Attach search and filter listeners
  $("#stuFilterClass").addEventListener("change", e => {
    activeClass = e.target.value;
    renderStudents();
  });

  $("#stuFilterSearch").addEventListener("input", e => {
    globalSearchQuery = e.target.value;
    renderStudents();
    const el = $("#stuFilterSearch");
    if (el) { el.focus(); el.selectionStart = el.selectionEnd = el.value.length; }
  });
}
// ==========================================
// EXAM ADMIT CARD / HALL TICKET GENERATOR
// ==========================================
// ==========================================
// AUTHENTIC EXAMINATION ADMIT CARD (MATCHING OFFICIAL SCHOOL TEMPLATE)
// ==========================================
function buildAdmitCardHtml(s) {
  return `
    <div class="admit-card-official" style="background:#ffffff; color:#000000; max-width:760px; margin:0 auto; padding:32px 36px; border:2px solid #000000; font-family:'Times New Roman', Times, serif; box-shadow:0 8px 30px rgba(0,0,0,0.12); position:relative;">
      <!-- Top Crest & School Header -->
      <div style="display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:12px;">
        <div style="width:75px; height:75px; flex-shrink:0;">
          <img src="${(document.querySelector('.sidebar-brand img') || {}).src || ''}" style="width:72px; height:72px; object-fit:contain; border-radius:50%;" alt="School Emblem">
        </div>
        <div style="text-align:center; flex:1; padding:0 10px;">
          <h1 style="font-family:'Times New Roman', Times, serif; font-size:24px; font-weight:900; color:#000000; margin:0 0 4px 0; letter-spacing:0.5px; text-transform:uppercase;">
            IDEAL ENGLISH SCHOOL, DHOLAI
          </h1>
          <div style="font-size:13px; font-weight:700; color:#000000; letter-spacing:1px; text-transform:uppercase;">
            P.O. DHOLAI BAZAR, DIST.-CACHAR
          </div>
          <div style="font-size:13px; font-weight:700; color:#000000; letter-spacing:0.5px; text-transform:uppercase; margin-top:3px;">
            ANNUAL EXAMINATION 2025-2026
          </div>
          <div style="font-size:18px; font-weight:900; color:#000000; letter-spacing:1.5px; text-transform:uppercase; margin-top:6px;">
            ADMIT CARD
          </div>
        </div>
        <div style="width:75px; text-align:right;">
          ${studentAvatarHtml(s, 70, 78)}
        </div>
      </div>

      <!-- Candidate Information Lines -->
      <div style="margin-top:20px; font-size:14px; line-height:2.2;">
        <div style="display:flex; align-items:baseline;">
          <span style="font-weight:700; width:65px;">Name:</span>
          <span style="flex:1; border-bottom:1px solid #000000; font-weight:700; font-size:15px; padding-left:8px; text-transform:uppercase;">
            ${esc(s.name)}
          </span>
        </div>
        
        <div style="display:flex; align-items:baseline; margin-top:6px; gap:20px;">
          <div style="display:flex; align-items:baseline; flex:1;">
            <span style="font-weight:700; width:65px;">Class:</span>
            <span style="flex:1; border-bottom:1px solid #000000; font-weight:700; padding-left:8px;">
              ${rom(s.cls)} ${s.sec ? '(' + s.sec + ')' : ''}
            </span>
          </div>
          <div style="display:flex; align-items:baseline; width:220px;">
            <span style="font-weight:700; width:55px;">Roll:</span>
            <span style="flex:1; border-bottom:1px solid #000000; font-weight:700; padding-left:8px;">
              ${s.roll}
            </span>
          </div>
        </div>

        <div style="display:flex; align-items:baseline; margin-top:6px;">
          <span style="font-weight:700; width:290px;">Date of Commencement of Examination:</span>
          <span style="flex:1; font-weight:700; font-size:14px; border-bottom:1px solid #000000; padding-left:4px;">
            05/03/2026
          </span>
        </div>
      </div>

      <!-- Shifts & Timing Table -->
      <div style="display:flex; align-items:flex-start; margin-top:14px; font-size:13px;">
        <div style="font-weight:700; width:65px; padding-top:6px;">Time:</div>
        <div style="flex:1; max-width:440px;">
          <table style="width:100%; border-collapse:collapse; border:1px solid #000000; font-size:13px;">
            <tr>
              <td style="border:1px solid #000000; padding:6px 12px; font-weight:700; width:40%;">Morning Shift</td>
              <td style="border:1px solid #000000; padding:6px 12px; font-weight:700;">09:00 AM &ndash; 12:00 Noon</td>
            </tr>
            <tr>
              <td style="border:1px solid #000000; padding:6px 12px; font-weight:700;">Afternoon Shift</td>
              <td style="border:1px solid #000000; padding:6px 12px; font-weight:700;">12:30 PM &ndash; 03:30 PM</td>
            </tr>
          </table>
        </div>
      </div>

      <hr style="border:none; border-top:1px solid #000000; margin:18px 0 14px 0;">

      <!-- General Instructions & Principal Signature Section -->
      <div style="display:flex; justify-content:space-between; align-items:flex-end;">
        <div style="flex:1; font-size:12px; line-height:1.6; padding-right:20px;">
          <div style="font-weight:700; text-decoration:underline; margin-bottom:4px;">General Instructions:</div>
          <div>i. Bring this ADMIT CARD in each and every day of the examination.</div>
          <div>ii. Reach Examination hall daily 10 min. before commencement of examination.</div>
          <div>iii. Don't bring any textual materials (printed/written), gadgets or any barred items.</div>
          <div>iv. If found any barred items or doing any unfair means, he/she will be debarred from further examinations.</div>
        </div>

        <div style="width:190px; text-align:center; flex-shrink:0;">
          <div style="height:48px; display:flex; align-items:center; justify-content:center;">
            ${SVG_PRINCIPAL_SIGNATURE}
          </div>
          <div style="font-size:13px; font-weight:700; color:#000000;">Principal</div>
          <div style="font-size:12px; font-weight:700; color:#000000;">Ideal English School, Dholai</div>
        </div>
      </div>
    </div>
  `;
}
function openStudentAdmitCard(studentId) {
  const s = S.stu.find(x => x.id === studentId);
  if (!s) return;
  const admitHtml = buildAdmitCardHtml(s);

  showModal(`
    <div class="modal-content modal-xl">
      <div class="modal-header">
        <div class="modal-title">Exam Admit Card / Hall Ticket &middot; ${esc(s.name)} (Roll #${s.roll})</div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body" id="admitCardPrintContainer" style="background:#e2e8f0; padding:24px;">
        ${admitHtml}
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary btn-sm" onclick="closeModal()">Close</button>
        <button class="btn btn-primary btn-sm" onclick="printElementHtml($('#admitCardPrintContainer').innerHTML, 'Admit Card - ' + '${esc(s.name)}')">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
          Print Admit Card
        </button>
      </div>
    </div>
  `);
}

// ==========================================
// ATTENDANCE HISTORY & CALENDAR MODAL
// ==========================================
function getStudentAttendanceEntries(s) {
  if (!s || typeof S === "undefined" || !S || !S.att) return [];
  const clsStr = String(s.cls || "");
  return Object.entries(S.att)
    .filter(([key, rec]) => {
      const parts = String(key || "").split("|");
      return parts[1] === clsStr && rec && (rec[s.id] || rec[String(s.id)]);
    })
    .map(([key, rec]) => {
      const raw = rec[s.id] || rec[String(s.id)] || "P";
      return {
        date: key.split("|")[0],
        status: raw === "T" ? "P" : raw
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

function openStudentAttendanceHistory(studentId) {
  if (typeof syncFromServerState === "function") {
    syncFromServerState(false).then(changed => {
      if (changed && document.querySelector("#modalContainer .modal-content")) {
        openStudentAttendanceHistory(studentId);
        if (typeof renderRoleSidebar === "function") renderRoleSidebar(currentRole);
        if ((currentRole === "Student" || currentRole === "Parent") && typeof renderStudentLearning === "function") {
          renderStudentLearning();
        }
      }
    }).catch(() => {});
  }

  const s = S.stu.find(x => Number(x.id) === Number(studentId));
  if (!s) return;

  const attEntries = getStudentAttendanceEntries(s);
  const presentCount = attEntries.filter(e => e.status === "P").length;
  const absentCount = attEntries.filter(e => e.status === "A").length;
  const totalDays = attEntries.length;
  const pct = totalDays > 0 ? Math.round((presentCount / totalDays) * 100) : 100;
  const isStudentPortal = currentRole === "Student" || currentRole === "Parent";

  showModal(`
    <div class="modal-content modal-lg">
      <div class="modal-header">
        <div>
          <div class="modal-title">Attendance History &middot; ${esc(s.name)} (Class ${rom(s.cls)} Roll #${s.roll})</div>
          <small style="color:#8898aa;">Session ${AY} &middot; Ideal English School, Dholai Bazaar</small>
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>

      <div class="modal-body" style="padding:20px;">
        <!-- Summary Cards -->
        <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:12px; margin-bottom:20px;">
          <div style="background:var(--bg-subtle-panel); border:1px solid var(--border-subtle); border-radius:8px; padding:12px; text-align:center;">
            <div style="font-size:20px; font-weight:800; color:var(--info);">${totalDays}</div>
            <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Sessions Recorded</div>
          </div>
          <div style="background:var(--bg-subtle-panel); border:1px solid var(--border-subtle); border-radius:8px; padding:12px; text-align:center;">
            <div style="font-size:20px; font-weight:800; color:var(--success);">${presentCount}</div>
            <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Present Days (P)</div>
          </div>
          <div style="background:var(--bg-subtle-panel); border:1px solid var(--border-subtle); border-radius:8px; padding:12px; text-align:center;">
            <div style="font-size:20px; font-weight:800; color:var(--danger);">${absentCount}</div>
            <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Absent Days (A)</div>
          </div>
          <div style="background:var(--bg-subtle-panel); border:1px solid var(--border-subtle); border-radius:8px; padding:12px; text-align:center;">
            <div style="font-size:20px; font-weight:800; color:${pct >= 85 ? 'var(--success)' : pct >= 75 ? 'var(--warning)' : 'var(--danger)'};">${pct}%</div>
            <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Attendance Rate</div>
          </div>
        </div>

        <!-- History Table -->
        <div style="font-size:13px; font-weight:700; color:var(--text-main); margin-bottom:8px;">Daily Attendance Register Log</div>
        <div style="max-height:300px; overflow-y:auto; border:1px solid var(--border-subtle); border-radius:8px;">
          <table class="argon-table" style="margin:0;">
            <thead>
              <tr>
                <th>Date</th>
                <th>Academic Session</th>
                <th>Status</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody>
              ${attEntries.length ? attEntries.map(e => `
                <tr>
                  <td><b>${e.date}</b></td>
                  <td>Class ${rom(s.cls)} (Session ${AY})</td>
                  <td>
                    <span class="badge ${e.status === 'P' ? 'badge-success' : e.status === 'A' ? 'badge-danger' : 'badge-warning'}">
                      ${e.status === 'P' ? 'Present' : e.status === 'A' ? 'Absent' : 'Leave'}
                    </span>
                  </td>
                  <td><small style="color:#8a93a2;">${e.status === 'P' ? 'Marked Present by Faculty' : e.status === 'A' ? 'Marked Absent by Faculty' : 'Approved Leave'}</small></td>
                </tr>
              `).join("") : `
                <tr>
                  <td colspan="4" style="text-align:center; padding:20px; color:#8a93a2;">
                    No attendance records logged yet for this student.
                  </td>
                </tr>
              `}
            </tbody>
          </table>
        </div>
      </div>

      <div class="modal-footer">
        <button class="btn btn-secondary btn-sm" onclick="closeModal()">Close</button>
        ${!isStudentPortal ? `
          <button class="btn btn-primary btn-sm" onclick="closeModal(); navigateTo('att');">Open Daily Attendance</button>
        ` : ""}
      </div>
    </div>
  `);
}

// ==========================================
// QUICK FEE MODAL FOR DIRECTORY ROW
// ==========================================
function getStudentPaymentsList(s) {
  if (!s || !Array.isArray(S.pays)) return [];
  const sAdm = String(s.adm || "").trim().toLowerCase();
  return S.pays.filter(p => {
    if (Number(p.id) === Number(s.id)) return true;
    if (p.adm && sAdm && String(p.adm).trim().toLowerCase() === sAdm) return true;
    return false;
  });
}

function openStudentFeeQuickModal(studentId) {
  if (typeof syncFromServerState === "function") {
    syncFromServerState(false).then(changed => {
      if (changed && document.querySelector("#modalContainer .modal-content")) {
        openStudentFeeQuickModal(studentId);
        if ((currentRole === "Student" || currentRole === "Parent") && typeof renderStudentLearning === "function") {
          renderStudentLearning();
        }
      }
    }).catch(() => {});
  }

  const s = S.stu.find(x => Number(x.id) === Number(studentId));
  if (!s) return;

  const studentPays = getStudentPaymentsList(s).slice().reverse();
  const totalPaid = studentPays.reduce((acc, p) => acc + (p.amt || 0), 0);
  const stuMonthlyFee = s.fundingType === "rte" ? 0 : getMonthlyFee(s.cls);
  const isStudentPortal = currentRole === "Student" || currentRole === "Parent";

  showModal(`
    <div class="modal-content modal-lg">
      <div class="modal-header">
        <div>
          <div class="modal-title">Student Fee Status &middot; ${esc(s.name)} (Adm: ${esc(s.adm)})</div>
          <small style="color:#8898aa;">Class ${rom(s.cls)} &middot; Roll #${s.roll} &middot; Monthly Tuition: ${rs(stuMonthlyFee)}</small>
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>

      <div class="modal-body" style="padding:20px;">
        <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:12px; margin-bottom:18px;">
          <div style="background:var(--bg-subtle-panel); border:1px solid var(--border-subtle); border-radius:8px; padding:12px; text-align:center;">
            <div style="font-size:20px; font-weight:800; color:var(--info);">${rs(stuMonthlyFee)}</div>
            <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Monthly Tuition</div>
          </div>
          <div style="background:var(--bg-subtle-panel); border:1px solid var(--border-subtle); border-radius:8px; padding:12px; text-align:center;">
            <div style="font-size:20px; font-weight:800; color:var(--success);">${rs(totalPaid)}</div>
            <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Total Paid</div>
          </div>
          <div style="background:var(--bg-subtle-panel); border:1px solid var(--border-subtle); border-radius:8px; padding:12px; text-align:center;">
            <div style="font-size:20px; font-weight:800; color:${s.due > 0 ? 'var(--danger)' : 'var(--success)'};">${s.due > 0 ? rs(s.due) : 'Clear (Rs. 0)'}</div>
            <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Outstanding Due</div>
          </div>
        </div>

        <div style="font-size:13px; font-weight:700; color:var(--text-main); margin-bottom:8px;">Recent Payment Receipts (${studentPays.length})</div>
        <div style="max-height:240px; overflow-y:auto; border:1px solid var(--border-subtle); border-radius:8px;">
          <table class="argon-table" style="margin:0;">
            <thead>
              <tr>
                <th>Receipt #</th>
                <th>Date</th>
                <th>Reference / Details</th>
                <th>Amount</th>
                <th>Mode</th>
                <th>Receipt</th>
              </tr>
            </thead>
            <tbody>
              ${studentPays.length ? studentPays.map(p => {
                const rcptNo = Number(p.no || p.rno || 0);
                const amtColor = (p.amt || 0) < 0 ? "#e55353" : "#2eb85c";
                return `
                  <tr>
                    <td><b>#${rcptNo || p.id}</b></td>
                    <td>${esc(p.date || p.d || today())}</td>
                    <td>${esc(p.ref || p.m || "Monthly Tuition")}</td>
                    <td style="color:${amtColor}; font-weight:700;">${rs(p.amt)}</td>
                    <td><span class="badge ${p.mode === "Refund" ? "badge-danger" : "badge-secondary"}">${esc(p.mode || "Cash")}</span></td>
                    <td>
                      <button class="btn btn-outline btn-sm" onclick="viewReceiptModal(${rcptNo})">Thermal Receipt</button>
                    </td>
                  </tr>
                `;
              }).join("") : `
                <tr>
                  <td colspan="6" style="text-align:center; padding:16px; color:#8a93a2;">
                    No payment history recorded yet for this student.
                  </td>
                </tr>
              `}
            </tbody>
          </table>
        </div>
      </div>

      <div class="modal-footer">
        <button class="btn btn-secondary btn-sm" onclick="closeModal()">Close</button>
        ${!isStudentPortal ? `
          <button class="btn btn-primary btn-sm" onclick="closeModal(); navigateTo('fee');">
            Open Fee Counter Desk
          </button>
        ` : ""}
      </div>
    </div>
  `);
}
function openStudent360(id) {
  const s = S.stu.find(x => x.id === id);
  if (!s) return;
  activeStudentId = id;
  const evRes = getStudentEvalResult(s.id);

  // Student payments
  const studentPays = (S.pays || []).filter(p => p.id === s.id);
  const totalPaid = studentPays.reduce((acc, p) => acc + (p.amt || 0), 0);

  // Student attendance %
  const attEntries = Object.entries(S.att || {}).filter(([key, rec]) => key.endsWith("|" + s.cls) && rec[s.id]);
  const presentDays = attEntries.filter(([k, rec]) => rec[s.id] === "P").length;
  const attPct = attEntries.length > 0 ? Math.round((presentDays / attEntries.length) * 100) : 100;

  showModal(`
    <div class="modal-content modal-lg">
      <div class="modal-header">
        <div>
          <div class="modal-title">Student 360&deg; Profile &middot; ${esc(s.name)}</div>
          <small style="color: #8898aa;">Admission No: ${esc(s.adm)} &middot; Class ${rom(s.cls)} &middot; Roll ${s.roll} &middot; Session ${AY}</small>
          <div style="margin-top:4px;font-size:11px;color:#3b82f6;font-weight:600;">
            Portal Login ID: <code>${esc(s.adm)}</code> &middot; Default Password Format: <code>DDMMYYYY</code> (${typeof iesFormatDobPassword === "function" ? iesFormatDobPassword(s.dob, "01012010") : "DDMMYYYY"})
          </div>
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>

      <div class="modal-body">
        <!-- Quick Action Documents matching student directory workflow -->
        <div style="background: var(--bg-subtle-panel); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 10px 14px; margin-bottom: 16px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;">
          <span style="font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px;">Student Direct Actions:</span>
          <div style="display: flex; gap: 6px; flex-wrap: wrap;">
            <button class="btn btn-info btn-sm" onclick="closeModal(); openStudentAdmitCard(${s.id});" style="font-size: 11px; font-weight: 600; padding: 3px 8px;">Exam Admit Card</button>
            <button class="btn btn-outline btn-sm" onclick="closeModal(); openStudentMarksheet(${s.id});" style="font-size: 11px; font-weight: 600; padding: 3px 8px;">Marksheet</button>
            <button class="btn btn-secondary btn-sm" onclick="closeModal(); openStudentIDCardModal(${s.id});" style="font-size: 11px; font-weight: 600; padding: 3px 8px;">ID Card</button>
            <button class="btn ${s.due > 0 ? 'btn-warning' : 'btn-success'} btn-sm" onclick="closeModal(); openStudentFeeQuickModal(${s.id});" style="font-size: 11px; font-weight: 600; padding: 3px 8px;">Fee (${s.due > 0 ? rs(s.due) : 'Clear'})</button>
            <button class="btn btn-outline btn-sm" onclick="closeModal(); openStudentAttendanceHistory(${s.id});" style="font-size: 11px; font-weight: 600; padding: 3px 8px;">Attendance History</button>
          </div>
        </div>

        <div class="nav-tabs" id="profileTabs">
          <button class="tab-btn active" data-tab="tabBio">General Bio & Details</button>
          <button class="tab-btn" data-tab="tabAcademic">4-Evaluation Progress</button>
          <button class="tab-btn" data-tab="tabFees">Fee Ledger (${studentPays.length})</button>
          <button class="tab-btn" data-tab="tabCerts">Certificates</button>
        </div>

        <div id="tabBio" class="tab-pane active">
          <div style="display: flex; gap: 24px; flex-wrap: wrap;">
            <div>
              ${studentAvatarHtml(s, 110, 130)}
              <div style="margin-top: 10px;">
                <label class="btn btn-secondary btn-sm" style="width: 100%; cursor: pointer;">
                  Upload Photo
                  <input type="file" id="studentPhotoInput" accept="image/*" style="display: none;">
                </label>
              </div>
            </div>

            <div style="flex: 1; min-width: 250px;">
              <form id="editStudentBioForm">
                <div class="form-grid-2">
                  <div class="form-group">
                    <label class="form-label">Full Name</label>
                    <input type="text" class="form-control" id="pName" value="${esc(s.name)}">
                  </div>
                  <div class="form-group">
                    <label class="form-label">Admission Number</label>
                    <input type="text" class="form-control" id="pAdm" value="${esc(s.adm)}">
                  </div>
                </div>

                <div class="form-grid-3">
                  <div class="form-group">
                    <label class="form-label">Class</label>
                    <select class="form-select" id="pClass">
                      ${CLS.map(c => `<option value="${c}" ${c === s.cls ? "selected" : ""}>Class ${rom(c)}</option>`).join("")}
                    </select>
                  </div>
                  <div class="form-group">
                    <label class="form-label">Roll Number</label>
                    <input type="number" class="form-control" id="pRoll" value="${s.roll}">
                  </div>
                  <div class="form-group">
                    <label class="form-label">Gender</label>
                    <select class="form-select" id="pGender">
                      <option value="Male" ${s.gender === "Male" ? "selected" : ""}>Male</option>
                      <option value="Female" ${s.gender === "Female" ? "selected" : ""}>Female</option>
                    </select>
                  </div>
                </div>

                <div class="form-grid-2">
                  <div class="form-group">
                    <label class="form-label">Father / Guardian Name</label>
                    <input type="text" class="form-control" id="pFather" value="${esc(s.father || s.guardian || '')}">
                  </div>
                  <div class="form-group">
                    <label class="form-label">Mother's Name</label>
                    <input type="text" class="form-control" id="pMother" value="${esc(s.mother || '')}">
                  </div>
                </div>

                <div class="form-grid-3">
                  <div class="form-group">
                    <label class="form-label">Date of Birth</label>
                    <input type="date" class="form-control" id="pDob" value="${s.dob || ''}">
                  </div>
                  <div class="form-group">
                    <label class="form-label">Blood Group</label>
                    <input type="text" class="form-control" id="pBg" value="${esc(s.bg || '')}">
                  </div>
                  <div class="form-group">
                    <label class="form-label">Contact Phone</label>
                    <input type="text" class="form-control" id="pPhone" value="${esc(s.phone || '')}">
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label">Residential Address</label>
                  <input type="text" class="form-control" id="pAddr" value="${esc(s.addr || SCHOOL_FULL_ADDR)}">
                </div>

                <div style="text-align: right;">
                  <button type="button" class="btn btn-primary" onclick="saveStudentProfileChanges(${s.id})">Save Changes</button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <div id="tabAcademic" class="tab-pane" style="display: none;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
            <div>
              <b>4-Evaluation Performance Summary</b>
              <div style="font-size: 0.8rem; color: #8898aa;">${evRes.rows.length} Subjects &middot; Maximum Marks ${evRes.totalFm > 0 ? evRes.totalFm : (evRes.schemeFm || 1075)}</div>
            </div>
            <button class="btn btn-primary btn-sm" onclick="openStudentMarksheet(${s.id})">Print Official Marksheet</button>
          </div>

          <table class="argon-table">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Ev I</th>
                <th>Ev II</th>
                <th>Ev III</th>
                <th>Ev IV</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${evRes.rows.map(r => `
                <tr>
                  <td><b>${r.s}</b></td>
                  <td>${r.vals[0] !== undefined && r.vals[0] !== '' ? r.vals[0] + " / " + r.F[0] : "-"}</td>
                  <td>${r.vals[1] !== undefined && r.vals[1] !== '' ? r.vals[1] + " / " + r.F[1] : "-"}</td>
                  <td>${r.vals[2] !== undefined && r.vals[2] !== '' ? r.vals[2] + " / " + r.F[2] : "-"}</td>
                  <td>${r.vals[3] !== undefined && r.vals[3] !== '' ? r.vals[3] + " / " + r.F[3] : "-"}</td>
                  <td><b>${r.rowFm > 0 ? r.rowMo + " / " + r.rowFm : "-"}</b></td>
                </tr>
              `).join("")}
            </tbody>
          </table>

          <div style="display: flex; justify-content: space-between; background: var(--bg-subtle-panel, #f6f9fc); padding: 12px; border-radius: 6px; margin-top: 14px; font-size: 0.85rem; flex-wrap: wrap; gap: 10px;">
            <span>Evaluations Entered: <b>${evRes.totalCount} of ${evRes.slotCount || 28}</b></span>
            <span>Marks Obtained: <b>${evRes.totalMo}</b> / <b>${evRes.totalFm}</b></span>
            <span>Percentage: <b>${evRes.pct !== null ? evRes.pct.toFixed(2) + "%" : "-"}</b></span>
            <span>Result: <span class="badge ${evRes.isPassed ? 'badge-success' : (evRes.resultLabel === 'FAIL' ? 'badge-danger' : 'badge-secondary')}">${esc(evRes.resultLabel || 'PENDING')}</span></span>
          </div>
        </div>

        <div id="tabFees" class="tab-pane" style="display: none;">
          <div style="display: flex; gap: 14px; margin-bottom: 16px;">
            <div class="stat-card" style="flex: 1; padding: 12px;">
              <div>
                <small style="color: #8898aa;">TOTAL PAID</small>
                <div style="font-size: 1.2rem; font-weight: 700; color: var(--success);">${rs(totalPaid)}</div>
              </div>
            </div>
            <div class="stat-card" style="flex: 1; padding: 12px;">
              <div>
                <small style="color: #8898aa;">OUTSTANDING DUES</small>
                <div style="font-size: 1.2rem; font-weight: 700; color: ${s.due > 0 ? 'var(--danger)' : 'var(--success)'};">${rs(s.due)}</div>
              </div>
            </div>
          </div>

          <table class="argon-table">
            <thead>
              <tr>
                <th>Receipt #</th>
                <th>Date</th>
                <th>Mode</th>
                <th>Ref</th>
                <th>Amount</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${studentPays.length ? studentPays.map(p => `
                <tr>
                  <td><b>#${p.no}</b></td>
                  <td>${p.date}</td>
                  <td><span class="badge badge-info">${p.mode}</span></td>
                  <td>${esc(p.ref || '-')}</td>
                  <td><b style="color: var(--success);">${rs(p.amt)}</b></td>
                  <td><button class="btn btn-secondary btn-sm" onclick="viewReceiptModal(${p.no})">Print</button></td>
                </tr>
              `).join("") : `
                <tr><td colspan="6" style="text-align:center; color:#8898aa;">No payments recorded for this student.</td></tr>
              `}
            </tbody>
          </table>
        </div>

        <div id="tabCerts" class="tab-pane" style="display: none;">
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px;">
            <div class="card" style="padding: 16px; border: 1px solid var(--border-subtle);">
              <h4 style="margin-bottom: 8px;">Bonafide Certificate</h4>
              <p style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 12px;">Official bonafide student letter with optional purpose for scholarship, bank, or passport use.</p>
              <button class="btn btn-primary btn-sm" onclick="openBonafideCertificateModal(${s.id})">Preview &amp; Print Bonafide</button>
            </div>

            <div class="card" style="padding: 16px; border: 1px solid var(--border-subtle);">
              <h4 style="margin-bottom: 8px;">Character Certificate</h4>
              <p style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 12px;">Certifies period of study, good moral conduct, and discipline record with official seal.</p>
              <button class="btn btn-info btn-sm" onclick="openCharacterCertificateModal(${s.id})">Preview &amp; Print Character</button>
            </div>

            <div class="card" style="padding: 16px; border: 1px solid var(--border-subtle);">
              <h4 style="margin-bottom: 8px;">Transfer Certificate (TC)</h4>
              <p style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 12px;">Official student withdrawal / migration certificate with dues &amp; promotion status.</p>
              <button class="btn btn-warning btn-sm" onclick="openTransferCertificateModal(${s.id})">Preview &amp; Print TC</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `);

  // Tab switching logic
  $$("#profileTabs .tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      $$("#profileTabs .tab-btn").forEach(b => b.classList.remove("active"));
      $$(".tab-pane").forEach(p => p.style.display = "none");
      btn.classList.add("active");
      const targetPane = $("#" + btn.dataset.tab);
      if (targetPane) targetPane.style.display = "block";
    });
  });

  // Photo upload handler
  const photoInput = $("#studentPhotoInput");
  if (photoInput) {
    photoInput.addEventListener("change", e => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = evt => {
          s.photo = evt.target.result;
          saveState();
          openStudent360(s.id);
        };
        reader.readAsDataURL(file);
      }
    });
  }
}

// Save Student Profile Changes
function saveStudentProfileChanges(id) {
  if (typeof guardActionPerm === "function" && !guardActionPerm("edit", "update student profile", "stu")) return;
  const s = S.stu.find(x => x.id === id);
  if (!s) return;
  s.name = ($("#pName").value || s.name).trim().toUpperCase();
  s.adm = ($("#pAdm").value || s.adm).trim();
  s.cls = $("#pClass").value;
  s.roll = parseInt($("#pRoll").value, 10) || s.roll;
  s.gender = $("#pGender").value;
  s.father = ($("#pFather").value || "").trim().toUpperCase();
  s.mother = ($("#pMother").value || "").trim().toUpperCase();
  s.dob = $("#pDob").value;
  s.bg = ($("#pBg").value || "").trim().toUpperCase();
  s.phone = ($("#pPhone").value || "").trim();
  s.addr = ($("#pAddr").value || "").trim();

  saveState();
  if (typeof provisionStudentLoginAccount === "function") {
    provisionStudentLoginAccount(s);
  }
  logAction("Updated student profile for " + s.name);
  showToast("&#10003; Profile updated for " + s.name, "success");
  closeModal();
  if (currentRole === "Student" || currentRole === "Parent") {
    renderStudentLearning();
  } else {
    renderStudents();
  }
}

// Add Student Modal

// ==========================================
// MODULE 15: IEP (SPECIAL EDUCATION)
// ==========================================
function renderIEP() {
  const student = S.stu.find(x => x.id === activeStudentId) || S.stu[0];
  const iepRec = (S.iep || []).find(x => x.sid === student.id) || (S.iep || [])[0];

  $("#headerBanner").innerHTML = `
    <div class="banner-top">
      <div>
        <h1 class="banner-title">Individual Education Plans (IEP)</h1>
        <p class="banner-sub">Special educational intervention tracking, accommodations, measurable goals, and review milestones</p>
      </div>
    </div>
  `;
  $("#statCards").innerHTML = "";

  $("#pageContent").innerHTML = `
    <div class="card" style="margin-bottom: 24px;">
      <div class="card-header">
        <div class="toolbar-filters">
          <select class="form-select" id="iepStudentSelect" style="width: auto;">
            ${S.stu.map(s => `<option value="${s.id}" ${s.id === (iepRec ? iepRec.sid : activeStudentId) ? "selected" : ""}>${esc(s.name)} (Class ${rom(s.cls)})</option>`).join("")}
          </select>
        </div>
        ${iepRec ? `
          <button class="btn btn-primary btn-sm" onclick="printElementHtml(buildIepDocHtml(S.stu.find(x=>x.id===${iepRec.sid}), S.iep.find(x=>x.sid===${iepRec.sid})), 'IEP - ' + '${esc(student.name)}')">
            Print Official IEP Document
          </button>
        ` : ""}
      </div>

      <div class="card-body">
        ${iepRec ? `
          <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; background: #f6f9fc; padding: 14px; border-radius: 8px; margin-bottom: 20px;">
            <div><small style="color: #8898aa;">STATUS</small><div><span class="badge badge-success">${iepRec.status}</span></div></div>
            <div><small style="color: #8898aa;">CASE TEACHER</small><div><b>${esc(iepRec.teacher || 'Ritu Das')}</b></div></div>
            <div><small style="color: #8898aa;">LAST REVIEW</small><div>${iepRec.review || today()}</div></div>
            <div><small style="color: #8898aa;">NEXT REVIEW</small><div><b>${iepRec.next || '2026-11-30'}</b></div></div>
          </div>

          <div style="line-height: 1.8; font-size: 0.88rem; margin-bottom: 20px;">
            <p><b>Identified Strengths:</b> ${esc(iepRec.strengths)}</p>
            <p><b>Learning Needs:</b> ${esc(iepRec.needs)}</p>
            <p><b>Baseline Assessment:</b> ${esc(iepRec.baseline)}</p>
            <p><b>Interventions & Strategies:</b> ${esc(iepRec.strat)}</p>
            <p><b>Classroom Accommodations:</b> ${esc(iepRec.acc)}</p>
          </div>

          <h4 style="margin-bottom: 10px;">Measurable Educational Goals</h4>
          <table class="argon-table">
            <thead>
              <tr>
                <th>Goal Statement</th>
                <th>Baseline</th>
                <th>Target</th>
                <th>Progress %</th>
                <th>Status</th>
                <th>Target Date</th>
              </tr>
            </thead>
            <tbody>
              ${(iepRec.goals || []).map(g => `
                <tr>
                  <td><b>${esc(g.t)}</b></td>
                  <td>${esc(g.b)}</td>
                  <td>${esc(g.g)}</td>
                  <td><b>${g.p}%</b></td>
                  <td><span class="badge ${g.s === 'Achieved' ? 'badge-success' : 'badge-warning'}">${g.s}</span></td>
                  <td>${g.d}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        ` : `
          <div class="empty-state">No active IEP recorded for this student.</div>
        `}
      </div>
    </div>
  `;

  $("#iepStudentSelect").addEventListener("change", e => {
    activeStudentId = parseInt(e.target.value, 10);
    renderIEP();
  });
}

function buildIepDocHtml(student, p) {
  if (!student || !p) return "";
  return `
    <div class="pg" style="width: 195mm; min-height: 270mm; background: #fff; padding: 18mm; margin: 0 auto; box-shadow: 0 0 10px rgba(0,0,0,0.1); font-family: 'Inter', Arial, sans-serif;">
      <div style="text-align: center; margin-bottom: 14px;">
        <img src="${LOGO}" style="width: 50px; height: 50px; border-radius: 50%;" alt="IES">
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 20px; margin: 4px 0 2px;">${SCHOOL_NAME}</h2>
        <div style="font-size: 13px; font-weight: 700; letter-spacing: 1px;">INDIVIDUAL EDUCATION PLAN (IEP)</div>
      </div>
      <hr style="border: 0; border-top: 1.5px solid #222; margin: 10px 0 16px;">

      <p style="font-size: 13px; line-height: 1.7;">
        <b>Student:</b> ${esc(student.name)} (${esc(student.adm)}) &middot; · <b>Class:</b> ${rom(student.cls)} &middot; · <b>Session:</b> ${AY}<br>
        <b>Plan Status:</b> ${p.status} &middot; · <b>Case Teacher:</b> ${esc(p.teacher)} &middot; · <b>Next Review:</b> ${p.next}
      </p>

      <div style="font-size: 12.5px; line-height: 1.7; margin-top: 14px;">
        <p><b>Strengths:</b> ${esc(p.strengths)}</p>
        <p><b>Identified Learning Needs:</b> ${esc(p.needs)}</p>
        <p><b>Baseline:</b> ${esc(p.baseline)}</p>
        <p><b>Strategies & Accommodations:</b> ${esc(p.strat)} &middot; · ${esc(p.acc)}</p>
      </div>

      <h4 style="margin: 16px 0 8px; font-size: 13px;">Measurable Goals & Objectives</h4>
      <table class="ms-table" style="font-size: 11px;">
        <thead>
          <tr>
            <th>Goal</th><th>Baseline</th><th>Target</th><th>Progress</th><th>Status</th><th>Target Date</th>
          </tr>
        </thead>
        <tbody>
          ${(p.goals || []).map(g => `
            <tr>
              <td style="text-align: left;">${esc(g.t)}</td>
              <td>${esc(g.b)}</td>
              <td>${esc(g.g)}</td>
              <td>${g.p}%</td>
              <td>${g.s}</td>
              <td>${g.d}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <div style="display: flex; justify-content: space-between; margin-top: 70px; font-size: 12px;">
        <span style="border-top: 1px solid #000; padding-top: 4px; width: 140px; text-align: center;">Case Teacher</span>
        <span style="border-top: 1px solid #000; padding-top: 4px; width: 140px; text-align: center;">Parent / Guardian</span>
        <span style="border-top: 1px solid #000; padding-top: 4px; width: 140px; text-align: center;">Head Master</span>
      </div>
    </div>
  `;
}


// ==========================================
// MODULE 16: PARENT / STUDENT PORTAL ("MY CHILD")
// ==========================================
function renderParentPortal() {
  const currentKid = S.stu.find(s => s.id === activeStudentId) || S.stu[0];
  const evRes = currentKid ? getStudentEvalResult(currentKid.id) : null;

  // Attendance metrics
  const attEntries = Object.entries(S.att || {}).filter(([key, rec]) => key.endsWith("|" + currentKid.cls) && rec[currentKid.id]);
  const presentDays = attEntries.filter(([k, rec]) => rec[currentKid.id] === "P").length;
  const attPct = attEntries.length > 0 ? Math.round((presentDays / attEntries.length) * 100) : 100;

  // Payments for this child
  const kidPays = (S.pays || []).filter(p => p.id === currentKid.id);

  $("#headerBanner").innerHTML = `
    <div class="banner-top">
      <div>
        <h1 class="banner-title">Parent & Student Portal &middot; · My Child</h1>
        <p class="banner-sub">Dedicated family view for attendance tracking, homework, fee dues, and published report cards</p>
      </div>
      <div class="banner-actions">
        ${currentKid ? `
          <button class="btn btn-white btn-sm" onclick="openStudentMarksheet(${currentKid.id})">View Full Marksheet</button>
          <button class="btn btn-primary btn-sm" onclick="openStudentIDCardModal(${currentKid.id})">View ID Card</button>
        ` : ""}
      </div>
    </div>
  `;
  $("#statCards").innerHTML = "";

  $("#pageContent").innerHTML = `
    <div class="card" style="margin-bottom: 24px;">
      <div class="card-header">
        <div class="toolbar-filters">
          <label style="font-weight: 700; font-size: 0.85rem; margin-right: 6px;">Select Child:</label>
          <select class="form-select" id="portalChildSelect" style="width: auto;">
            ${S.stu.map(s => `<option value="${s.id}" ${s.id === currentKid.id ? "selected" : ""}>${esc(s.name)} (Class ${rom(s.cls)}, Roll ${s.roll})</option>`).join("")}
          </select>
        </div>
      </div>
      <div class="card-body">
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 24px;">
          <div class="stat-card" style="padding: 14px;">
            <div>
              <div class="stat-title">Attendance Rate</div>
              <div class="stat-value" style="color: var(--success);">${attPct}%</div>
              <small style="color: #8898aa;">${presentDays} Days Present</small>
            </div>
          </div>
          <div class="stat-card" style="padding: 14px;">
            <div>
              <div class="stat-title">Fee Status</div>
              <div class="stat-value" style="color: ${currentKid.due > 0 ? 'var(--danger)' : 'var(--success)'};">${currentKid.due > 0 ? rs(currentKid.due) : 'Clear'}</div>
              <small style="color: #8898aa;">${kidPays.length} Receipts Paid</small>
            </div>
          </div>
          <div class="stat-card" style="padding: 14px;">
            <div>
              <div class="stat-title">Exam Grade</div>
              <div class="stat-value" style="color: var(--primary);">${evRes.grade}</div>
              <small style="color: #8898aa;">${evRes.pct !== null ? evRes.pct.toFixed(1) + "% (" + evRes.gradeRemark + ")" : "Pending"}</small>
            </div>
          </div>
        </div>

        <div class="grid-1-1">
          <!-- Class Homework -->
          <div>
            <h4 style="margin-bottom: 10px;">Assigned Homework for Class ${rom(currentKid.cls)}</h4>
            ${(S.hw || []).filter(h => h.c === currentKid.cls).map(h => `
              <div style="border: 1px solid var(--border); padding: 12px; border-radius: 6px; margin-bottom: 8px; background: #fafbfd;">
                <b>${h.s}</b> <small style="color: #8898aa;">Due: ${h.due}</small><br>
                <span style="font-size: 0.85rem; color: #525f7f;">${esc(h.t)}</span>
              </div>
            `).join("") || '<div class="empty-state">No homework currently assigned.</div>'}
          </div>

          <!-- Fee Receipts -->
          <div>
            <h4 style="margin-bottom: 10px;">Payment Receipts</h4>
            ${kidPays.map(p => `
              <div style="border: 1px solid var(--border); padding: 12px; border-radius: 6px; margin-bottom: 8px; background: #fafbfd; display: flex; justify-content: space-between; align-items: center;">
                <div>
                  <b>Receipt #${p.no}</b> &middot; · ${p.date}<br>
                  <span style="font-size: 0.85rem; color: var(--success); font-weight: 700;">${rs(p.amt)}</span>
                </div>
                <button class="btn btn-secondary btn-sm" onclick="viewReceiptModal(${p.no})">View Receipt</button>
              </div>
            `).join("") || '<div class="empty-state">No payment receipts found.</div>'}
          </div>
        </div>
      </div>
    </div>
  `;

  $("#portalChildSelect").addEventListener("change", e => {
    activeStudentId = parseInt(e.target.value, 10);
    renderParentPortal();
  });
}
