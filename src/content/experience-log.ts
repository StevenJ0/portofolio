const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

type Dated = { period: string; start?: string; end?: string };

/** 'YYYY' or 'YYYY-MM' (month 01–12); anything else is not a structured date. */
export function parseYearMonth(value: string): { year: number; month: number } | undefined {
  const match = /^((?:19|20)\d{2})(?:-(0[1-9]|1[0-2]))?$/.exec(value);
  return match ? { year: Number(match[1]), month: match[2] ? Number(match[2]) - 1 : -1 } : undefined;
}

/** Fallback for entries without structured dates: last year and last month named in a period such as "January — February 2026". */
export function parsePeriodText(period: string): { year?: number; month: number } {
  const years = [...period.matchAll(/\b(?:19|20)\d{2}\b/g)];
  const months = [...period.matchAll(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*/gi)];
  return { year: years.length ? Number(years[years.length - 1][0]) : undefined, month: months.length ? MONTHS.indexOf(months[months.length - 1][1].toLowerCase()) : -1 };
}

/** End of an entry: its structured `end` (or `start`), else the period text. */
function periodEnd(item: Dated): { year?: number; month: number } {
  const structured = item.end ?? item.start;
  return (structured !== undefined ? parseYearMonth(structured) : undefined) ?? parsePeriodText(item.period);
}

/** Most recent first, grouped by the year each entry ends in. Entries without a year come last, ungrouped. Ties keep data order. */
export function experienceLog<T extends Dated>(items: readonly T[]): { year?: number; entries: T[] }[] {
  const keyed = items.map((item, index) => ({ item, index, ...periodEnd(item) }));
  keyed.sort((a, b) => (b.year ?? -1e9) - (a.year ?? -1e9) || b.month - a.month || a.index - b.index);
  const groups: { year?: number; entries: T[] }[] = [];
  for (const { item, year } of keyed) {
    const last = groups[groups.length - 1];
    if (last && last.year === year) last.entries.push(item); else groups.push({ year, entries: [item] });
  }
  return groups;
}
