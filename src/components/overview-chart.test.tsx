/** @vitest-environment jsdom */
import '@testing-library/jest-dom/vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it } from 'vitest';
import type { MonthPoint } from '@/lib/aggregate';
import { OverviewChart } from './overview-chart';

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
});

function month(monthKey: string, income: number, expense: number, cumulative: number): MonthPoint {
  return {
    month: monthKey,
    label: monthKey,
    incomeCents: income,
    expenseCents: expense,
    settledFlowCents: income - expense,
    cumulativeSettledCents: cumulative,
    byIndustry: [],
  };
}

describe('OverviewChart', () => {
  const months = [
    month('2023-10', 10000, 4000, 6000),
    month('2023-11', 25000, 5000, 26000),
  ];

  it('shows income by default and switches the headline with the metric menu', async () => {
    const user = userEvent.setup();
    render(<OverviewChart months={months} />);

    expect(screen.getByRole('heading', { name: 'Overview' })).toBeInTheDocument();
    expect(screen.getByText('R$350.00')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /November 2023, R\$250\.00/ })).toHaveAttribute('aria-pressed', 'true');

    await user.click(screen.getByRole('button', { name: 'Income', expanded: false }));
    await user.click(screen.getByRole('option', { name: 'Expenses' }));

    expect(await screen.findByText('R$90.00')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: 'Expenses', expanded: false })).toBeInTheDocument();
  });

  it('selects a month from the keyboard focus path', async () => {
    const user = userEvent.setup();
    render(<OverviewChart months={months} />);

    const october = screen.getByRole('button', { name: /October 2023, R\$100\.00/ });
    october.focus();
    await user.click(october);
    expect(october).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('October 2023')).toBeInTheDocument();
  });
});
