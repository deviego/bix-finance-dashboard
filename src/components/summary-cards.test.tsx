/** @vitest-environment jsdom */
import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SummaryCards } from './summary-cards';

describe('SummaryCards', () => {
  it('renders settled totals, the pending amount and the balance rule', () => {
    render(
      <SummaryCards
        summary={{
          incomeCents: 20000,
          expenseCents: 3000,
          pendingCount: 2,
          pendingCents: 15000,
          balanceCents: 17000,
          settledCount: 2,
        }}
        pendingStart="2023-11-24"
        horizonDate="2023-11-30"
        windowDays={7}
      />,
    );

    expect(screen.getByText('R$200.00')).toBeInTheDocument();
    expect(screen.getByText('R$30.00')).toBeInTheDocument();
    expect(screen.getByText('R$150.00')).toBeInTheDocument();
    expect(screen.getByText('R$170.00')).toBeInTheDocument();
    expect(screen.getByText('2 transactions')).toBeInTheDocument();
    expect(screen.getByText(/Nov 24, 2023/)).toHaveTextContent('Nov 30, 2023');
    expect(screen.getByText(/excluded from settled income/i)).toBeInTheDocument();
  });
});
