// ==========================================================================
// DYNAMIC TEMPLATE-AWARE DOCUMENT GENERATORS & PLACEHOLDER INTERPOLATION
// ==========================================================================

function sa_interpolateTemplate(template, data) {
  if (!template || !template.fileData) return null;

  // For PNG/PSD image templates, render dynamic layered overlay
  const mappings = template.mappings || {};
  let overlayHtml = "";

  Object.keys(mappings).forEach(key => {
    const map = mappings[key];
    const val = data[key] !== undefined ? data[key] : (data[key.toLowerCase()] || "");
    overlayHtml += `
      <div style="position: absolute; left: ${map.x}px; top: ${map.y}px; font-size: ${map.fontSize || 13}px; font-weight: ${map.bold ? '700' : '400'}; color: ${map.color || '#000000'}; white-space: nowrap; pointer-events: none;">
        ${val}
      </div>
    `;
  });

  return `
    <div class="custom-template-render pg" style="position: relative; display: inline-block; margin: 15px auto; box-shadow: 0 4px 15px rgba(0,0,0,0.1); background: #ffffff;">
      <img src="${template.fileData}" alt="${template.name}" style="max-width: 100%; height: auto; display: block;">
      <div class="template-data-overlay" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;">
        ${overlayHtml}
      </div>
    </div>
  `;
}

// 1. Updated Progress Report (Marksheet) Generator
const _original_buildProgressReportHtml = typeof window.buildProgressReportHtml === 'function' ? window.buildProgressReportHtml : null;

window.buildProgressReportHtml = function(student, pageIndex = 1, totalPages = 1) {
  const activeTpl = typeof sa_getActiveTemplate === 'function' ? sa_getActiveTemplate("marksheet") : null;
  if (activeTpl && activeTpl.fileData) {
    const evRes = getStudentEvalResult(student.id);
    const data = {
      school_name: SCHOOL_NAME,
      school_address: SCHOOL_FULL_ADDR,
      school_logo: `<img src="${LOGO}" style="height:40px;">`,
      student_name: esc(String((student && student.name) || "").toUpperCase()),
      admission_number: esc((student && student.adm) || ""),
      roll_number: (student && student.roll) || "",
      class: rom(student && student.cls),
      section: (student && student.sec) || "A",
      date_of_birth: (student && student.dob) || "-",
      father_name: esc((student && student.father) || "-"),
      academic_session: AY,
      examination_name: "4-Evaluation Assessment Cycle",
      total_marks: "1200",
      marks_obtained: evRes.totalMo,
      percentage: evRes.pct !== null ? evRes.pct.toFixed(2) + "%" : "-",
      grade: evRes.pct >= 90 ? "A+" : (evRes.pct >= 80 ? "A" : (evRes.pct >= 70 ? "B" : "C")),
      result: evRes.totalMo >= 480 ? "PROMOTED" : "QUALIFIED",
      student_photo: studentAvatarHtml(student, 90, 105),
      issue_date: new Date().toLocaleDateString("en-IN")
    };
    const rendered = sa_interpolateTemplate(activeTpl, data);
    if (rendered) return rendered;
  }

  // Fallback to official high-fidelity Progress Report
  return (_original_buildProgressReportHtml && _original_buildProgressReportHtml !== window.buildProgressReportHtml)
    ? _original_buildProgressReportHtml(student, pageIndex, totalPages)
    : "";
};

// 2. Updated Student ID Card Generator
const _original_buildStudentIdCardHtml = typeof window.buildStudentIdCardHtml === 'function' ? window.buildStudentIdCardHtml : null;

window.buildStudentIdCardHtml = function(s) {
  const activeTpl = typeof sa_getActiveTemplate === 'function' ? sa_getActiveTemplate("student_id") : null;
  if (activeTpl && activeTpl.fileData) {
    const qrData = `IES-STU-${(s && s.adm) || ""}-${(s && s.name) || ""}`;
    const data = {
      school_name: SCHOOL_NAME,
      school_address: SCHOOL_FULL_ADDR,
      student_name: esc(String((s && s.name) || "").toUpperCase()),
      admission_number: esc((s && s.adm) || ""),
      roll_number: (s && s.roll) || "",
      class: rom(s && s.cls),
      section: (s && s.sec) || "A",
      father_name: esc((s && s.father) || "-"),
      phone: esc((s && s.phone) || "-"),
      date_of_birth: (s && s.dob) || "-",
      academic_session: AY,
      student_photo: studentAvatarHtml(s, 96, 108),
      qr_code: qrCodeImg(qrData)
    };
    const rendered = sa_interpolateTemplate(activeTpl, data);
    if (rendered) return rendered;
  }

  return (_original_buildStudentIdCardHtml && _original_buildStudentIdCardHtml !== window.buildStudentIdCardHtml)
    ? _original_buildStudentIdCardHtml(s)
    : "";
};

// 3. Updated Employee ID Card Generator
const _original_buildEmployeeIdCardHtml = typeof window.buildEmployeeIdCardHtml === 'function' ? window.buildEmployeeIdCardHtml : null;

window.buildEmployeeIdCardHtml = function(stf) {
  const activeTpl = typeof sa_getActiveTemplate === 'function' ? sa_getActiveTemplate("employee_id") : null;
  if (activeTpl && activeTpl.fileData) {
    const safeName = String((stf && stf.name) || "STAFF MEMBER");
    const data = {
      school_name: SCHOOL_NAME,
      employee_name: esc(safeName.toUpperCase()),
      designation: esc((stf && stf.desig) || "Faculty"),
      department: esc((stf && stf.dept) || "Teaching Staff"),
      phone: esc((stf && stf.phone) || "-"),
      employee_code: typeof getStaffEmpCode === "function" ? getStaffEmpCode(stf) : ("EMP-" + ((stf && stf.id) || "")),
      blood_group: (stf && stf.bg) || "O+",
      academic_session: AY
    };
    const rendered = sa_interpolateTemplate(activeTpl, data);
    if (rendered) return rendered;
  }

  return (_original_buildEmployeeIdCardHtml && _original_buildEmployeeIdCardHtml !== window.buildEmployeeIdCardHtml)
    ? _original_buildEmployeeIdCardHtml(stf)
    : "";
};



function printElementHtml(html, title = "Print Document") {
  $("#printTarget").innerHTML = html;
  window.print();
}

function printFullDocumentHtml(fullHtmlDoc) {
  const existing = document.getElementById("iesPrintIframe");
  if (existing) existing.remove();
  const iframe = document.createElement("iframe");
  iframe.id = "iesPrintIframe";
  iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;";
  document.body.appendChild(iframe);
  const doc = iframe.contentWindow.document;
  doc.open();
  doc.write(fullHtmlDoc);
  doc.close();
  setTimeout(() => {
    try {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    } catch (e) {
      window.print();
    }
    setTimeout(() => iframe.remove(), 1500);
  }, 350);
}


// ==========================================
// MODULE 14: PRINT CENTRE (SINGLE & WHOLE-CLASS)
// ==========================================
function renderPrintCentre() {
  const studentsInClass = S.stu.filter(s => s.cls === activeClass);

  $("#headerBanner").innerHTML = `
    <div class="banner-top">
      <div>
        <h1 class="banner-title">Document & Printing Centre</h1>
        <p class="banner-sub">Authentic school marksheets, student/employee ID cards, class result sheets, and batch PDF export</p>
      </div>
    </div>
  `;
  $("#statCards").innerHTML = "";

  $("#pageContent").innerHTML = `
    <div class="card" style="margin-bottom: 24px;">
      <div class="card-header">
        <div class="card-title">Configure Document Generation & Scope</div>
      </div>
      <div class="card-body">
        <div class="form-grid-3">
          <div class="form-group">
            <label class="form-label">Document Type *</label>
            <select class="form-select" id="prnDocType">
              <option value="progress_report">Official Progress Report (Marksheet)</option>
              <option value="student_id">Student Identity Card (Front + Back)</option>
              <option value="employee_id">Employee Identity Card (Staff)</option>
              <option value="class_sheet">Class Result Sheet (Landscape)</option>
              <option value="bonafide">Bonafide Student Certificate</option>
              <option value="transfer_cert">Transfer Certificate (TC)</option>
            </select>
          </div>

          <div class="form-group" id="prnClassGroup">
            <label class="form-label">Class Filter</label>
            <select class="form-select" id="prnClassSelect">
              ${CLS.map(c => `<option value="${c}" ${c === activeClass ? "selected" : ""}>Class ${rom(c)} (${S.stu.filter(s=>s.cls===c).length} students)</option>`).join("")}
            </select>
          </div>

          <div class="form-group" id="prnScopeGroup">
            <label class="form-label">Print Scope</label>
            <select class="form-select" id="prnScopeSelect">
              <option value="whole_class">Whole Class Batch (Unified Multi-page PDF)</option>
              ${studentsInClass.map(s => `<option value="${s.id}">Single: Roll ${s.roll} &middot; · ${esc(s.name)}</option>`).join("")}
            </select>
          </div>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 10px;">
          <small style="color: #8898aa;">
            Choosing <b>"Whole Class Batch"</b> produces a combined multi-page document stream with sequential page numbering (e.g. 1/48, 2/48). Use "Save as PDF" in the print window.
          </small>
          <button class="btn btn-primary" onclick="generatePrintPreview()">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
            Generate Print Preview
          </button>
        </div>
      </div>
    </div>

    <!-- Live Preview Target Container -->
    <div class="card" id="printPreviewCard" style="display: none;">
      <div class="card-header">
        <div class="card-title" id="previewTitle">Document Preview</div>
        <div style="display: flex; gap: 10px;">
          <button class="btn btn-success btn-sm" onclick="executeBrowserPrint()">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
            Print / Save as PDF
          </button>
        </div>
      </div>
      <div class="card-body" id="printPreviewBody" style="background: #eef2f8; padding: 30px; overflow-x: auto;"></div>
    </div>
  `;

  $("#prnClassSelect").addEventListener("change", e => {
    activeClass = e.target.value;
    renderPrintCentre();
  });

  $("#prnDocType").addEventListener("change", e => {
    const val = e.target.value;
    const scopeSelect = $("#prnScopeSelect");
    const classGroup = $("#prnClassGroup");

    if (val === "employee_id") {
      classGroup.style.display = "none";
      scopeSelect.innerHTML = `
        <option value="whole_staff">All Staff Members (${S.stf.length})</option>
        ${S.stf.map(f => `<option value="${f.id}">${esc(f.name)} (${f.desig})</option>`).join("")}
      `;
    } else {
      classGroup.style.display = "block";
      const students = S.stu.filter(s => s.cls === activeClass);
      scopeSelect.innerHTML = `
        <option value="whole_class">Whole Class Batch (${students.length} Students)</option>
        ${students.map(s => `<option value="${s.id}">Single: Roll ${s.roll} &middot; · ${esc(s.name)}</option>`).join("")}
      `;
    }
  });
}

function generatePrintPreview() {
  const docType = $("#prnDocType").value;
  const scope = $("#prnScopeSelect").value;
  const previewCard = $("#printPreviewCard");
  const previewBody = $("#printPreviewBody");
  const previewTitle = $("#previewTitle");

  let htmlContent = "";

  if (docType === "progress_report") {
    if (scope === "whole_class") {
      const students = S.stu.filter(s => s.cls === activeClass).sort((a,b) => a.roll - b.roll);
      if (!students.length) {
        if (typeof showToast === "function") showToast("No students in selected class.", "warning");
        return;
      }
      htmlContent = students.map((s, idx) => buildProgressReportHtml(s, idx + 1, students.length)).join("");
      previewTitle.innerText = `Whole Class Progress Reports &middot; · Class ${rom(activeClass)} (${students.length} Pages)`;
    } else {
      const s = S.stu.find(x => x.id === parseInt(scope, 10));
      if (!s) return;
      htmlContent = buildProgressReportHtml(s, 1, 1);
      previewTitle.innerText = `Progress Report &middot; · ${s.name} (Roll ${s.roll})`;
    }
  } else if (docType === "student_id") {
    if (scope === "whole_class") {
      const students = S.stu.filter(s => s.cls === activeClass).sort((a,b) => a.roll - b.roll);
      htmlContent = students.map(s => buildStudentIdCardHtml(s)).join("");
      previewTitle.innerText = `Student Identity Cards (Batch) &middot; · Class ${rom(activeClass)}`;
    } else {
      const s = S.stu.find(x => x.id === parseInt(scope, 10));
      if (!s) return;
      htmlContent = buildStudentIdCardHtml(s);
      previewTitle.innerText = `Student Identity Card &middot; · ${s.name}`;
    }
  } else if (docType === "employee_id") {
    if (scope === "whole_staff") {
      htmlContent = `<div style="display:flex; flex-wrap:wrap; gap:20px; justify-content:center;">` + 
        S.stf.map(f => buildEmployeeIdCardHtml(f)).join("") + 
      `</div>`;
      previewTitle.innerText = `All Employee ID Cards (${S.stf.length} Staff)`;
    } else {
      const f = S.stf.find(x => x.id === parseInt(scope, 10));
      if (!f) return;
      htmlContent = buildEmployeeIdCardHtml(f);
      previewTitle.innerText = `Employee ID Card &middot; · ${f.name}`;
    }
  } else if (docType === "class_sheet") {
    htmlContent = buildClassResultSheetHtml(activeClass);
    previewTitle.innerText = `Class Result Sheet (Landscape) &middot; · Class ${rom(activeClass)}`;
  } else if (docType === "bonafide") {
    const s = S.stu.find(x => x.id === parseInt(scope, 10)) || S.stu.find(x => x.cls === activeClass) || S.stu[0];
    htmlContent = buildBonafideCertificateHtml(s);
    previewTitle.innerText = `Bonafide Certificate &middot; · ${s.name}`;
  } else if (docType === "transfer_cert") {
    const s = S.stu.find(x => x.id === parseInt(scope, 10)) || S.stu.find(x => x.cls === activeClass) || S.stu[0];
    htmlContent = buildTransferCertificateHtml(s);
    previewTitle.innerText = `Transfer Certificate (TC) &middot; · ${s.name}`;
  }

  previewBody.innerHTML = htmlContent;
  previewCard.style.display = "block";
  previewCard.scrollIntoView({ behavior: "smooth" });
}

function executeBrowserPrint() {
  const content = $("#printPreviewBody").innerHTML;
  $("#printTarget").innerHTML = content;
  window.print();
}

function buildClassResultSheetHtml(clsName) {
  const students = S.stu.filter(s => s.cls === clsName).sort((a,b) => a.roll - b.roll);

  return `
    <div class="pg" style="width: 280mm; min-height: 195mm; background: #fff; padding: 15mm; margin: 0 auto; box-shadow: 0 0 10px rgba(0,0,0,0.1); font-family: 'Inter', Arial, sans-serif;">
      <div style="text-align: center; margin-bottom: 14px;">
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 20px; margin: 0;">${SCHOOL_NAME}</h2>
        <div style="font-size: 13px; font-weight: 700;">CONSOLIDATED CLASS RESULT SHEET &middot; · CLASS ${rom(clsName)} &middot; · SESSION ${AY}</div>
      </div>

      <table class="ms-table" style="font-size: 11.5px; width: 100%;">
        <thead>
          <tr>
            <th>Roll</th>
            <th>Admission No</th>
            <th>Student Name</th>
            ${EVS_SCHEME.map(i => `<th>${i.s}</th>`).join("")}
            <th>Grand Total</th>
            <th>Percent</th>
            <th>Grade</th>
            <th>Result</th>
          </tr>
        </thead>
        <tbody>
          ${students.map(s => {
            const r = getStudentEvalResult(s.id);
            return `
              <tr>
                <td><b>${s.roll}</b></td>
                <td>${esc(s.adm)}</td>
                <td style="text-align: left; padding-left: 6px;"><b>${esc(s.name)}</b></td>
                ${r.rows.map(row => `<td>${row.rowFm > 0 ? row.rowMo : '-'}</td>`).join("")}
                <td><b>${r.totalMo}</b> / 1200</td>
                <td><b>${r.pct !== null ? r.pct.toFixed(1) + "%" : "-"}</b></td>
                <td><b>${r.grade}</b></td>
                <td><span style="color: ${r.isPassed ? '#2dce89' : '#f5365c'}; font-weight: 700;">${r.isPassed ? 'PASS' : 'FAIL'}</span></td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>

      <div style="display: flex; justify-content: space-between; margin-top: 60px; font-size: 12px;">
        <span style="border-top: 1px solid #000; padding-top: 4px; width: 180px; text-align: center;">Class Teacher</span>
        <span style="border-top: 1px solid #000; padding-top: 4px; width: 180px; text-align: center;">Head Master</span>
      </div>
    </div>
  `;
}

function buildBonafideCertificateHtml(s) {
  return `
    <div class="pg" style="width: 195mm; min-height: 270mm; background: #fff; padding: 18mm; margin: 0 auto; box-shadow: 0 0 10px rgba(0,0,0,0.1); font-family: 'Inter', Georgia, serif; position: relative;">
      <div style="border: 3px double #172b4d; padding: 24px; height: 100%; box-sizing: border-box;">
        <div style="text-align: center;">
          <img src="${LOGO}" style="width: 60px; height: 60px; border-radius: 50%;" alt="IES">
          <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 24px; margin: 6px 0 2px;">${SCHOOL_NAME}</h1>
          <div style="font-size: 13px; font-weight: 600;">${SCHOOL_LOC} &middot; · ESTD 1999</div>
          <div style="font-size: 11px; color: #555;">${SCHOOL_FULL_ADDR}</div>
        </div>

        <hr style="border: 0; border-top: 2px solid #172b4d; margin: 16px 0 20px;">

        <div style="text-align: center; font-size: 18px; font-weight: 800; letter-spacing: 1.5px; text-decoration: underline; margin-bottom: 30px;">
          BONAFIDE CERTIFICATE
        </div>

        <div style="font-size: 11px; text-align: right; margin-bottom: 25px;">
          Certificate Ref: <b>IES/BC/${AY.slice(0,4)}/${String(s.id).padStart(4, '0')}</b><br>
          Date of Issue: <b>${today()}</b>
        </div>

        <p style="font-size: 15px; line-height: 2; text-align: justify; text-indent: 40px;">
          This is to certify that <b>${esc(s.name.toUpperCase())}</b>, ward of <b>${esc((s.father || s.guardian || '-').toUpperCase())}</b>, residing at ${esc(s.addr || SCHOOL_FULL_ADDR)}, is a bonafide student of this institution, currently studying in <b>Class ${rom(s.cls)} (Section ${s.sec || 'A'}, Roll No. ${s.roll})</b> under Admission Number <b>${esc(s.adm)}</b> for the Academic Session <b>${AY}</b>.
        </p>

        <p style="font-size: 15px; line-height: 2; text-align: justify; margin-top: 18px;">
          To the best of our school records, his/her date of birth is <b>${s.dob || '-'}</b>. During his/her tenure at this institution, his/her conduct and moral character have been found to be <b>Good</b>.
        </p>

        <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 90px;">
          <div style="text-align: center;">
            <div style="width: 80px; height: 80px; border: 2px dashed #1a3a8f; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 9px; font-weight: 700; color: #1a3a8f; text-align: center; transform: rotate(-8deg);">
              OFFICIAL SEAL<br>IES DHOLAI
            </div>
          </div>

          <div style="text-align: center;">
            <div style="font-family: 'Brush Script MT', cursive; font-size: 22px; color: #1a2552;">L. Makhan Singha</div>
            <div style="border-top: 1.5px solid #000; padding-top: 4px; font-size: 13px; font-weight: 700; width: 180px;">Headmaster / Principal</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function buildTransferCertificateHtml(s) {
  return `
    <div class="pg" style="width: 195mm; min-height: 270mm; background: #fff; padding: 18mm; margin: 0 auto; box-shadow: 0 0 10px rgba(0,0,0,0.1); font-family: 'Inter', Georgia, serif;">
      <div style="border: 3px double #172b4d; padding: 24px; height: 100%; box-sizing: border-box;">
        <div style="text-align: center;">
          <img src="${LOGO}" style="width: 60px; height: 60px; border-radius: 50%;" alt="IES">
          <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 24px; margin: 6px 0 2px;">${SCHOOL_NAME}</h1>
          <div style="font-size: 13px; font-weight: 600;">${SCHOOL_LOC} &middot; · ESTD 1999</div>
          <div style="font-size: 11px; color: #555;">${SCHOOL_FULL_ADDR}</div>
        </div>

        <hr style="border: 0; border-top: 2px solid #172b4d; margin: 16px 0 20px;">

        <div style="text-align: center; font-size: 18px; font-weight: 800; letter-spacing: 1.5px; text-decoration: underline; margin-bottom: 25px;">
          TRANSFER CERTIFICATE
        </div>

        <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 20px;">
          <span>TC Book No: <b>04</b></span>
          <span>Sl. No: <b>TC/${AY.slice(0,4)}/${String(s.id).padStart(4, '0')}</b></span>
          <span>Admission No: <b>${esc(s.adm)}</b></span>
        </div>

        <table style="width: 100%; font-size: 13.5px; line-height: 2; border-collapse: collapse;">
          <tr><td style="width: 50%;">1. Name of Pupil:</td><td><b>${esc(s.name.toUpperCase())}</b></td></tr>
          <tr><td>2. Father's / Guardian's Name:</td><td><b>${esc((s.father || s.guardian || '-').toUpperCase())}</b></td></tr>
          <tr><td>3. Mother's Name:</td><td><b>${esc((s.mother || '-').toUpperCase())}</b></td></tr>
          <tr><td>4. Nationality:</td><td><b>Indian</b></td></tr>
          <tr><td>5. Date of Birth (in Christian Era):</td><td><b>${s.dob || '-'}</b></td></tr>
          <tr><td>6. Class in which the pupil last studied:</td><td><b>Class ${rom(s.cls)}</b></td></tr>
          <tr><td>7. School / Board Annual Examination:</td><td><b>Evaluations Completed</b></td></tr>
          <tr><td>8. Whether qualified for promotion:</td><td><b>Yes, Promoted</b></td></tr>
          <tr><td>9. Month up to which school dues paid:</td><td><b>Full Session Cleared</b></td></tr>
          <tr><td>10. Reason for leaving the school:</td><td><b>Parent's Request / Relocation</b></td></tr>
          <tr><td>11. General Conduct:</td><td><b>Very Good</b></td></tr>
        </table>

        <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 70px;">
          <div style="text-align: center;">
            <div style="border-top: 1.5px solid #000; padding-top: 4px; font-size: 12px; font-weight: 600; width: 140px;">Class Teacher</div>
          </div>
          <div style="text-align: center;">
            <div style="border-top: 1.5px solid #000; padding-top: 4px; font-size: 12px; font-weight: 600; width: 140px;">Checked By (Clerk)</div>
          </div>
          <div style="text-align: center;">
            <div style="font-family: 'Brush Script MT', cursive; font-size: 20px; color: #1a2552;">L. Makhan Singha</div>
            <div style="border-top: 1.5px solid #000; padding-top: 4px; font-size: 12px; font-weight: 700; width: 160px;">Head Master</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function printBonafideCertificate(id) {
  const s = S.stu.find(x => x.id === id);
  if (!s) return;
  printElementHtml(buildBonafideCertificateHtml(s), "Bonafide Certificate - " + s.name);
}

function printTransferCertificate(id) {
  const s = S.stu.find(x => x.id === id);
  if (!s) return;
  printElementHtml(buildTransferCertificateHtml(s), "Transfer Certificate - " + s.name);
}
