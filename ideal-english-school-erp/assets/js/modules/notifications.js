// ==========================================
// MODULE 13: NOTICES & CIRCULARS
// ==========================================
function renderNotices() {
  $("#headerBanner").innerHTML = `
    <div class="banner-top">
      <div>
        <h1 class="banner-title">School Notices & Parent Circulars</h1>
        <p class="banner-sub">Institutional announcements, holiday notices, examination alerts, and parent broadcasts</p>
      </div>
    </div>
  `;
  $("#statCards").innerHTML = "";

  $("#pageContent").innerHTML = `
    <div class="grid-1-2">
      <!-- Post Notice Form -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">Publish Announcement</div>
        </div>
        <div class="card-body">
          <form id="postNoticeForm">
            <div class="form-group">
              <label class="form-label">Notice Title *</label>
              <input type="text" class="form-control" id="ntTitle" placeholder="e.g. Science Exhibition Date" required>
            </div>

            <div class="form-group">
              <label class="form-label">Target Audience</label>
              <select class="form-select" id="ntTarget">
                <option value="All School">All School (Staff, Parents & Students)</option>
                <option value="Classes Nursery-5">Classes Nursery to V</option>
                <option value="Classes 6-10">Classes VI to X</option>
                <option value="Staff Only">Teaching & Non-teaching Staff</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Notice Message *</label>
              <textarea class="form-control" id="ntBody" placeholder="Full circular text..." style="min-height: 100px;" required></textarea>
            </div>

            <button type="submit" class="btn btn-primary" style="width: 100%;">Publish & Broadcast</button>
          </form>
        </div>
      </div>

      <!-- Notice Board Stream -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">Notice Board (${(S.not || []).length} Circulars)</div>
        </div>
        <div class="card-body">
          ${(S.not || []).map((n, idx) => `
            <div style="border-left: 4px solid var(--primary); background: #fafbfd; padding: 14px; border-radius: 0 8px 8px 0; margin-bottom: 14px; position: relative;">
              <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 4px;">
                <b style="font-size: 0.95rem; color: var(--heading);">${esc(n.t)}</b>
                <small style="color: #8898aa;">${n.d}</small>
              </div>
              <div style="margin-bottom: 8px;">
                <span class="badge badge-info">${esc(n.target || 'All School')}</span>
              </div>
              <p style="font-size: 0.85rem; color: #525f7f; line-height: 1.5;">${esc(n.b)}</p>
              <div style="margin-top: 10px; display: flex; justify-content: flex-end;">
                <button class="btn btn-danger btn-sm" onclick="deleteNoticeCircular(${idx})" style="padding: 2px 8px; font-size: 0.72rem;">Delete</button>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    </div>
  `;

  $("#postNoticeForm").addEventListener("submit", e => {
    e.preventDefault();
    if (typeof guardActionPerm === "function" && !guardActionPerm("create", "publish notice circular", "not")) return;
    const t = $("#ntTitle").value.trim();
    const b = $("#ntBody").value.trim();
    const target = $("#ntTarget").value;

    if (!t || !b) return;

    S.not = S.not || [];
    S.not.unshift({
      id: S.not.length + 1,
      t, b, target,
      d: today(),
      sent: true
    });

    saveState();
    logAction(`Published circular notice: ${t}`);
    renderNotices();
  });
}

function deleteNoticeCircular(idx) {
  if (typeof guardActionPerm === "function" && !guardActionPerm("delete", "remove notice circular", "not")) return;
  openConfirmModal({
    title: "Remove Circular",
    message: "Remove this circular?",
    confirmLabel: "Remove",
    confirmClass: "btn-danger"
  }, () => {
    S.not.splice(idx, 1);
    saveState();
    showToast("Circular removed.", "info");
    renderNotices();
  });
}
