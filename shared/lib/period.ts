/** Date ranges shared by the dashboard API and its period switcher. Ranges are [from, to). */

export type PeriodKey = "this-month" | "last-month" | "custom";

export interface DateRange {
  from: Date;
  to: Date;
}

export function startOfMonth(d: Date, offsetMonths = 0) {
  return new Date(d.getFullYear(), d.getMonth() + offsetMonths, 1, 0, 0, 0, 0);
}

/** Parses "YYYY-MM-DD" as a local date. Returns null when invalid. */
export function parseDateOnly(value?: string | null) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(y, m - 1, d, 0, 0, 0, 0);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function toDateOnly(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/**
 * Resolves a period. "custom" needs from/to as YYYY-MM-DD (to is inclusive);
 * anything invalid falls back to this month.
 */
export function resolvePeriod(
  period: string | null | undefined,
  fromStr?: string | null,
  toStr?: string | null,
  now = new Date(),
): DateRange & { key: PeriodKey } {
  if (period === "last-month") {
    return { key: "last-month", from: startOfMonth(now, -1), to: startOfMonth(now) };
  }
  if (period === "custom") {
    const from = parseDateOnly(fromStr);
    const toInclusive = parseDateOnly(toStr);
    if (from && toInclusive && toInclusive >= from) {
      const to = new Date(toInclusive);
      to.setDate(to.getDate() + 1);
      return { key: "custom", from, to };
    }
  }
  return { key: "this-month", from: startOfMonth(now), to: startOfMonth(now, 1) };
}

/** The 6 calendar months ending with the month that contains `end - 1ms`. */
export function trendMonths(end: Date, count = 6) {
  const last = new Date(end.getTime() - 1);
  const months: DateRange[] = [];
  for (let i = count - 1; i >= 0; i--) {
    months.push({ from: startOfMonth(last, -i), to: startOfMonth(last, -i + 1) });
  }
  return months;
}
