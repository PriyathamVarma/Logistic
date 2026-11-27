const inrFormatter = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const inrPrecise = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const numberFormatter = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 });

/** ₹ 1,23,456 (Indian digit grouping). Pass `precise` to keep paise. */
export function formatINR(value?: number | null, precise = false) {
  const n = Number(value) || 0;
  return `₹ ${precise ? inrPrecise.format(n) : inrFormatter.format(Math.round(n))}`;
}

export function formatNumber(value?: number | null) {
  return numberFormatter.format(Number(value) || 0);
}

export function formatDate(value?: Date | string | null) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatShortDate(value?: Date | string | null) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}

/** "KA01AB1234" -> "KA 01 AB 1234" for display on the number-plate chip. */
export function formatPlate(reg?: string | null) {
  if (!reg) return "—";
  const clean = reg.replace(/\s+/g, "").toUpperCase();
  const m = clean.match(/^([A-Z]{2})(\d{1,2})([A-Z]{0,3})(\d{1,4})$/);
  if (!m) return reg.toUpperCase();
  return [m[1], m[2], m[3], m[4]].filter(Boolean).join(" ");
}

export function initials(name?: string | null) {
  if (!name) return "?";
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

export function toDateInputValue(date?: Date | string) {
  if (!date) return "";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}
