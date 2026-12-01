// ==========================================
// MODULE 1: DASHBOARD
// ==========================================
// ==========================================
// USER-FRIENDLY TOAST NOTIFICATION SYSTEM
// ==========================================
function showToast(msg, type = "success", duration = 3500) {
  let container = document.getElementById("toastContainer");
  if (!container) {
    container = document.createElement("div");
    container.id = "toastContainer";
    container.className = "toast-container";
    document.body.appendChild(container);
  }
  const icons = {
    success: "✓",
    warning: "⚠",
    danger: "✕",
    info: "ℹ"
  };
  const toast = document.createElement("div");
  toast.className = `toast-item toast-${type}`;
  toast.innerHTML = `
    <span style="font-size: 16px; font-weight: 800; line-height: 1;">${icons[type] || "✓"}</span>
    <span style="flex: 1; line-height: 1.4;">${msg}</span>
    <button onclick="this.parentElement.remove()" style="background: none; border: none; color: #fff; opacity: 0.75; cursor: pointer; font-size: 16px; line-height: 1; padding: 0 4px;">&times;</button>
  `;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(10px)";
    setTimeout(() => toast.remove(), 300);
  }, duration);
}
