// ==========================================
// MODULE 7: 4-EXAMINATION MARKS ENTRY & RESULTS
// Exams: 1ST UNIT TEST, HALF YEARLY, 2ND UNIT TEST, ANNUAL EXAMINATION
// Access: Subject-Teacher (assigned Class + Subject only) & Admin/Higher-Post (all)
// ==========================================

let activeExamViewMode = ""; // "" (auto: "subject" for Teacher, "student" or "subject" for Admin), "subject", "student"
let activeExamSubject = "";
let activeExamSlot = "all"; // "all" or "0" | "1" | "2" | "3"
let activeExamSection = "all";

function _iesGetExamRowsForStudent(studentId) {
  const baseRes = typeof getStudentEvalResult === "function" ? getStudentEvalResult(studentId) : {
    rows: [],
    totalFm: 0,
    totalMo: 0,
    totalCount: 0,
    pct: null,
    grade: "-",
    gradeRemark: "-",
    isComplete: false,
    isPassed: false
  };
  const extraSubs = typeof getMarkableSubjectsList === "function" ? getMarkableSubjectsList() : [];
  const schemeKeys = new Set(baseRes.rows.map(r => normalizeSubjectKeyForMarks(r.s)));
  const studentMarks = (S.ev && S.ev[studentId]) || {};
  const extraRows = [];

  extraSubs.forEach(subKey => {
    if (schemeKeys.has(subKey)) return;
    const vals = studentMarks[subKey] || [];
    const F = [50, 50, 50, 50];
    let rowFm = 0;
    let rowMo = 0;
    F.forEach((full, idx) => {
      if (vals[idx] !== undefined && vals[idx] !== "") {
        rowFm += full;
        rowMo += Number(vals[idx]);
      }
    });
    extraRows.push({
      s: subKey,
      F,
      vals,
      rowFm,
      rowMo,
      isExtra: true
    });
  });

  return {
    baseRes,
    allRows: baseRes.rows.concat(extraRows)
  };
}

function _iesApplyMarkEntryLocally(studentId, subj, evIdx, numericValOrEmpty) {
  const normSub = typeof normalizeSubjectKeyForMarks === "function"
    ? normalizeSubjectKeyForMarks(subj)
    : String(subj || "").trim().toUpperCase();
  S.ev = S.ev || {};
  S.ev[studentId] = S.ev[studentId] || {};
  S.ev[studentId][normSub] = Array.isArray(S.ev[studentId][normSub]) ? S.ev[studentId][normSub] : [];
  S.ev[studentId][normSub][evIdx] = numericValOrEmpty;
  if (typeof recordMarksEditMeta === "function") {
    recordMarksEditMeta(studentId, normSub);
  }
}

async function _iesSyncMarksToServer(entries) {
  if (!Array.isArray(entries) || entries.length === 0) return true;
  try {
    const resp = await fetch("api/examinations/index.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ entries })
    });
    const res = await resp.json().catch(() => null);
    if (!resp.ok || (res && res.success === false)) {
      if (resp.status === 403) {
        showToast((res && res.message) || "Permission denied: You are not assigned to teach this subject in this class.", "danger");
        if (typeof syncFromServerState === "function") {
          await syncFromServerState(true);
          renderExaminations();
        }
      }
      return false;
    }
    if (res && res.version && typeof _iesLastSyncedVersion !== "undefined") {
      _iesLastSyncedVersion = Math.max(_iesLastSyncedVersion, Number(res.version) || 0);
      if (S) S._meta = Object.assign({}, S._meta || {}, { serverVersion: _iesLastSyncedVersion });
    }
    return true;
  } catch (err) {
    return false;
  }
}

function renderExaminations() {
  if (typeof syncFromServerState === "function") {
    syncFromServerState(false).then(changed => {
      if (changed && currentView === "exm") {
        if (typeof document !== "undefined" && document.activeElement) {
          const tag = String(document.activeElement.tagName || "").toUpperCase();
          if (tag === "INPUT" || tag === "SELECT") return;
        }
        renderExaminations();
      }
    }).catch(() => {});
  }

  const examTypes = typeof getExamTypesList === "function" ? getExamTypesList() : [
    { idx: 0, code: "E1", name: "1ST UNIT TEST", short: "1st Unit Test" },
    { idx: 1, code: "E2", name: "HALF YEARLY", short: "Half Yearly" },
    { idx: 2, code: "E3", name: "2ND UNIT TEST", short: "2nd Unit Test" },
    { idx: 3, code: "E4", name: "ANNUAL EXAMINATION", short: "Annual Exam" }
  ];

  const isStudentPortal = currentRole === "Student" || currentRole === "Parent";
  const isTeacherRole = currentRole === "Teacher";
  const isHigherPost = typeof isCurrentUserHigherPostForMarks === "function"
    ? isCurrentUserHigherPostForMarks()
    : ["SuperAdmin", "Admin", "Principal", "DataOperator"].includes(currentRole);
  const isAdminOverride = typeof isCurrentUserAdminMarksOverride === "function"
    ? isCurrentUserAdminMarksOverride()
    : ["SuperAdmin", "Admin", "Principal"].includes(currentRole);

  const activeTeacher = isTeacherRole && typeof getActiveSessionStaff === "function" ? getActiveSessionStaff() : null;
  const teacherAssignments = isTeacherRole && typeof getTeacherSubjectAssignments === "function"
    ? getTeacherSubjectAssignments(activeTeacher)
    : [];
  const teacherAllowedClasses = isTeacherRole && typeof getTeacherAssignedClassesForMarks === "function"
    ? getTeacherAssignedClassesForMarks(activeTeacher)
    : [];

  let currentStudent = null;
  let studentsInClass = [];

  if (isStudentPortal) {
    currentStudent = typeof getActiveSessionStudent === "function" ? getActiveSessionStudent() : S.stu[0];
    if (currentStudent) {
      activeClass = currentStudent.cls;
      activeStudentId = currentStudent.id;
      studentsInClass = [currentStudent];
    }
    activeExamViewMode = "student";
  } else if (isTeacherRole) {
    if (!teacherAllowedClasses.length) {
      $("#headerBanner").innerHTML = `
        <div class="banner-top">
          <div>
            <h1 class="banner-title">Examination Marks Entry &amp; Results</h1>
            <p class="banner-sub">Subject-Teacher Role Policy &middot; Session ${AY}</p>
          </div>
        </div>
      `;
      $("#statCards").innerHTML = "";
      $("#pageContent").innerHTML = `
        <div class="card" style="max-width:680px; margin:24px auto; text-align:center; padding:36px 26px; border-top:4px solid var(--warning);">
          <div style="font-size:38px; margin-bottom:12px;">&#128274;</div>
          <h2 style="font-size:1.25rem; font-weight:700; color:var(--heading); margin-bottom:10px;">No Subject-Class Assignment Found</h2>
          <p style="font-size:0.93rem; color:var(--text-secondary); line-height:1.55; margin-bottom:16px;">
            Marks entry is restricted strictly to the respective <b>Subject Teacher</b> of each class and subject.<br>
            Currently, <b>${esc((activeTeacher && activeTeacher.name) || "your teacher profile")}</b> has no class-subject assignments configured.
          </p>
          <div style="background:var(--bg-subtle-panel); border:1px solid var(--border-subtle); border-radius:8px; padding:12px 16px; font-size:0.84rem; color:var(--text-muted);">
            Ask Admin or Principal to open <b>Teacher Management &rarr; Edit Teacher</b> and assign your taught Classes &amp; Subjects.
          </div>
        </div>
      `;
      return;
    }

    if (!teacherAllowedClasses.includes(String(activeClass))) {
      activeClass = teacherAllowedClasses[0];
    }
    if (!activeExamViewMode) {
      activeExamViewMode = "subject";
    }
  } else {
    if (!CLS.includes(String(activeClass))) {
      activeClass = CLS[3] || CLS[0];
    }
    if (!activeExamViewMode) {
      activeExamViewMode = "student";
    }
  }

  const classOptions = isTeacherRole ? teacherAllowedClasses : CLS;
  const availableSections = typeof getClassAvailableSections === "function"
    ? getClassAvailableSections(activeClass)
    : ["A", "B"];
  if (activeExamSection !== "all" && !availableSections.includes(activeExamSection)) {
    activeExamSection = "all";
  }

  const allClassStudents = (S.stu || [])
    .filter(s => String(s.cls) === String(activeClass))
    .sort((a, b) => (Number(a.roll) || 0) - (Number(b.roll) || 0));

  studentsInClass = activeExamSection === "all"
    ? allClassStudents
    : allClassStudents.filter(s => String(s.sec || "A").toUpperCase() === activeExamSection);

  if (!isStudentPortal) {
    currentStudent = studentsInClass.find(s => Number(s.id) === Number(activeStudentId)) || studentsInClass[0] || allClassStudents[0] || null;
    if (currentStudent) activeStudentId = currentStudent.id;
  }

  const allMarkableSubjects = typeof getMarkableSubjectsList === "function"
    ? getMarkableSubjectsList()
    : EVS_SCHEME.map(x => x.s);
  const teacherClassSubjects = isTeacherRole && typeof getTeacherAssignedSubjectsForClass === "function"
    ? getTeacherAssignedSubjectsForClass(activeClass, activeTeacher)
    : [];
  const editableSubjectsForClass = isHigherPost ? allMarkableSubjects : teacherClassSubjects;

  if (!editableSubjectsForClass.includes(activeExamSubject)) {
    activeExamSubject = editableSubjectsForClass[0] || allMarkableSubjects[0] || "ENGLISH";
  }

  const evBundle = currentStudent ? _iesGetExamRowsForStudent(currentStudent.id) : null;
  const evRes = evBundle ? evBundle.baseRes : null;
  const studentRows = evBundle ? evBundle.allRows : [];

  const teacherScopeSummary = isTeacherRole
    ? teacherAssignments.map(a => `Class ${rom(a.cls)} · ${a.sub}`).join(" | ")
    : "";

  $("#headerBanner").innerHTML = `
    <div class="banner-top">
      <div>
        <h1 class="banner-title">${isStudentPortal ? "My Examination Results & Report Card" : "Examination Marks Entry & Results"}</h1>
        <p class="banner-sub">
          Session ${AY} &middot; Class ${rom(activeClass)}
          ${isTeacherRole ? ` &middot; Assigned Subject(s) in Class ${rom(activeClass)}: <b>${teacherClassSubjects.map(s => esc(s)).join(", ")}</b>` : ""}
          ${isAdminOverride ? ` &middot; <b>Admin / Higher-Post Full Edit Access</b>` : ""}
        </p>
      </div>
      <div class="banner-actions">
        ${isAdminOverride && !isStudentPortal ? `
          <button class="btn btn-white btn-sm" onclick="fillDemoMarksForClass()">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
            Fill Demo Marks (Whole Class)
          </button>
        ` : ""}
        ${currentStudent ? `
          <button class="btn btn-success btn-sm" onclick="openStudentMarksheet(${currentStudent.id})">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
            Print Progress Report
          </button>
        ` : ""}
      </div>
    </div>
  `;
  $("#statCards").innerHTML = "";

  const examPolicyBannerHtml = !isStudentPortal ? `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:12px 16px; margin-bottom:16px; background:var(--bg-subtle-panel); border:1px solid var(--border-subtle); border-left:4px solid ${isHigherPost ? '#3b82f6' : '#10b981'}; border-radius:10px;">
      <div style="font-size:12.5px; color:var(--text-main); line-height:1.45;">
        ${isTeacherRole
          ? `<b>&#128218; Subject-Teacher Marks Policy:</b> You can enter/edit marks <b>only</b> for your assigned Class &amp; Subject pairs (${teacherAssignments.length} assigned: <span style="color:var(--primary); font-weight:600;">${esc(teacherScopeSummary)}</span>). Other teachers' subjects remain locked.`
          : `<b>&#128737; ${esc(currentRole)} Override Access:</b> You can inspect and adjust marks across all classes, subjects, and all 4 examinations (<b>1ST UNIT TEST</b>, <b>HALF YEARLY</b>, <b>2ND UNIT TEST</b>, <b>ANNUAL EXAMINATION</b>).`
        }
      </div>
      <div style="display:flex; gap:6px;">
        <button type="button" class="btn btn-sm ${activeExamViewMode === 'subject' ? 'btn-primary' : 'btn-secondary'}" onclick="activeExamViewMode='subject'; renderExaminations();">
          Subject Marks Sheet (Class-Wise)
        </button>
        <button type="button" class="btn btn-sm ${activeExamViewMode === 'student' ? 'btn-primary' : 'btn-secondary'}" onclick="activeExamViewMode='student'; renderExaminations();">
          Student Progress Sheet
        </button>
      </div>
    </div>
  ` : "";

  if (!isStudentPortal && activeExamViewMode === "subject") {
    const visibleExams = activeExamSlot === "all"
      ? examTypes
      : examTypes.filter(et => String(et.idx) === String(activeExamSlot));
    const singleExamMode = visibleExams.length === 1;

    $("#pageContent").innerHTML = examPolicyBannerHtml + `
      <div class="card" style="margin-bottom: 20px;">
        <div class="card-header" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
          <div class="toolbar-filters">
            <select class="form-select" id="examClassSelect" style="width:auto; font-weight:600;" title="Select Class">
              ${classOptions.map(c => `<option value="${esc(c)}" ${String(c) === String(activeClass) ? "selected" : ""}>Class ${rom(c)}</option>`).join("")}
            </select>

            <select class="form-select" id="examSectionSelect" style="width:auto;" title="Filter Section">
              <option value="all" ${activeExamSection === "all" ? "selected" : ""}>All Sections</option>
              ${availableSections.map(sec => `<option value="${esc(sec)}" ${activeExamSection === sec ? "selected" : ""}>Section ${esc(sec)}</option>`).join("")}
            </select>

            <select class="form-select" id="examSubjectSelect" style="width:auto; font-weight:700;" title="Select Subject">
              ${editableSubjectsForClass.map(sub => `<option value="${esc(sub)}" ${sub === activeExamSubject ? "selected" : ""}>Subject: ${esc(sub)}</option>`).join("")}
            </select>

            <select class="form-select" id="examTypeSelect" style="width:auto; font-weight:600;" title="Select Examination">
              <option value="all" ${activeExamSlot === "all" ? "selected" : ""}>All 4 Examinations</option>
              ${examTypes.map(et => `<option value="${et.idx}" ${String(activeExamSlot) === String(et.idx) ? "selected" : ""}>${esc(et.name)}</option>`).join("")}
            </select>
          </div>

          <div style="display:flex; align-items:center; gap:8px; font-size:12px; color:var(--text-muted);">
            <span class="badge badge-primary">${esc(activeExamSubject)}</span>
            <span>${studentsInClass.length} Student${studentsInClass.length === 1 ? "" : "s"}</span>
          </div>
        </div>

        <div class="card-body" style="padding:0;">
          ${studentsInClass.length ? `
            <div class="table-responsive">
              <table class="argon-table">
                <thead>
                  <tr>
                    <th style="width:70px;">Roll</th>
                    <th>Student Name &amp; Adm No</th>
                    ${visibleExams.map(et => {
                      const fm = typeof getExamSubjectMaxMarks === "function" ? getExamSubjectMaxMarks(activeExamSubject, et.idx) : 50;
                      return `<th>${esc(et.name)} <small style="font-weight:500; opacity:0.8;">(FM ${fm})</small></th>`;
                    }).join("")}
                    ${!singleExamMode ? `<th>Subject Total</th>` : ""}
                    <th>Last Updated</th>
                  </tr>
                </thead>
                <tbody>
                  ${studentsInClass.map(stu => {
                    const stuMarks = (S.ev && S.ev[stu.id] && S.ev[stu.id][activeExamSubject]) || [];
                    const canEditSub = typeof canCurrentUserEditSubjectMarks === "function"
                      ? canCurrentUserEditSubjectMarks(stu.cls, activeExamSubject)
                      : isHigherPost;
                    let sumMo = 0;
                    let sumFm = 0;
                    examTypes.forEach(et => {
                      const fm = typeof getExamSubjectMaxMarks === "function" ? getExamSubjectMaxMarks(activeExamSubject, et.idx) : 50;
                      if (stuMarks[et.idx] !== undefined && stuMarks[et.idx] !== "") {
                        sumMo += Number(stuMarks[et.idx]);
                        sumFm += fm;
                      }
                    });
                    const meta = typeof getMarksEditMeta === "function" ? getMarksEditMeta(stu.id, activeExamSubject) : null;
                    return `
                      <tr>
                        <td><b>#${stu.roll}</b></td>
                        <td>
                          <div style="font-weight:700; color:var(--heading);">${esc(stu.name)}</div>
                          <small style="color:var(--text-muted);">Adm: ${esc(stu.adm)} &middot; Sec ${esc(stu.sec || "A")}</small>
                        </td>
                        ${visibleExams.map(et => {
                          const fm = typeof getExamSubjectMaxMarks === "function" ? getExamSubjectMaxMarks(activeExamSubject, et.idx) : 50;
                          const val = stuMarks[et.idx] !== undefined ? stuMarks[et.idx] : "";
                          return `
                            <td>
                              <div style="display:flex; align-items:center; gap:6px;">
                                ${canEditSub ? `
                                  <input type="number" step="0.5" min="0" max="${fm}"
                                    class="form-control ev-sheet-input"
                                    data-sid="${stu.id}"
                                    data-subject="${esc(activeExamSubject)}"
                                    data-ev="${et.idx}"
                                    data-max="${fm}"
                                    value="${val !== "" ? val : ""}"
                                    style="width:78px; text-align:center; font-weight:700;">
                                ` : `
                                  <span style="min-width:44px; display:inline-block; text-align:center; font-weight:700;">${val !== "" ? val : "-"}</span>
                                `}
                                <small style="color:var(--text-muted);">/ ${fm}</small>
                              </div>
                            </td>
                          `;
                        }).join("")}
                        ${!singleExamMode ? `<td><b>${sumFm > 0 ? `${sumMo} / ${sumFm}` : "-"}</b></td>` : ""}
                        <td style="font-size:11.5px; color:var(--text-muted);">
                          ${meta ? `<div><b>${esc(meta.lastEditedBy || "-")}</b></div><div>${esc(meta.lastEditedAt || "")}</div>` : `<span style="opacity:0.7;">Not recorded</span>`}
                        </td>
                      </tr>
                    `;
                  }).join("")}
                </tbody>
              </table>
            </div>
            <div style="padding:12px 18px; background:var(--bg-subtle-panel); border-top:1px solid var(--border-subtle); font-size:0.8rem; color:var(--text-muted); display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;">
              <span>Marks are validated against full marks, auto-saved immediately, and synced with the school database.</span>
              <span>Active Exam Columns: <b>1ST UNIT TEST</b> &middot; <b>HALF YEARLY</b> &middot; <b>2ND UNIT TEST</b> &middot; <b>ANNUAL EXAMINATION</b></span>
            </div>
          ` : `
            <div class="empty-state">No students found in Class ${rom(activeClass)}${activeExamSection !== "all" ? ` (Section ${esc(activeExamSection)})` : ""}.</div>
          `}
        </div>
      </div>
    `;

    $("#examClassSelect")?.addEventListener("change", e => {
      activeClass = e.target.value;
      activeExamSection = "all";
      const firstInClass = (S.stu || []).find(s => String(s.cls) === String(activeClass));
      if (firstInClass) activeStudentId = firstInClass.id;
      renderExaminations();
    });
    $("#examSectionSelect")?.addEventListener("change", e => {
      activeExamSection = e.target.value;
      renderExaminations();
    });
    $("#examSubjectSelect")?.addEventListener("change", e => {
      activeExamSubject = e.target.value;
      renderExaminations();
    });
    $("#examTypeSelect")?.addEventListener("change", e => {
      activeExamSlot = e.target.value;
      renderExaminations();
    });

    $$(".ev-sheet-input").forEach(input => {
      input.addEventListener("change", async e => {
        if (typeof guardActionPerm === "function" && !guardActionPerm("edit", "update examination marks", "exm")) {
          renderExaminations();
          return;
        }
        const sid = parseInt(e.target.dataset.sid, 10);
        const subj = e.target.dataset.subject;
        const evIdx = parseInt(e.target.dataset.ev, 10);
        const maxFm = parseFloat(e.target.dataset.max);
        const val = e.target.value.trim();

        const stuObj = (S.stu || []).find(x => Number(x.id) === sid);
        const stuCls = stuObj ? stuObj.cls : activeClass;
        if (typeof canCurrentUserEditSubjectMarks === "function" && !canCurrentUserEditSubjectMarks(stuCls, subj)) {
          showToast(`Permission denied: You are not assigned to teach ${subj} in Class ${rom(stuCls)}.`, "danger");
          renderExaminations();
          return;
        }

        if (val !== "") {
          const num = parseFloat(val);
          if (isNaN(num) || num < 0 || num > maxFm) {
            showToast(`Marks for ${subj} (${examTypes[evIdx]?.name || "Exam"}) must be between 0 and ${maxFm}`, "warning");
            e.target.value = "";
            return;
          }
        }

        const parsedVal = val !== "" ? parseFloat(val) : "";
        _iesApplyMarkEntryLocally(sid, subj, evIdx, parsedVal);
        saveState({ immediate: true });
        logAction(`Marks updated for student #${sid} in ${subj} (${examTypes[evIdx]?.name || ("Exam " + (evIdx + 1))})`);
        await _iesSyncMarksToServer([{ studentId: sid, subject: subj, evIdx, marks: parsedVal }]);
        if (typeof pushStateToServerNow === "function") pushStateToServerNow();
        renderExaminations();
      });
    });
    return;
  }

  // Student Progress View (Student/Parent read-only OR Subject-scoped Teacher / Higher-Post Student view)
  $("#pageContent").innerHTML = examPolicyBannerHtml + `
    <div class="card" style="margin-bottom: 20px;">
      <div class="card-header">
        <div class="toolbar-filters">
          ${!isStudentPortal ? `
            <select class="form-select" id="examClassSelect" style="width: auto;">
              ${classOptions.map(c => `<option value="${esc(c)}" ${String(c) === String(activeClass) ? "selected" : ""}>Class ${rom(c)}</option>`).join("")}
            </select>

            ${studentsInClass.length ? `
              <select class="form-select" id="examStudentSelect" style="width: auto;">
                ${studentsInClass.map(s => `<option value="${s.id}" ${Number(s.id) === Number(activeStudentId) ? "selected" : ""}>Roll ${s.roll} &middot; ${esc(s.name)} (${esc(s.adm)})</option>`).join("")}
              </select>
            ` : ""}
          ` : `
            <div style="font-size:0.9rem;font-weight:700;color:var(--heading);">
              ${currentStudent ? `${esc(currentStudent.name)} &middot; Adm No: ${esc(currentStudent.adm)} &middot; Class ${rom(currentStudent.cls)}` : ""}
            </div>
          `}
        </div>

        ${evRes ? `
          <div style="display: flex; gap: 14px; font-size: 0.85rem; align-items: center; flex-wrap:wrap;">
            <span>Marks: <b>${evRes.totalMo}</b> / ${evRes.totalFm}</span>
            <span>Percentage: <b>${evRes.pct !== null ? evRes.pct.toFixed(2) + "%" : "-"}</b></span>
            <span>Grade: <span class="badge badge-primary">${evRes.grade}</span></span>
            <span>Result: <span class="badge ${evRes.isPassed ? 'badge-success' : 'badge-danger'}">${evRes.isPassed ? 'PASSED' : 'PENDING'}</span></span>
          </div>
        ` : ""}
      </div>

      <div class="card-body" style="padding: 0;">
        ${currentStudent ? `
          <div class="table-responsive">
            <table class="argon-table">
              <thead>
                <tr>
                  <th style="width: 240px;">Subject Name</th>
                  ${examTypes.map(et => `<th>${esc(et.name)} (FM)</th>`).join("")}
                  <th>Subject Total</th>
                </tr>
              </thead>
              <tbody>
                ${studentRows.map(row => {
                  const canEditRow = !isStudentPortal && (
                    typeof canCurrentUserEditSubjectMarks === "function"
                      ? canCurrentUserEditSubjectMarks(currentStudent.cls, row.s)
                      : isHigherPost
                  );
                  return `
                  <tr>
                    <td>
                      <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                        <b>${esc(row.s)}</b>
                        ${!isStudentPortal && isTeacherRole
                          ? (canEditRow
                              ? `<span class="badge badge-success" style="font-size:9.5px;">Assigned</span>`
                              : `<span class="badge badge-secondary" style="font-size:9.5px;">Locked</span>`)
                          : ""}
                      </div>
                    </td>
                    ${row.F.map((full, evIdx) => `
                      <td>
                        <div style="display: flex; align-items: center; gap: 6px;">
                          ${(isStudentPortal || !canEditRow) ? `
                            <span style="min-width:44px;display:inline-block;text-align:center;font-weight:700;color:${!canEditRow && !isStudentPortal ? 'var(--text-muted)' : 'var(--text-main)'};" title="${!isStudentPortal && !canEditRow ? 'Assigned Subject Teacher Only' : ''}">${row.vals[evIdx] !== undefined && row.vals[evIdx] !== '' ? row.vals[evIdx] : '-'}</span>
                          ` : `
                            <input type="number" step="0.5" min="0" max="${full}"
                                   class="form-control ev-mark-input"
                                   data-subject="${esc(row.s)}"
                                   data-ev="${evIdx}"
                                   data-max="${full}"
                                   value="${row.vals[evIdx] !== undefined ? row.vals[evIdx] : ''}"
                                   style="width: 75px; text-align: center; font-weight: 700;">
                          `}
                          <small style="color: var(--text-muted);">/ ${full}</small>
                        </div>
                      </td>
                    `).join("")}
                    <td><b>${row.rowFm > 0 ? row.rowMo + " / " + row.rowFm : "-"}</b></td>
                  </tr>
                `;
                }).join("")}
              </tbody>
            </table>
          </div>
          <div style="padding: 12px 18px; background: var(--bg-subtle-panel); border-top: 1px solid var(--border-subtle); font-size: 0.8rem; color: var(--text-muted);">
            ${isStudentPortal
              ? "Read-only official examination statement. Contact your class teacher or office for score verification."
              : (isTeacherRole
                  ? "Only subjects assigned to you in this class are editable. Marks for other subjects are locked for their respective subject teachers."
                  : "Note: Marks are validated against full marks and auto-saved. Blank evaluations are left blank and never penalized as zero.")}
          </div>
        ` : `
          <div class="empty-state">No students found in Class ${rom(activeClass)}.</div>
        `}
      </div>
    </div>
  `;

  if (isStudentPortal) return;

  const classSel = $("#examClassSelect");
  if (classSel) {
    classSel.addEventListener("change", e => {
      activeClass = e.target.value;
      const firstInClass = (S.stu || []).find(s => String(s.cls) === String(activeClass));
      if (firstInClass) activeStudentId = firstInClass.id;
      renderExaminations();
    });
  }

  const studentSelect = $("#examStudentSelect");
  if (studentSelect) {
    studentSelect.addEventListener("change", e => {
      activeStudentId = parseInt(e.target.value, 10);
      renderExaminations();
    });
  }

  $$(".ev-mark-input").forEach(input => {
    input.addEventListener("change", async e => {
      if (typeof guardActionPerm === "function" && !guardActionPerm("edit", "update examination marks", "exm")) {
        renderExaminations();
        return;
      }
      const subj = e.target.dataset.subject;
      const evIdx = parseInt(e.target.dataset.ev, 10);
      const maxFm = parseFloat(e.target.dataset.max);
      const val = e.target.value.trim();

      const stuCls = currentStudent ? currentStudent.cls : activeClass;
      if (typeof canCurrentUserEditSubjectMarks === "function" && !canCurrentUserEditSubjectMarks(stuCls, subj)) {
        showToast(`Permission denied: You are not assigned to teach ${subj} in Class ${rom(stuCls)}.`, "danger");
        renderExaminations();
        return;
      }

      if (val !== "") {
        const num = parseFloat(val);
        if (isNaN(num) || num < 0 || num > maxFm) {
          showToast(`Marks for ${subj} (${examTypes[evIdx]?.name || "Exam"}) must be between 0 and ${maxFm}`, "warning");
          e.target.value = "";
          return;
        }
      }

      const parsedVal = val !== "" ? parseFloat(val) : "";
      _iesApplyMarkEntryLocally(activeStudentId, subj, evIdx, parsedVal);
      saveState({ immediate: true });
      logAction(`Marks updated for student #${activeStudentId} in ${subj} (${examTypes[evIdx]?.name || ("Exam " + (evIdx + 1))})`);
      await _iesSyncMarksToServer([{ studentId: activeStudentId, subject: subj, evIdx, marks: parsedVal }]);
      if (typeof pushStateToServerNow === "function") pushStateToServerNow();
      renderExaminations();
    });
  });
}

function fillDemoMarksForClass() {
  if (typeof guardActionPerm === "function" && !guardActionPerm("edit", "fill class examination marks", "exm")) return;
  if (typeof isCurrentUserAdminMarksOverride === "function" && !isCurrentUserAdminMarksOverride()) {
    showToast("Only Admin, Principal, or SuperAdmin can fill demo marks for the whole class.", "warning");
    return;
  }
  const students = (S.stu || []).filter(s => String(s.cls) === String(activeClass));
  const batchEntries = [];
  students.forEach(s => {
    S.ev[s.id] = S.ev[s.id] || {};
    EVS_SCHEME.forEach(item => {
      const generated = item.F.map(full => {
        const ratio = 0.5 + Math.random() * 0.45;
        return Math.round(full * ratio * 2) / 2;
      });
      S.ev[s.id][item.s] = generated;
      if (typeof recordMarksEditMeta === "function") recordMarksEditMeta(s.id, item.s);
      generated.forEach((m, evIdx) => {
        batchEntries.push({ studentId: s.id, subject: item.s, evIdx, marks: m });
      });
    });
  });
  saveState({ immediate: true });
  _iesSyncMarksToServer(batchEntries);
  if (typeof pushStateToServerNow === "function") pushStateToServerNow();
  logAction(`Filled demo examination marks for Class ${activeClass}`);
  showToast(`&#10003; Examination marks loaded for Class ${rom(activeClass)}`, "success");
  renderExaminations();
}

// ==========================================
// OFFICIAL MARKSHEET (ANNUAL PROGRESS REPORT) BUILDER
// ==========================================
function _iesFormatMarkCell(val) {
  if (val === undefined || val === null || String(val).trim() === "") return "-";
  if (typeof iesIsAbsentMark === "function" && iesIsAbsentMark(val)) {
    return `<span style="color:#b91c1c;font-weight:700;">AB</span>`;
  }
  return esc(String(val));
}

function buildProgressReportHtml(student, pageIndex = 1, totalPages = 1, options = {}) {
  if (!student) return "";
  const evRes = typeof getStudentEvalResult === "function"
    ? getStudentEvalResult(student.id)
    : { rows: [], totalFm: 0, totalMo: 0, schemeFm: 0, colMo: [0, 0, 0, 0], colFm: [0, 0, 0, 0], colSchemeFm: [0, 0, 0, 0], pct: null, grade: "-", gradeRemark: "-", resultLabel: "PENDING", isPassed: false };

  const attSummary = typeof getStudentAttendanceSummary === "function"
    ? getStudentAttendanceSummary(student.id)
    : { text: "-" };
  const classRank = typeof getStudentClassRank === "function"
    ? getStudentClassRank(student.id)
    : "-";
  const promotedTo = options.promotedTo !== undefined
    ? String(options.promotedTo || "").trim()
    : (evRes.isPassed && typeof getNextClassLabel === "function" ? getNextClassLabel(student.cls) : "");
  const remarksText = options.remarks !== undefined && String(options.remarks).trim()
    ? String(options.remarks).trim()
    : (evRes.gradeRemark || "Evaluations pending.");

  const docInfo = typeof iesReserveOrGetDocument === "function"
    ? iesReserveOrGetDocument("MS", student, { forceFresh: Boolean(options.forceFresh) })
    : { docNo: `IES/MS/${typeof AY !== "undefined" ? AY : "2026-27"}/${String(student.id || 1).padStart(4, "0")}`, issueDate: typeof today === "function" ? today() : "", isDuplicate: false };

  const issueDateDmy = typeof iesFormatDateDMY === "function"
    ? iesFormatDateDMY(docInfo.issueDate || (typeof today === "function" ? today() : ""))
    : (docInfo.issueDate || "-");
  const dobDmy = typeof iesFormatDateDMY === "function"
    ? iesFormatDateDMY(student.dob)
    : (student.dob || "-");

  const sessionText = typeof AY !== "undefined" ? AY : "2026-27";
  const schName = typeof SCHOOL_NAME !== "undefined" ? SCHOOL_NAME : "IDEAL ENGLISH SCHOOL";
  const schAff = typeof SCHOOL_AFFILIATION !== "undefined" ? SCHOOL_AFFILIATION : "Affiliated with Assam State School Education Board, Div-I";
  const schAddr = typeof SCHOOL_DOC_ADDR !== "undefined" ? SCHOOL_DOC_ADDR : "SADAGRAM, DHOLAI CO DISTRICT, CACHAR - 788114";
  const schUdise = typeof SCHOOL_UDISE !== "undefined" ? SCHOOL_UDISE : "18210306507";
  const schCode = typeof SCHOOL_CODE !== "undefined" ? SCHOOL_CODE : "05H0972";
  const schEmail = typeof SCHOOL_VERIFY_EMAIL !== "undefined" ? SCHOOL_VERIFY_EMAIL : "ies.dholai@zohomail.in";
  const logoHtml = typeof LOGO !== "undefined" && LOGO
    ? `<img src="${LOGO}" alt="IES Logo">`
    : `<span>IES</span>`;
  const sealHtml = typeof SVG_SCHOOL_SEAL !== "undefined" ? SVG_SCHOOL_SEAL : "<span>School Seal</span>";
  const sigCtHtml = typeof SVG_SIGNATURE_CT !== "undefined" ? SVG_SIGNATURE_CT : "";
  const sigHmHtml = typeof SVG_SIGNATURE_HM !== "undefined" ? SVG_SIGNATURE_HM : "";

  const colDenom = idx => {
    const entered = evRes.colFm && evRes.colFm[idx] ? evRes.colFm[idx] : 0;
    const scheme = evRes.colSchemeFm && evRes.colSchemeFm[idx] ? evRes.colSchemeFm[idx] : 0;
    return entered > 0 ? entered : scheme;
  };
  const colTotalVal = idx => {
    const entered = evRes.colFm && evRes.colFm[idx] ? evRes.colFm[idx] : 0;
    return entered > 0 ? evRes.colMo[idx] : "-";
  };
  const grandDenom = evRes.totalFm > 0 ? evRes.totalFm : (evRes.schemeFm || 0);

  // Header Full Marks labels (show common slot FM if uniform, else "FM")
  const colHeadFm = idx => {
    const fms = (evRes.rows || []).map(r => (r.F && r.F[idx]) || 0).filter(n => n > 0);
    if (!fms.length) return "-";
    const uniq = Array.from(new Set(fms));
    return uniq.length === 1 ? String(uniq[0]) : `${Math.min(...uniq)}–${Math.max(...uniq)}`;
  };
  const rowHeadFm = (() => {
    const fms = (evRes.rows || []).map(r => r.rowSchemeFm || 0).filter(n => n > 0);
    if (!fms.length) return "-";
    const uniq = Array.from(new Set(fms));
    return uniq.length === 1 ? String(uniq[0]) : `${Math.min(...uniq)}–${Math.max(...uniq)}`;
  })();

  const dupBadge = docInfo.isDuplicate ? `<span class="ies-doc-dup-badge">Duplicate</span>` : "";

  return `
    <section class="ies-doc-page pg" id="marksheet" data-doc-type="MS" data-doc-no="${esc(docInfo.docNo)}">
      <div class="ies-doc-frame">
        <div class="ies-doc-frame-in">
          <div class="ies-doc-mono">IES</div>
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

          <div class="ies-doc-title"><h2>ANNUAL PROGRESS REPORT</h2></div>
          <div class="ies-doc-session">Academic Session <b data-field="academic_session">${esc(sessionText)}</b></div>

          <table class="ies-doc-info">
            <tr>
              <td class="k">Student's Name</td>
              <td colspan="3"><b data-field="student_name">${esc(String(student.name || "").toUpperCase())}</b></td>
            </tr>
            <tr>
              <td class="k">Father's Name</td>
              <td data-field="father_name">${esc(student.father || student.guardian || "-")}</td>
              <td class="k">Mother's Name</td>
              <td data-field="mother_name">${esc(student.mother || "-")}</td>
            </tr>
            <tr>
              <td class="k">Class / Section</td>
              <td data-field="class_section">${esc(typeof rom === "function" ? rom(student.cls) : student.cls)} / ${esc(student.sec || "A")}</td>
              <td class="k">Roll No.</td>
              <td data-field="roll_no">${esc(student.roll || "-")}</td>
            </tr>
            <tr>
              <td class="k">Admission No.</td>
              <td data-field="admission_no">${esc(student.adm || "-")}</td>
              <td class="k">Date of Birth</td>
              <td data-field="dob">${esc(dobDmy)}</td>
            </tr>
          </table>

          <table class="ies-doc-marks">
            <thead>
              <tr>
                <th class="sub" rowspan="2">Subject</th>
                <th>1st UT</th>
                <th>HY</th>
                <th>2nd UT</th>
                <th>Annual</th>
                <th>Total</th>
                <th rowspan="2">Grade</th>
              </tr>
              <tr class="fm">
                <th>${esc(colHeadFm(0))}</th>
                <th>${esc(colHeadFm(1))}</th>
                <th>${esc(colHeadFm(2))}</th>
                <th>${esc(colHeadFm(3))}</th>
                <th>${esc(rowHeadFm)}</th>
              </tr>
            </thead>
            <tbody>
              ${(evRes.rows || []).map(row => `
                <tr data-repeat="subjects">
                  <td class="sub" data-field="subject_name">${esc(row.s)}</td>
                  <td data-field="ut1_marks">${_iesFormatMarkCell(row.vals[0])}</td>
                  <td data-field="hy_marks">${_iesFormatMarkCell(row.vals[1])}</td>
                  <td data-field="ut2_marks">${_iesFormatMarkCell(row.vals[2])}</td>
                  <td data-field="annual_marks">${_iesFormatMarkCell(row.vals[3])}</td>
                  <td class="tot" data-field="subject_total">${row.rowFm > 0 ? `${row.rowMo}<small>/${row.rowFm}</small>` : "-"}</td>
                  <td data-field="subject_grade">${esc(row.rowGrade || "-")}</td>
                </tr>
              `).join("")}
              <tr class="total">
                <td class="sub">Grand Total</td>
                <td><span data-field="ut1_total">${colTotalVal(0)}</span><small>/${colDenom(0)}</small></td>
                <td><span data-field="hy_total">${colTotalVal(1)}</span><small>/${colDenom(1)}</small></td>
                <td><span data-field="ut2_total">${colTotalVal(2)}</span><small>/${colDenom(2)}</small></td>
                <td><span data-field="annual_total">${colTotalVal(3)}</span><small>/${colDenom(3)}</small></td>
                <td><span data-field="grand_total">${evRes.totalFm > 0 ? evRes.totalMo : "-"}</span><small>/${grandDenom}</small></td>
                <td data-field="overall_grade">${esc(evRes.grade || "-")}</td>
              </tr>
            </tbody>
          </table>

          <div class="ies-doc-summary">
            <div><b>Percentage</b><span data-field="percentage">${evRes.pct !== null ? evRes.pct.toFixed(2) + "%" : "-"}</span></div>
            <div><b>Result</b><span data-field="result">${esc(evRes.resultLabel || "PENDING")}</span></div>
            <div><b>Rank in Class</b><span data-field="rank">${esc(classRank)}</span></div>
            <div><b>Attendance</b><span data-field="attendance">${esc(attSummary.text)}</span></div>
          </div>

          ${promotedTo ? `<div class="ies-doc-line" data-optional="promoted_to">Promoted to Class: <b data-field="promoted_to">${esc(promotedTo)}</b></div>` : ""}
          <div class="ies-doc-line">Remarks: <span data-field="remarks">${esc(remarksText)}</span></div>
          <div class="ies-doc-grade-key">AB = Absent. Grading scale: <span data-field="grade_scale_text">A+ (90-100), A (80-89), B+ (70-79), B (60-69), C (50-59), D (35-49), E (below 35)</span></div>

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
            <div>
              Document No.: <b data-field="document_no">${esc(docInfo.docNo)}</b>${dupBadge}<br>
              Date of Issue: <span data-field="issue_date">${esc(issueDateDmy)}</span>
              ${totalPages > 1 ? ` &middot; Page ${pageIndex}/${totalPages}` : ""}
            </div>
            <div class="vf">For verification, mail us at<br><a>${esc(schEmail)}</a> quoting the Document No.</div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function openStudentMarksheet(studentId, customOpts = {}) {
  const s = (S.stu || []).find(x => Number(x.id) === Number(studentId));
  if (!s) return;
  const sheetHtml = buildProgressReportHtml(s, 1, 1, customOpts);

  showModal(`
    <div class="modal-content modal-xl">
      <div class="modal-header">
        <div>
          <div class="modal-title">Annual Progress Report &middot; ${esc(s.name)}</div>
          <small style="color:var(--text-muted);">Class ${rom(s.cls)} (${esc(s.sec || "A")}) &middot; Roll #${s.roll} &middot; Adm No: ${esc(s.adm)}</small>
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div style="padding:10px 20px; background:var(--bg-subtle-panel); border-bottom:1px solid var(--border-subtle); display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
        <input type="text" id="msCustomRemarkInput" class="form-control" placeholder="Optional custom Teacher/Principal remark..." value="${esc(customOpts.remarks || "")}" style="flex:1; min-width:220px; height:32px; font-size:12px;">
        <button type="button" class="btn btn-secondary btn-sm" onclick="openStudentMarksheet(${s.id}, { remarks: document.getElementById('msCustomRemarkInput').value })">Apply Remark</button>
        <button type="button" class="btn btn-outline btn-sm" onclick="openStudentMarksheet(${s.id}, { remarks: document.getElementById('msCustomRemarkInput').value, forceFresh: true })" title="Generate a brand-new Document Number instead of Duplicate">Issue Fresh No.</button>
      </div>
      <div class="modal-body" style="background: #cbd5e1; padding: 18px; overflow: auto;">
        <div class="ies-doc-preview-wrap" id="marksheetPreviewContainer">
          ${sheetHtml}
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary btn-sm" onclick="closeModal()">Close</button>
        <button class="btn btn-primary btn-sm" data-print-title="${esc("Progress Report - " + (s.name || "Student"))}" onclick="printElementHtml(document.getElementById('marksheetPreviewContainer').innerHTML, this.getAttribute('data-print-title'))">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
          Print / Save as PDF
        </button>
      </div>
    </div>
  `);
}
