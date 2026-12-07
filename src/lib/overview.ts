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

export function formatDelta(value: number): { text: string; tone: 'up' | 'down' | 'flat' } {
  const digits = Math.abs(value) >= 100 ? 0 : 1;
  const rounded = Number(value.toFixed(digits));
  if (rounded === 0) return { text: `${(0).toFixed(digits)}%`, tone: 'flat' };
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

  const headlineCents =
    id === 'balance'
      ? (bars.at(-1)?.valueCents ?? 0)
      : bars.reduce((sum, bar) => sum + bar.valueCents, 0);

  const last = bars.at(-1);
  const previous = bars.at(-2);
  const deltaPercent = last && previous ? percentChange(last.valueCents, previous.valueCents) : null;

  return {
    id,
    label: METRIC_LABEL[id],
    caption: captionFor(id, truncated),
    headlineCents,
    deltaPercent,
    truncated,
    bars,
  };
}
