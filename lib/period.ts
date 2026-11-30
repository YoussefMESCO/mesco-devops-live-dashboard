export type PeriodPreset =
  | "all" | "today" | "thisWeek" | "thisMonth" | "lastMonth"
  | "thisQuarter" | "lastQuarter" | "thisYear" | "month" | "custom";

export type DateField =
  | "System.CreatedDate"
  | "System.ChangedDate"
  | "Microsoft.VSTS.Common.ClosedDate";

// from = inclusive, to = exclusive (YYYY-MM-DD)
export interface DateRange { from: string; to: string }

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const FIELDS: DateField[] = [
  "System.CreatedDate",
  "System.ChangedDate",
  "Microsoft.VSTS.Common.ClosedDate",
];

const fmt = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

export function resolvePeriod(
  preset: PeriodPreset,
  opts: { month?: string; from?: string; to?: string } = {},
  now = new Date()
): DateRange | null {
  const y = now.getFullYear();
  const m = now.getMonth();
  const today = new Date(y, m, now.getDate());

  switch (preset) {
    case "all":
      return null;
    case "today":
      return { from: fmt(today), to: fmt(addDays(today, 1)) };
    case "thisWeek": {
      // week starts Monday; change the offset if your team starts on Saturday/Sunday
      const offset = (today.getDay() + 6) % 7;
      const start = addDays(today, -offset);
      return { from: fmt(start), to: fmt(addDays(start, 7)) };
    }
    case "thisMonth":
      return { from: fmt(new Date(y, m, 1)), to: fmt(new Date(y, m + 1, 1)) };
    case "lastMonth":
      return { from: fmt(new Date(y, m - 1, 1)), to: fmt(new Date(y, m, 1)) };
    case "thisQuarter": {
      const q = Math.floor(m / 3) * 3;
      return { from: fmt(new Date(y, q, 1)), to: fmt(new Date(y, q + 3, 1)) };
    }
    case "lastQuarter": {
      const q = Math.floor(m / 3) * 3;
      return { from: fmt(new Date(y, q - 3, 1)), to: fmt(new Date(y, q, 1)) };
    }
    case "thisYear":
      return { from: fmt(new Date(y, 0, 1)), to: fmt(new Date(y + 1, 0, 1)) };
    case "month": {
      // opts.month = "2026-10" (value of <input type="month">)
      if (!opts.month || !/^\d{4}-\d{2}$/.test(opts.month)) return null;
      const [yy, mm] = opts.month.split("-").map(Number);
      return { from: fmt(new Date(yy, mm - 1, 1)), to: fmt(new Date(yy, mm, 1)) };
    }
    case "custom": {
      if (!opts.from || !opts.to || !ISO.test(opts.from) || !ISO.test(opts.to)) return null;
      const [ty, tm, td] = opts.to.split("-").map(Number);
      // UI "to" is inclusive, WIQL range is exclusive
      return { from: opts.from, to: fmt(addDays(new Date(ty, tm - 1, td), 1)) };
    }
  }
}

// Strictly validated, so query-string input can never inject WIQL.
export function wiqlDateClause(field: string | null, range: DateRange | null): string {
  if (!range) return "";
  if (!FIELDS.includes(field as DateField)) return "";
  if (!ISO.test(range.from) || !ISO.test(range.to)) return "";
  return ` AND [${field}] >= '${range.from}' AND [${field}] < '${range.to}'`;
}
