import type { MonthPoint } from './aggregate';

export const OVERVIEW_MONTH_LIMIT = 9;

export type OverviewMetricId = 'income' | 'expenses' | 'balance';

export type OverviewBar = {
  key: string;
  label: string;
  full: string;
  valueCents: number;
};

export type OverviewModel = {
  id: OverviewMetricId;
  label: string;
  caption: string;
  headlineCents: number;
  deltaPercent: number | null;
  deltaBasis: 'period' | 'month' | null;
  truncated: boolean;
  bars: OverviewBar[];
};

const METRIC_LABEL: Record<OverviewMetricId, string> = {
  income: 'Income',
  expenses: 'Expenses',
  balance: 'Balance',
};

const shortMonth = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' });
const longMonth = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });

function monthDate(month: string): Date {
  const [year, monthNumber] = month.split('-').map(Number);
  return new Date(Date.UTC(year, monthNumber - 1, 1));
}

/** Null when the change would render as 0%, which reads as a missing figure. */
export function formatDelta(value: number): { text: string; tone: 'up' | 'down' } | null {
  if (!Number.isFinite(value)) return null;
  const digits = Math.abs(value) >= 100 ? 0 : 1;
  const rounded = Number(value.toFixed(digits));
  if (rounded === 0) return null;
  const body = Math.abs(rounded).toFixed(digits);
  return rounded > 0 ? { text: `+${body}%`, tone: 'up' } : { text: `-${body}%`, tone: 'down' };
}

export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return ((current - previous) / Math.abs(previous)) * 100;
}

export function overviewMetrics(): Array<{ id: OverviewMetricId; label: string }> {
  return (Object.keys(METRIC_LABEL) as OverviewMetricId[]).map((id) => ({
    id,
    label: METRIC_LABEL[id],
  }));
}

function windowOf(months: MonthPoint[]): { rows: MonthPoint[]; truncated: boolean } {
  if (months.length <= OVERVIEW_MONTH_LIMIT) return { rows: months, truncated: false };
  return { rows: months.slice(-OVERVIEW_MONTH_LIMIT), truncated: true };
}

function barValue(month: MonthPoint, id: OverviewMetricId): number {
  if (id === 'income') return month.incomeCents;
  if (id === 'expenses') return month.expenseCents;
  return month.cumulativeSettledCents;
}

function headlineFor(rows: MonthPoint[], id: OverviewMetricId): number {
  if (rows.length === 0) return 0;
  if (id === 'balance') return barValue(rows[rows.length - 1], id);
  return rows.reduce((sum, row) => sum + barValue(row, id), 0);
}

function visibleDelta(percent: number | null): number | null {
  if (percent === null || formatDelta(percent) === null) return null;
  return percent;
}

function deltaFor(
  months: MonthPoint[],
  windowLength: number,
  id: OverviewMetricId,
): { percent: number; basis: 'period' | 'month' } | null {
  if (windowLength > 0 && months.length >= windowLength * 2) {
    const current = headlineFor(months.slice(-windowLength), id);
    const previous = headlineFor(months.slice(-windowLength * 2, -windowLength), id);
    const percent = visibleDelta(percentChange(current, previous));
    if (percent !== null) return { percent, basis: 'period' };
  }
  if (months.length >= 2) {
    const current = barValue(months[months.length - 1], id);
    const previous = barValue(months[months.length - 2], id);
    const percent = visibleDelta(percentChange(current, previous));
    if (percent !== null) return { percent, basis: 'month' };
  }
  return null;
}

function captionFor(id: OverviewMetricId, truncated: boolean): string {
  const scope = truncated ? `Latest ${OVERVIEW_MONTH_LIMIT} months in this filter. ` : '';
  if (id === 'income') return `${scope}Bars are monthly deposits, including pending. The figure is their total.`;
  if (id === 'expenses') return `${scope}Bars are monthly withdrawals, including pending. The figure is their total.`;
  return `${scope}Bars are the running settled balance. The figure is the latest month.`;
}

export function buildOverview(months: MonthPoint[], id: OverviewMetricId): OverviewModel {
  const { rows, truncated } = windowOf(months);
  const spansYears = rows.length > 1 && rows[0].month.slice(0, 4) !== rows[rows.length - 1].month.slice(0, 4);
  const bars = rows.map((month) => {
    const date = monthDate(month.month);
    const short = shortMonth.format(date);
    const year = month.month.slice(2, 4);
    return {
      key: month.month,
      label: spansYears ? `${short} ${year}` : short,
      full: longMonth.format(date),
      valueCents: barValue(month, id),
    };
  });

  const headlineCents = headlineFor(rows, id);
  const delta = deltaFor(months, rows.length, id);

  return {
    id,
    label: METRIC_LABEL[id],
    caption: captionFor(id, truncated),
    headlineCents,
    deltaPercent: delta?.percent ?? null,
    deltaBasis: delta?.basis ?? null,
    truncated,
    bars,
  };
}
