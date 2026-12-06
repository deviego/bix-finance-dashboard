import { describe, expect, it } from 'vitest';
import { buildDashboard } from './aggregate';
import { EMPTY_FILTERS, type Filters } from './filters';
import { buildDataset } from './normalize';
import type { RawTransaction } from './types';

function noon(isoDate: string): number {
  return Date.parse(`${isoDate}T12:00:00Z`);
}

function row(
  day: string,
  amount: string,
  type: RawTransaction['transaction_type'],
  account: string,
  industry: string,
  state: string,
): RawTransaction {
  return {
    date: noon(day),
    amount,
    transaction_type: type,
    currency: 'brl',
    account,
    industry,
    state,
  };
}

const raw: RawTransaction[] = [
  row('2023-10-02', '3000', 'withdraw', 'Alaska Air Group', 'Airlines', 'TX'),
  row('2023-11-23', '20000', 'deposit', 'Baker Hughes', 'Hotels', 'CA'),
  row('2023-11-24', '5000', 'withdraw', 'Alaska Air Group', 'Airlines', 'TX'),
  row('2023-11-30', '10000', 'deposit', 'Adobe Systems', 'Mail', 'NY'),
];

function filters(partial: Partial<Filters> = {}): Filters {
  return { ...EMPTY_FILTERS, ...partial };
}

describe('buildDashboard', () => {
  const dataset = buildDataset(raw);

  it('keeps pending amounts out of settled income, expenses and balance', () => {
    const result = buildDashboard(dataset, filters());
    expect(result.horizonDate).toBe('2023-11-30');
    expect(result.pendingStart).toBe('2023-11-24');
    expect(result.summary).toEqual({
      incomeCents: 20000,
      expenseCents: 3000,
      pendingCount: 2,
      pendingCents: 15000,
      balanceCents: 17000,
      settledCount: 2,
    });
    expect(result.filteredCount).toBe(4);
  });

  it('stacks every industry and lets the balance line end on the settled balance', () => {
    const result = buildDashboard(dataset, filters());
    expect(result.months.map((month) => month.month)).toEqual(['2023-10', '2023-11']);

    const october = result.months[0];
    const november = result.months[1];
    expect(october.settledFlowCents).toBe(-3000);
    expect(october.cumulativeSettledCents).toBe(-3000);
    expect(november.incomeCents).toBe(30000);
    expect(november.expenseCents).toBe(5000);
    expect(november.settledFlowCents).toBe(20000);
    expect(november.cumulativeSettledCents).toBe(17000);
    expect(november.cumulativeSettledCents).toBe(result.summary.balanceCents);

    const novemberAirlines = november.byIndustry.find((item) => item.industry === 'Airlines');
    expect(novemberAirlines).toEqual({ industry: 'Airlines', incomeCents: 0, expenseCents: 5000 });
  });

  it('applies account, industry, state and date filters together', () => {
    const byIndustry = buildDashboard(dataset, filters({ industries: ['Airlines'] }));
    expect(byIndustry.summary.expenseCents).toBe(3000);
    expect(byIndustry.summary.pendingCents).toBe(5000);
    expect(byIndustry.summary.balanceCents).toBe(-3000);
    expect(byIndustry.filteredCount).toBe(2);

    const byState = buildDashboard(dataset, filters({ states: ['CA'], accounts: ['Baker Hughes'] }));
    expect(byState.summary.incomeCents).toBe(20000);
    expect(byState.filteredCount).toBe(1);

    const byDate = buildDashboard(dataset, filters({ from: '2023-11-01' }));
    expect(byDate.summary.incomeCents).toBe(20000);
    expect(byDate.summary.expenseCents).toBe(0);
    expect(byDate.summary.pendingCount).toBe(2);
    expect(byDate.summary.balanceCents).toBe(20000);
  });

  it('returns an empty result when the date range is reversed', () => {
    const result = buildDashboard(dataset, filters({ from: '2023-12-01', to: '2023-01-01' }));
    expect(result.invalidRange).toBe(true);
    expect(result.filteredCount).toBe(0);
    expect(result.summary.balanceCents).toBe(0);
    expect(result.months).toEqual([]);
  });

  it('pages history newest first and clamps the page', () => {
    const result = buildDashboard(dataset, filters({ page: 99 }));
    expect(result.table.page).toBe(1);
    expect(result.table.total).toBe(4);
    expect(result.table.rows.map((item) => item.date)).toEqual([
      '2023-11-30',
      '2023-11-24',
      '2023-11-23',
      '2023-10-02',
    ]);
    expect(result.table.rows[0].pending).toBe(true);
    expect(result.table.rows[2].pending).toBe(false);
  });
});
