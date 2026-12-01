// Generic CSV file downloader helper (Google Sheets & Microsoft Excel compatible)
function core_csvCell(val) {
  const str = String(val == null ? "" : val).replace(/\r?\n/g, " ");
  return `"${str.replace(/"/g, '""')}"`;
}

function core_buildCsvString(rows) {
  return (rows || []).map(row => (row || []).map(core_csvCell).join(",")).join("\r\n");
}

function core_triggerCsvDownload(csvContent, filename) {
  const text = String(csvContent || "");
  const withBom = text.startsWith("\uFEFF") ? text : ("\uFEFF" + text);
  const blob = new Blob([withBom], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => {
    try { URL.revokeObjectURL(url); } catch (e) {}
  }, 1500);
  if (typeof showToast === "function") {
    showToast(`Downloaded ${filename} (Excel &amp; Google Sheets ready)!`, "success");
  }
}
