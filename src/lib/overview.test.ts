import { describe, expect, it } from 'vitest';
import type { MonthPoint } from './aggregate';
import { OVERVIEW_MONTH_LIMIT, buildOverview, formatDelta, percentChange } from './overview';

function month(monthKey: string, income: number, expense: number, settled: number, cumulative: number): MonthPoint {
  return {
    month: monthKey,
    label: monthKey,
    incomeCents: income,
    expenseCents: expense,
    settledFlowCents: settled,
    cumulativeSettledCents: cumulative,
    byIndustry: [],
  };
}

describe('formatDelta', () => {
  it('hides a change that would render as zero', () => {
    expect(formatDelta(-0.04)).toBeNull();
    expect(formatDelta(0)).toBeNull();
  });

  it('keeps a real decline and a large gain', () => {
    expect(formatDelta(-9.04)).toEqual({ text: '-9.0%', tone: 'down' });
    expect(formatDelta(150)).toEqual({ text: '+150%', tone: 'up' });
  });
});

describe('percentChange', () => {
  it('returns null when the previous value is zero', () => {
    expect(percentChange(10, 0)).toBeNull();
  });

  it('uses the absolute previous value so a loss can recover', () => {
    expect(percentChange(-50, -100)).toBe(50);
    expect(percentChange(80, 100)).toBe(-20);
  });
});

describe('buildOverview', () => {
  const rows = [
    month('2022-06', 100, 40, 60, 60),
    month('2022-07', 200, 50, 150, 210),
    month('2023-03', 1000, 100, 900, 1110),
    month('2023-04', 2000, 400, 1600, 2710),
  ];

  it('sums income and expenses and keeps the latest settled balance', () => {
    const income = buildOverview(rows, 'income');
    expect(income.headlineCents).toBe(3300);
    expect(income.bars.map((bar) => bar.valueCents)).toEqual([100, 200, 1000, 2000]);
    expect(income.deltaPercent).toBe(100);
    expect(income.deltaBasis).toBe('month');
    expect(income.truncated).toBe(false);
    expect(income.bars[0].label).toBe('Jun 22');
    expect(income.bars[3].full).toBe('April 2023');

    const expenses = buildOverview(rows, 'expenses');
    expect(expenses.headlineCents).toBe(590);

    const balance = buildOverview(rows, 'balance');
    expect(balance.headlineCents).toBe(2710);
    expect(balance.bars.at(-1)?.valueCents).toBe(2710);
  });

  it('keeps only the latest nine months', () => {
    const many = Array.from({ length: 12 }, (_, index) => {
      const monthNumber = String(index + 1).padStart(2, '0');
      return month(`2023-${monthNumber}`, (index + 1) * 10, 5, 5, (index + 1) * 5);
    });
    const overview = buildOverview(many, 'income');
    expect(overview.truncated).toBe(true);
    expect(overview.bars).toHaveLength(OVERVIEW_MONTH_LIMIT);
    expect(overview.bars[0].key).toBe('2023-04');
    expect(overview.bars.at(-1)?.key).toBe('2023-12');
    expect(overview.bars[0].label).toBe('Apr');
  });

  it('compares the visible window with the previous window of the same length', () => {
    const series = Array.from({ length: 18 }, (_, index) => {
      const date = new Date(Date.UTC(2022, index, 1));
      const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
      const income = index < 9 ? 1000 : 1500;
      return month(key, income, 100, income, (index + 1) * 1000);
    });
    const income = buildOverview(series, 'income');
    expect(income.truncated).toBe(true);
    expect(income.headlineCents).toBe(1500 * 9);
    expect(income.deltaBasis).toBe('period');
    expect(income.deltaPercent).toBe(50);

    const balance = buildOverview(series, 'balance');
    expect(balance.deltaBasis).toBe('period');
    expect(balance.headlineCents).toBe(18000);
    expect(balance.deltaPercent).toBe(100);
  });

  it('hides a delta that rounds to zero', () => {
    const series = [
      month('2023-10', 10000, 100, 9900, 9900),
      month('2023-11', 10001, 100, 9901, 19801),
    ];
    expect(buildOverview(series, 'income').deltaPercent).toBeNull();
    expect(buildOverview(series, 'income').deltaBasis).toBeNull();
  });

  it('has no delta when fewer than two months match', () => {
    const overview = buildOverview([month('2023-11', 500, 100, 400, 400)], 'income');
    expect(overview.deltaPercent).toBeNull();
    expect(overview.bars).toHaveLength(1);
  });
});
