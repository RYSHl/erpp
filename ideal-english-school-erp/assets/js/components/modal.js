// ==========================================
// MODAL & GENERAL UI CONTROLLERS
// ==========================================
function showModal(html) {
  $("#modalContainer").innerHTML = `
    <div class="modal-overlay" onclick="if(event.target===this) closeModal();">
      ${html}
    </div>
  `;
}

function closeModal(modalId) {
  if (modalId) {
    const el = document.getElementById(modalId);
    if (el) el.remove();
  }
  const container = document.getElementById("modalContainer");
  if (container) container.innerHTML = "";
}

function openConfirmModal(opts, onConfirm, onCancel) {
  const cfg = typeof opts === "string" ? { message: opts } : (opts || {});
  const title = cfg.title || "Confirm Action";
  const message = cfg.message || "Are you sure you want to proceed?";
  const confirmLabel = cfg.confirmLabel || "Confirm";
  const confirmClass = cfg.confirmClass || "btn-primary";
  const safeEsc = typeof esc === "function" ? esc : (v => String(v || ""));

  window._iesConfirmAction = () => {
    closeModal();
    if (typeof onConfirm === "function") onConfirm();
  };
  window._iesConfirmCancel = () => {
    closeModal();
    if (typeof onCancel === "function") onCancel();
  };

  showModal(`
    <div class="modal-content modal-sm" style="max-width: 440px;">
      <div class="modal-header">
        <div class="modal-title">${safeEsc(title)}</div>
        <button class="modal-close" onclick="_iesConfirmCancel()">&times;</button>
      </div>
      <div class="modal-body" style="padding: 18px 20px; font-size: 0.92rem; line-height: 1.5;">
        ${safeEsc(message)}
      </div>
      <div class="modal-footer" style="display: flex; justify-content: flex-end; gap: 10px; padding: 12px 20px; border-top: 1px solid var(--border-subtle);">
        <button type="button" class="btn btn-secondary btn-sm" onclick="_iesConfirmCancel()">Cancel</button>
        <button type="button" class="btn ${confirmClass} btn-sm" onclick="_iesConfirmAction()">${safeEsc(confirmLabel)}</button>
      </div>
    </div>
  `);
}

function openPromptModal(opts, onSubmit) {
  const cfg = typeof opts === "string" ? { title: opts } : (opts || {});
  const title = cfg.title || "Enter Details";
  const label = cfg.label || "Details";
  const defaultValue = cfg.defaultValue || "";
  const confirmLabel = cfg.confirmLabel || "Submit";
  const safeEsc = typeof esc === "function" ? esc : (v => String(v || ""));

  window._iesPromptSubmit = () => {
    const inp = document.getElementById("iesPromptInput");
    const val = inp ? inp.value : "";
    closeModal();
    if (typeof onSubmit === "function") onSubmit(val);
  };

  showModal(`
    <div class="modal-content modal-sm" style="max-width: 460px;">
      <div class="modal-header">
        <div class="modal-title">${safeEsc(title)}</div>
        <button class="modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="modal-body" style="padding: 18px 20px;">
        <div class="form-group" style="margin-bottom: 0;">
          <label class="form-label">${safeEsc(label)}</label>
          <textarea class="form-control" id="iesPromptInput" rows="3">${safeEsc(defaultValue)}</textarea>
        </div>
      </div>
      <div class="modal-footer" style="display: flex; justify-content: flex-end; gap: 10px; padding: 12px 20px; border-top: 1px solid var(--border-subtle);">
        <button type="button" class="btn btn-secondary btn-sm" onclick="closeModal()">Cancel</button>
        <button type="button" class="btn btn-primary btn-sm" onclick="_iesPromptSubmit()">${safeEsc(confirmLabel)}</button>
      </div>
    </div>
  `);
}

