// ==========================================
// QUICK SEARCH & FAST-DESK HELPER
// ==========================================
function searchQuickDesk(q) {
  const query = q.toLowerCase().trim();
  const resultsContainer = document.getElementById("quickDeskResults");
  if (!resultsContainer) return;

  if (!query) {
    resultsContainer.innerHTML = "";
    resultsContainer.style.display = "none";
    return;
  }

  const matches = S.stu.filter(s => 
    s.name.toLowerCase().includes(query) || 
    s.adm.toLowerCase().includes(query) || 
    String(s.roll) === query || 
    s.cls.toLowerCase() === query
  ).slice(0, 6);

  if (matches.length === 0) {
    resultsContainer.style.display = "block";
    resultsContainer.innerHTML = `
      <div style="padding: 16px; text-align: center; color: #8898aa; font-size: 13px;">
        No students found matching "<b>${esc(q)}</b>". Try student name, roll number, or admission no.
      </div>
    `;
    return;
  }

  resultsContainer.style.display = "block";
  resultsContainer.innerHTML = `
    <div style="font-size: 11px; font-weight: 700; color: #8898aa; text-transform: uppercase; margin-bottom: 8px;">
      Matching Students (${matches.length} found):
    </div>
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 10px;">
      ${matches.map(s => `
        <div style="background: var(--bg-subtle-panel); border: 1px solid var(--border-subtle); border-radius: var(--radius); padding: 12px; display: flex; align-items: center; justify-content: space-between; gap: 10px; box-shadow: var(--shadow-sm);">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 38px; height: 38px; border-radius: 50%; background: rgba(51, 153, 255, 0.2); color: #3399ff; font-weight: 800; font-size: 13px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
              ${s.name.split(" ").map(w=>w[0]).slice(0,2).join("")}
            </div>
            <div>
              <div style="font-weight: 700; font-size: 13px; color: var(--text-main);">${esc(s.name)}</div>
              <div style="font-size: 11px; color: #8898aa;">
                Class ${rom(s.cls)} &middot; Roll ${s.roll} &middot; <span style="font-family: monospace;">${s.adm}</span>
              </div>
              <div style="margin-top: 2px;">
                ${s.due > 0 
                  ? `<span class="badge badge-warning" style="font-size: 10px; padding: 2px 6px;">Due: ${rs(s.due)}</span>` 
                  : `<span class="badge badge-success" style="font-size: 10px; padding: 2px 6px;">Fee Paid</span>`}
              </div>
            </div>
          </div>
          <div style="display: flex; flex-direction: column; gap: 4px;">
            <button class="btn btn-primary btn-sm" onclick="openStudent360(${s.id})" style="padding: 4px 8px; font-size: 11px;">
              360&deg; Profile
            </button>
            ${s.due > 0 && hasPerm("canCollectFee") ? `
              <button class="btn btn-warning btn-sm" onclick="navigateTo('fee')" style="padding: 3px 8px; font-size: 10px;">
                Collect Fee
              </button>
            ` : ''}
          </div>
        </div>
      `).join("")}
    </div>
  `;
}
