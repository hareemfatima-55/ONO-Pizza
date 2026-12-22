// Number and date wording shared by the report pieces
const grouped = new Intl.NumberFormat("en-US");
const compactNumber = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export const count = (n) => grouped.format(n);
export const rupees = (n) => `Rs. ${grouped.format(n)}`;
// For the chart's side scale: 500, 2,000, 15K
export const compact = (n) => (n < 10000 ? grouped.format(n) : compactNumber.format(n));

export const plural = (n, word) => `${count(n)} ${word}${n === 1 ? "" : "s"}`;

// Report dates are plain "YYYY-MM-DD" days, so they are read and shown as UTC
const asDate = (text) => new Date(`${text}T00:00:00Z`);
const formatter = (options) => {
  const f = new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" });
  return (text) => f.format(asDate(text));
};

export const dayMonth = formatter({ day: "numeric", month: "short" });
export const fullDay = formatter({ weekday: "long", day: "numeric", month: "short" });
export const shortWeekday = formatter({ weekday: "short" });
export const monthName = formatter({ month: "long", year: "numeric" });
export const year = formatter({ year: "numeric" });
export const dayNumber = (text) => asDate(text).getUTCDate();

export function addDays(text, days) {
  const date = asDate(text);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

// 21 -> "9 PM"
export const hourName = (h) => `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`;

// "ONO Pizza — Bahria Town, Lahore" -> "Bahria Town, Lahore"
export const branchName = (name) => name.replace(/^ONO Pizza\s*[—–-]\s*/i, "");

// The clock is read from noon, so a late night stays in one piece
export const FROM_NOON = Array.from({ length: 24 }, (_, i) => (i + 12) % 24);

// Every hour that shares the highest number of orders
export function peakHours(hours) {
  const most = Math.max(...hours.map((h) => h.orders));
  return FROM_NOON.map((h) => hours[h]).filter((h) => most > 0 && h.orders === most);
}

// ["a", "b", "c"] -> "a, b and c"
export const listOf = (words) =>
  words.length < 2
    ? words.join("")
    : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;
