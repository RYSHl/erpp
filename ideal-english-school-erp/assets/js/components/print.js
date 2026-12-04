// ==========================================================================
// DYNAMIC TEMPLATE-AWARE DOCUMENT GENERATORS, REGISTER & PRINT ENGINE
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
      <img src="${template.fileData}" alt="${esc(template.name)}" style="max-width: 100%; height: auto; display: block;">
      <div class="template-data-overlay" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;">
        ${overlayHtml}
      </div>
    </div>
  `;
}

// ==========================================================================
// ISSUED DOCUMENT NUMBER REGISTER & DUPLICATE TRACKING
// ==========================================================================
function iesEnsureDocRegister() {
  if (typeof S === "undefined" || !S) return { counters: { MS: 0, CC: 0, BC: 0, TC: 0 }, records: [] };
  if (!S.docRegister || typeof S.docRegister !== "object") {
    S.docRegister = { counters: { MS: 0, CC: 0, BC: 0, TC: 0 }, records: [] };
  }
  S.docRegister.counters = Object.assign({ MS: 0, CC: 0, BC: 0, TC: 0 }, S.docRegister.counters || {});
  if (!Array.isArray(S.docRegister.records)) S.docRegister.records = [];
  return S.docRegister;
}

function iesReserveOrGetDocument(docType, student, opts = {}) {
  const reg = iesEnsureDocRegister();
  const type = ["MS", "CC", "BC", "TC"].includes(String(docType).toUpperCase())
    ? String(docType).toUpperCase()
    : "MS";
  const sessionText = typeof AY !== "undefined" ? AY : "2026-27";
  const stuId = student ? Number(student.id) : 0;

  if (!opts.forceFresh && stuId > 0) {
    const existing = reg.records
      .slice()
      .reverse()
      .find(r => r.type === type && Number(r.studentId) === stuId && r.session === sessionText);
    if (existing) {
      return {
        docNo: existing.docNo,
        issueDate: existing.issueDate,
        isDuplicate: (Number(existing.printCount) || 0) >= 1,
        record: existing
      };
    }
  }

  reg.counters[type] = (Number(reg.counters[type]) || 0) + 1;
  const seqStr = String(reg.counters[type]).padStart(4, "0");
  const docNo = `IES/${type}/${sessionText}/${seqStr}`;
  const issueDate = typeof today === "function" ? today() : new Date().toISOString().slice(0, 10);
  const sessUser = typeof getActiveSessionUser === "function" ? getActiveSessionUser() : null;
  const issuedBy = (sessUser && (sessUser.name || sessUser.username)) || (typeof currentRole === "string" ? currentRole : "Admin");

  const rec = {
    docNo,
    type,
    studentId: stuId,
    adm: student ? String(student.adm || "") : "",
    name: student ? String(student.name || "") : "",
    cls: student ? String(student.cls || "") : "",
    sec: student ? String(student.sec || "A") : "A",
    session: sessionText,
    issueDate,
    printCount: 0,
    lastPrintedAt: null,
    issuedBy
  };

  reg.records.push(rec);
  if (reg.records.length > 2000) {
    reg.records = reg.records.slice(-2000);
  }
  if (typeof saveState === "function") {
    try { saveState(); } catch (e) {}
  }

  return {
    docNo: rec.docNo,
    issueDate: rec.issueDate,
    isDuplicate: false,
    record: rec
  };
}

function iesMarkPrintedDocumentsInContainer(containerEl) {
  if (!containerEl || typeof S === "undefined" || !S) return;
  const nodes = containerEl.querySelectorAll("[data-doc-no]");
  if (!nodes || !nodes.length) return;
  const reg = iesEnsureDocRegister();
  const stamp = typeof iesGetSchoolNow === "function"
    ? `${iesGetSchoolNow().dateStr} ${iesGetSchoolNow().timeStr}`
    : (typeof today === "function" ? today() : "");
  let changed = false;

  nodes.forEach(node => {
    const docNo = node.getAttribute("data-doc-no");
    if (!docNo) return;
    const rec = reg.records.find(r => r.docNo === docNo);
    if (rec) {
      rec.printCount = (Number(rec.printCount) || 0) + 1;
      rec.lastPrintedAt = stamp;
      changed = true;
    }
  });

  if (changed && typeof saveState === "function") {
    try { saveState(); } catch (e) {}
  }
  const tb = document.getElementById("prnRegTableBody");
  if (changed && tb && typeof _prnBuildRegisterTableRows === "function") {
    tb.innerHTML = _prnBuildRegisterTableRows();
  }
}

function iesGetGenderPronouns(gender) {
  const g = String(gender || "").trim().toLowerCase();
  if (g === "female" || g === "f" || g === "girl") {
    return { relation: "daughter", Sub: "She", sub: "she", PossCap: "Her", poss: "her", Obj: "her" };
  }
  if (g === "male" || g === "m" || g === "boy") {
    return { relation: "son", Sub: "He", sub: "he", PossCap: "His", poss: "his", Obj: "him" };
  }
  return { relation: "son / daughter", Sub: "He/She", sub: "he/she", PossCap: "His/Her", poss: "his/her", Obj: "him/her" };
}

function iesBuildOfficialLetterheadHtml() {
  const schName = typeof SCHOOL_NAME !== "undefined" ? SCHOOL_NAME : "IDEAL ENGLISH SCHOOL";
  const schAff = typeof SCHOOL_AFFILIATION !== "undefined" ? SCHOOL_AFFILIATION : "Affiliated with Assam State School Education Board, Div-I";
  const schAddr = typeof SCHOOL_DOC_ADDR !== "undefined" ? SCHOOL_DOC_ADDR : "SADAGRAM, DHOLAI CO DISTRICT, CACHAR - 788114";
  const schUdise = typeof SCHOOL_UDISE !== "undefined" ? SCHOOL_UDISE : "18210306507";
  const schCode = typeof SCHOOL_CODE !== "undefined" ? SCHOOL_CODE : "05H0972";
  const logoHtml = typeof LOGO !== "undefined" && LOGO
    ? `<img src="${LOGO}" alt="IES Logo">`
    : `<span>IES</span>`;

  return `
    <header class="ies-doc-letterhead">
      <div class="ies-doc-logo">${logoHtml}</div>
      <div class="ies-doc-lh-text">
        <h1>${esc(schName)}</h1>
        <p class="aff">${esc(schAff)}</p>
        <p class="addr">${esc(schAddr)}</p>
        <p class="codes">UDISE Code: ${esc(schUdise)} &nbsp;|&nbsp; School Code: ${esc(schCode)}</p>
      </div>
      <div></div>
    </header>
  `;
}

// ==========================================================================
// 1. PROGRESS REPORT (MARKSHEET) GENERATOR (WITH CUSTOM TEMPLATE OVERRIDE)
// ==========================================================================
const _original_buildProgressReportHtml = typeof window.buildProgressReportHtml === "function" ? window.buildProgressReportHtml : null;

window.buildProgressReportHtml = function(student, pageIndex = 1, totalPages = 1, options = {}) {
  const activeTpl = typeof sa_getActiveTemplate === "function" ? sa_getActiveTemplate("marksheet") : null;
  if (activeTpl && activeTpl.fileData) {
    const evRes = getStudentEvalResult(student.id);
    const totalFm = evRes.totalFm > 0 ? evRes.totalFm : (evRes.schemeFm || 0);
    const data = {
      school_name: SCHOOL_NAME,
      school_address: SCHOOL_FULL_ADDR,
      school_logo: `<img src="${LOGO}" style="height:40px;">`,
      student_name: esc(String((student && student.name) || "").toUpperCase()),
      admission_number: esc((student && student.adm) || ""),
      roll_number: (student && student.roll) || "",
      class: rom(student && student.cls),
      section: (student && student.sec) || "A",
      date_of_birth: typeof iesFormatDateDMY === "function" ? iesFormatDateDMY(student && student.dob) : ((student && student.dob) || "-"),
      father_name: esc((student && student.father) || "-"),
      mother_name: esc((student && student.mother) || "-"),
      academic_session: AY,
      examination_name: "4-Evaluation Assessment Cycle",
      total_marks: String(totalFm),
      marks_obtained: evRes.totalMo,
      percentage: evRes.pct !== null ? evRes.pct.toFixed(2) + "%" : "-",
      grade: evRes.grade || "-",
      result: evRes.resultLabel || "PENDING",
      student_photo: studentAvatarHtml(student, 90, 105),
      issue_date: typeof iesFormatDateDMY === "function" ? iesFormatDateDMY(today()) : new Date().toLocaleDateString("en-IN")
    };
    const rendered = sa_interpolateTemplate(activeTpl, data);
    if (rendered) return rendered;
  }

  return (_original_buildProgressReportHtml && _original_buildProgressReportHtml !== window.buildProgressReportHtml)
    ? _original_buildProgressReportHtml(student, pageIndex, totalPages, options)
    : "";
};

// ==========================================================================
// 2. STUDENT & EMPLOYEE ID CARD GENERATORS (WITH CUSTOM TEMPLATE OVERRIDE)
// ==========================================================================
const _original_buildStudentIdCardHtml = typeof window.buildStudentIdCardHtml === "function" ? window.buildStudentIdCardHtml : null;

window.buildStudentIdCardHtml = function(s) {
  const activeTpl = typeof sa_getActiveTemplate === "function" ? sa_getActiveTemplate("student_id") : null;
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

const _original_buildEmployeeIdCardHtml = typeof window.buildEmployeeIdCardHtml === "function" ? window.buildEmployeeIdCardHtml : null;

window.buildEmployeeIdCardHtml = function(stf) {
  const activeTpl = typeof sa_getActiveTemplate === "function" ? sa_getActiveTemplate("employee_id") : null;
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

// ==========================================================================
// 3. UNIVERSAL ERP PRINT ENGINE (A4 PORTRAIT/LANDSCAPE & IMAGE WAIT)
// ==========================================================================
function _iesApplyDynamicPrintPageCss(html, opts = {}) {
  let styleEl = document.getElementById("iesDynamicPageStyle");
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = "iesDynamicPageStyle";
    document.head.appendChild(styleEl);
  }
  const hasA4OfficialDoc = !opts.standardMargin && String(html || "").includes("ies-doc-page");
  const isLandscape = Boolean(opts.landscape) || String(html || "").includes('data-print-orientation="landscape"');

  if (isLandscape) {
    styleEl.textContent = "@media print { @page { size: A4 landscape; margin: 6mm; } }";
  } else if (hasA4OfficialDoc) {
    styleEl.textContent = "@media print { @page { size: A4 portrait; margin: 0; } }";
  } else {
    styleEl.textContent = "@media print { @page { size: A4 portrait; margin: 8mm; } }";
  }
}

function _iesWaitForImages(containerEl, maxWaitMs = 500) {
  if (!containerEl) return Promise.resolve();
  const imgs = Array.from(containerEl.querySelectorAll("img"));
  const pending = imgs.filter(img => img && img.src && !img.complete);
  if (!pending.length) return Promise.resolve();

  return new Promise(resolve => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve();
    };
    const timer = setTimeout(finish, maxWaitMs);
    let left = pending.length;
    const onDone = () => {
      left--;
      if (left <= 0) {
        clearTimeout(timer);
        finish();
      }
    };
    pending.forEach(img => {
      img.addEventListener("load", onDone, { once: true });
      img.addEventListener("error", onDone, { once: true });
    });
  });
}

function printElementHtml(html, title = "Print Document", opts = {}) {
  const target = document.getElementById("printTarget");
  if (!target) {
    window.print();
    return;
  }

  _iesApplyDynamicPrintPageCss(html, opts);
  target.innerHTML = html || "";

  const prevTitle = document.title;
  const safeTitle = String(title || "Ideal English School Document").replace(/[\r\n]+/g, " ").trim();
  if (safeTitle) document.title = safeTitle;

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    document.title = prevTitle;
  };
  window.addEventListener("afterprint", cleanup, { once: true });

  _iesWaitForImages(target, 450).then(() => {
    requestAnimationFrame(() => {
      window.print();
      iesMarkPrintedDocumentsInContainer(target);
      setTimeout(cleanup, 1500);
    });
  });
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
    setTimeout(() => iframe.remove(), 1800);
  }, 380);
}

// ==========================================================================
// 4. OFFICIAL A4 CERTIFICATE BUILDERS (CHARACTER, BONAFIDE, TRANSFER, SHEET)
// ==========================================================================
function buildCharacterCertificateHtml(s, options = {}) {
  if (!s) return "";
  const activeTpl = typeof sa_getActiveTemplate === "function" ? sa_getActiveTemplate("character") : null;
  const sessionText = typeof AY !== "undefined" ? AY : "2026-27";
  const docInfo = iesReserveOrGetDocument("CC", s, { forceFresh: Boolean(options.forceFresh) });
  const issueDateDmy = typeof iesFormatDateDMY === "function" ? iesFormatDateDMY(docInfo.issueDate) : (docInfo.issueDate || "-");
  const dobDmy = typeof iesFormatDateDMY === "function" ? iesFormatDateDMY(s.dob) : (s.dob || "-");
  const pronouns = iesGetGenderPronouns(s.gender);

  const fromClass = String(options.fromClass || s.fromClass || rom(s.cls || "I")).trim();
  const toClass = String(options.toClass || rom(s.cls || "I")).trim();
  const fromYear = String(options.fromYear || s.admYear || sessionText.slice(0, 4)).trim();
  const toYear = String(options.toYear || ("20" + sessionText.slice(-2))).trim();
  const conductGrade = String(options.conductGrade || options.conduct || "good").trim();

  if (activeTpl && activeTpl.fileData) {
    const rendered = sa_interpolateTemplate(activeTpl, {
      school_name: SCHOOL_NAME,
      school_address: SCHOOL_FULL_ADDR,
      student_name: esc(String(s.name || "").toUpperCase()),
      admission_number: esc(s.adm || ""),
      class: toClass,
      father_name: esc(s.father || s.guardian || "-"),
      mother_name: esc(s.mother || "-"),
      date_of_birth: dobDmy,
      academic_session: sessionText,
      issue_date: issueDateDmy
    });
    if (rendered) return rendered;
  }

  const schEmail = typeof SCHOOL_VERIFY_EMAIL !== "undefined" ? SCHOOL_VERIFY_EMAIL : "ies.dholai@zohomail.in";
  const sealHtml = typeof SVG_SCHOOL_SEAL !== "undefined" ? SVG_SCHOOL_SEAL : "<span>School Seal</span>";
  const sigHmHtml = typeof SVG_SIGNATURE_HM !== "undefined" ? SVG_SIGNATURE_HM : "";
  const dupBadge = docInfo.isDuplicate ? `<span class="ies-doc-dup-badge">Duplicate</span>` : "";

  return `
    <section class="ies-doc-page pg" id="character-certificate" data-doc-type="CC" data-doc-no="${esc(docInfo.docNo)}">
      <div class="ies-doc-frame">
        <div class="ies-doc-frame-in">
          <div class="ies-doc-mono">IES</div>
          ${iesBuildOfficialLetterheadHtml()}

          <div class="ies-doc-title"><h2>CHARACTER CERTIFICATE</h2></div>
          <div class="ies-doc-meta">
            <div>Certificate No.: <b data-field="certificate_no">${esc(docInfo.docNo)}</b>${dupBadge}</div>
            <div>Date: <b data-field="issue_date">${esc(issueDateDmy)}</b></div>
          </div>

          <p class="ies-doc-body-text">
            This is to certify that <span class="ies-doc-v" data-field="student_name">${esc(String(s.name || "").toUpperCase())}</span>,
            <span data-field="relation_word">${esc(pronouns.relation)}</span> of <span class="ies-doc-v" data-field="father_name">${esc(s.father || s.guardian || "-")}</span>
            and <span class="ies-doc-v" data-field="mother_name">${esc(s.mother || "-")}</span>, bearing Admission No.
            <span class="ies-doc-v" data-field="admission_no">${esc(s.adm || "-")}</span>, was a bonafide student of this school and
            studied from Class <span class="ies-doc-v" data-field="from_class">${esc(fromClass)}</span> to Class <span class="ies-doc-v" data-field="to_class">${esc(toClass)}</span>
            during the period <span class="ies-doc-v" data-field="from_year">${esc(fromYear)}</span> to <span class="ies-doc-v" data-field="to_year">${esc(toYear)}</span>.
            ${esc(pronouns.PossCap)} date of birth as recorded in the school register is <span class="ies-doc-v" data-field="dob">${esc(dobDmy)}</span>.
          </p>

          <p class="ies-doc-body-text">
            During the period of study in this school, ${esc(pronouns.poss)} conduct and character, as per the school records, have been
            <span class="ies-doc-v" data-field="conduct_grade">${esc(conductGrade)}</span>. ${esc(pronouns.Sub)} bears a good moral character and has not been found engaged in any activity
            against the discipline of the school.
          </p>

          <p class="ies-doc-body-text">We wish ${esc(pronouns.Obj)} every success in future endeavours.</p>

          <div class="ies-doc-spacer"></div>

          <div class="ies-doc-sign-row">
            <div class="ies-doc-seal">${sealHtml}</div>
            <div class="ies-doc-sig-wrap">
              <div class="ies-doc-sig-img">${sigHmHtml}</div>
              <div class="ies-doc-sig">Principal<small>Ideal English School</small></div>
            </div>
          </div>

          <div class="ies-doc-foot">
            <div>Issued on request of the student / guardian.</div>
            <div class="vf">For verification, mail us at<br><a>${esc(schEmail)}</a> quoting the Certificate No.</div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function buildBonafideCertificateHtml(s, options = {}) {
  if (!s) return "";
  const activeTpl = typeof sa_getActiveTemplate === "function" ? sa_getActiveTemplate("bonafide") : null;
  const sessionText = typeof AY !== "undefined" ? AY : "2026-27";
  const docInfo = iesReserveOrGetDocument("BC", s, { forceFresh: Boolean(options.forceFresh) });
  const issueDateDmy = typeof iesFormatDateDMY === "function" ? iesFormatDateDMY(docInfo.issueDate) : (docInfo.issueDate || "-");
  const dobDmy = typeof iesFormatDateDMY === "function" ? iesFormatDateDMY(s.dob) : (s.dob || "-");
  const pronouns = iesGetGenderPronouns(s.gender);
  const purposeVal = String(options.purpose || "").trim();

  if (activeTpl && activeTpl.fileData) {
    const rendered = sa_interpolateTemplate(activeTpl, {
      school_name: SCHOOL_NAME,
      school_address: SCHOOL_FULL_ADDR,
      student_name: esc(String(s.name || "").toUpperCase()),
      admission_number: esc(s.adm || ""),
      class: rom(s.cls),
      section: s.sec || "A",
      father_name: esc(s.father || s.guardian || "-"),
      mother_name: esc(s.mother || "-"),
      date_of_birth: dobDmy,
      academic_session: sessionText,
      issue_date: issueDateDmy
    });
    if (rendered) return rendered;
  }

  const schEmail = typeof SCHOOL_VERIFY_EMAIL !== "undefined" ? SCHOOL_VERIFY_EMAIL : "ies.dholai@zohomail.in";
  const sealHtml = typeof SVG_SCHOOL_SEAL !== "undefined" ? SVG_SCHOOL_SEAL : "<span>School Seal</span>";
  const sigHmHtml = typeof SVG_SIGNATURE_HM !== "undefined" ? SVG_SIGNATURE_HM : "";
  const dupBadge = docInfo.isDuplicate ? `<span class="ies-doc-dup-badge">Duplicate</span>` : "";

  return `
    <section class="ies-doc-page pg" id="bonafide-certificate" data-doc-type="BC" data-doc-no="${esc(docInfo.docNo)}">
      <div class="ies-doc-frame">
        <div class="ies-doc-frame-in">
          <div class="ies-doc-mono">IES</div>
          ${iesBuildOfficialLetterheadHtml()}

          <div class="ies-doc-title"><h2>BONAFIDE CERTIFICATE</h2></div>
          <div class="ies-doc-meta">
            <div>Certificate No.: <b data-field="certificate_no">${esc(docInfo.docNo)}</b>${dupBadge}</div>
            <div>Date: <b data-field="issue_date">${esc(issueDateDmy)}</b></div>
          </div>

          <p class="ies-doc-body-text">
            This is to certify that <span class="ies-doc-v" data-field="student_name">${esc(String(s.name || "").toUpperCase())}</span>,
            <span data-field="relation_word">${esc(pronouns.relation)}</span> of <span class="ies-doc-v" data-field="father_name">${esc(s.father || s.guardian || "-")}</span>
            and <span class="ies-doc-v" data-field="mother_name">${esc(s.mother || "-")}</span>, residing at
            <span class="ies-doc-v" data-field="address">${esc(s.addr || SCHOOL_FULL_ADDR)}</span>, is a bonafide student of this school and is
            presently studying in Class <span class="ies-doc-v" data-field="current_class">${esc(rom(s.cls))}</span> (Section <span data-field="section">${esc(s.sec || "A")}</span>)
            for the academic session <span class="ies-doc-v" data-field="academic_session">${esc(sessionText)}</span>.
            ${esc(pronouns.PossCap)} Admission No. is <span class="ies-doc-v" data-field="admission_no">${esc(s.adm || "-")}</span> and date of birth as per school records is
            <span class="ies-doc-v" data-field="dob">${esc(dobDmy)}</span>.
          </p>

          ${purposeVal ? `<p class="ies-doc-body-text" data-optional="purpose">This certificate is issued on request for the purpose of <span class="ies-doc-v" data-field="purpose">${esc(purposeVal)}</span>.</p>` : ""}

          <div class="ies-doc-spacer"></div>

          <div class="ies-doc-sign-row">
            <div class="ies-doc-seal">${sealHtml}</div>
            <div class="ies-doc-sig-wrap">
              <div class="ies-doc-sig-img">${sigHmHtml}</div>
              <div class="ies-doc-sig">Principal<small>Ideal English School</small></div>
            </div>
          </div>

          <div class="ies-doc-foot">
            <div>Issued on request of the student / guardian.</div>
            <div class="vf">For verification, mail us at<br><a>${esc(schEmail)}</a> quoting the Certificate No.</div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function buildTransferCertificateHtml(s, options = {}) {
  if (!s) return "";
  const activeTpl = typeof sa_getActiveTemplate === "function" ? sa_getActiveTemplate("transfer_cert") : null;
  const sessionText = typeof AY !== "undefined" ? AY : "2026-27";
  const docInfo = iesReserveOrGetDocument("TC", s, { forceFresh: Boolean(options.forceFresh) });
  const issueDateDmy = typeof iesFormatDateDMY === "function" ? iesFormatDateDMY(docInfo.issueDate) : (docInfo.issueDate || "-");
  const dobDmy = typeof iesFormatDateDMY === "function" ? iesFormatDateDMY(s.dob) : (s.dob || "-");
  const evRes = typeof getStudentEvalResult === "function" ? getStudentEvalResult(s.id) : { isPassed: true, resultLabel: "PROMOTED" };

  if (activeTpl && activeTpl.fileData) {
    const rendered = sa_interpolateTemplate(activeTpl, {
      school_name: SCHOOL_NAME,
      school_address: SCHOOL_FULL_ADDR,
      student_name: esc(String(s.name || "").toUpperCase()),
      admission_number: esc(s.adm || ""),
      class: rom(s.cls),
      father_name: esc(s.father || s.guardian || "-"),
      mother_name: esc(s.mother || "-"),
      date_of_birth: dobDmy,
      academic_session: sessionText,
      issue_date: issueDateDmy
    });
    if (rendered) return rendered;
  }

  const schEmail = typeof SCHOOL_VERIFY_EMAIL !== "undefined" ? SCHOOL_VERIFY_EMAIL : "ies.dholai@zohomail.in";
  const sealHtml = typeof SVG_SCHOOL_SEAL !== "undefined" ? SVG_SCHOOL_SEAL : "<span>School Seal</span>";
  const sigCtHtml = typeof SVG_SIGNATURE_CT !== "undefined" ? SVG_SIGNATURE_CT : "";
  const sigHmHtml = typeof SVG_SIGNATURE_HM !== "undefined" ? SVG_SIGNATURE_HM : "";
  const dupBadge = docInfo.isDuplicate ? `<span class="ies-doc-dup-badge">Duplicate</span>` : "";

  const duesText = options.duesStatus || (Number(s.due) > 0 ? `Balance Pending (${rs(s.due)})` : "Full Session Cleared");
  const reasonText = options.reason || "Parent's Request / Relocation";
  const qualifiedText = options.qualified || (evRes.isPassed && typeof getNextClassLabel === "function"
    ? `Yes, Promoted to Class ${getNextClassLabel(s.cls)}`
    : "Evaluations Completed");
  const conductText = options.conductGrade || "Very Good";

  return `
    <section class="ies-doc-page pg" id="transfer-certificate" data-doc-type="TC" data-doc-no="${esc(docInfo.docNo)}">
      <div class="ies-doc-frame">
        <div class="ies-doc-frame-in">
          <div class="ies-doc-mono">IES</div>
          ${iesBuildOfficialLetterheadHtml()}

          <div class="ies-doc-title"><h2>TRANSFER CERTIFICATE</h2></div>
          <div class="ies-doc-meta">
            <div>TC No.: <b>${esc(docInfo.docNo)}</b>${dupBadge}</div>
            <div>Admission No.: <b>${esc(s.adm || "-")}</b></div>
            <div>Date: <b>${esc(issueDateDmy)}</b></div>
          </div>

          <table class="ies-doc-tc-table">
            <tr><td>1. Name of the Pupil</td><td>${esc(String(s.name || "").toUpperCase())}</td></tr>
            <tr><td>2. Father's / Guardian's Name</td><td>${esc(String(s.father || s.guardian || "-").toUpperCase())}</td></tr>
            <tr><td>3. Mother's Name</td><td>${esc(String(s.mother || "-").toUpperCase())}</td></tr>
            <tr><td>4. Residential Address</td><td>${esc(s.addr || SCHOOL_FULL_ADDR)}</td></tr>
            <tr><td>5. Nationality</td><td>Indian</td></tr>
            <tr><td>6. Date of Birth (as recorded in Admission Register)</td><td>${esc(dobDmy)}</td></tr>
            <tr><td>7. Class in which the pupil last studied</td><td>Class ${esc(rom(s.cls))} (Section ${esc(s.sec || "A")})</td></tr>
            <tr><td>8. Academic Session</td><td>${esc(sessionText)}</td></tr>
            <tr><td>9. School Annual Examination Result</td><td>${esc(evRes.resultLabel || "Evaluations Completed")}</td></tr>
            <tr><td>10. Whether qualified for promotion to higher class</td><td>${esc(qualifiedText)}</td></tr>
            <tr><td>11. School fee dues clearance status</td><td>${esc(duesText)}</td></tr>
            <tr><td>12. Reason for leaving the school</td><td>${esc(reasonText)}</td></tr>
            <tr><td>13. General Conduct &amp; Character</td><td>${esc(conductText)}</td></tr>
          </table>

          <div class="ies-doc-spacer"></div>

          <div class="ies-doc-sign-row">
            <div class="ies-doc-sig-wrap">
              <div class="ies-doc-sig-img">${sigCtHtml}</div>
              <div class="ies-doc-sig">Class Teacher</div>
            </div>
            <div class="ies-doc-seal">${sealHtml}</div>
            <div class="ies-doc-sig-wrap">
              <div class="ies-doc-sig-img">${sigHmHtml}</div>
              <div class="ies-doc-sig">Principal<small>Ideal English School</small></div>
            </div>
          </div>

          <div class="ies-doc-foot">
            <div>TC Book Ref: 04 &middot; Verified Institutional Record</div>
            <div class="vf">For verification, mail us at<br><a>${esc(schEmail)}</a> quoting the TC No.</div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function buildClassResultSheetHtml(clsName) {
  const students = (S.stu || []).filter(s => String(s.cls) === String(clsName)).sort((a, b) => (Number(a.roll) || 0) - (Number(b.roll) || 0));
  const firstEv = students.length ? getStudentEvalResult(students[0].id) : getStudentEvalResult(0);
  const subHeaders = (firstEv.rows || []).map(r => r.s);

  return `
    <div class="pg" data-print-orientation="landscape" style="width: 280mm; min-height: 192mm; background: #fff; color: #1b2333; padding: 12mm; margin: 0 auto; box-shadow: 0 0 10px rgba(0,0,0,0.1); font-family: 'Inter', Arial, sans-serif; border: 1.5pt solid #14284b;">
      <div style="text-align: center; margin-bottom: 12px; border-bottom: 1.5pt solid #14284b; padding-bottom: 8px;">
        <h2 style="font-family: Georgia, 'Times New Roman', serif; font-size: 20px; margin: 0; color: #14284b;">${SCHOOL_NAME}</h2>
        <div style="font-size: 11px; color: #566175; margin-top: 2px;">${typeof SCHOOL_AFFILIATION !== "undefined" ? esc(SCHOOL_AFFILIATION) : ""} &middot; ${typeof SCHOOL_DOC_ADDR !== "undefined" ? esc(SCHOOL_DOC_ADDR) : esc(SCHOOL_FULL_ADDR)}</div>
        <div style="font-size: 13px; font-weight: 700; margin-top: 5px; color: #14284b;">CONSOLIDATED CLASS RESULT SHEET &middot; CLASS ${rom(clsName)} &middot; SESSION ${AY}</div>
      </div>

      <table class="ms-table" style="font-size: 11px; width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="background: #14284b; color: #fff;">
            <th style="background: #14284b; color: #fff;">Roll</th>
            <th style="background: #14284b; color: #fff;">Adm No</th>
            <th style="background: #14284b; color: #fff; text-align: left; padding-left: 6px;">Student Name</th>
            ${subHeaders.map(sub => `<th style="background: #14284b; color: #fff;">${esc(sub)}</th>`).join("")}
            <th style="background: #14284b; color: #fff;">Grand Total</th>
            <th style="background: #14284b; color: #fff;">Percent</th>
            <th style="background: #14284b; color: #fff;">Grade</th>
            <th style="background: #14284b; color: #fff;">Rank</th>
            <th style="background: #14284b; color: #fff;">Result</th>
          </tr>
        </thead>
        <tbody>
          ${students.map(s => {
            const r = getStudentEvalResult(s.id);
            const rank = typeof getStudentClassRank === "function" ? getStudentClassRank(s.id) : "-";
            const denom = r.totalFm > 0 ? r.totalFm : r.schemeFm;
            const resColor = r.resultLabel === "PASSED" ? "#15803d" : (r.resultLabel === "FAIL" ? "#b91c1c" : "#64748b");
            return `
              <tr>
                <td><b>${s.roll}</b></td>
                <td>${esc(s.adm)}</td>
                <td style="text-align: left; padding-left: 6px;"><b>${esc(s.name)}</b></td>
                ${subHeaders.map(subName => {
                  const foundRow = (r.rows || []).find(rw => rw.s === subName);
                  return `<td>${foundRow && foundRow.rowFm > 0 ? `${foundRow.rowMo}/${foundRow.rowFm}` : "-"}</td>`;
                }).join("")}
                <td><b>${r.totalFm > 0 ? r.totalMo : "-"}</b> / ${denom}</td>
                <td><b>${r.pct !== null ? r.pct.toFixed(1) + "%" : "-"}</b></td>
                <td><b>${esc(r.grade)}</b></td>
                <td><b>${esc(rank)}</b></td>
                <td><span style="color: ${resColor}; font-weight: 700;">${esc(r.resultLabel)}</span></td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>

      <div style="display: flex; justify-content: space-between; margin-top: 48px; font-size: 12px; color: #1b2333;">
        <span style="border-top: 1px solid #000; padding-top: 4px; width: 180px; text-align: center;">Class Teacher</span>
        <span style="border-top: 1px solid #000; padding-top: 4px; width: 180px; text-align: center;">Exam Controller</span>
        <span style="border-top: 1px solid #000; padding-top: 4px; width: 180px; text-align: center;">Principal</span>
      </div>
    </div>
  `;
}

// ==========================================================================
// 5. CERTIFICATE PREVIEW MODALS & QUICK PRINT FUNCTIONS
// ==========================================================================
function openBonafideCertificateModal(id, customOpts = {}) {
  const s = (S.stu || []).find(x => Number(x.id) === Number(id));
  if (!s) return;
  const html = buildBonafideCertificateHtml(s, customOpts);

  showModal(`
    <div class="modal-content modal-xl">
      <div class="modal-header">
        <div>
          <div class="modal-title">Bonafide Certificate &middot; ${esc(s.name)}</div>
          <small style="color:var(--text-muted);">Adm No: ${esc(s.adm)} &middot; Class ${rom(s.cls)} (${esc(s.sec || "A")})</small>
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div style="padding:10px 20px; background:var(--bg-subtle-panel); border-bottom:1px solid var(--border-subtle); display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
        <input type="text" id="bcPurposeInput" class="form-control" placeholder="Optional purpose (e.g., scholarship application, passport) — leave blank to omit line" value="${esc(customOpts.purpose || "")}" style="flex:1; min-width:240px; height:32px; font-size:12px;">
        <button type="button" class="btn btn-secondary btn-sm" onclick="openBonafideCertificateModal(${s.id}, { purpose: document.getElementById('bcPurposeInput').value })">Update Preview</button>
        <button type="button" class="btn btn-outline btn-sm" onclick="openBonafideCertificateModal(${s.id}, { purpose: document.getElementById('bcPurposeInput').value, forceFresh: true })">Issue Fresh No.</button>
      </div>
      <div class="modal-body" style="background: #cbd5e1; padding: 18px; overflow: auto;">
        <div class="ies-doc-preview-wrap" id="certPreviewContainer">
          ${html}
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary btn-sm" onclick="closeModal()">Close</button>
        <button class="btn btn-primary btn-sm" data-print-title="${esc("Bonafide Certificate - " + (s.name || "Student"))}" onclick="printElementHtml(document.getElementById('certPreviewContainer').innerHTML, this.getAttribute('data-print-title'))">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
          Print / Save as PDF
        </button>
      </div>
    </div>
  `);
}

function openCharacterCertificateModal(id, customOpts = {}) {
  const s = (S.stu || []).find(x => Number(x.id) === Number(id));
  if (!s) return;
  const sessionText = typeof AY !== "undefined" ? AY : "2026-27";
  const fromClassVal = customOpts.fromClass !== undefined ? customOpts.fromClass : (s.fromClass || rom(s.cls || "I"));
  const toClassVal = customOpts.toClass !== undefined ? customOpts.toClass : rom(s.cls || "I");
  const fromYearVal = customOpts.fromYear !== undefined ? customOpts.fromYear : (s.admYear || sessionText.slice(0, 4));
  const toYearVal = customOpts.toYear !== undefined ? customOpts.toYear : ("20" + sessionText.slice(-2));
  const conductVal = customOpts.conductGrade !== undefined ? customOpts.conductGrade : "good";

  const html = buildCharacterCertificateHtml(s, {
    fromClass: fromClassVal,
    toClass: toClassVal,
    fromYear: fromYearVal,
    toYear: toYearVal,
    conductGrade: conductVal,
    forceFresh: Boolean(customOpts.forceFresh)
  });

  const collectOpts = (fresh = false) => `{
    fromClass: document.getElementById('ccFromClassInput').value,
    toClass: document.getElementById('ccToClassInput').value,
    fromYear: document.getElementById('ccFromYearInput').value,
    toYear: document.getElementById('ccToYearInput').value,
    conductGrade: document.getElementById('ccConductInput').value,
    forceFresh: ${fresh ? "true" : "false"}
  }`;

  showModal(`
    <div class="modal-content modal-xl">
      <div class="modal-header">
        <div>
          <div class="modal-title">Character Certificate &middot; ${esc(s.name)}</div>
          <small style="color:var(--text-muted);">Adm No: ${esc(s.adm)} &middot; Class ${rom(s.cls)} (${esc(s.sec || "A")})</small>
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div style="padding:10px 20px; background:var(--bg-subtle-panel); border-bottom:1px solid var(--border-subtle); display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
        <label style="font-size:11px; color:var(--text-muted);">From Class</label>
        <input type="text" id="ccFromClassInput" class="form-control" value="${esc(fromClassVal)}" style="width:74px; height:30px; font-size:12px;">
        <label style="font-size:11px; color:var(--text-muted);">To Class</label>
        <input type="text" id="ccToClassInput" class="form-control" value="${esc(toClassVal)}" style="width:74px; height:30px; font-size:12px;">
        <label style="font-size:11px; color:var(--text-muted);">Period</label>
        <input type="text" id="ccFromYearInput" class="form-control" value="${esc(fromYearVal)}" style="width:70px; height:30px; font-size:12px;">
        <span style="font-size:12px;">to</span>
        <input type="text" id="ccToYearInput" class="form-control" value="${esc(toYearVal)}" style="width:70px; height:30px; font-size:12px;">
        <label style="font-size:11px; color:var(--text-muted);">Conduct</label>
        <select id="ccConductInput" class="form-select" style="width:120px; height:30px; font-size:12px;">
          ${["excellent", "very good", "good", "satisfactory"].map(c => `<option value="${c}" ${conductVal.toLowerCase() === c ? "selected" : ""}>${c}</option>`).join("")}
        </select>
        <button type="button" class="btn btn-secondary btn-sm" onclick="openCharacterCertificateModal(${s.id}, ${collectOpts(false)})">Update Preview</button>
        <button type="button" class="btn btn-outline btn-sm" onclick="openCharacterCertificateModal(${s.id}, ${collectOpts(true)})">Issue Fresh No.</button>
      </div>
      <div class="modal-body" style="background: #cbd5e1; padding: 18px; overflow: auto;">
        <div class="ies-doc-preview-wrap" id="certPreviewContainer">
          ${html}
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary btn-sm" onclick="closeModal()">Close</button>
        <button class="btn btn-primary btn-sm" data-print-title="${esc("Character Certificate - " + (s.name || "Student"))}" onclick="printElementHtml(document.getElementById('certPreviewContainer').innerHTML, this.getAttribute('data-print-title'))">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
          Print / Save as PDF
        </button>
      </div>
    </div>
  `);
}

function openTransferCertificateModal(id, customOpts = {}) {
  const s = (S.stu || []).find(x => Number(x.id) === Number(id));
  if (!s) return;
  const html = buildTransferCertificateHtml(s, customOpts);

  showModal(`
    <div class="modal-content modal-xl">
      <div class="modal-header">
        <div>
          <div class="modal-title">Transfer Certificate (TC) &middot; ${esc(s.name)}</div>
          <small style="color:var(--text-muted);">Adm No: ${esc(s.adm)} &middot; Class ${rom(s.cls)} (${esc(s.sec || "A")})</small>
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div style="padding:10px 20px; background:var(--bg-subtle-panel); border-bottom:1px solid var(--border-subtle); display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
        <input type="text" id="tcReasonInput" class="form-control" placeholder="Reason for leaving (default: Parent's Request / Relocation)" value="${esc(customOpts.reason || "")}" style="flex:1; min-width:220px; height:32px; font-size:12px;">
        <button type="button" class="btn btn-secondary btn-sm" onclick="openTransferCertificateModal(${s.id}, { reason: document.getElementById('tcReasonInput').value })">Update Preview</button>
        <button type="button" class="btn btn-outline btn-sm" onclick="openTransferCertificateModal(${s.id}, { reason: document.getElementById('tcReasonInput').value, forceFresh: true })">Issue Fresh No.</button>
      </div>
      <div class="modal-body" style="background: #cbd5e1; padding: 18px; overflow: auto;">
        <div class="ies-doc-preview-wrap" id="certPreviewContainer">
          ${html}
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary btn-sm" onclick="closeModal()">Close</button>
        <button class="btn btn-primary btn-sm" data-print-title="${esc("Transfer Certificate - " + (s.name || "Student"))}" onclick="printElementHtml(document.getElementById('certPreviewContainer').innerHTML, this.getAttribute('data-print-title'))">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
          Print / Save as PDF
        </button>
      </div>
    </div>
  `);
}

function printBonafideCertificate(id, opts = {}) {
  openBonafideCertificateModal(id, opts);
}

function printCharacterCertificate(id, opts = {}) {
  openCharacterCertificateModal(id, opts);
}

function printTransferCertificate(id, opts = {}) {
  openTransferCertificateModal(id, opts);
}

// ==========================================================================
// MODULE 14: PRINT CENTRE (SINGLE, WHOLE-CLASS BATCH & DOCUMENT REGISTER)
// ==========================================================================
let _prnActiveDocType = "progress_report";
let _prnRegSearch = "";

function _prnBuildExtraOptionsHtml(docType) {
  if (docType === "bonafide") {
    return `
      <div style="margin-top:12px; padding-top:12px; border-top:1px dashed var(--border-subtle); display:flex; gap:12px; flex-wrap:wrap; align-items:end;">
        <div class="form-group" style="flex:1; min-width:240px; margin-bottom:0;">
          <label class="form-label">Purpose of Certificate (Optional — leave empty to omit line)</label>
          <input type="text" class="form-control" id="prnBonafidePurpose" placeholder="e.g. scholarship application, bank account opening, passport...">
        </div>
      </div>
    `;
  }
  if (docType === "character_cert") {
    const sess = typeof AY !== "undefined" ? AY : "2026-27";
    return `
      <div style="margin-top:12px; padding-top:12px; border-top:1px dashed var(--border-subtle); display:grid; grid-template-columns:repeat(auto-fit, minmax(140px, 1fr)); gap:10px;">
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">From Class</label>
          <input type="text" class="form-control" id="prnCcFromClass" placeholder="Auto (e.g. I)">
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">To Class</label>
          <input type="text" class="form-control" id="prnCcToClass" placeholder="Auto (Current)">
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">From Year</label>
          <input type="text" class="form-control" id="prnCcFromYear" value="${esc(sess.slice(0, 4))}">
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">To Year</label>
          <input type="text" class="form-control" id="prnCcToYear" value="${esc("20" + sess.slice(-2))}">
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Conduct &amp; Character</label>
          <select class="form-select" id="prnCcConduct">
            <option value="good" selected>good</option>
            <option value="very good">very good</option>
            <option value="excellent">excellent</option>
            <option value="satisfactory">satisfactory</option>
          </select>
        </div>
      </div>
    `;
  }
  if (docType === "progress_report") {
    return `
      <div style="margin-top:12px; padding-top:12px; border-top:1px dashed var(--border-subtle); display:flex; gap:12px; flex-wrap:wrap; align-items:end;">
        <div class="form-group" style="flex:1; min-width:240px; margin-bottom:0;">
          <label class="form-label">Custom Remarks Override (Optional — auto-computed by grade if left blank)</label>
          <input type="text" class="form-control" id="prnMsRemarks" placeholder="Leave blank to use automatic performance remarks">
        </div>
      </div>
    `;
  }
  return "";
}

function _prnBuildRegisterTableRows() {
  const reg = iesEnsureDocRegister();
  const q = String(_prnRegSearch || "").trim().toLowerCase();
  const typeLabel = { MS: "Marksheet", CC: "Character Cert", BC: "Bonafide Cert", TC: "Transfer Cert" };

  const rows = reg.records
    .slice()
    .reverse()
    .filter(r => !q ||
      String(r.docNo || "").toLowerCase().includes(q) ||
      String(r.name || "").toLowerCase().includes(q) ||
      String(r.adm || "").toLowerCase().includes(q) ||
      String(typeLabel[r.type] || r.type).toLowerCase().includes(q)
    )
    .slice(0, 50);

  if (!rows.length) {
    return `<tr><td colspan="7" style="text-align:center; color:var(--text-muted); padding:20px;">No issued document numbers recorded yet. Previewing or printing any Marksheet or Certificate logs its verification number here automatically.</td></tr>`;
  }

  return rows.map(r => `
    <tr>
      <td><code style="font-weight:700; color:var(--primary);">${esc(r.docNo)}</code></td>
      <td><span class="badge badge-info">${esc(typeLabel[r.type] || r.type)}</span></td>
      <td><b>${esc(r.name)}</b> <small style="color:var(--text-muted);">(${esc(r.adm || "-")})</small></td>
      <td>Class ${esc(rom(r.cls))}-${esc(r.sec || "A")}</td>
      <td>${esc(typeof iesFormatDateDMY === "function" ? iesFormatDateDMY(r.issueDate) : r.issueDate)}</td>
      <td>
        ${Number(r.printCount) > 1
          ? `<span class="badge badge-warning">Printed ${r.printCount}x (Duplicate)</span>`
          : (Number(r.printCount) === 1
              ? `<span class="badge badge-success">Issued (Original)</span>`
              : `<span class="badge badge-secondary">Reserved</span>`)}
      </td>
      <td style="text-align:right;">
        <button type="button" class="btn btn-outline btn-sm" onclick="prnReprintRegisteredDoc('${esc(r.docNo)}')">Preview / Reprint</button>
      </td>
    </tr>
  `).join("");
}

function prnReprintRegisteredDoc(docNo) {
  const reg = iesEnsureDocRegister();
  const rec = reg.records.find(r => r.docNo === docNo);
  if (!rec) return;
  const stu = (S.stu || []).find(s => Number(s.id) === Number(rec.studentId));
  if (!stu) {
    if (typeof showToast === "function") showToast("Student record no longer exists for this document.", "warning");
    return;
  }
  if (rec.type === "MS") return openStudentMarksheet(stu.id);
  if (rec.type === "CC") return openCharacterCertificateModal(stu.id);
  if (rec.type === "BC") return openBonafideCertificateModal(stu.id);
  if (rec.type === "TC") return openTransferCertificateModal(stu.id);
}

function renderPrintCentre() {
  const studentsInClass = (S.stu || []).filter(s => String(s.cls) === String(activeClass)).sort((a, b) => (Number(a.roll) || 0) - (Number(b.roll) || 0));

  $("#headerBanner").innerHTML = `
    <div class="banner-top">
      <div>
        <h1 class="banner-title">Document &amp; Printing Centre</h1>
        <p class="banner-sub">Official A4 Annual Progress Reports, Character &amp; Bonafide Certificates, TC, ID Cards, and Issued Verification Register</p>
      </div>
    </div>
  `;
  $("#statCards").innerHTML = "";

  const isStaffDoc = _prnActiveDocType === "employee_id";

  $("#pageContent").innerHTML = `
    <div class="card" style="margin-bottom: 24px;">
      <div class="card-header">
        <div class="card-title">Configure Document Generation &amp; Scope</div>
      </div>
      <div class="card-body">
        <div class="form-grid-3">
          <div class="form-group">
            <label class="form-label">Document Type *</label>
            <select class="form-select" id="prnDocType">
              <option value="progress_report" ${_prnActiveDocType === "progress_report" ? "selected" : ""}>Annual Progress Report (Marksheet)</option>
              <option value="character_cert" ${_prnActiveDocType === "character_cert" ? "selected" : ""}>Character Certificate</option>
              <option value="bonafide" ${_prnActiveDocType === "bonafide" ? "selected" : ""}>Bonafide Certificate</option>
              <option value="transfer_cert" ${_prnActiveDocType === "transfer_cert" ? "selected" : ""}>Transfer Certificate (TC)</option>
              <option value="student_id" ${_prnActiveDocType === "student_id" ? "selected" : ""}>Student Identity Card (Front + Back)</option>
              <option value="employee_id" ${_prnActiveDocType === "employee_id" ? "selected" : ""}>Employee Identity Card (Staff)</option>
              <option value="class_sheet" ${_prnActiveDocType === "class_sheet" ? "selected" : ""}>Class Result Sheet (Landscape)</option>
            </select>
          </div>

          <div class="form-group" id="prnClassGroup" style="${isStaffDoc ? "display:none;" : ""}">
            <label class="form-label">Class Filter</label>
            <select class="form-select" id="prnClassSelect">
              ${CLS.map(c => `<option value="${c}" ${String(c) === String(activeClass) ? "selected" : ""}>Class ${rom(c)} (${(S.stu || []).filter(s => String(s.cls) === String(c)).length} students)</option>`).join("")}
            </select>
          </div>

          <div class="form-group" id="prnScopeGroup">
            <label class="form-label">Print Scope</label>
            <select class="form-select" id="prnScopeSelect">
              ${isStaffDoc ? `
                <option value="whole_staff">All Staff Members (${(S.stf || []).length})</option>
                ${(S.stf || []).map(f => `<option value="${f.id}">${esc(f.name)} (${esc(f.desig)})</option>`).join("")}
              ` : `
                <option value="whole_class">Whole Class Batch (${studentsInClass.length} Students)</option>
                ${studentsInClass.map(s => `<option value="${s.id}">Single: Roll ${s.roll} &middot; ${esc(s.name)}</option>`).join("")}
              `}
            </select>
          </div>
        </div>

        <div id="prnExtraOptions">${_prnBuildExtraOptionsHtml(_prnActiveDocType)}</div>

        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 14px; flex-wrap: wrap; gap: 10px;">
          <small style="color: var(--text-muted);">
            A4 print mode hides browser margins &amp; preserves exact Navy/Gold colours. Choosing <b>"Whole Class Batch"</b> prints one official document per page cleanly.
          </small>
          <button class="btn btn-primary" onclick="generatePrintPreview()">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
            Generate Print Preview
          </button>
        </div>
      </div>
    </div>

    <!-- Live Preview Target Container -->
    <div class="card" id="printPreviewCard" style="display: none; margin-bottom: 24px;">
      <div class="card-header">
        <div class="card-title" id="previewTitle">Document Preview</div>
        <div style="display: flex; gap: 10px;">
          <button class="btn btn-success btn-sm" onclick="executeBrowserPrint()">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
            Print / Save as PDF
          </button>
        </div>
      </div>
      <div class="card-body ies-doc-preview-wrap" id="printPreviewBody" style="background: #cbd5e1; padding: 24px; overflow-x: auto;"></div>
    </div>

    <!-- Issued Document Numbers Verification Register -->
    <div class="card">
      <div class="card-header" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div>
          <div class="card-title">Issued Document Verification Register</div>
          <small style="color:var(--text-muted);">Official register for confirming Marksheet &amp; Certificate authenticity via <b>${typeof SCHOOL_VERIFY_EMAIL !== "undefined" ? esc(SCHOOL_VERIFY_EMAIL) : "ies.dholai@zohomail.in"}</b></small>
        </div>
        <input type="text" id="prnRegSearchInput" class="form-control" placeholder="Search Document No., student name, adm no..." value="${esc(_prnRegSearch)}" style="width: 260px; height: 34px; font-size: 12px;">
      </div>
      <div class="card-body" style="padding: 0;">
        <div class="table-responsive">
          <table class="argon-table">
            <thead>
              <tr>
                <th>Document / Cert No.</th>
                <th>Type</th>
                <th>Student</th>
                <th>Class</th>
                <th>Issue Date</th>
                <th>Status</th>
                <th style="text-align:right;">Action</th>
              </tr>
            </thead>
            <tbody id="prnRegTableBody">
              ${_prnBuildRegisterTableRows()}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  $("#prnClassSelect")?.addEventListener("change", e => {
    activeClass = e.target.value;
    renderPrintCentre();
  });

  $("#prnDocType")?.addEventListener("change", e => {
    _prnActiveDocType = e.target.value;
    renderPrintCentre();
  });

  $("#prnRegSearchInput")?.addEventListener("input", e => {
    _prnRegSearch = e.target.value;
    const tb = document.getElementById("prnRegTableBody");
    if (tb) tb.innerHTML = _prnBuildRegisterTableRows();
  });
}

function generatePrintPreview() {
  const docType = $("#prnDocType").value;
  const scope = $("#prnScopeSelect").value;
  const previewCard = $("#printPreviewCard");
  const previewBody = $("#printPreviewBody");
  const previewTitle = $("#previewTitle");

  const classStudents = (S.stu || [])
    .filter(s => String(s.cls) === String(activeClass))
    .sort((a, b) => (Number(a.roll) || 0) - (Number(b.roll) || 0));

  let htmlContent = "";

  if (docType === "progress_report") {
    const remarksOverride = (document.getElementById("prnMsRemarks")?.value || "").trim();
    const opts = remarksOverride ? { remarks: remarksOverride } : {};
    if (scope === "whole_class") {
      if (!classStudents.length) {
        if (typeof showToast === "function") showToast("No students in selected class.", "warning");
        return;
      }
      htmlContent = classStudents.map((s, idx) => buildProgressReportHtml(s, idx + 1, classStudents.length, opts)).join("");
      previewTitle.innerText = `Annual Progress Reports · Class ${rom(activeClass)} (${classStudents.length} Pages)`;
    } else {
      const s = (S.stu || []).find(x => Number(x.id) === parseInt(scope, 10));
      if (!s) return;
      htmlContent = buildProgressReportHtml(s, 1, 1, opts);
      previewTitle.innerText = `Annual Progress Report · ${s.name} (Roll ${s.roll})`;
    }
  } else if (docType === "character_cert") {
    const ccOpts = {
      fromClass: (document.getElementById("prnCcFromClass")?.value || "").trim() || undefined,
      toClass: (document.getElementById("prnCcToClass")?.value || "").trim() || undefined,
      fromYear: (document.getElementById("prnCcFromYear")?.value || "").trim() || undefined,
      toYear: (document.getElementById("prnCcToYear")?.value || "").trim() || undefined,
      conductGrade: (document.getElementById("prnCcConduct")?.value || "good").trim()
    };
    if (scope === "whole_class") {
      if (!classStudents.length) {
        if (typeof showToast === "function") showToast("No students in selected class.", "warning");
        return;
      }
      htmlContent = classStudents.map(s => buildCharacterCertificateHtml(s, ccOpts)).join("");
      previewTitle.innerText = `Character Certificates · Class ${rom(activeClass)} (${classStudents.length} Pages)`;
    } else {
      const s = (S.stu || []).find(x => Number(x.id) === parseInt(scope, 10));
      if (!s) return;
      htmlContent = buildCharacterCertificateHtml(s, ccOpts);
      previewTitle.innerText = `Character Certificate · ${s.name}`;
    }
  } else if (docType === "bonafide") {
    const bcOpts = {
      purpose: (document.getElementById("prnBonafidePurpose")?.value || "").trim()
    };
    if (scope === "whole_class") {
      if (!classStudents.length) {
        if (typeof showToast === "function") showToast("No students in selected class.", "warning");
        return;
      }
      htmlContent = classStudents.map(s => buildBonafideCertificateHtml(s, bcOpts)).join("");
      previewTitle.innerText = `Bonafide Certificates · Class ${rom(activeClass)} (${classStudents.length} Pages)`;
    } else {
      const s = (S.stu || []).find(x => Number(x.id) === parseInt(scope, 10));
      if (!s) return;
      htmlContent = buildBonafideCertificateHtml(s, bcOpts);
      previewTitle.innerText = `Bonafide Certificate · ${s.name}`;
    }
  } else if (docType === "transfer_cert") {
    if (scope === "whole_class") {
      if (!classStudents.length) {
        if (typeof showToast === "function") showToast("No students in selected class.", "warning");
        return;
      }
      htmlContent = classStudents.map(s => buildTransferCertificateHtml(s)).join("");
      previewTitle.innerText = `Transfer Certificates (TC) · Class ${rom(activeClass)} (${classStudents.length} Pages)`;
    } else {
      const s = (S.stu || []).find(x => Number(x.id) === parseInt(scope, 10));
      if (!s) return;
      htmlContent = buildTransferCertificateHtml(s);
      previewTitle.innerText = `Transfer Certificate (TC) · ${s.name}`;
    }
  } else if (docType === "student_id") {
    if (scope === "whole_class") {
      if (!classStudents.length) {
        if (typeof showToast === "function") showToast("No students in selected class.", "warning");
        return;
      }
      htmlContent = classStudents.map(s => buildStudentIdCardHtml(s)).join("");
      previewTitle.innerText = `Student Identity Cards (Batch) · Class ${rom(activeClass)}`;
    } else {
      const s = (S.stu || []).find(x => Number(x.id) === parseInt(scope, 10));
      if (!s) return;
      htmlContent = buildStudentIdCardHtml(s);
      previewTitle.innerText = `Student Identity Card · ${s.name}`;
    }
  } else if (docType === "employee_id") {
    if (scope === "whole_staff") {
      htmlContent = `<div style="display:flex; flex-wrap:wrap; gap:20px; justify-content:center;">` +
        (S.stf || []).map(f => buildEmployeeIdCardHtml(f)).join("") +
      `</div>`;
      previewTitle.innerText = `All Employee ID Cards (${(S.stf || []).length} Staff)`;
    } else {
      const f = (S.stf || []).find(x => Number(x.id) === parseInt(scope, 10));
      if (!f) return;
      htmlContent = buildEmployeeIdCardHtml(f);
      previewTitle.innerText = `Employee ID Card · ${f.name}`;
    }
  } else if (docType === "class_sheet") {
    htmlContent = buildClassResultSheetHtml(activeClass);
    previewTitle.innerText = `Class Result Sheet (Landscape) · Class ${rom(activeClass)}`;
  }

  previewBody.innerHTML = htmlContent;
  previewCard.style.display = "block";
  const tb = document.getElementById("prnRegTableBody");
  if (tb) tb.innerHTML = _prnBuildRegisterTableRows();
  previewCard.scrollIntoView({ behavior: "smooth" });
}

function executeBrowserPrint() {
  const previewBody = document.getElementById("printPreviewBody");
  const titleEl = document.getElementById("previewTitle");
  const content = previewBody ? previewBody.innerHTML : "";
  const docTitle = titleEl ? titleEl.innerText : "Ideal English School Document";
  printElementHtml(content, docTitle);
}
