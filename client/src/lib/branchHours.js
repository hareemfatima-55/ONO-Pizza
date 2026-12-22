// Pakistan is UTC+5 year-round (no daylight saving), so we can use a
// fixed offset instead of a timezone library.
const PAKISTAN_OFFSET_MINUTES = 5 * 60;

function nowInPakistanMinutes() {
  const now = new Date();
  const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();
  return (utcMinutes + PAKISTAN_OFFSET_MINUTES) % (24 * 60);
}

function toMinutes(time) {
  // Some branches may not have hours saved yet — fall back instead
  // of crashing.
  const safeTime = time || "16:00";
  const [h, m] = safeTime.split(":").map(Number);
  return h * 60 + (m || 0);
}

// Handles the normal case (open 09:00, close 22:00) AND the overnight
// case (open 16:00, close 04:00 — closes after midnight), which is
// exactly ONO's real situation as a late-night spot.
export function isBranchOpen(openTime, closeTime) {
  const nowMin = nowInPakistanMinutes();
  const openMin = toMinutes(openTime);
  const closeMin = toMinutes(closeTime);

  if (openMin === closeMin) return true; // open 24 hours, edge case
  if (openMin < closeMin) {
    // Normal same-day range, e.g. 09:00–22:00
    return nowMin >= openMin && nowMin < closeMin;
  }
  // Overnight range, e.g. 16:00–04:00 — open if it's after opening
  // OR before closing (past midnight).
  return nowMin >= openMin || nowMin < closeMin;
}

// Formats "16:00" as "4:00 PM" for display in the closed message.
export function formatTime(time) {
  const safeTime = time || "16:00";
  const [h, m] = safeTime.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${period}`;
}

// "ONO Pizza — Gujrat" becomes "Gujrat", for short lists like the footer.
export function shortBranchName(name) {
  return String(name || "").replace(/^ONO Pizza\s*[—–-]\s*/i, "");
}
