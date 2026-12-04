// ==========================================
// MODULE 12: HOMEWORK & ASSIGNMENTS
// ==========================================
function renderHomework() {
  renderAcademicManagement("hw");
}

function deleteHomeworkTask(idx) {
  if (typeof guardActionPerm === "function" && !guardActionPerm("delete", "delete homework assignment", "hw")) return;
  openConfirmModal({
    title: "Delete Assignment",
    message: "Delete this assignment task?",
    confirmLabel: "Delete",
    confirmClass: "btn-danger"
  }, () => {
    S.hw.splice(idx, 1);
    saveState();
    showToast("Assignment deleted.", "info");
    renderAcademicManagement("hw");
  });
}
