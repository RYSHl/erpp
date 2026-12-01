// Validation Helpers
function isValidPhone10(phone) {
  return /^[0-9]{10}$/.test(String(phone || "").trim());
}

function isNonEmptyString(val) {
  return typeof val === "string" && val.trim().length > 0;
}
