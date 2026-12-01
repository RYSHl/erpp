// Formatting & Date Helpers
function iesGetSchoolNow(nowDate = new Date()) {
  const dt = nowDate instanceof Date && !isNaN(nowDate.getTime()) ? nowDate : new Date();
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).formatToParts(dt);
    const map = {};
    parts.forEach(p => { map[p.type] = p.value; });
    if (map.year && map.month && map.day && map.hour && map.minute) {
      const h = parseInt(map.hour, 10);
      const m = parseInt(map.minute, 10);
      return {
        dateStr: `${map.year}-${map.month}-${map.day}`,
        timeStr: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`,
        minutes: h * 60 + m
      };
    }
  } catch (e) {}
  const y = dt.getFullYear();
  const mo = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  const hh = dt.getHours();
  const mm = dt.getMinutes();
  return {
    dateStr: `${y}-${mo}-${d}`,
    timeStr: `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`,
    minutes: hh * 60 + mm
  };
}

function iesFormatCutoffTime12h(hhmm = "13:00") {
  const m = String(hhmm || "13:00").match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return "1:00 PM";
  const h24 = Math.min(23, Math.max(0, parseInt(m[1], 10)));
  const min = Math.min(59, Math.max(0, parseInt(m[2], 10)));
  const ampm = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(min).padStart(2, "0")} ${ampm}`;
}

const today = () => iesGetSchoolNow().dateStr;
const rs = n => "Rs. " + Number(n || 0).toLocaleString("en-IN");
const rom = c => ({ 1: "I", 2: "II", 3: "III", 4: "IV", 5: "V", 6: "VI", 7: "VII", 8: "VIII", 9: "IX", 10: "X" })[c] || c;

