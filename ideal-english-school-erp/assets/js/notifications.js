// ==========================================
// KEYBOARD SHORTCUTS FOR BUSY OFFICE STAFF
// ==========================================
document.addEventListener("keydown", (e) => {
  const isInput = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName);
  
  if (e.key === "Escape") {
    const modals = document.querySelectorAll(".modal-overlay");
    if (modals.length > 0) {
      modals.forEach(m => m.remove());
      showToast("Closed dialog window", "info", 1500);
      return;
    }
  }

  if ((e.ctrlKey || e.metaKey) && e.key === "/") {
    e.preventDefault();
    const searchInp = document.getElementById("globalSearchInput") || document.querySelector(".fast-search-input");
    if (searchInp) {
      searchInp.focus();
      showToast("Search focused (Ctrl + /)", "info", 1500);
    }
    return;
  }

  if (isInput) return;

  if (e.key === "F1") {
    e.preventDefault();
    openAddStudentModal();
    showToast("Opened New Student Admission form (F1)", "info", 2000);
  } else if (e.key === "F2") {
    e.preventDefault();
    navigateTo("fee");
    showToast("Navigated to Fee Counter (F2)", "info", 2000);
  } else if (e.key === "F3") {
    e.preventDefault();
    if (typeof currentRole === "string" && currentRole === "Teacher") {
      const assignedCls = typeof getTeacherClassTeacherClass === "function" ? getTeacherClassTeacherClass() : null;
      if (!assignedCls) {
        if (typeof showToast === "function") {
          showToast("Student Attendance is restricted to designated Class Teachers.", "warning", 2500);
        }
        return;
      }
      activeClass = assignedCls;
    }
    navigateTo("att");
    showToast("Navigated to Daily Attendance (F3)", "info", 2000);
  } else if (e.key === "F4") {
    e.preventDefault();
    navigateTo("exm");
    showToast("Navigated to 4-Evaluation Marks (F4)", "info", 2000);
  } else if (e.key === "/" || e.key === "s") {
    e.preventDefault();
    const searchInput = document.getElementById("globalSearchInput");
    if (searchInput) {
      searchInput.focus();
      searchInput.select();
      showToast("Quick search active (Press / or S)", "info", 1500);
    }
  }
});
