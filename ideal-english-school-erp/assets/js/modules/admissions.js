function renderAdmissions() {
  const currentQ = (globalSearchQuery || "").toLowerCase().trim();
  const newStudents = core_getNewStudents();
  
  const filtered = newStudents.filter(s => {
    const matchQ = !currentQ ||
      s.name.toLowerCase().includes(currentQ) ||
      String(s.roll).includes(currentQ) ||
      s.adm.toLowerCase().includes(currentQ) ||
      (s.father && s.father.toLowerCase().includes(currentQ)) ||
      (s.phone && s.phone.includes(currentQ));
    const matchCls = core_activeNewAdmClass === "all" || s.cls === core_activeNewAdmClass;
    return matchQ && matchCls;
  });

  const boysCount = newStudents.filter(s => s.gender === "Male").length;
  const girlsCount = newStudents.filter(s => s.gender === "Female").length;
  const totalAdmFee = newStudents.reduce((acc, s) => {
    const pays = (S.pays || []).filter(p => p.studentId === s.id && p.type === "Admission Fee");
    return acc + (pays.reduce((pa, p) => pa + (p.amt || 0), 0) || 1500);
  }, 0);

  const regClosed = Boolean(S.superadmin && S.superadmin.globalSettings && S.superadmin.globalSettings.registrationOpen === false);
  const canOverrideReg = ["SuperAdmin", "Admin"].includes(currentRole);

  $("#headerBanner").innerHTML = `
    <div class="banner-top">
      <div>
        <h1 class="banner-title">Admissions &amp; Enrollment Hub</h1>
        <p class="banner-sub">Academic Session ${AY} &middot; New Student Intake, Blank Forms &amp; Official Enrollment Register</p>
      </div>
      <div class="banner-actions">
        ${(!regClosed || canOverrideReg) ? `
          <button class="btn btn-primary btn-sm" onclick="openAddStudentModal()">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Admit New Student (+)
          </button>
        ` : `
          <span class="badge badge-danger" style="padding:7px 12px; font-size:12px;">Registrations Closed by Super Admin</span>
        `}
        <button class="btn btn-white btn-sm" onclick="printBlankAdmissionForm()">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9V2h12v7"></path><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
          Blank Admission Form
        </button>
      </div>
    </div>
  `;

  $("#statCards").innerHTML = "";

  $("#pageContent").innerHTML = `
    ${regClosed ? `
      <div style="background: rgba(245, 54, 92, 0.12); border: 1px solid rgba(245, 54, 92, 0.35); border-left: 4px solid var(--danger); border-radius: 10px; padding: 12px 16px; margin-bottom: 16px; color: var(--text-main); font-size: 13px;">
        <b>&#128274; Admissions Closed:</b> Super Admin has disabled new student registrations (<code>registrationOpen = false</code>).${canOverrideReg ? " Admin/SuperAdmin override allows direct enrollment if required." : ""}
      </div>
    ` : ""}
    <!-- Top Stat Row for New Admissions -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; margin-bottom: 20px;">
      <div class="stat-card-coreui purple" style="min-height: 100px; padding: 14px 18px;">
        <div style="font-size: 11px; text-transform: uppercase; font-weight: 700; opacity: 0.85;">Total New Admissions</div>
        <div style="font-size: 26px; font-weight: 800; margin-top: 4px;">${newStudents.length}</div>
        <div style="font-size: 11px; opacity: 0.85; margin-top: 2px;">Session ${AY} Intake</div>
      </div>
      <div class="stat-card-coreui blue" style="min-height: 100px; padding: 14px 18px;">
        <div style="font-size: 11px; text-transform: uppercase; font-weight: 700; opacity: 0.85;">Gender Breakdown</div>
        <div style="font-size: 22px; font-weight: 800; margin-top: 4px;">${boysCount} Boys &middot; ${girlsCount} Girls</div>
        <div style="font-size: 11px; opacity: 0.85; margin-top: 2px;">Balanced enrollment</div>
      </div>
      <div class="stat-card-coreui yellow" style="min-height: 100px; padding: 14px 18px;">
        <div style="font-size: 11px; text-transform: uppercase; font-weight: 700; opacity: 0.85;">Admission Fee Realized</div>
        <div style="font-size: 26px; font-weight: 800; margin-top: 4px;">${rs(totalAdmFee)}</div>
        <div style="font-size: 11px; opacity: 0.85; margin-top: 2px;">Collected during intake</div>
      </div>
      <div class="stat-card-coreui coral" style="min-height: 100px; padding: 14px 18px;">
        <div style="font-size: 11px; text-transform: uppercase; font-weight: 700; opacity: 0.85;">Available Class Seats</div>
        <div style="font-size: 26px; font-weight: 800; margin-top: 4px;">${CLASSES.length * 40 - S.stu.length}</div>
        <div style="font-size: 11px; opacity: 0.85; margin-top: 2px;">Cap across all classes</div>
      </div>
    </div>

    <!-- Main Card: List of the New Admissions (with download option pdf and excel) -->
    <div class="card">
      <div class="card-header" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
        <div>
          <div class="card-title">List of the New Admissions (Session ${AY})</div>
          <div class="card-subtitle">Showing ${filtered.length} newly admitted student records with complete administrative details</div>
        </div>
        <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
          <select class="form-control" style="font-size:12px; padding:6px 10px; width:150px;" onchange="core_setNewAdmClassFilter(this.value)">
            <option value="all" ${core_activeNewAdmClass === 'all' ? 'selected' : ''}>All Classes</option>
            ${CLASSES.map(c => `<option value="${c}" ${core_activeNewAdmClass === c ? 'selected' : ''}>Class ${rom(c)}</option>`).join('')}
          </select>
          <input type="text" class="form-control" placeholder="Search new admissions..." value="${esc(globalSearchQuery)}" oninput="globalSearchQuery=this.value; renderAdmissions();" style="width: 200px; font-size: 12px; padding: 6px 12px;">
          <button class="btn btn-secondary btn-sm" onclick="core_downloadNewAdmissionsPdf('${core_activeNewAdmClass}')" title="Download PDF with all information">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
            Download PDF
          </button>
          <button class="btn btn-primary btn-sm" onclick="core_downloadNewAdmissionsExcel('${core_activeNewAdmClass}')" title="Download Excel with all information">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Download Excel
          </button>
        </div>
      </div>
      <div class="table-responsive">
        <table class="argon-table">
          <thead>
            <tr>
              <th>Adm No</th>
              <th>Student Name</th>
              <th>Class</th>
              <th>Roll</th>
              <th>Gender</th>
              <th>Father / Guardian</th>
              <th>Phone</th>
              <th>Admitted On</th>
              <th>Adm Fee</th>
              <th style="text-align:right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.map(s => `
              <tr>
                <td><b>${esc(s.adm)}</b></td>
                <td>
                  <div style="display:flex; align-items:center; gap:8px;">
                    <div style="width:28px; height:28px; border-radius:50%; background:var(--bg-card-hover); color:var(--info); font-size:11px; font-weight:700; display:flex; align-items:center; justify-content:center;">
                      ${s.name.split(" ").map(w=>w[0]).slice(0,2).join("")}
                    </div>
                    <div>
                      <div style="font-weight:600; color: var(--text-main);">${esc(s.name)}</div>
                      <small style="color:var(--text-muted);">${esc(s.sec || 'A')}</small>
                    </div>
                  </div>
                </td>
                <td><span class="badge badge-secondary">Class ${rom(s.cls)}</span></td>
                <td><b>${esc(s.roll)}</b></td>
                <td>${esc(s.gender || 'N/A')}</td>
                <td>${esc(s.father || 'N/A')}</td>
                <td>${esc(s.phone || 'N/A')}</td>
                <td>${esc(s.admDate || '2026-03-01')}</td>
                <td><span class="badge badge-success">&#10003; Paid</span></td>
                <td style="text-align:right;">
                  <button class="btn btn-secondary btn-xs" onclick="openStudent360(${s.id})" title="View Profile">Profile</button>
                  <button class="btn btn-primary btn-xs" onclick="navigateTo('fee')" title="Fee Records">Fee</button>
                </td>
              </tr>
            `).join('')}
            ${filtered.length === 0 ? `<tr><td colspan="10" style="text-align:center; color:var(--text-muted); padding:24px;">No new admissions match filter.</td></tr>` : ''}
          </tbody>
        </table>
      </div>
    </div>
  `;
}


function quickAdmitCandidate(name, cls, father, phone) {
  const regClosed = Boolean(S.superadmin && S.superadmin.globalSettings && S.superadmin.globalSettings.registrationOpen === false);
  if (regClosed && !["SuperAdmin", "Admin"].includes(currentRole)) {
    showToast("New student admissions are currently closed by Super Admin.", "warning");
    return;
  }
  if (typeof guardActionPerm === "function" && !guardActionPerm("create", "admit new students", "adm")) return;
  openAddStudentModal();
  setTimeout(() => {
    const nameInp = $("#stuName");
    const clsInp = $("#stuCls");
    const fatherInp = $("#stuFather");
    const phoneInp = $("#stuPhone");
    if (nameInp) nameInp.value = name;
    if (clsInp) clsInp.value = cls;
    if (fatherInp) fatherInp.value = father;
    if (phoneInp) phoneInp.value = phone;
  }, 100);
}

function viewAdmissionDetails(appId) {
  const item = (window.ADM_INQUIRIES || []).find(i => i.id === appId);
  if (!item) return;

  const modalHtml = `
    <div class="modal-overlay" onclick="if(event.target===this) this.remove()">
      <div class="modal-card">
        <div class="modal-header">
          <div class="modal-title">Application Dossier &middot; ${esc(item.id)}</div>
          <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">&times;</button>
        </div>
        <div class="modal-body">
          <div style="display: flex; gap: 16px; align-items: center; margin-bottom: 18px; padding-bottom: 14px; border-bottom: 1px solid var(--border-subtle);">
            <div style="width: 52px; height: 52px; border-radius: 50%; background: var(--stat-blue); color: #fff; font-size: 20px; font-weight: 700; display: flex; align-items: center; justify-content: center;">
              ${item.name[0]}
            </div>
            <div>
              <div style="font-size: 1.15rem; font-weight: 700; color: var(--text-main);">${esc(item.name)}</div>
              <div style="color: var(--text-muted); font-size: 0.85rem;">Applied for Class ${esc(item.cls)} &middot; Gender: ${esc(item.gender)}</div>
            </div>
          </div>

          <div class="form-grid-2" style="font-size: 0.88rem; line-height: 1.8;">
            <div>
              <div style="color: var(--text-muted);">Father / Guardian:</div>
              <div style="font-weight: 600; color: var(--text-main);">${esc(item.parent)}</div>
            </div>
            <div>
              <div style="color: var(--text-muted);">Mobile Phone:</div>
              <div style="font-weight: 600; color: var(--info);">${esc(item.phone)}</div>
            </div>
            <div>
              <div style="color: var(--text-muted);">Previous School:</div>
              <div style="font-weight: 600; color: var(--text-main);">${esc(item.prevSchool)}</div>
            </div>
            <div>
              <div style="color: var(--text-muted);">Last Academic Marks:</div>
              <div style="font-weight: 600; color: var(--text-main);">${esc(item.lastMarks)}</div>
            </div>
            <div>
              <div style="color: var(--text-muted);">Application Date:</div>
              <div style="font-weight: 600; color: var(--text-main);">${esc(item.date)}</div>
            </div>
            <div>
              <div style="color: var(--text-muted);">Current Status:</div>
              <div><span class="badge badge-success">${esc(item.status)}</span></div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary btn-sm" onclick="this.closest('.modal-overlay').remove()">Close</button>
          <button class="btn btn-primary btn-sm" onclick="this.closest('.modal-overlay').remove(); quickAdmitCandidate('${esc(item.name)}', '${esc(item.cls)}', '${esc(item.parent)}', '${esc(item.phone)}');">Proceed with Admission</button>
        </div>
      </div>
    </div>
  `;
  const container = $("#modalContainer");
  if (container) container.innerHTML = modalHtml;
}

function printBlankAdmissionForm() {
  const docHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>IES Admission Form - ${SCHOOL_NAME}</title>
      <style>
        body { font-family: 'Inter', sans-serif; padding: 25px; color: #000; }
        .hdr { text-align: center; border-bottom: 2px solid #000; padding-bottom: 12px; margin-bottom: 20px; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px; }
        .fld { border-bottom: 1px dotted #444; padding-bottom: 6px; margin-bottom: 14px; font-size: 13px; }
      </style>
    </head>
    <body>
      <div class="hdr">
        <h2 style="margin:0">${SCHOOL_NAME}</h2>
        <div style="font-size:12px;">${SCHOOL_FULL_ADDR}</div>
        <h3 style="margin-top:8px;">APPLICATION FOR ADMISSION &middot; SESSION ${AY}</h3>
      </div>
      <div class="grid">
        <div class="fld">Candidate Full Name: _________________________________</div>
        <div class="fld">Class Applied For: __________________ Section: _________</div>
        <div class="fld">Date of Birth: ____/____/________ Blood Group: _______</div>
        <div class="fld">Father's Full Name: _________________________________</div>
        <div class="fld">Mother's Full Name: _________________________________</div>
        <div class="fld">Mobile / WhatsApp No: _______________________________</div>
        <div class="fld">Residential Address: ________________________________</div>
        <div class="fld">Previous School Attended: ___________________________</div>
      </div>
      <div style="margin-top: 40px; display: flex; justify-content: space-between; font-size: 12px;">
        <div>________________________<br>Parent / Guardian Signature</div>
        <div>________________________<br>Headmaster / Principal Seal</div>
      </div>
    </body>
    </html>
  `;
  printFullDocumentHtml(docHtml);
}



// ==========================================
// ADMIT NEW STUDENT - STEPPED ENROLMENT PIPELINE
// Step 1: Student Detail (Bio, Images: Student Photo, Aadhaar, Birth Certificate)
// Step 2: Fee Structure (Self-Funded with Official Fee Table & Slip vs Under Right to Education (RTE) Act)
// ==========================================
const OFFICIAL_IES_FEE_SHEET_IMG = "data:image/jpeg;base64,' + $b64 + @'";

// Official 2026-27 Fee Schedule by Class
const IES_DETAILED_FEE_SCHEDULE = {
  items: [
    "1. Tuition Fee (Monthly)",
    "2. Admission Fee",
    "3. Development Fee",
    "4. Re-admission Fee",
    "5. Examination Fee (Annual)",
    "6. Game & Sports Fee",
    "7. Cultural Fee",
    "8. Electricity / Generator",
    "9. Report Card & Diary",
    "10. School ID & Badge",
    "11. Tuition / Lab Cess",
    "12. Miscellaneous",
    "13. Total Annual Cost"
  ],
  classes: {
    "Nursery": [350, 2000, 700, 500, 600, 150, 150, 150, 100, 100, 100, 400, 4800],
    "LKG":     [350, 2000, 700, 500, 600, 150, 150, 150, 100, 100, 100, 400, 4800],
    "UKG":     [350, 2000, 700, 500, 600, 150, 150, 150, 100, 100, 100, 400, 4800],
    "1":       [450, 2200, 800, 600, 650, 200, 200, 180, 120, 100, 100, 450, 6050],
    "2":       [450, 2200, 800, 600, 650, 200, 200, 180, 120, 100, 100, 450, 6050],
    "3":       [450, 2200, 800, 600, 650, 200, 200, 180, 120, 100, 100, 450, 6050],
    "4":       [450, 2200, 800, 600, 650, 200, 200, 180, 120, 100, 100, 450, 6050],
    "5":       [450, 2200, 800, 600, 650, 200, 200, 180, 120, 100, 100, 450, 6050],
    "6":       [550, 2500, 900, 700, 700, 250, 250, 200, 150, 100, 120, 500, 7420],
    "7":       [550, 2500, 900, 700, 700, 250, 250, 200, 150, 100, 120, 500, 7420],
    "8":       [550, 2500, 900, 700, 700, 250, 250, 200, 150, 100, 120, 500, 7420],
    "9":       [700, 2800, 1000, 800, 800, 300, 300, 250, 180, 100, 150, 600, 8980],
    "10":      [700, 2800, 1000, 800, 800, 300, 300, 250, 180, 100, 150, 600, 8980]
  }
};

let currentAdmissionDraft = {};

function openAddStudentModal() {
  const regClosed = Boolean(S.superadmin && S.superadmin.globalSettings && S.superadmin.globalSettings.registrationOpen === false);
  if (regClosed && !["SuperAdmin", "Admin"].includes(currentRole)) {
    showToast("New student admissions are currently closed by Super Admin.", "warning");
    return;
  }
  if (typeof guardActionPerm === "function" && !guardActionPerm("create", "admit new students", "adm")) return;
  const nextAdm = "IES/2026/" + String(S.cfg.sno || (S.stu.length + 1)).padStart(4, "0");
  currentAdmissionDraft = {
    adm: nextAdm,
    admType: "New Admission",
    session: AY,
    cls: "1",
    roll: (S.stu.filter(x => x.cls === '1').length + 1),
    gender: "Male",
    dob: "2019-04-05",
    bg: "O+",
    addr: "Dholai Bazar, Cachar, Assam - 788114",
    photo: "",
    aadharImg: "",
    birthCertImg: "",
    fundingType: "self", // 'self' or 'rte'
    rteDetails: {
      appNo: "",
      category: "BPL / EWS Quota",
      certNo: "",
      annualIncome: "Rs. 48,000",
      govtVerification: "Verified & Approved by BEEO Cachar"
    }
  };

  renderAdmissionStep(1);
}

function renderAdmissionStep(stepNumber) {
  const d = currentAdmissionDraft;

  if (stepNumber === 1) {
    // Step 1: Student Detail & Document Uploads
    showModal(`
      <div class="modal-content modal-xl">
        <div class="modal-header" style="background:#212631; border-bottom:1px solid rgba(255,255,255,0.1);">
          <div>
            <div class="modal-title" style="font-size:18px; font-weight:800; color: var(--text-main); display:flex; align-items:center; gap:8px;">
              <span style="background:#321fdb; color:#fff; width:26px; height:26px; border-radius:50%; display:inline-flex; align-items:center; justify-content:center; font-size:13px;">1</span>
              Student Admission &middot; Student Details &amp; Documents
            </div>
            <small style="color:#8a93a2;">Step 1 of 2: Candidate biodata, family records, and mandatory verification documents</small>
          </div>
          <button class="modal-close" onclick="closeModal()">&times;</button>
        </div>

        <div class="modal-body" style="padding:22px; max-height:calc(85vh - 130px); overflow-y:auto;">
          <!-- Step Pipeline Indicator -->
          <div style="display:flex; align-items:center; justify-content:center; gap:16px; margin-bottom:22px;">
            <div style="display:flex; align-items:center; gap:8px; color:#39f3f0; font-weight:700; font-size:13px;">
              <div style="width:24px; height:24px; border-radius:50%; background:#39f3f0; color:#1c202b; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:12px;">1</div>
              <span>Student Details</span>
            </div>
            <div style="width:60px; height:2px; background: var(--border-light);"></div>
            <div style="display:flex; align-items:center; gap:8px; color:#8a93a2; font-weight:600; font-size:13px;">
              <div style="width:24px; height:24px; border-radius:50%; background:#282e3c; border:1px solid rgba(255,255,255,0.2); color:#8a93a2; display:flex; align-items:center; justify-content:center; font-size:12px;">2</div>
              <span>Fee Structure (Self / RTE)</span>
            </div>
          </div>

          <form id="step1StudentForm" onsubmit="handleStep1Submit(event)">
            <!-- Primary Identifiers -->
            <div style="background:#282e3c; border:1px solid rgba(255,255,255,0.08); border-radius:10px; padding:16px 18px; margin-bottom:18px;">
              <div style="font-size:12px; font-weight:700; text-transform:uppercase; color:#39f3f0; margin-bottom:12px; letter-spacing:0.5px;">1. Primary Enrollment Identifiers</div>
              <div class="form-grid-4">
                <div class="form-group">
                  <label class="form-label">Admission Number *</label>
                  <input type="text" class="form-control" id="admNumber" value="${esc(d.adm)}" required>
                </div>
                <div class="form-group">
                  <label class="form-label">Admission Type *</label>
                  <select class="form-select" id="admType">
                    <option value="New Admission" ${d.admType === 'New Admission' ? 'selected' : ''}>New Admission (Fresh Intake)</option>
                    <option value="Re-admission" ${d.admType === 'Re-admission' ? 'selected' : ''}>Re-admission (Session Renewal)</option>
                    <option value="Transfer In" ${d.admType === 'Transfer In' ? 'selected' : ''}>Transfer In (From other school)</option>
                    <option value="Right to Education (RTE)" ${d.admType === 'Right to Education (RTE)' ? 'selected' : ''}>Under RTE Act Quota (25%)</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Academic Session *</label>
                  <input type="text" class="form-control" id="admSession" value="${esc(d.session)}" readonly style="color:#f9b115; font-weight:700;">
                </div>
                <div class="form-group">
                  <label class="form-label">Class Allocated *</label>
                  <select class="form-select" id="admClass" onchange="updateRollAllocation(this.value)">
                    ${CLS.map(c => `<option value="${c}" ${c === d.cls ? 'selected' : ''}>Class ${rom(c)}</option>`).join("")}
                  </select>
                </div>
              </div>

              <div class="form-grid-4" style="margin-top:10px;">
                <div class="form-group" style="grid-column:span 2;">
                  <label class="form-label">Full Name of Student *</label>
                  <input type="text" class="form-control" id="admName" value="${esc(d.name || '')}" placeholder="e.g. SNEHASISH DEY" required style="font-weight:700; text-transform:uppercase;">
                </div>
                <div class="form-group">
                  <label class="form-label">Roll Number *</label>
                  <input type="number" class="form-control" id="admRoll" min="1" value="${d.roll}" required>
                </div>
                <div class="form-group">
                  <label class="form-label">Gender *</label>
                  <select class="form-select" id="admGender">
                    <option value="Male" ${d.gender === 'Male' ? 'selected' : ''}>Male</option>
                    <option value="Female" ${d.gender === 'Female' ? 'selected' : ''}>Female</option>
                    <option value="Other" ${d.gender === 'Other' ? 'selected' : ''}>Other</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- Parent & Contact Details -->
            <div style="background:#282e3c; border:1px solid rgba(255,255,255,0.08); border-radius:10px; padding:16px 18px; margin-bottom:18px;">
              <div style="font-size:12px; font-weight:700; text-transform:uppercase; color:#2eb85c; margin-bottom:12px; letter-spacing:0.5px;">2. Parentage &amp; Contact Records</div>
              <div class="form-grid-3">
                <div class="form-group">
                  <label class="form-label">Father / Guardian Name *</label>
                  <input type="text" class="form-control" id="admFather" value="${esc(d.father || '')}" placeholder="e.g. SUBODH DEY" required style="text-transform:uppercase;">
                </div>
                <div class="form-group">
                  <label class="form-label">Mother's Name *</label>
                  <input type="text" class="form-control" id="admMother" value="${esc(d.mother || '')}" placeholder="e.g. SANGITA DEY" required style="text-transform:uppercase;">
                </div>
                <div class="form-group">
                  <label class="form-label">Contact Phone Number *</label>
                  <input type="tel" class="form-control" id="admPhone" value="${esc(d.phone || '')}" placeholder="10-digit mobile number" required>
                </div>
              </div>

              <div class="form-grid-3" style="margin-top:10px;">
                <div class="form-group">
                  <label class="form-label">Date of Birth *</label>
                  <input type="date" class="form-control" id="admDob" value="${esc(d.dob)}" required>
                </div>
                <div class="form-group">
                  <label class="form-label">Blood Group *</label>
                  <select class="form-select" id="admBg">
                    <option value="O+" ${d.bg === 'O+' ? 'selected' : ''}>O+</option>
                    <option value="O-" ${d.bg === 'O-' ? 'selected' : ''}>O-</option>
                    <option value="A+" ${d.bg === 'A+' ? 'selected' : ''}>A+</option>
                    <option value="A-" ${d.bg === 'A-' ? 'selected' : ''}>A-</option>
                    <option value="B+" ${d.bg === 'B+' ? 'selected' : ''}>B+</option>
                    <option value="B-" ${d.bg === 'B-' ? 'selected' : ''}>B-</option>
                    <option value="AB+" ${d.bg === 'AB+' ? 'selected' : ''}>AB+</option>
                    <option value="AB-" ${d.bg === 'AB-' ? 'selected' : ''}>AB-</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Residential Address *</label>
                  <input type="text" class="form-control" id="admAddr" value="${esc(d.addr)}" required>
                </div>
              </div>

              <div class="form-group" style="margin-top:10px; margin-bottom:0;">
                <label class="form-label">Additional Detail / Remarks</label>
                <input type="text" class="form-control" id="admAdditional" value="${esc(d.additional || '')}" placeholder="e.g. Previous school, medical conditions, sibling in school...">
              </div>
            </div>

            <!-- Document Attachments (Student Image, Aadhaar Card Image, Birth Certificate Image) -->
            <div style="background:#282e3c; border:1px solid rgba(255,255,255,0.08); border-radius:10px; padding:16px 18px; margin-bottom:20px;">
              <div style="font-size:12px; font-weight:700; text-transform:uppercase; color:#f9b115; margin-bottom:12px; letter-spacing:0.5px;">
                3. Mandatory Verification Documents (Upload Images)
              </div>
              <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:16px;">
                <!-- Student Image -->
                <div style="background:#1c202b; border:1px dashed rgba(255,255,255,0.15); border-radius:8px; padding:14px; text-align:center;">
                  <div style="font-size:12px; font-weight:700; color: var(--text-main); margin-bottom:8px;">Student Image *</div>
                  <div id="previewStudentImg" style="width:84px; height:96px; border-radius:6px; background:#242a38; border:1px solid rgba(255,255,255,0.1); margin:0 auto 10px auto; display:flex; align-items:center; justify-content:center; overflow:hidden;">
                    ${d.photo ? `<img src="${d.photo}" style="width:100%; height:100%; object-fit:cover;">` : `<span style="font-size:28px;">&#128247;</span>`}
                  </div>
                  <label class="btn btn-secondary btn-sm" style="cursor:pointer; display:inline-block; font-size:11px;">
                    Choose Photo
                    <input type="file" accept="image/*" style="display:none;" onchange="previewDocUpload(this, 'photo', 'previewStudentImg')">
                  </label>
                  <div style="font-size:10px; color:#8a93a2; margin-top:4px;">Passport size portrait</div>
                </div>

                <!-- Aadhaar Card Image -->
                <div style="background:#1c202b; border:1px dashed rgba(255,255,255,0.15); border-radius:8px; padding:14px; text-align:center;">
                  <div style="font-size:12px; font-weight:700; color: var(--text-main); margin-bottom:8px;">Aadhaar Card Image</div>
                  <div id="previewAadharImg" style="width:84px; height:96px; border-radius:6px; background:#242a38; border:1px solid rgba(255,255,255,0.1); margin:0 auto 10px auto; display:flex; align-items:center; justify-content:center; overflow:hidden;">
                    ${d.aadharImg ? `<img src="${d.aadharImg}" style="width:100%; height:100%; object-fit:cover;">` : `<span style="font-size:28px;">&#129706;</span>`}
                  </div>
                  <label class="btn btn-secondary btn-sm" style="cursor:pointer; display:inline-block; font-size:11px;">
                    Upload Aadhaar
                    <input type="file" accept="image/*" style="display:none;" onchange="previewDocUpload(this, 'aadharImg', 'previewAadharImg')">
                  </label>
                  <div style="font-size:10px; color:#8a93a2; margin-top:4px;">UIDAI card front/back</div>
                </div>

                <!-- Birth Certificate Image -->
                <div style="background:#1c202b; border:1px dashed rgba(255,255,255,0.15); border-radius:8px; padding:14px; text-align:center;">
                  <div style="font-size:12px; font-weight:700; color: var(--text-main); margin-bottom:8px;">Birth Certificate Image</div>
                  <div id="previewBirthCertImg" style="width:84px; height:96px; border-radius:6px; background:#242a38; border:1px solid rgba(255,255,255,0.1); margin:0 auto 10px auto; display:flex; align-items:center; justify-content:center; overflow:hidden;">
                    ${d.birthCertImg ? `<img src="${d.birthCertImg}" style="width:100%; height:100%; object-fit:cover;">` : `<span style="font-size:28px;">&#128220;</span>`}
                  </div>
                  <label class="btn btn-secondary btn-sm" style="cursor:pointer; display:inline-block; font-size:11px;">
                    Upload Certificate
                    <input type="file" accept="image/*" style="display:none;" onchange="previewDocUpload(this, 'birthCertImg', 'previewBirthCertImg')">
                  </label>
                  <div style="font-size:10px; color:#8a93a2; margin-top:4px;">Municipal / Health dept</div>
                </div>
              </div>
            </div>

            <!-- Footer Controls -->
            <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid rgba(255,255,255,0.1); padding-top:16px;">
              <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
              <button type="submit" class="btn btn-primary" style="display:flex; align-items:center; gap:8px;">
                <span>Proceed to Fee Structure (Step 2)</span>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
              </button>
            </div>
          </form>
        </div>
      </div>
    `);
  } else if (stepNumber === 2) {
    // Step 2: Fee Structure Selection (Self-Funded vs Under RTE Act)
    const clsKey = d.cls || "1";
    const feeSum = getClassFeeSummary(clsKey, "admission");
    const monthlyTuition = feeSum.monthlyTuition;
    const admissionFee = feeSum.admissionFee;
    const annualTotal = feeSum.totalAnnualCost;

    showModal(`
      <div class="modal-content modal-xl">
        <div class="modal-header" style="background:#212631; border-bottom:1px solid rgba(255,255,255,0.1);">
          <div>
            <div class="modal-title" style="font-size:18px; font-weight:800; color: var(--text-main); display:flex; align-items:center; gap:8px;">
              <span style="background:#2eb85c; color:#fff; width:26px; height:26px; border-radius:50%; display:inline-flex; align-items:center; justify-content:center; font-size:13px;">2</span>
              Student Admission &middot; Fee Structure Allocation
            </div>
            <small style="color:#8a93a2;">Candidate: <b>${esc(d.name)}</b> &middot; Class ${rom(d.cls)} &middot; Roll #${d.roll} &middot; Session ${AY}</small>
          </div>
          <button class="modal-close" onclick="closeModal()">&times;</button>
        </div>

        <div class="modal-body" style="padding:22px; max-height:calc(85vh - 130px); overflow-y:auto;">
          <!-- Step Pipeline Indicator -->
          <div style="display:flex; align-items:center; justify-content:center; gap:16px; margin-bottom:20px;">
            <div style="display:flex; align-items:center; gap:8px; color:#2eb85c; font-weight:700; font-size:13px; cursor:pointer;" onclick="renderAdmissionStep(1)">
              <div style="width:24px; height:24px; border-radius:50%; background:#2eb85c; color:#fff; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:12px;">&#10003;</div>
              <span>Student Details</span>
            </div>
            <div style="width:60px; height:2px; background:#2eb85c;"></div>
            <div style="display:flex; align-items:center; gap:8px; color:#39f3f0; font-weight:700; font-size:13px;">
              <div style="width:24px; height:24px; border-radius:50%; background:#39f3f0; color:#1c202b; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:12px;">2</div>
              <span>Fee Structure (Self / RTE)</span>
            </div>
          </div>

          <!-- Fee Structure Mode Toggles -->
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:20px;">
            <!-- Option A: Self-Funded -->
            <div id="cardOptionSelf" onclick="selectFeeMode('self')" style="background:#282e3c; border:2px solid ${d.fundingType === 'self' ? '#321fdb' : 'rgba(255,255,255,0.1)'}; border-radius:10px; padding:16px; cursor:pointer; position:relative; transition:all 0.2s ease;">
              <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                <div>
                  <div style="font-size:15px; font-weight:800; color: var(--text-main);">Self-Funded Student</div>
                  <div style="font-size:11px; color:#8a93a2; margin-top:2px;">Standard school fee schedule payable by parent/guardian</div>
                </div>
                <input type="radio" name="feeFundingOption" value="self" ${d.fundingType === 'self' ? 'checked' : ''} style="transform:scale(1.3);">
              </div>
              <div style="display:flex; gap:12px; margin-top:14px;">
                <div style="background:#1c202b; padding:8px 12px; border-radius:6px; flex:1; text-align:center;">
                  <small style="color:#8a93a2; text-transform:uppercase; font-size:10px; display:block;">Monthly Tuition</small>
                  <b style="color:#39f3f0; font-size:15px;">Rs. ${monthlyTuition}</b>
                </div>
                <div style="background:#1c202b; padding:8px 12px; border-radius:6px; flex:1; text-align:center;">
                  <small style="color:#8a93a2; text-transform:uppercase; font-size:10px; display:block;">Admission Fee</small>
                  <b style="color:#f9b115; font-size:15px;">Rs. ${admissionFee}</b>
                </div>
                <div style="background:#1c202b; padding:8px 12px; border-radius:6px; flex:1; text-align:center;">
                  <small style="color:#8a93a2; text-transform:uppercase; font-size:10px; display:block;">Total Annual</small>
                  <b style="color:#2eb85c; font-size:15px;">Rs. ${annualTotal}</b>
                </div>
              </div>
            </div>

            <!-- Option B: RTE Quota -->
            <div id="cardOptionRTE" onclick="selectFeeMode('rte')" style="background:#282e3c; border:2px solid ${d.fundingType === 'rte' ? '#2eb85c' : 'rgba(255,255,255,0.1)'}; border-radius:10px; padding:16px; cursor:pointer; position:relative; transition:all 0.2s ease;">
              <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                <div>
                  <div style="font-size:15px; font-weight:800; color: var(--text-main); display:flex; align-items:center; gap:6px;">
                    <span>Under Right to Education (RTE) Act</span>
                    <span class="badge badge-success" style="font-size:10px;">Govt Subsidized</span>
                  </div>
                  <div style="font-size:11px; color:#8a93a2; margin-top:2px;">Section 12(1)(c) - 25% free seats for Economically Weaker Section (EWS)</div>
                </div>
                <input type="radio" name="feeFundingOption" value="rte" ${d.fundingType === 'rte' ? 'checked' : ''} style="transform:scale(1.3);">
              </div>
              <div style="display:flex; gap:12px; margin-top:14px;">
                <div style="background:#1c202b; padding:8px 12px; border-radius:6px; flex:1; text-align:center;">
                  <small style="color:#8a93a2; text-transform:uppercase; font-size:10px; display:block;">Monthly Due</small>
                  <b style="color:#2eb85c; font-size:15px;">Rs. 0 (Free)</b>
                </div>
                <div style="background:#1c202b; padding:8px 12px; border-radius:6px; flex:1; text-align:center;">
                  <small style="color:#8a93a2; text-transform:uppercase; font-size:10px; display:block;">Admission Due</small>
                  <b style="color:#2eb85c; font-size:15px;">Rs. 0 (Free)</b>
                </div>
                <div style="background:#1c202b; padding:8px 12px; border-radius:6px; flex:1; text-align:center;">
                  <small style="color:#8a93a2; text-transform:uppercase; font-size:10px; display:block;">Govt Reimbursement</small>
                  <b style="color:#39f3f0; font-size:15px;">Direct Subsidy</b>
                </div>
              </div>
            </div>
          </div>

          <!-- DYNAMIC PANEL A: SELF-FUNDED OFFICIAL FEE SCHEDULE -->
          <div id="panelSelfFunded" style="display:${d.fundingType === 'self' ? 'block' : 'none'};">
            <div style="background:#282e3c; border:1px solid rgba(255,255,255,0.08); border-radius:10px; padding:18px; margin-bottom:18px;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; flex-wrap:wrap; gap:8px;">
                <div>
                  <div style="font-size:13px; font-weight:800; color:#39f3f0; text-transform:uppercase; letter-spacing:0.5px;">
                    IDEAL ENGLISH SCHOOL &middot; OFFICIAL FEE STRUCTURE 2026&ndash;27
                  </div>
                  <small style="color:#8a93a2;">Applicable schedule for Class ${rom(d.cls)} &middot; Dholai Bazaar, Cachar, Assam</small>
                </div>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                  ${(typeof openFeeStructureEditorModal === "function" && ["SuperAdmin", "Admin", "Accountant", "Principal", "DataOperator"].includes(currentRole)) ? `
                    <button type="button" class="btn btn-primary btn-sm" onclick="openFeeStructureEditorModal({ type: 'admission', cls: '${esc(clsKey)}', returnTo: 'admission_step2' })">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                      Edit Fee Structure
                    </button>
                  ` : ""}
                  <button type="button" class="btn btn-outline btn-sm" onclick="toggleFeeSheetImageModal()">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
                    View Physical Fee Document
                  </button>
                </div>
              </div>

              <!-- Itemized Breakdown Table -->
              <div style="border:1px solid rgba(255,255,255,0.08); border-radius:8px; overflow:hidden;">
                <table class="argon-table" style="margin:0; font-size:12px;">
                  <thead>
                    <tr style="background:#212631;">
                      <th style="width:40px;">#</th>
                      <th>Fee Item / Head</th>
                      <th style="width:130px;">Frequency</th>
                      <th style="width:140px; text-align:right;">Amount (Class ${rom(d.cls)})</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${feeSum.items.map((item, idx) => `
                      <tr>
                        <td>${idx + 1}</td>
                        <td style="color:${item.frequency === 'Monthly' ? '#39f3f0' : '#ffffff'}; font-weight:${item.frequency === 'Monthly' ? '700' : '500'};">${idx + 1}. ${esc(item.name.replace(/^\d+\.\s*/, ''))}</td>
                        <td><span class="badge ${item.frequency === 'Monthly' ? 'badge-info' : 'badge-secondary'}">${esc(item.frequency)}</span></td>
                        <td style="text-align:right; font-weight:700; color: var(--text-main);">Rs. ${item.amount}</td>
                      </tr>
                    `).join("")}
                    <tr style="background:rgba(50,31,219,0.15); font-weight:800;">
                      <td>${feeSum.items.length + 1}</td>
                      <td style="color:#2eb85c; font-weight:700;">Total Annual Cost (Schedule Sum)</td>
                      <td><span class="badge badge-success">Total</span></td>
                      <td style="text-align:right; font-weight:800; color:#2eb85c;">Rs. ${annualTotal}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <!-- Initial Payment Setup -->
              <div style="display:flex; justify-content:space-between; align-items:center; background:#1c202b; padding:12px 16px; border-radius:8px; margin-top:14px; border:1px solid rgba(255,255,255,0.06);">
                <div>
                  <div style="font-size:13px; font-weight:700; color: var(--text-main);">Initial Payment Collection at Admission:</div>
                  <small style="color:#8a93a2;">First month tuition (Rs. ${monthlyTuition}) + Admission fee (Rs. ${admissionFee})</small>
                </div>
                <div style="text-align:right;">
                  <span style="font-size:11px; color:#8a93a2; display:block;">First Voucher Amount:</span>
                  <b style="font-size:18px; color:#f9b115;">Rs. ${feeSum.firstVoucherAmount}</b>
                </div>
              </div>
            </div>
          </div>

          <!-- DYNAMIC PANEL B: UNDER THE RIGHT TO EDUCATION (RTE) ACT -->
          <div id="panelRTEFunded" style="display:${d.fundingType === 'rte' ? 'block' : 'none'};">
            <div style="background:#282e3c; border:1px solid rgba(255,255,255,0.08); border-radius:10px; padding:18px; margin-bottom:18px;">
              <div style="display:flex; align-items:center; gap:10px; margin-bottom:14px;">
                <div style="width:36px; height:36px; border-radius:50%; background:rgba(46,184,92,0.2); color:#2eb85c; display:flex; align-items:center; justify-content:center; font-size:18px;">
                  &#127963;&#65039;
                </div>
                <div>
                  <div style="font-size:14px; font-weight:800; color:#2eb85c; text-transform:uppercase; letter-spacing:0.5px;">
                    Right of Children to Free and Compulsory Education (RTE) Act, 2009
                  </div>
                  <small style="color:#8a93a2;">Government of Assam Elementary Education Quota &middot; Section 12(1)(c)</small>
                </div>
              </div>

              <!-- RTE Verification & Application Fields -->
              <div style="background:#1c202b; border:1px solid rgba(255,255,255,0.06); border-radius:8px; padding:16px; margin-bottom:14px;">
                <div class="form-grid-3">
                  <div class="form-group">
                    <label class="form-label">RTE Application / Lottery Number *</label>
                    <input type="text" class="form-control" id="rteAppNo" value="${esc(d.rteDetails.appNo || ('RTE/2026/CACH/' + d.roll))}" required>
                  </div>
                  <div class="form-group">
                    <label class="form-label">Eligible Quota Category *</label>
                    <select class="form-select" id="rteCategory">
                      <option value="Economically Weaker Section (EWS)" ${d.rteDetails.category.includes('EWS') ? 'selected' : ''}>Economically Weaker Section (EWS)</option>
                      <option value="Below Poverty Line (BPL)" ${d.rteDetails.category.includes('BPL') ? 'selected' : ''}>Below Poverty Line (BPL)</option>
                      <option value="Disadvantaged Group (SC / ST / OBC)">Disadvantaged Group (SC / ST / OBC)</option>
                      <option value="Differently Abled (CWSN)">Children with Special Needs (CWSN)</option>
                    </select>
                  </div>
                  <div class="form-group">
                    <label class="form-label">Income Certificate / Ration Card No *</label>
                    <input type="text" class="form-control" id="rteCertNo" value="${esc(d.rteDetails.certNo || 'AS-03-BPL-2026-9812')}" required>
                  </div>
                </div>

                <div class="form-grid-2" style="margin-top:10px;">
                  <div class="form-group">
                    <label class="form-label">Annual Family Income Certificate</label>
                    <input type="text" class="form-control" id="rteIncome" value="${esc(d.rteDetails.annualIncome)}" placeholder="e.g. Rs. 48,000 / year">
                  </div>
                  <div class="form-group">
                    <label class="form-label">Govt Verification / BEEO Approval Authority</label>
                    <input type="text" class="form-control" id="rteGovtVerification" value="${esc(d.rteDetails.govtVerification)}">
                  </div>
                </div>
              </div>

              <!-- RTE Statutory Entitlements Notice -->
              <div style="background:rgba(46,184,92,0.1); border:1px solid rgba(46,184,92,0.25); border-radius:8px; padding:12px 14px; font-size:11px; color:#a2e4b8; line-height:1.5;">
                <b>Statutory RTE Act Entitlements:</b><br>
                &bull; 100% tuition, admission, examination, and computer fees are exempted for the enrolled child.<br>
                &bull; Free textbooks and student identity card provided under government quota allotment.<br>
                &bull; School claims institutional fee reimbursement directly from Samagra Shiksha Abhiyan (SSA) Assam.
              </div>
            </div>
          </div>

          <!-- Modal Footer with Back & Final Enrollment -->
          <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid rgba(255,255,255,0.1); padding-top:16px;">
            <button type="button" class="btn btn-secondary" onclick="renderAdmissionStep(1)" style="display:flex; align-items:center; gap:6px;">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"></polyline></svg>
              <span>Back to Student Details</span>
            </button>
            <button type="button" class="btn btn-success" onclick="completeFinalEnrollment()" style="display:flex; align-items:center; gap:8px; font-weight:700; padding:10px 20px;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Confirm &amp; Complete Admission</span>
            </button>
          </div>
        </div>
      </div>
    `);
  }
}

// Handlers for Step Transitions and Upload Previews
function handleStep1Submit(e) {
  if (e) e.preventDefault();
  const d = currentAdmissionDraft;

  d.adm = $("#admNumber").value.trim();
  d.admType = $("#admType").value;
  d.cls = $("#admClass").value;
  d.name = $("#admName").value.trim().toUpperCase();
  d.roll = parseInt($("#admRoll").value, 10) || 1;
  d.gender = $("#admGender").value;
  d.father = $("#admFather").value.trim().toUpperCase();
  d.mother = $("#admMother").value.trim().toUpperCase();
  d.phone = $("#admPhone").value.trim();
  d.dob = $("#admDob").value;
  d.bg = $("#admBg").value;
  d.addr = $("#admAddr").value.trim();
  d.additional = $("#admAdditional").value.trim();

  // If user selected RTE in dropdown, auto-select RTE fee mode
  if (d.admType.includes("RTE")) {
    d.fundingType = "rte";
  }

  renderAdmissionStep(2);
}

function selectFeeMode(mode) {
  currentAdmissionDraft.fundingType = mode;
  const cardSelf = document.getElementById("cardOptionSelf");
  const cardRTE = document.getElementById("cardOptionRTE");
  const panelSelf = document.getElementById("panelSelfFunded");
  const panelRTE = document.getElementById("panelRTEFunded");

  if (cardSelf && cardRTE) {
    if (mode === "self") {
      cardSelf.style.borderColor = "#321fdb";
      cardRTE.style.borderColor = "rgba(255,255,255,0.1)";
      if (panelSelf) panelSelf.style.display = "block";
      if (panelRTE) panelRTE.style.display = "none";
    } else {
      cardSelf.style.borderColor = "rgba(255,255,255,0.1)";
      cardRTE.style.borderColor = "#2eb85c";
      if (panelSelf) panelSelf.style.display = "none";
      if (panelRTE) panelRTE.style.display = "block";
    }
  }
}

function updateRollAllocation(cls) {
  currentAdmissionDraft.cls = cls;
  const countInClass = S.stu.filter(x => x.cls === cls).length;
  const rollInput = document.getElementById("admRoll");
  if (rollInput) {
    rollInput.value = countInClass + 1;
    currentAdmissionDraft.roll = countInClass + 1;
  }
}

function previewDocUpload(input, draftField, previewElemId) {
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = function(e) {
      currentAdmissionDraft[draftField] = e.target.result;
      const previewEl = document.getElementById(previewElemId);
      if (previewEl) {
        previewEl.innerHTML = `<img src="${e.target.result}" style="width:100%; height:100%; object-fit:cover;">`;
      }
      showToast("Uploaded " + draftField + " document successfully!", "success");
    };
    reader.readAsDataURL(input.files[0]);
  }
}

function toggleFeeSheetImageModal() {
  const modal = document.createElement("div");
  modal.className = "modal-overlay";
  modal.id = "feeSheetViewModal";
  modal.innerHTML = `
    <div class="modal-card" style="max-width:850px; background:#1c202b; padding:20px; border-radius:12px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <b style="color: var(--text-main); font-size:15px;">Ideal English School, Dholai &middot; Fee Structure 2026&ndash;27 (Original Document)</b>
        <button class="btn-close" onclick="document.getElementById('feeSheetViewModal').remove()">&times;</button>
      </div>
      <div style="text-align:center; max-height:75vh; overflow-y:auto; background:#ffffff; border-radius:8px; padding:10px;">
        <img src="${OFFICIAL_IES_FEE_SHEET_IMG}" style="max-width:100%; height:auto; border-radius:4px;" alt="Fee Structure 2026-27">
      </div>
      <div style="text-align:right; margin-top:12px;">
        <button class="btn btn-secondary btn-sm" onclick="document.getElementById('feeSheetViewModal').remove()">Close Viewer</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

function completeFinalEnrollment() {
  const regClosed = Boolean(S.superadmin && S.superadmin.globalSettings && S.superadmin.globalSettings.registrationOpen === false);
  if (regClosed && !["SuperAdmin", "Admin"].includes(currentRole)) {
    showToast("New student admissions are currently closed by Super Admin.", "warning");
    return;
  }
  if (typeof guardActionPerm === "function" && !guardActionPerm("create", "complete student enrollment", "adm")) return;
  const d = currentAdmissionDraft;

  if (d.fundingType === "rte") {
    const appEl = document.getElementById("rteAppNo");
    const certEl = document.getElementById("rteCertNo");
    const incEl = document.getElementById("rteIncome");
    const govtEl = document.getElementById("rteGovtVerification");
    const catEl = document.getElementById("rteCategory");

    d.rteDetails = {
      appNo: appEl ? appEl.value.trim() : "RTE-CACH-2026",
      certNo: certEl ? certEl.value.trim() : "BPL-9812",
      annualIncome: incEl ? incEl.value.trim() : "Rs. 48,000",
      govtVerification: govtEl ? govtEl.value.trim() : "Verified by BEEO Dholai",
      category: catEl ? catEl.value : "Economically Weaker Section (EWS)"
    };
  }

  const isRTE = d.fundingType === "rte";
  const assignedFee = isRTE ? 0 : getMonthlyFee(d.cls);
  const initialDue = isRTE ? 0 : assignedFee;

  const newStudent = {
    id: (S.stu.length ? Math.max(...S.stu.map(x => x.id)) + 1 : 1),
    adm: d.adm,
    name: d.name,
    cls: d.cls,
    sec: "A",
    roll: d.roll,
    gender: d.gender,
    dob: d.dob,
    bg: d.bg,
    father: d.father,
    mother: d.mother,
    phone: d.phone,
    addr: d.addr,
    due: initialDue,
    status: "active",
    photo: d.photo || "",
    aadharImg: d.aadharImg || "",
    birthCertImg: d.birthCertImg || "",
    admType: d.admType,
    fundingType: d.fundingType,
    rteDetails: isRTE ? d.rteDetails : null,
    additional: d.additional || ""
  };

  S.stu.push(newStudent);
  S.cfg.sno = (S.cfg.sno || 15) + 1;
  saveState();

  // Auto-provision individual student login (Username = Admission No, Initial Password = DDMMYYYY)
  let issuedCred = null;
  if (typeof provisionStudentLoginAccount === "function") {
    issuedCred = provisionStudentLoginAccount(newStudent);
  } else {
    const pw = typeof iesFormatDobPassword === "function" ? iesFormatDobPassword(newStudent.dob, "01012010") : "01012010";
    issuedCred = { username: newStudent.adm, password: pw, role: "Student" };
  }

  // Sync to backend database (Hostinger PHP / Express live preview)
  try {
    fetch("api/students/index.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: newStudent.id,
        adm: newStudent.adm,
        name: newStudent.name,
        cls: newStudent.cls,
        sec: newStudent.sec,
        roll: newStudent.roll,
        gender: newStudent.gender,
        dob: newStudent.dob,
        bg: newStudent.bg,
        father: newStudent.father,
        mother: newStudent.mother,
        phone: newStudent.phone,
        addr: newStudent.addr,
        due: newStudent.due,
        admType: newStudent.admType,
        fundingType: newStudent.fundingType
      })
    }).catch(() => {});
  } catch (err) {}

  logAction("Admitted student: " + d.name + " (" + d.adm + ") & provisioned portal login [" + (isRTE ? 'RTE Quota' : 'Self-Funded') + "]");
  showToast("&#10003; Enrolled " + d.name + " & created student login (" + issuedCred.username + ")", "success");

  closeModal();
  activeClass = d.cls;
  if (currentView === "adm") {
    renderAdmissions();
  } else {
    renderStudents();
  }

  if (typeof openIssuedCredentialsModal === "function" && issuedCred) {
    openIssuedCredentialsModal({
      title: "Student Admission & Portal Login Created",
      roleLabel: "Student Portal Account",
      name: newStudent.name,
      subtitle: `Class ${typeof rom === "function" ? rom(newStudent.cls) : newStudent.cls}-${newStudent.sec} &middot; Roll #${newStudent.roll}`,
      username: issuedCred.username,
      password: issuedCred.password
    });
  }
}
function deleteStudentRecord(id) {
  if (typeof guardActionPerm === "function" && !guardActionPerm("delete", "remove student records", "stu")) return;
  const s = S.stu.find(x => x.id === id);
  if (!s) return;
  openConfirmModal({
    title: "Remove Student Record",
    message: `Remove student ${s.name} (${s.adm}) from current register?`,
    confirmLabel: "Remove",
    confirmClass: "btn-danger"
  }, () => {
    S.stu = S.stu.filter(x => x.id !== id);
    saveState();
    logAction("Removed student record: " + s.name);
    showToast(`Removed ${esc(s.name)} from register.`, "info");
    renderStudents();
  });
}

// Annual Class Promotion Modal
// ==========================================
// ANNUAL PROMOTION PIPELINE WITH OLD/RENEWAL FEE & RTE
// Admissions & Enrollment Hub -> Promotion -> Fee Structure (Self-Funded [OLD sheet] vs Under RTE Act)
// ==========================================
const OFFICIAL_IES_OLD_FEE_SHEET_IMG = "data:image/jpeg;base64,' + $oldFeeB64 + @'";

// Classwise Fee Structure (OLD / Existing Student Renewal) 2026-27
const IES_OLD_FEE_SCHEDULE = {
  items: [
    "1. Tuition Fee (Jan/Feb monthly)",
    "2. Admission Fee",
    "3. Development Fees",
    "4. Establishment Fees",
    "5. Examination Fees",
    "6. Game & Sports Fees",
    "7. Cultural Fees",
    "8. Electricity Charges",
    "9. Saraswati Puja",
    "10. School Diary",
    "11. Online Fees",
    "12. Generator",
    "13. Misc",
    "TOTAL ANNUAL FEES"
  ],
  classes: {
    "Nursery": [250, 0, 790, 740, 660, 150, 150, 110, 100, 100, 400, 100, 400, 4250],
    "LKG":     [250, 0, 790, 740, 660, 150, 150, 110, 100, 100, 400, 100, 400, 4250],
    "UKG":     [250, 0, 790, 740, 660, 150, 150, 110, 100, 100, 400, 100, 400, 4250],
    "1":       [270, 0, 790, 740, 700, 150, 150, 110, 100, 100, 400, 100, 420, 4330],
    "2":       [270, 0, 790, 740, 700, 150, 150, 110, 100, 100, 400, 100, 420, 4330],
    "3":       [270, 0, 790, 740, 700, 150, 150, 110, 100, 100, 400, 100, 420, 4330],
    "4":       [370, 0, 790, 740, 720, 150, 150, 110, 100, 100, 400, 100, 450, 4440],
    "5":       [400, 0, 790, 740, 720, 160, 150, 110, 100, 100, 400, 100, 470, 4440],
    "6":       [400, 0, 790, 740, 720, 160, 150, 110, 100, 100, 400, 100, 470, 4440],
    "7":       [400, 0, 810, 740, 720, 180, 150, 110, 100, 100, 400, 100, 490, 4520],
    "8":       [450, 0, 810, 740, 720, 180, 150, 110, 100, 100, 400, 100, 490, 4520],
    "9":       [650, 0, 810, 740, 720, 180, 150, 110, 100, 100, 400, 100, 490, 4520],
    "10":      [650, 0, 810, 740, 720, 180, 150, 110, 100, 100, 400, 100, 490, 4520]
  }
};

let currentPromotionDraft = {
  fromClass: "1",
  toClass: "2",
  selectedStudentIds: [],
  fundingType: "self",
  rteDetails: {
    appNo: "",
    category: "Economically Weaker Section (EWS)",
    certNo: "",
    annualIncome: "Rs. 45,000",
    govtVerification: "Verified & Renewed by BEEO Dholai"
  }
};

function openClassPromotionModal() {
  currentPromotionDraft.fromClass = activeClass && activeClass !== "all" ? activeClass : "1";
  const fromIdx = CLS.indexOf(currentPromotionDraft.fromClass);
  currentPromotionDraft.toClass = (fromIdx >= 0 && fromIdx < CLS.length - 1) ? CLS[fromIdx + 1] : "2";
  
  // Default select all students of fromClass
  currentPromotionDraft.selectedStudentIds = S.stu.filter(s => s.cls === currentPromotionDraft.fromClass).map(s => s.id);
  currentPromotionDraft.fundingType = "self";

  renderPromotionStep(1);
}

function renderPromotionStep(step) {
  const d = currentPromotionDraft;

  if (step === 1) {
    // Step 1: Select Class & Select Students
    const eligibleStudents = S.stu.filter(s => s.cls === d.fromClass);
    const toIdx = CLS.indexOf(d.fromClass);
    const targetClass = (toIdx >= 0 && toIdx < CLS.length - 1) ? CLS[toIdx + 1] : "Alumni";

    showModal(`
      <div class="modal-content modal-xl">
        <div class="modal-header" style="background:#212631; border-bottom:1px solid rgba(255,255,255,0.1);">
          <div>
            <div class="modal-title" style="font-size:18px; font-weight:800; color: var(--text-main); display:flex; align-items:center; gap:8px;">
              <span style="background:#321fdb; color:#fff; width:26px; height:26px; border-radius:50%; display:inline-flex; align-items:center; justify-content:center; font-size:13px;">1</span>
              Annual Class Promotion &middot; Select Class &amp; Students
            </div>
            <small style="color:#8a93a2;">Session 2026&ndash;27 &middot; Select enrolled students for academic promotion and session rollover</small>
          </div>
          <button class="modal-close" onclick="closeModal()">&times;</button>
        </div>

        <div class="modal-body" style="padding:22px; max-height:calc(85vh - 130px); overflow-y:auto;">
          <!-- Pipeline Indicator -->
          <div style="display:flex; align-items:center; justify-content:center; gap:16px; margin-bottom:22px;">
            <div style="display:flex; align-items:center; gap:8px; color:#39f3f0; font-weight:700; font-size:13px;">
              <div style="width:24px; height:24px; border-radius:50%; background:#39f3f0; color:#1c202b; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:12px;">1</div>
              <span>Select Class &amp; Students</span>
            </div>
            <div style="width:60px; height:2px; background: var(--border-light);"></div>
            <div style="display:flex; align-items:center; gap:8px; color:#8a93a2; font-weight:600; font-size:13px;">
              <div style="width:24px; height:24px; border-radius:50%; background:#282e3c; border:1px solid rgba(255,255,255,0.2); color:#8a93a2; display:flex; align-items:center; justify-content:center; font-size:12px;">2</div>
              <span>Promotion Fee Structure (Self / RTE)</span>
            </div>
          </div>

          <!-- Class Selection Bar -->
          <div style="background:#282e3c; border:1px solid rgba(255,255,255,0.08); border-radius:10px; padding:16px 20px; margin-bottom:18px;">
            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label" style="font-weight:700; color:#39f3f0;">Select Current Class (Promote From) *</label>
                <select class="form-select" id="promSelectClass" onchange="changePromotionClass(this.value)">
                  ${CLS.slice(0, -1).map(c => `<option value="${c}" ${c === d.fromClass ? 'selected' : ''}>Class ${rom(c)} (${S.stu.filter(s=>s.cls===c).length} Enrolled)</option>`).join("")}
                </select>
              </div>

              <div class="form-group">
                <label class="form-label" style="font-weight:700; color:#2eb85c;">Target Class (Promote To) *</label>
                <input type="text" class="form-control" value="Class ${rom(targetClass)}" readonly style="font-weight:800; color:#2eb85c; background:#1c202b;">
              </div>
            </div>
          </div>

          <!-- Students Selection Table -->
          <div style="background:#282e3c; border:1px solid rgba(255,255,255,0.08); border-radius:10px; padding:18px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; flex-wrap:wrap; gap:8px;">
              <div>
                <b style="color: var(--text-main); font-size:14px;">Select Students for Promotion (${eligibleStudents.length} Available)</b>
                <div style="font-size:11px; color:#8a93a2;">Check or uncheck individual students to promote or retain</div>
              </div>
              <div style="display:flex; gap:8px;">
                <button type="button" class="btn btn-outline btn-sm" onclick="toggleAllPromotionStudents(true)">Select All</button>
                <button type="button" class="btn btn-outline btn-sm" onclick="toggleAllPromotionStudents(false)">Deselect All</button>
              </div>
            </div>

            <div style="max-height:280px; overflow-y:auto; border:1px solid rgba(255,255,255,0.08); border-radius:8px;">
              <table class="argon-table" style="margin:0; font-size:12px;">
                <thead>
                  <tr style="background:#212631;">
                    <th style="width:40px; text-align:center;">Select</th>
                    <th style="width:60px;">Roll</th>
                    <th>Student Name</th>
                    <th>Admission No</th>
                    <th>Father / Guardian</th>
                    <th>Current Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${eligibleStudents.length ? eligibleStudents.map(s => `
                    <tr>
                      <td style="text-align:center;">
                        <input type="checkbox" class="prom-student-check" value="${s.id}" ${d.selectedStudentIds.includes(s.id) ? 'checked' : ''} onchange="toggleIndividualPromStudent(${s.id}, this.checked)" style="transform:scale(1.2);">
                      </td>
                      <td><b>#${s.roll}</b></td>
                      <td>
                        <div style="display:flex; align-items:center; gap:8px;">
                          ${studentAvatarHtml(s, 24, 24)}
                          <b style="color: var(--text-main);">${esc(s.name)}</b>
                        </div>
                      </td>
                      <td><code>${esc(s.adm)}</code></td>
                      <td>${esc(s.father || s.guardian || '-')}</td>
                      <td><span class="badge ${s.due > 0 ? 'badge-warning' : 'badge-success'}">${s.due > 0 ? 'Dues ' + rs(s.due) : 'Eligible'}</span></td>
                    </tr>
                  `).join("") : `
                    <tr>
                      <td colspan="6" style="text-align:center; padding:24px; color:#8a93a2;">
                        No students enrolled in Class ${rom(d.fromClass)}.
                      </td>
                    </tr>
                  `}
                </tbody>
              </table>
            </div>
          </div>

          <!-- Footer Buttons -->
          <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid rgba(255,255,255,0.1); margin-top:20px; padding-top:16px;">
            <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
            <button type="button" class="btn btn-primary" onclick="proceedToPromotionStep2()" style="display:flex; align-items:center; gap:8px;">
              <span>Proceed to Fee Structure (Step 2)</span>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </button>
          </div>
        </div>
      </div>
    `);
  } else if (step === 2) {
    // Step 2: Promotion Fee Structure (Self-Funded with OLD sheet [Admission Fee NIL] vs RTE Act)
    const targetCls = d.toClass;
    const oldFeeSum = getClassFeeSummary(targetCls, "renewal");
    const monthlyTuition = oldFeeSum.monthlyTuition;
    const admissionFee = oldFeeSum.admissionFee; // NIL by default for existing students
    const annualTotal = oldFeeSum.totalAnnualCost;
    const studentCount = d.selectedStudentIds.length;

    showModal(`
      <div class="modal-content modal-xl">
        <div class="modal-header" style="background:#212631; border-bottom:1px solid rgba(255,255,255,0.1);">
          <div>
            <div class="modal-title" style="font-size:18px; font-weight:800; color: var(--text-main); display:flex; align-items:center; gap:8px;">
              <span style="background:#2eb85c; color:#fff; width:26px; height:26px; border-radius:50%; display:inline-flex; align-items:center; justify-content:center; font-size:13px;">2</span>
              Promotion Fee Structure Allocation &middot; Class ${rom(targetCls)}
            </div>
            <small style="color:#8a93a2;">Promoting <b>${studentCount} Students</b> from Class ${rom(d.fromClass)} &rarr; Class ${rom(targetCls)}</small>
          </div>
          <button class="modal-close" onclick="closeModal()">&times;</button>
        </div>

        <div class="modal-body" style="padding:22px; max-height:calc(85vh - 130px); overflow-y:auto;">
          <!-- Pipeline Indicator -->
          <div style="display:flex; align-items:center; justify-content:center; gap:16px; margin-bottom:20px;">
            <div style="display:flex; align-items:center; gap:8px; color:#2eb85c; font-weight:700; font-size:13px; cursor:pointer;" onclick="renderPromotionStep(1)">
              <div style="width:24px; height:24px; border-radius:50%; background:#2eb85c; color:#fff; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:12px;">&#10003;</div>
              <span>Select Class &amp; Students</span>
            </div>
            <div style="width:60px; height:2px; background:#2eb85c;"></div>
            <div style="display:flex; align-items:center; gap:8px; color:#39f3f0; font-weight:700; font-size:13px;">
              <div style="width:24px; height:24px; border-radius:50%; background:#39f3f0; color:#1c202b; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:12px;">2</div>
              <span>Promotion Fee Structure (Self / RTE)</span>
            </div>
          </div>

          <!-- Dual Structure Selection Cards -->
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:20px;">
            <!-- Option A: Self-Funded (Existing Student Renewal Rate) -->
            <div id="promOptionSelf" onclick="selectPromFeeMode('self')" style="background:#282e3c; border:2px solid ${d.fundingType === 'self' ? '#321fdb' : 'rgba(255,255,255,0.1)'}; border-radius:10px; padding:16px; cursor:pointer; position:relative; transition:all 0.2s ease;">
              <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                <div>
                  <div style="font-size:15px; font-weight:800; color: var(--text-main);">Self-Funded (Renewal Schedule)</div>
                  <div style="font-size:11px; color:#8a93a2; margin-top:2px;">Existing student continuation &middot; Admission fee NIL</div>
                </div>
                <input type="radio" name="promFeeOption" value="self" ${d.fundingType === 'self' ? 'checked' : ''} style="transform:scale(1.3);">
              </div>
              <div style="display:flex; gap:12px; margin-top:14px;">
                <div style="background:#1c202b; padding:8px 12px; border-radius:6px; flex:1; text-align:center;">
                  <small style="color:#8a93a2; text-transform:uppercase; font-size:10px; display:block;">Monthly Tuition</small>
                  <b style="color:#39f3f0; font-size:15px;">Rs. ${monthlyTuition}</b>
                </div>
                <div style="background:#1c202b; padding:8px 12px; border-radius:6px; flex:1; text-align:center;">
                  <small style="color:#8a93a2; text-transform:uppercase; font-size:10px; display:block;">Admission Fee</small>
                  <b style="color:#2eb85c; font-size:15px;">NIL (Rs. 0)</b>
                </div>
                <div style="background:#1c202b; padding:8px 12px; border-radius:6px; flex:1; text-align:center;">
                  <small style="color:#8a93a2; text-transform:uppercase; font-size:10px; display:block;">Annual Cost</small>
                  <b style="color:#f9b115; font-size:15px;">Rs. ${annualTotal}</b>
                </div>
              </div>
            </div>

            <!-- Option B: RTE Quota -->
            <div id="promOptionRTE" onclick="selectPromFeeMode('rte')" style="background:#282e3c; border:2px solid ${d.fundingType === 'rte' ? '#2eb85c' : 'rgba(255,255,255,0.1)'}; border-radius:10px; padding:16px; cursor:pointer; position:relative; transition:all 0.2s ease;">
              <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                <div>
                  <div style="font-size:15px; font-weight:800; color: var(--text-main); display:flex; align-items:center; gap:6px;">
                    <span>Under Right to Education (RTE) Act</span>
                    <span class="badge badge-success" style="font-size:10px;">Govt Subsidized</span>
                  </div>
                  <div style="font-size:11px; color:#8a93a2; margin-top:2px;">Section 12(1)(c) - Continuation of free elementary education</div>
                </div>
                <input type="radio" name="promFeeOption" value="rte" ${d.fundingType === 'rte' ? 'checked' : ''} style="transform:scale(1.3);">
              </div>
              <div style="display:flex; gap:12px; margin-top:14px;">
                <div style="background:#1c202b; padding:8px 12px; border-radius:6px; flex:1; text-align:center;">
                  <small style="color:#8a93a2; text-transform:uppercase; font-size:10px; display:block;">Monthly Due</small>
                  <b style="color:#2eb85c; font-size:15px;">Rs. 0 (Free)</b>
                </div>
                <div style="background:#1c202b; padding:8px 12px; border-radius:6px; flex:1; text-align:center;">
                  <small style="color:#8a93a2; text-transform:uppercase; font-size:10px; display:block;">Re-admission Due</small>
                  <b style="color:#2eb85c; font-size:15px;">Rs. 0 (Free)</b>
                </div>
                <div style="background:#1c202b; padding:8px 12px; border-radius:6px; flex:1; text-align:center;">
                  <small style="color:#8a93a2; text-transform:uppercase; font-size:10px; display:block;">State Reimbursement</small>
                  <b style="color:#39f3f0; font-size:15px;">Direct SSA</b>
                </div>
              </div>
            </div>
          </div>

          <!-- PANEL A: SELF-FUNDED OLD FEE SHEET (BREAKDOWN & ORIGINAL DOCUMENT) -->
          <div id="promPanelSelf" style="display:${d.fundingType === 'self' ? 'block' : 'none'};">
            <div style="background:#282e3c; border:1px solid rgba(255,255,255,0.08); border-radius:10px; padding:18px; margin-bottom:18px;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; flex-wrap:wrap; gap:8px;">
                <div>
                  <div style="font-size:13px; font-weight:800; color:#39f3f0; text-transform:uppercase; letter-spacing:0.5px;">
                    IDEAL ENGLISH SCHOOL &middot; CLASSWISE FEE STRUCTURE 2026&ndash;27 (OLD / RENEWAL)
                  </div>
                  <small style="color:#8a93a2;">Schedule for Promoted Students &middot; Class ${rom(targetCls)} &middot; Dholai Bazaar</small>
                </div>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                  ${(typeof openFeeStructureEditorModal === "function" && ["SuperAdmin", "Admin", "Accountant", "Principal", "DataOperator"].includes(currentRole)) ? `
                    <button type="button" class="btn btn-primary btn-sm" onclick="openFeeStructureEditorModal({ type: 'renewal', cls: '${esc(targetCls)}', returnTo: 'promotion_step2' })">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                      Edit Renewal Fee Structure
                    </button>
                  ` : ""}
                  <button type="button" class="btn btn-outline btn-sm" onclick="toggleOldFeeSheetModal()">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
                    View Physical (OLD) Fee Sheet
                  </button>
                </div>
              </div>

              <!-- Itemized Table -->
              <div style="border:1px solid rgba(255,255,255,0.08); border-radius:8px; overflow:hidden;">
                <table class="argon-table" style="margin:0; font-size:12px;">
                  <thead>
                    <tr style="background:#212631;">
                      <th style="width:40px;">#</th>
                      <th>Fee Item / Head</th>
                      <th style="width:130px;">Frequency</th>
                      <th style="width:140px; text-align:right;">Amount (Class ${rom(targetCls)})</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${oldFeeSum.items.map((item, idx) => `
                      <tr>
                        <td>${idx + 1}</td>
                        <td style="color:${item.frequency === 'Monthly' ? '#39f3f0' : '#ffffff'}; font-weight:${item.frequency === 'Monthly' ? '700' : '500'};">${idx + 1}. ${esc(item.name.replace(/^\d+\.\s*/, ''))}</td>
                        <td><span class="badge ${item.frequency === 'Monthly' ? 'badge-info' : 'badge-secondary'}">${esc(item.frequency)}</span></td>
                        <td style="text-align:right; font-weight:700; color: var(--text-main);">
                          ${item.id === "admission" && item.amount === 0 ? '<span style="color:#2eb85c;">NIL</span>' : 'Rs. ' + item.amount}
                        </td>
                      </tr>
                    `).join("")}
                    <tr style="background:rgba(50,31,219,0.15); font-weight:800;">
                      <td>${oldFeeSum.items.length + 1}</td>
                      <td style="color:#2eb85c; font-weight:700;">TOTAL ANNUAL FEES</td>
                      <td><span class="badge badge-success">Total</span></td>
                      <td style="text-align:right; font-weight:800; color:#2eb85c;">Rs. ${annualTotal}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- PANEL B: UNDER THE RIGHT TO EDUCATION (RTE) ACT -->
          <div id="promPanelRTE" style="display:${d.fundingType === 'rte' ? 'block' : 'none'};">
            <div style="background:#282e3c; border:1px solid rgba(255,255,255,0.08); border-radius:10px; padding:18px; margin-bottom:18px;">
              <div style="display:flex; align-items:center; gap:10px; margin-bottom:14px;">
                <div style="width:36px; height:36px; border-radius:50%; background:rgba(46,184,92,0.2); color:#2eb85c; display:flex; align-items:center; justify-content:center; font-size:18px;">
                  &#127963;&#65039;
                </div>
                <div>
                  <div style="font-size:14px; font-weight:800; color:#2eb85c; text-transform:uppercase; letter-spacing:0.5px;">
                    RTE Act 2009 &middot; Continuous Free Education Entitlement
                  </div>
                  <small style="color:#8a93a2;">Government of Assam Elementary Quota Renewal for Academic Year ${AY}</small>
                </div>
              </div>

              <!-- RTE Verification Fields -->
              <div style="background:#1c202b; border:1px solid rgba(255,255,255,0.06); border-radius:8px; padding:16px;">
                <div class="form-grid-3">
                  <div class="form-group">
                    <label class="form-label">RTE Registration / Enrolment No *</label>
                    <input type="text" class="form-control" id="promRteAppNo" value="${esc(d.rteDetails.appNo || ('RTE/CACH/IES/' + d.toClass + '/26'))}">
                  </div>
                  <div class="form-group">
                    <label class="form-label">Eligible Quota Category *</label>
                    <select class="form-select" id="promRteCategory">
                      <option value="Economically Weaker Section (EWS)">Economically Weaker Section (EWS)</option>
                      <option value="Below Poverty Line (BPL)">Below Poverty Line (BPL)</option>
                      <option value="Disadvantaged Group (SC / ST / OBC)">Disadvantaged Group (SC / ST / OBC)</option>
                      <option value="Children with Special Needs (CWSN)">Children with Special Needs (CWSN)</option>
                    </select>
                  </div>
                  <div class="form-group">
                    <label class="form-label">Income Certificate / Ration Card No</label>
                    <input type="text" class="form-control" id="promRteCertNo" value="${esc(d.rteDetails.certNo || 'AS-03-BPL-2026-RENEW')}">
                  </div>
                </div>

                <div class="form-grid-2" style="margin-top:10px;">
                  <div class="form-group">
                    <label class="form-label">Annual Family Income</label>
                    <input type="text" class="form-control" id="promRteIncome" value="${esc(d.rteDetails.annualIncome)}">
                  </div>
                  <div class="form-group">
                    <label class="form-label">BEEO Cachar Renewal Authority</label>
                    <input type="text" class="form-control" id="promRteGovtVerification" value="${esc(d.rteDetails.govtVerification)}">
                  </div>
                </div>
              </div>

              <div style="background:rgba(46,184,92,0.1); border:1px solid rgba(46,184,92,0.25); border-radius:8px; padding:12px 14px; font-size:11px; color:#a2e4b8; line-height:1.5; margin-top:12px;">
                <b>Statutory RTE Act Entitlements:</b><br>
                &bull; All promoted RTE students continue free elementary schooling up to completion of Class VIII without any re-admission or tuition fees.<br>
                &bull; School submits continuation roster to BEEO Dholai for state per-child expenditure reimbursement.
              </div>
            </div>
          </div>

          <!-- Footer Controls -->
          <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid rgba(255,255,255,0.1); padding-top:16px;">
            <button type="button" class="btn btn-secondary" onclick="renderPromotionStep(1)" style="display:flex; align-items:center; gap:6px;">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"></polyline></svg>
              <span>Back to Class &amp; Students</span>
            </button>
            <button type="button" class="btn btn-success" onclick="executePromotionPipeline()" style="display:flex; align-items:center; gap:8px; font-weight:700; padding:10px 20px;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>Confirm &amp; Execute Promotion</span>
            </button>
          </div>
        </div>
      </div>
    `);
  }
}

// Helpers for Promotion Step 1 & 2 Interactions
function changePromotionClass(cls) {
  currentPromotionDraft.fromClass = cls;
  const fromIdx = CLS.indexOf(cls);
  currentPromotionDraft.toClass = (fromIdx >= 0 && fromIdx < CLS.length - 1) ? CLS[fromIdx + 1] : "Alumni";
  currentPromotionDraft.selectedStudentIds = S.stu.filter(s => s.cls === cls).map(s => s.id);
  renderPromotionStep(1);
}

function toggleAllPromotionStudents(select) {
  const eligible = S.stu.filter(s => s.cls === currentPromotionDraft.fromClass);
  currentPromotionDraft.selectedStudentIds = select ? eligible.map(s => s.id) : [];
  $$(".prom-student-check").forEach(cb => { cb.checked = select; });
}

function toggleIndividualPromStudent(id, checked) {
  if (checked) {
    if (!currentPromotionDraft.selectedStudentIds.includes(id)) currentPromotionDraft.selectedStudentIds.push(id);
  } else {
    currentPromotionDraft.selectedStudentIds = currentPromotionDraft.selectedStudentIds.filter(x => x !== id);
  }
}

function proceedToPromotionStep2() {
  if (!currentPromotionDraft.selectedStudentIds.length) {
    showToast("Please select at least 1 student to promote.", "warning");
    return;
  }
  renderPromotionStep(2);
}

function selectPromFeeMode(mode) {
  currentPromotionDraft.fundingType = mode;
  const cardSelf = document.getElementById("promOptionSelf");
  const cardRTE = document.getElementById("promOptionRTE");
  const panelSelf = document.getElementById("promPanelSelf");
  const panelRTE = document.getElementById("promPanelRTE");

  if (cardSelf && cardRTE) {
    if (mode === "self") {
      cardSelf.style.borderColor = "#321fdb";
      cardRTE.style.borderColor = "rgba(255,255,255,0.1)";
      if (panelSelf) panelSelf.style.display = "block";
      if (panelRTE) panelRTE.style.display = "none";
    } else {
      cardSelf.style.borderColor = "rgba(255,255,255,0.1)";
      cardRTE.style.borderColor = "#2eb85c";
      if (panelSelf) panelSelf.style.display = "none";
      if (panelRTE) panelRTE.style.display = "block";
    }
  }
}

function toggleOldFeeSheetModal() {
  const modal = document.createElement("div");
  modal.className = "modal-overlay";
  modal.id = "oldFeeSheetModal";
  modal.innerHTML = `
    <div class="modal-card" style="max-width:850px; background:#1c202b; padding:20px; border-radius:12px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <b style="color: var(--text-main); font-size:15px;">Ideal English School, Dholai &middot; Classwise Fee Structure 2026&ndash;27 (OLD / Renewal)</b>
        <button class="btn-close" onclick="document.getElementById('oldFeeSheetModal').remove()">&times;</button>
      </div>
      <div style="text-align:center; max-height:75vh; overflow-y:auto; background:#ffffff; border-radius:8px; padding:10px;">
        <img src="${OFFICIAL_IES_OLD_FEE_SHEET_IMG}" style="max-width:100%; height:auto; border-radius:4px;" alt="OLD Fee Structure 2026-27">
      </div>
      <div style="text-align:right; margin-top:12px;">
        <button class="btn btn-secondary btn-sm" onclick="document.getElementById('oldFeeSheetModal').remove()">Close Viewer</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

function executePromotionPipeline() {
  if (typeof guardActionPerm === "function" && !guardActionPerm("edit", "execute student promotion", "adm")) return;
  const d = currentPromotionDraft;
  const isRTE = d.fundingType === "rte";
  const targetClass = d.toClass;

  if (targetClass === "Alumni") {
    showToast("Class 10 students graduate to Alumni.", "info");
  }

  // Update promoted students
  let count = 0;
  S.stu.forEach(s => {
    if (d.selectedStudentIds.includes(s.id)) {
      s.cls = targetClass;
      s.fundingType = d.fundingType;
      if (isRTE) {
        s.due = 0;
      } else {
        const promoSum = getClassFeeSummary(targetClass, "renewal");
        s.due = promoSum.monthlyTuition; // Set monthly tuition for promoted class
      }
      count++;
    }
  });

  saveState();
  logAction(`Promoted ${count} students from Class ${d.fromClass} to Class ${targetClass} under ${isRTE ? 'RTE Act Quota' : 'Self-Funded Renewal Schedule'}`);
  showToast(`&#10003; Promoted ${count} students to Class ${rom(targetClass)} successfully!`, "success");

  closeModal();
  activeClass = targetClass;
  if (currentView === "adm") {
    renderAdmissions();
  } else {
    renderStudents();
  }
}
