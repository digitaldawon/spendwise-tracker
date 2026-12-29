// Existing transaction dates are calendar dates in India, saved as ISO timestamps.
export const TIMEZONE = "Asia/Kolkata";
export function localDate(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const p = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${p.year}-${p.month}-${p.day}`;
}
export function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !/^20/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00Z");
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}
export const dayStart = (date) => new Date(date + "T00:00:00+05:30");
export function addDays(date, amount = 1) {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + amount);
  return d.toISOString().slice(0, 10);
}
export function monthRange(month) {
  const first = month + "-01";
  const date = new Date(first + "T00:00:00Z");
  date.setUTCMonth(date.getUTCMonth() + 1);
  const after = date.toISOString().slice(0, 10);
  return { first, after };
}
export const inRupees = (value = 0) => value / 100;
export function totals(rows = []) {
  return {
    income: rows.find((row) => row._id === "income")?.amount || 0,
    expense: rows.find((row) => row._id === "expense")?.amount || 0,
    count: rows.reduce((sum, row) => sum + row.count, 0),
  };
}
