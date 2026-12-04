// ==========================================
// MODULE 8: STAFF DIRECTORY & HR
// ==========================================
function renderStaff() {
  $("#headerBanner").innerHTML = `
    <div class="banner-top">
      <div>
        <h1 class="banner-title">Teacher Management</h1>
        <p class="banner-sub">Teaching faculty, administrative staff service records, attendance tracking, leave applications, and monthly payroll</p>
      </div>
      <div class="banner-actions">
        <button class="btn btn-white btn-sm" onclick="openAddStaffModal()">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          Add Staff Member
        </button>
      </div>
    </div>
  `;
  $("#statCards").innerHTML = "";

  // Render Sub Tabs: Roster, Attendance, Payroll
  const tabsHtml = `
    <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 20px; padding: 6px; background: rgba(30, 41, 59, 0.4); border-radius: 10px; border: 1px solid var(--border-subtle);">
      <button class="btn btn-sm ${core_activeStaffTab === 'roster' ? 'btn-primary' : 'btn-secondary'}" 
              style="display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; padding: 7px 14px; border-radius: 8px;"
              onclick="core_setStaffTab('roster')">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
        <span>List of Staff with Every Detail</span>
      </button>
      <button class="btn btn-sm ${core_activeStaffTab === 'attendance' ? 'btn-primary' : 'btn-secondary'}" 
              style="display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; padding: 7px 14px; border-radius: 8px;"
              onclick="core_setStaffTab('attendance')">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>
        <span>Staff Attendance &amp; Leave Applications</span>
      </button>
      <button class="btn btn-sm ${core_activeStaffTab === 'payroll' ? 'btn-primary' : 'btn-secondary'}" 
              style="display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; padding: 7px 14px; border-radius: 8px;"
              onclick="core_setStaffTab('payroll')">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>
        <span>Staff Payroll &amp; Bank Annexure</span>
      </button>
    </div>
  `;

  if (core_activeStaffTab === "attendance") {
    $("#pageContent").innerHTML = tabsHtml + core_renderTeacherManagementAttendance();
    return;
  }

  if (core_activeStaffTab === "payroll") {
    $("#pageContent").innerHTML = tabsHtml + core_renderTeacherManagementPayroll();
    return;
  }

  // Default: Roster with Every Detail
  $("#pageContent").innerHTML = tabsHtml + `
    <div class="card">
      <div class="card-header" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div>
          <div class="card-title">List of Staff with Every Detail (${S.stf.length} Personnel)</div>
          <div class="card-subtitle">Comprehensive employee service records, designations, contact numbers &amp; compensation</div>
        </div>
        <div style="display:flex; gap:8px;">
          <button class="btn btn-secondary btn-sm" onclick="core_printStaffRoster()">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
            Print Roster
          </button>
        </div>
      </div>
      <div class="card-body" style="padding: 0;">
        <div class="table-responsive">
          <table class="argon-table">
            <thead>
              <tr>
                <th>Emp ID</th>
                <th>Employee Name</th>
                <th>Category</th>
                <th>Designation</th>
                <th>Contact Phone</th>
                <th>Basic Salary</th>
                <th>Joined</th>
                <th style="text-align: right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${S.stf.map(f => {
                const empCode = typeof getStaffEmpCode === "function" ? getStaffEmpCode(f) : `IES-EMP-${String(f.id).padStart(3, "0")}`;
                const mappedRole = typeof determineStaffRole === "function" ? determineStaffRole(f) : "Teacher";
                const clsTeacherCls = typeof getTeacherClassTeacherClass === "function" ? getTeacherClassTeacherClass(f) : null;
                const subRoleBadge = f.type === "Teaching"
                  ? (mappedRole === "Principal"
                      ? `<span class="badge badge-info" style="font-size:10px; margin-top:4px;">Principal / Headmaster</span>`
                      : (clsTeacherCls
                          ? `<span class="badge badge-success" style="font-size:10px; margin-top:4px;">Class Teacher &middot; Class ${rom(clsTeacherCls)}</span>`
                          : `<span class="badge badge-secondary" style="font-size:10px; margin-top:4px;">Teacher (Subject)</span>`))
                  : "";
                const subAssignments = (f.type === "Teaching" && mappedRole !== "Principal" && typeof getTeacherSubjectAssignments === "function")
                  ? getTeacherSubjectAssignments(f)
                  : [];
                const assignGrouped = {};
                subAssignments.forEach(a => {
                  if (!assignGrouped[a.cls]) assignGrouped[a.cls] = [];
                  assignGrouped[a.cls].push(a.sub);
                });
                const assignSummaryHtml = Object.keys(assignGrouped).length > 0
                  ? `<div style="margin-top:5px; font-size:10.5px; color:var(--text-secondary); line-height:1.4;">
                      ${Object.entries(assignGrouped).map(([c, subs]) =>
                        `<div><b>Cls ${esc(rom(c))}:</b> ${subs.map(s => esc(s)).join(", ")}</div>`
                      ).join("")}
                    </div>`
                  : (f.type === "Teaching" && mappedRole !== "Principal"
                      ? `<div style="margin-top:4px; font-size:10.5px; color:var(--text-muted);">No subjects assigned for marks</div>`
                      : "");
                const canManageAccess = ["Admin", "SuperAdmin"].includes(typeof currentRole !== "undefined" ? currentRole : (window.currentRole || ""));
                const staffAccountUid = 2000 + Number(f.id);
                const saObj = window.S && S.superadmin ? S.superadmin : null;
                const staffOv = (saObj && typeof sa_resolveUserOverride === "function")
                  ? sa_resolveUserOverride(saObj, staffAccountUid, mappedRole)
                  : null;
                const relStaffIds = (saObj && typeof sa_getRelatedUserIdsAndKeys === "function")
                  ? sa_getRelatedUserIdsAndKeys(staffAccountUid).relatedIds
                  : new Set([staffAccountUid, Number(f.id)]);
                const staffCustomBadges = (saObj && Array.isArray(saObj.customFeatures))
                  ? saObj.customFeatures.filter(cf =>
                      cf.status === "active" &&
                      ((Array.isArray(cf.assignedRoles) && cf.assignedRoles.includes(mappedRole)) ||
                       (Array.isArray(cf.assignedUsers) && cf.assignedUsers.some(uid => relStaffIds.has(Number(uid)))))
                    )
                  : [];
                const extraViewList = (staffOv && Array.isArray(staffOv.additionalViews)) ? staffOv.additionalViews : [];
                const blockedViewList = (staffOv && Array.isArray(staffOv.restrictedViews)) ? staffOv.restrictedViews : [];
                const accessBadgesHtml = (extraViewList.length > 0 || blockedViewList.length > 0 || staffCustomBadges.length > 0 || (staffOv && staffOv.isLocked))
                  ? `<div style="margin-top:5px; display:flex; flex-wrap:wrap; gap:4px;">
                      ${extraViewList.map(v => `<span class="badge badge-info" style="font-size:9.5px;">+${esc(v)}</span>`).join("")}
                      ${staffCustomBadges.map(cf => `<span class="badge badge-primary" style="font-size:9.5px;">${esc(cf.name)}</span>`).join("")}
                      ${blockedViewList.map(v => `<span class="badge badge-danger" style="font-size:9.5px;">Blocked: ${esc(v)}</span>`).join("")}
                      ${staffOv && staffOv.isLocked ? `<span class="badge badge-danger" style="font-size:9.5px;">Locked</span>` : ""}
                    </div>`
                  : "";
                return `
                <tr>
                  <td>
                    <code>${esc(empCode)}</code>
                    <div><small style="color:#8898aa;font-size:10px;">Role: ${esc(mappedRole)}</small></div>
                  </td>
                  <td>
                    <div style="display: flex; align-items: center; gap: 10px;">
                      ${studentAvatarHtml(f, 32, 32)}
                      <div>
                        <div style="font-weight: 700; color: var(--heading);">${esc(f.name)}</div>
                        <small style="color: #8898aa;">DOB: ${f.dob || '-'}</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span class="badge ${f.type === 'Teaching' ? 'badge-primary' : 'badge-secondary'}">${f.type}</span>
                    ${subRoleBadge ? `<div>${subRoleBadge}</div>` : ""}
                    ${assignSummaryHtml}
                    ${accessBadgesHtml}
                  </td>
                  <td><b style="color: #b3202f;">${esc(f.desig)}</b></td>
                  <td>${esc(f.phone || '-')}</td>
                  <td><b>${rs(f.basic)}</b></td>
                  <td>${f.join}</td>
                  <td style="text-align: right; white-space: nowrap;">
                    ${canManageAccess && typeof sa_openIndividualPermissionModal === "function" ? `<button class="btn btn-secondary btn-sm" onclick="sa_openIndividualPermissionModal(${staffAccountUid})" title="Manage Extra &amp; Restricted Access">Access</button>` : ""}
                    <button class="btn btn-secondary btn-sm" onclick="openEmployeeIdCardModal(${f.id})">ID Card</button>
                    <button class="btn btn-outline btn-sm" onclick="openEditStaffModal(${f.id})">Edit</button>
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

function _iesBuildSubjectAssignmentWidgetHtml(prefix) {
  const subjects = typeof getMarkableSubjectsList === "function"
    ? getMarkableSubjectsList()
    : EVS_SCHEME.map(x => x.s);
  return `
    <div style="margin-top: 12px; padding-top: 12px; border-top: 1px dashed var(--border-subtle);">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
        <label class="form-label" style="margin:0;">Assigned Subjects &amp; Classes (For Exam Marks Entry)</label>
        <small style="color:var(--text-muted); font-size:11px;">Only assigned Class + Subject pairs can be marked by this teacher</small>
      </div>
      <div style="display:flex; gap:10px; align-items:flex-end; flex-wrap:wrap; margin-bottom:8px;">
        <div style="min-width:150px;">
          <label class="form-label" style="font-size:11px; margin-bottom:4px;">Select Class</label>
          <select class="form-select" id="${prefix}SubAssignClass">
            ${CLS.map(c => `<option value="${esc(c)}">Class ${rom(c)}</option>`).join("")}
          </select>
        </div>
        <div style="flex:1; min-width:240px;">
          <label class="form-label" style="font-size:11px; margin-bottom:4px;">Check Subjects Taught in Selected Class</label>
          <div id="${prefix}SubAssignChecks" style="display:flex; flex-wrap:wrap; gap:6px; padding:8px; background:var(--bg-app); border:1px solid var(--border-subtle); border-radius:8px;">
            ${subjects.map(sub => `
              <label style="display:inline-flex; align-items:center; gap:5px; font-size:12px; font-weight:600; color:var(--text-main); cursor:pointer; padding:3px 7px; border-radius:6px; border:1px solid var(--border-subtle); background:var(--bg-subtle-panel);">
                <input type="checkbox" class="${prefix}-sub-chk" value="${esc(sub)}" style="margin:0;">
                <span>${esc(sub)}</span>
              </label>
            `).join("")}
          </div>
        </div>
        <div>
          <button type="button" class="btn btn-secondary btn-sm" id="${prefix}SubAssignAddBtn" style="height:36px;">+ Add to Class</button>
        </div>
      </div>
      <div id="${prefix}SubAssignList" style="display:flex; flex-wrap:wrap; gap:6px; min-height:28px; align-items:center;"></div>
    </div>
  `;
}

function _iesMountSubjectAssignmentWidget(prefix, initialAssignments = []) {
  const seen = new Set();
  const list = [];
  (Array.isArray(initialAssignments) ? initialAssignments : []).forEach(a => {
    if (!a || !a.cls || !a.sub) return;
    const cls = String(a.cls).trim();
    const sub = typeof normalizeSubjectKeyForMarks === "function" ? normalizeSubjectKeyForMarks(a.sub) : String(a.sub).trim().toUpperCase();
    const k = `${cls}::${sub}`;
    if (!seen.has(k)) {
      seen.add(k);
      list.push({ cls, sub });
    }
  });

  const clsSel = $(`#${prefix}SubAssignClass`);
  const addBtn = $(`#${prefix}SubAssignAddBtn`);
  const listEl = $(`#${prefix}SubAssignList`);

  const addCheckedForCurrentClass = () => {
    const clsVal = clsSel ? clsSel.value : CLS[0];
    const chks = $$(`.${prefix}-sub-chk:checked`);
    let added = 0;
    chks.forEach(chk => {
      const subVal = typeof normalizeSubjectKeyForMarks === "function" ? normalizeSubjectKeyForMarks(chk.value) : chk.value.trim().toUpperCase();
      const k = `${clsVal}::${subVal}`;
      if (clsVal && subVal && !seen.has(k)) {
        seen.add(k);
        list.push({ cls: clsVal, sub: subVal });
        added++;
      }
      chk.checked = false;
    });
    return added;
  };

  const renderList = () => {
    if (!listEl) return;
    if (!list.length) {
      listEl.innerHTML = `<span style="font-size:11.5px; color:var(--text-muted);">No subject-class assignments added yet. Select Class + check Subjects and click "+ Add to Class" (or Save directly).</span>`;
      return;
    }
    const sorted = [...list].sort((a, b) => {
      const ia = CLS.indexOf(a.cls);
      const ib = CLS.indexOf(b.cls);
      if (ia !== ib) return ia - ib;
      return a.sub.localeCompare(b.sub);
    });
    listEl.innerHTML = sorted.map(item => `
      <span style="display:inline-flex; align-items:center; gap:6px; padding:4px 8px; border-radius:6px; background:var(--bg-app); border:1px solid var(--border-subtle); font-size:11.5px; font-weight:600; color:var(--text-main);">
        <span>Class ${esc(rom(item.cls))} &middot; ${esc(item.sub)}</span>
        <button type="button" class="${prefix}-sub-rm" data-cls="${esc(item.cls)}" data-sub="${esc(item.sub)}" style="border:none; background:transparent; color:var(--danger); cursor:pointer; font-weight:800; padding:0 2px; line-height:1;" title="Remove">&times;</button>
      </span>
    `).join("");

    $$(`.${prefix}-sub-rm`).forEach(btn => {
      btn.addEventListener("click", () => {
        const rmCls = btn.dataset.cls;
        const rmSub = btn.dataset.sub;
        const idx = list.findIndex(x => String(x.cls) === String(rmCls) && String(x.sub) === String(rmSub));
        if (idx >= 0) {
          seen.delete(`${rmCls}::${rmSub}`);
          list.splice(idx, 1);
          renderList();
        }
      });
    });
  };

  if (addBtn) {
    addBtn.addEventListener("click", () => {
      const added = addCheckedForCurrentClass();
      if (added === 0) {
        showToast("Check at least one new subject for the selected class.", "warning");
      }
      renderList();
    });
  }

  renderList();

  return {
    getAssignments: () => {
      addCheckedForCurrentClass();
      return list.map(x => ({ cls: x.cls, sub: x.sub }));
    }
  };
}


function openAddStaffModal() {
  const clsOptionsHtml = CLS.map(c => {
    const row = (S.clsData || []).find(x => String(x.cls) === String(c));
    const holder = (row && row.teacherId && row.teacherName && row.teacherName !== "Unassigned")
      ? ` (Current: ${esc(row.teacherName)})`
      : " (Unassigned)";
    return `<option value="${esc(c)}">Class ${rom(c)}${holder}</option>`;
  }).join("");

  showModal(`
    <div class="modal-content modal-lg">
      <div class="modal-header">
        <div class="modal-title">Add New Staff Member</div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <form id="newStaffForm">
          <div class="form-grid-3">
            <div class="form-group">
              <label class="form-label">Full Name *</label>
              <input type="text" class="form-control" id="stfName" placeholder="e.g. AMITABHA DEY" required>
            </div>
            <div class="form-group">
              <label class="form-label">Category *</label>
              <select class="form-select" id="stfType">
                <option value="Teaching">Teaching Faculty</option>
                <option value="Non-teaching">Non-teaching Staff</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Designation *</label>
              <input type="text" class="form-control" id="stfDesig" placeholder="e.g. ASST. TEACHER" required>
            </div>
          </div>

          <div id="stfTeacherRoleBox" style="background: var(--bg-subtle-panel); border: 1px solid var(--border-subtle); border-radius: 10px; padding: 12px 14px; margin-bottom: 14px;">
            <div class="form-grid-2">
              <div class="form-group" style="margin-bottom:0;">
                <label class="form-label">Faculty Role (Attendance Access) *</label>
                <select class="form-select" id="stfTeacherRole">
                  <option value="Teacher">Teacher (Subject Faculty — No Student Attendance)</option>
                  <option value="Class Teacher">Class Teacher (Marks Morning Attendance for Assigned Class)</option>
                </select>
              </div>
              <div class="form-group" id="stfAssignedClassGroup" style="margin-bottom:0; display:none;">
                <label class="form-label">Assigned Class (Class Teacher Of) *</label>
                <select class="form-select" id="stfAssignedClass">
                  ${clsOptionsHtml}
                </select>
              </div>
            </div>
            <div id="stfTeacherRoleHint" style="font-size: 11px; color: var(--text-muted); margin-top: 8px;">
              Assign both Attendance Role (Teacher vs Class Teacher) and specific Class + Subject pairs below so this teacher can enter exam marks only for their taught subjects.
            </div>
            ${_iesBuildSubjectAssignmentWidgetHtml("stf")}
          </div>

          <div class="form-grid-3">
            <div class="form-group">
              <label class="form-label">Contact Phone *</label>
              <input type="tel" class="form-control" id="stfPhone" placeholder="10-digit mobile" required>
            </div>
            <div class="form-group">
              <label class="form-label">Date of Birth</label>
              <input type="date" class="form-control" id="stfDob" value="1988-01-01">
            </div>
            <div class="form-group">
              <label class="form-label">Joining Date</label>
              <input type="date" class="form-control" id="stfJoin" value="${today()}">
            </div>
          </div>

          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Basic Salary (Rs. ) *</label>
              <input type="number" class="form-control" id="stfBasic" min="1000" value="18000" required>
            </div>
            <div class="form-group">
              <label class="form-label">Monthly Allowances (Rs. )</label>
              <input type="number" class="form-control" id="stfAllow" min="0" value="1800">
            </div>
          </div>

          <div class="modal-footer" style="margin: 20px -1.5rem -1.5rem; padding: 1rem 1.5rem;">
            <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
            <button type="submit" class="btn btn-primary">Save Employee Record</button>
          </div>
        </form>
      </div>
    </div>
  `);

  const addSubWidget = _iesMountSubjectAssignmentWidget("stf", []);

  const syncAddModalRoleVisibility = () => {
    const typeVal = $("#stfType")?.value || "Teaching";
    const desigVal = ($("#stfDesig")?.value || "").toUpperCase();
    const isPrincipalDesig = desigVal.includes("HEADMASTER") || desigVal.includes("PRINCIPAL");
    const roleVal = $("#stfTeacherRole")?.value || "Teacher";
    const roleBox = $("#stfTeacherRoleBox");
    const clsGroup = $("#stfAssignedClassGroup");
    if (roleBox) roleBox.style.display = (typeVal === "Teaching" && !isPrincipalDesig) ? "block" : "none";
    if (clsGroup) clsGroup.style.display = (typeVal === "Teaching" && !isPrincipalDesig && roleVal === "Class Teacher") ? "block" : "none";
  };
  $("#stfType")?.addEventListener("change", syncAddModalRoleVisibility);
  $("#stfDesig")?.addEventListener("input", syncAddModalRoleVisibility);
  $("#stfTeacherRole")?.addEventListener("change", syncAddModalRoleVisibility);
  syncAddModalRoleVisibility();

  $("#newStaffForm").addEventListener("submit", e => {
    e.preventDefault();
    if (typeof guardActionPerm === "function" && !guardActionPerm("create", "add new staff record", "stf")) return;
    const name = $("#stfName").value.trim().toUpperCase();
    const type = $("#stfType").value;
    const desig = $("#stfDesig").value.trim().toUpperCase();
    const phone = $("#stfPhone").value.trim();
    const basic = parseInt($("#stfBasic").value, 10) || 15000;
    const allow = parseInt($("#stfAllow").value, 10) || 0;
    const selTeacherRole = type === "Teaching" ? ($("#stfTeacherRole")?.value || "Teacher") : "";
    const selAssignedClass = (type === "Teaching" && selTeacherRole === "Class Teacher")
      ? ($("#stfAssignedClass")?.value || "")
      : "";
    const selSubjectAssignments = type === "Teaching" ? addSubWidget.getAssignments() : [];

    const newStaff = {
      id: (S.stf.length ? Math.max(...S.stf.map(x => x.id)) + 1 : 1),
      name,
      type,
      desig,
      teacherRole: selTeacherRole,
      assignedClass: selAssignedClass,
      assigned: selSubjectAssignments,
      phone,
      dob: $("#stfDob").value,
      join: $("#stfJoin").value,
      basic,
      allow,
      ded: 0,
      adv: 0,
      photo: ""
    };

    S.stf.push(newStaff);
    if (typeof syncTeacherClassAssignment === "function") {
      syncTeacherClassAssignment(newStaff.id, selTeacherRole, selAssignedClass);
    }
    if (typeof syncTeacherSubjectAssignments === "function") {
      syncTeacherSubjectAssignments(newStaff.id, selSubjectAssignments);
    }
    saveState({ immediate: true });
    if (typeof pushStateToServerNow === "function") {
      pushStateToServerNow();
    }

    // Auto-provision individual staff login (Username = IES-EMP-XXX, Initial Password = DDMMYYYY)
    let issuedCred = null;
    if (typeof provisionStaffLoginAccount === "function") {
      issuedCred = provisionStaffLoginAccount(newStaff);
    } else {
      const empCode = `IES-EMP-${String(newStaff.id).padStart(3, "0")}`;
      const pw = typeof iesFormatDobPassword === "function" ? iesFormatDobPassword(newStaff.dob, "01011990") : "01011990";
      issuedCred = { username: empCode, password: pw, role: "Teacher" };
    }

    try {
      fetch("api/staff/index.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newStaff)
      }).catch(() => {});
    } catch (err) {}

    const roleSummary = newStaff.teacherRole === "Class Teacher" && newStaff.assignedClass
      ? `Class Teacher (Class ${rom(newStaff.assignedClass)})`
      : (newStaff.type === "Teaching" ? "Teacher (Subject)" : newStaff.type);
    const subCountTxt = selSubjectAssignments.length ? ` · ${selSubjectAssignments.length} Subject(s)` : "";
    logAction(`Added new staff member: ${name} (${desig}, ${roleSummary}${subCountTxt}) & provisioned login ${issuedCred.username}`);
    showToast(`&#10003; Added ${name} (${roleSummary}${subCountTxt}) & created login (${issuedCred.username})`, "success");
    closeModal();
    renderStaff();

    if (typeof openIssuedCredentialsModal === "function" && issuedCred) {
      openIssuedCredentialsModal({
        title: "Staff Portal Login Credentials Created",
        roleLabel: `${issuedCred.role} Portal Account`,
        name: newStaff.name,
        subtitle: `${newStaff.desig} &middot; ${roleSummary}`,
        username: issuedCred.username,
        password: issuedCred.password
      });
    }
  });
}

// Edit Staff Modal
function openEditStaffModal(id) {
  const f = S.stf.find(x => x.id === id);
  if (!f) return;
  const empCode = typeof getStaffEmpCode === "function" ? getStaffEmpCode(f) : `IES-EMP-${String(f.id).padStart(3, "0")}`;
  const mappedRole = typeof determineStaffRole === "function" ? determineStaffRole(f) : "Teacher";
  const currentClsTeacherCls = typeof getTeacherClassTeacherClass === "function" ? getTeacherClassTeacherClass(f) : null;
  const currentSubRole = currentClsTeacherCls ? "Class Teacher" : "Teacher";
  const currentAssignedSubs = typeof getTeacherSubjectAssignments === "function" ? getTeacherSubjectAssignments(f) : (Array.isArray(f.assigned) ? f.assigned : []);

  const clsOptionsHtml = CLS.map(c => {
    const row = (S.clsData || []).find(x => String(x.cls) === String(c));
    const holder = (row && row.teacherId && Number(row.teacherId) !== Number(f.id) && row.teacherName && row.teacherName !== "Unassigned")
      ? ` (Current: ${esc(row.teacherName)})`
      : (row && Number(row.teacherId) === Number(f.id) ? " (Currently Assigned)" : " (Unassigned)");
    return `<option value="${esc(c)}" ${String(c) === String(currentClsTeacherCls || CLS[0]) ? "selected" : ""}>Class ${rom(c)}${holder}</option>`;
  }).join("");

  showModal(`
    <div class="modal-content modal-lg">
      <div class="modal-header">
        <div>
          <div class="modal-title">Edit Staff Details &middot; ${esc(f.name)}</div>
          <small style="color:#8898aa;">Portal Login ID: <code>${esc(empCode)}</code> &middot; System Role: <b>${esc(mappedRole)}</b> &middot; Initial PW: DDMMYYYY</small>
        </div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <form id="editStaffForm">
          <div class="form-grid-3">
            <div class="form-group">
              <label class="form-label">Full Name</label>
              <input type="text" class="form-control" id="efName" value="${esc(f.name)}" required>
            </div>
            <div class="form-group">
              <label class="form-label">Category</label>
              <select class="form-select" id="efType">
                <option value="Teaching" ${f.type === "Teaching" ? "selected" : ""}>Teaching Faculty</option>
                <option value="Non-teaching" ${f.type !== "Teaching" ? "selected" : ""}>Non-teaching Staff</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Designation</label>
              <input type="text" class="form-control" id="efDesig" value="${esc(f.desig)}" required>
            </div>
          </div>

          <div id="efTeacherRoleBox" style="background: var(--bg-subtle-panel); border: 1px solid var(--border-subtle); border-radius: 10px; padding: 12px 14px; margin-bottom: 14px; ${f.type === 'Teaching' && mappedRole !== 'Principal' ? '' : 'display:none;'}">
            <div class="form-grid-2">
              <div class="form-group" style="margin-bottom:0;">
                <label class="form-label">Faculty Role (Attendance Access)</label>
                <select class="form-select" id="efTeacherRole">
                  <option value="Teacher" ${currentSubRole === "Teacher" ? "selected" : ""}>Teacher (Subject Faculty — No Student Attendance)</option>
                  <option value="Class Teacher" ${currentSubRole === "Class Teacher" ? "selected" : ""}>Class Teacher (Marks Morning Attendance for Assigned Class)</option>
                </select>
              </div>
              <div class="form-group" id="efAssignedClassGroup" style="margin-bottom:0; ${currentSubRole === 'Class Teacher' ? '' : 'display:none;'}">
                <label class="form-label">Assigned Class (Class Teacher Of)</label>
                <select class="form-select" id="efAssignedClass">
                  ${clsOptionsHtml}
                </select>
              </div>
            </div>
            ${_iesBuildSubjectAssignmentWidgetHtml("ef")}
          </div>

          <div class="form-grid-3">
            <div class="form-group">
              <label class="form-label">Contact Phone</label>
              <input type="text" class="form-control" id="efPhone" value="${esc(f.phone || '')}">
            </div>
            <div class="form-group">
              <label class="form-label">Date of Birth</label>
              <input type="date" class="form-control" id="efDob" value="${f.dob || ''}">
            </div>
            <div class="form-group">
              <label class="form-label">Basic Salary (Rs. )</label>
              <input type="number" class="form-control" id="efBasic" value="${f.basic}">
            </div>
          </div>
          <div class="modal-footer" style="margin: 20px -1.5rem -1.5rem; padding: 1rem 1.5rem;">
            <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
            <button type="submit" class="btn btn-primary">Save Details</button>
          </div>
        </form>
      </div>
    </div>
  `);

  const editSubWidget = _iesMountSubjectAssignmentWidget("ef", currentAssignedSubs);

  const syncEditRoleVisibility = () => {
    const typeVal = $("#efType")?.value || "Teaching";
    const desigVal = ($("#efDesig")?.value || "").toUpperCase();
    const isPrincipalDesig = desigVal.includes("HEADMASTER") || desigVal.includes("PRINCIPAL");
    const roleVal = $("#efTeacherRole")?.value || "Teacher";
    const roleBox = $("#efTeacherRoleBox");
    const clsGroup = $("#efAssignedClassGroup");
    if (roleBox) roleBox.style.display = (typeVal === "Teaching" && !isPrincipalDesig) ? "block" : "none";
    if (clsGroup) clsGroup.style.display = (typeVal === "Teaching" && !isPrincipalDesig && roleVal === "Class Teacher") ? "block" : "none";
  };
  $("#efType")?.addEventListener("change", syncEditRoleVisibility);
  $("#efDesig")?.addEventListener("input", syncEditRoleVisibility);
  $("#efTeacherRole")?.addEventListener("change", syncEditRoleVisibility);
  syncEditRoleVisibility();

  $("#editStaffForm").addEventListener("submit", e => {
    e.preventDefault();
    if (typeof guardActionPerm === "function" && !guardActionPerm("edit", "update staff details", "stf")) return;
    f.name = $("#efName").value.trim().toUpperCase();
    f.type = $("#efType").value;
    f.desig = $("#efDesig").value.trim().toUpperCase();
    f.phone = $("#efPhone").value.trim();
    f.dob = $("#efDob").value;
    f.basic = parseInt($("#efBasic").value, 10) || f.basic;

    const nextTeacherRole = f.type === "Teaching" ? ($("#efTeacherRole")?.value || "Teacher") : "";
    const nextAssignedClass = (f.type === "Teaching" && nextTeacherRole === "Class Teacher")
      ? ($("#efAssignedClass")?.value || "")
      : "";
    const nextAssignments = f.type === "Teaching" ? editSubWidget.getAssignments() : [];

    if (typeof syncTeacherClassAssignment === "function") {
      syncTeacherClassAssignment(f.id, nextTeacherRole, nextAssignedClass);
    }
    if (typeof syncTeacherSubjectAssignments === "function") {
      syncTeacherSubjectAssignments(f.id, nextAssignments);
    }
    saveState({ immediate: true });
    if (typeof pushStateToServerNow === "function") {
      pushStateToServerNow();
    }
    if (typeof provisionStaffLoginAccount === "function") {
      provisionStaffLoginAccount(f);
    }
    const roleSummary = f.teacherRole === "Class Teacher" && f.assignedClass
      ? `Class Teacher · Class ${rom(f.assignedClass)}`
      : (f.type === "Teaching" ? "Teacher (Subject)" : f.type);
    const subCountTxt = nextAssignments.length ? ` · ${nextAssignments.length} Subject(s)` : "";
    logAction(`Updated employee profile for ${f.name} (${roleSummary}${subCountTxt})`);
    showToast(`&#10003; Updated ${f.name} (${roleSummary}${subCountTxt})`, "success");
    closeModal();
    renderStaff();
  });
}

// ==========================================
// EMPLOYEE ID CARD BUILDER
// Exact Replica of Images 2 and 3
// ==========================================
function buildEmployeeIdCardHtml(f) {
  const safeName = String((f && f.name) || "STAFF MEMBER");
  const safeDesig = String((f && f.desig) || "TEACHER");
  const safeDob = (f && typeof f.dob === "string" && f.dob.trim())
    ? f.dob.trim().split("-").reverse().join(".")
    : "01.02.1990";
  const empCode = typeof getStaffEmpCode === "function"
    ? getStaffEmpCode(f)
    : `IES-EMP-${String((f && f.id) || 1).padStart(3, "0")}`;
  const qrData = `${empCode}-${safeName}`;

  return `
    <div class="employee-id-card pg">
      <!-- Curved / Angled Orange Header with Dark Cut -->
      <div class="eid-header">
        <div class="eid-header-cut"></div>
        <img src="${LOGO}" class="eid-logo" alt="IES Crest">
        <div class="eid-school-name">${SCHOOL_NAME}</div>
        <div class="eid-pill-badge">EMPLOYEE'S ID CARD</div>
      </div>

      <!-- Employee Photo with Dark Border and Orange Trim -->
      <div class="eid-photo-wrap">
        <div class="eid-photo-frame">
          ${studentAvatarHtml(f, 104, 118)}
        </div>
      </div>

      <!-- Employee Name and Designation -->
      <div class="eid-name">${esc(safeName.toUpperCase())}</div>
      <div class="eid-desig">${esc(safeDesig.toUpperCase())}</div>

      <!-- Phone and Birthdate with Icons -->
      <div class="eid-details">
        <b>&#9742; ${esc((f && f.phone) || '6000366839')}</b>
        <b>&#127874; ${esc(safeDob)}</b>
      </div>

      <!-- Bottom Bar: QR Code and Secretary Signature -->
      <div class="eid-bottom-bar">
        <div class="eid-qr-wrap">
          ${qrCodeImg(qrData)}
        </div>

        <div class="eid-sig-wrap">
          <div class="eid-sig-script" style="margin-bottom: 2px;">${SVG_SIGNATURE_SEC}</div>
          <div style="font-size: 10px; font-weight: 800; color: #242c75; letter-spacing: 0.5px;">SECRETARY</div>
        </div>
      </div>

      <!-- Angular Decorative Corner Triangles -->
      <div class="eid-corner-accent"></div>
      <div class="eid-corner-accent-right"></div>
    </div>
  `;
}

function openEmployeeIdCardModal(id) {
  const stfList = (window.S && Array.isArray(S.stf)) ? S.stf : [];
  let f = stfList.find(x => Number(x.id) === Number(id));
  if (!f && typeof getActiveSessionStaff === "function") {
    f = getActiveSessionStaff();
  }
  if (!f) {
    if (typeof showToast === "function") showToast("Staff profile record not found.", "warning");
    return;
  }
  const cardHtml = buildEmployeeIdCardHtml(f);

  showModal(`
    <div class="modal-content" style="max-width: 420px;">
      <div class="modal-header">
        <div class="modal-title">Employee ID Card Preview</div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body" id="empCardPrintContainer" style="background: #eef2f8; padding: 25px; text-align: center;">
        ${cardHtml}
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary btn-sm" onclick="closeModal()">Close</button>
        <button class="btn btn-primary btn-sm" onclick="printElementHtml($('#empCardPrintContainer').innerHTML, 'Employee ID - ' + '${esc(f.name || "Staff")}')">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
          Print ID Card
        </button>
      </div>
    </div>
  `);
}

// ==========================================
// STUDENT ID CARD BUILDER (FRONT & BACK)
// ==========================================
function buildStudentIdCardHtml(s) {
  const qrData = `IES-STU-${s.adm}-${s.name}`;

  return `
    <div class="student-card-duo pg" style="page-break-after: always; margin: 15px auto;">
      <!-- Front Card -->
      <div class="student-id-card sid-front">
        <div class="sid-header">
          <img src="${LOGO}" alt="IES">
          <div class="sid-header-text">
            IDEAL<br>ENGLISH SCHOOL
          </div>
          <small style="font-size: 11px; font-weight: 700;">DHOLAI BAZAR</small>
        </div>

        <div class="sid-badge">STUDENT'S ID CARD</div>

        <div class="sid-photo-wrap">
          <div class="sid-photo">${studentAvatarHtml(s, 96, 108)}</div>
        </div>

        <div class="sid-name">${esc(s.name.toUpperCase())}</div>
        <div class="sid-class">${rom(s.cls)}</div>

        <div class="sid-info-table">
          <div><b>${esc(s.father || s.guardian || '-')}</b></div>
          <div>DOB: <b>${s.dob || '-'}</b></div>
          <div>Ph: <b>${esc(s.phone || '-')}</b></div>
        </div>

        <div class="sid-bottom-bar">
          <div>
            <b>${esc(s.adm)}</b><br>
            <i>Session: ${AY}</i>
          </div>
          <div>
            ${qrCodeImg(qrData)}
          </div>
          <div style="text-align: center; font-style: italic;">
            ________<br>Principal
          </div>
        </div>
      </div>

      <!-- Back Card -->
      <div class="student-id-card sid-back">
        <div class="sid-header">
          <img src="${LOGO}" alt="IES">
          <div class="sid-header-text">
            IDEAL<br>ENGLISH SCHOOL
          </div>
          <small style="font-size: 11px; font-weight: 700;">DHOLAI BAZAR</small>
        </div>

        <div class="sid-back-info">
          <div>Gender: <b>${esc(s.gender || '-')}</b></div>
          <div>Blood Group: <b>${esc(s.bg || '-')}</b></div>
          <div style="margin-top: 6px;">Address: <b>${esc(s.addr || SCHOOL_FULL_ADDR)}</b></div>
        </div>

        <div style="position: absolute; left: 14px; bottom: 90px;">
          ${qrCodeImg(qrData)}
        </div>

        <div style="position: absolute; right: 14px; bottom: 95px; font-style: italic; text-align: center; font-size: 11px;">
          ________<br>Principal
        </div>

        <div class="sid-back-return">
          If found please return to<br>
          <b>IDEAL ENGLISH SCHOOL</b><br>
          Dholai Bazar, Dholai, Cachar - 788114<br>
          <b>Admission No: ${esc(s.adm)}</b>
        </div>
      </div>
    </div>
  `;
}

function openStudentIDCardModal(id) {
  const s = S.stu.find(x => x.id === id);
  if (!s) return;
  const cardHtml = buildStudentIdCardHtml(s);

  showModal(`
    <div class="modal-content modal-lg">
      <div class="modal-header">
        <div class="modal-title">Student Identity Card (Front + Back) &middot; · ${esc(s.name)}</div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body" id="stuCardPrintContainer" style="background: #eef2f8; padding: 25px;">
        ${cardHtml}
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary btn-sm" onclick="closeModal()">Close</button>
        <button class="btn btn-primary btn-sm" onclick="printElementHtml($('#stuCardPrintContainer').innerHTML, 'Student ID - ' + '${esc(s.name)}')">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
          Print ID Card
        </button>
      </div>
    </div>
  `);
}

function core_printStaffRoster() {
  const list = (S && Array.isArray(S.stf)) ? S.stf : [];
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 12mm; color: #1b2333; background: #fff;">
      <div style="text-align: center; border-bottom: 2px solid #14284b; padding-bottom: 8px; margin-bottom: 14px;">
        <h2 style="margin: 0; font-size: 20px; color: #14284b;">${esc(typeof SCHOOL_NAME !== "undefined" ? SCHOOL_NAME : "IDEAL ENGLISH SCHOOL")}</h2>
        <div style="font-size: 11px; color: #566175; margin-top: 2px;">${esc(typeof SCHOOL_FULL_ADDR !== "undefined" ? SCHOOL_FULL_ADDR : "")}</div>
        <div style="font-size: 13px; font-weight: 700; margin-top: 6px; color: #14284b;">OFFICIAL STAFF &amp; FACULTY ROSTER &middot; SESSION ${esc(typeof AY !== "undefined" ? AY : "2026-27")}</div>
      </div>
      <table style="width: 100%; border-collapse: collapse; font-size: 11px;">
        <thead>
          <tr style="background: #eef2f8; color: #14284b;">
            <th style="padding: 6px; border: 1px solid #c3cbda; text-align: left;">Emp ID</th>
            <th style="padding: 6px; border: 1px solid #c3cbda; text-align: left;">Name</th>
            <th style="padding: 6px; border: 1px solid #c3cbda; text-align: left;">Category</th>
            <th style="padding: 6px; border: 1px solid #c3cbda; text-align: left;">Designation</th>
            <th style="padding: 6px; border: 1px solid #c3cbda; text-align: left;">Phone</th>
            <th style="padding: 6px; border: 1px solid #c3cbda; text-align: right;">Basic Salary</th>
            <th style="padding: 6px; border: 1px solid #c3cbda; text-align: left;">Joined</th>
          </tr>
        </thead>
        <tbody>
          ${list.map(f => `
            <tr>
              <td style="padding: 6px; border: 1px solid #c3cbda;">${esc(typeof getStaffEmpCode === "function" ? getStaffEmpCode(f) : ("IES-EMP-" + f.id))}</td>
              <td style="padding: 6px; border: 1px solid #c3cbda;"><b>${esc(f.name || "-")}</b></td>
              <td style="padding: 6px; border: 1px solid #c3cbda;">${esc(f.type || "Teaching")}</td>
              <td style="padding: 6px; border: 1px solid #c3cbda;">${esc(f.desig || "-")}</td>
              <td style="padding: 6px; border: 1px solid #c3cbda;">${esc(f.phone || "-")}</td>
              <td style="padding: 6px; border: 1px solid #c3cbda; text-align: right;">${typeof rs === "function" ? rs(f.basic || 0) : (f.basic || 0)}</td>
              <td style="padding: 6px; border: 1px solid #c3cbda;">${esc(f.join || "-")}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
      <div style="display: flex; justify-content: space-between; margin-top: 40px; font-size: 11px;">
        <span style="border-top: 1px solid #444; padding-top: 4px; width: 170px; text-align: center;">Office Clerk</span>
        <span style="border-top: 1px solid #444; padding-top: 4px; width: 170px; text-align: center;">Principal</span>
      </div>
    </div>
  `;
  if (typeof printElementHtml === "function") {
    printElementHtml(html, `Staff_Roster_${typeof AY !== "undefined" ? AY : "2026-27"}`);
  } else {
    window.print();
  }
}
