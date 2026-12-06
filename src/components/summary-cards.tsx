'use client';

import * as Tooltip from '@radix-ui/react-tooltip';
import styled from 'styled-components';
import type { Summary } from '@/lib/aggregate';
import { formatDayLabel } from '@/lib/dates';
import { formatBrl } from '@/lib/money';

const Grid = styled.section`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;

  @media (max-width: 1100px) { grid-template-columns: 1fr 1fr; }
  @media (max-width: 640px) { grid-template-columns: 1fr; }
`;

const Card = styled.article<{ $tone: 'income' | 'expense' | 'pending' | 'balance' }>`
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 16px 16px 14px;
  border-top: 4px solid
    ${({ $tone }) =>
      $tone === 'income' ? 'var(--income)' : $tone === 'expense' ? 'var(--expense)' : $tone === 'pending' ? 'var(--gold)' : 'var(--teal)'};
  transition: transform 160ms ease, box-shadow 160ms ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 16px 36px rgba(20, 34, 51, 0.08);
  }
`;

const LabelRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  color: var(--muted);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
`;

const Value = styled.p<{ $tone: 'income' | 'expense' | 'pending' | 'balance'; $negative?: boolean }>`
  margin-top: 10px;
  font-family: var(--serif);
  font-size: clamp(28px, 3vw, 36px);
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.03em;
  color: ${({ $tone, $negative }) => {
    if ($tone === 'balance') return $negative ? 'var(--expense)' : 'var(--ink)';
    if ($tone === 'income') return 'var(--income)';
    if ($tone === 'expense') return 'var(--expense)';
    return 'var(--pending)';
  }};
`;

const Hint = styled.p`
  margin-top: 6px;
  color: var(--muted);
  font-size: 13px;
`;

const Note = styled.p`
  margin-top: 12px;
  color: var(--ink-soft);
  font-size: 14px;
`;

const InfoButton = styled.button`
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 1px solid var(--line-strong);
  background: var(--paper);
  color: var(--muted);
  font-size: 12px;
  font-weight: 700;
  line-height: 1;

  &:hover { background: var(--gold-soft); color: var(--pending); }
`;

const Tip = styled(Tooltip.Content)`
  max-width: 260px;
  background: var(--ink);
  color: #f7f4ee;
  border-radius: 10px;
  padding: 8px 10px;
  font-size: 13px;
  line-height: 1.4;
  z-index: 50;
`;

function InfoTip({ label, text }: { label: string; text: string }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <InfoButton type="button" aria-label={label}>
          i
        </InfoButton>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tip side="top" sideOffset={8}>
          {text}
          <Tooltip.Arrow fill="#142233" />
        </Tip>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

export function SummaryCards({
  summary,
  pendingStart,
  horizonDate,
  windowDays,
}: {
  summary: Summary;
  pendingStart: string;
  horizonDate: string;
  windowDays: number;
}) {
  const pendingCopy = `Pending transactions are dated on or after ${formatDayLabel(pendingStart)}, the last ${windowDays} days of the extract ending ${formatDayLabel(horizonDate)} (America/Sao_Paulo). They are excluded from settled income, settled expenses and balance.`;

  return (
    <Tooltip.Provider delayDuration={180}>
      <div>
        <Grid aria-label="Summary">
          <Card $tone="income">
            <LabelRow>
              Settled income
              <InfoTip label="About settled income" text="Deposits outside the pending window." />
            </LabelRow>
            <Value $tone="income">{formatBrl(summary.incomeCents)}</Value>
            <Hint>Deposits that have settled</Hint>
          </Card>
          <Card $tone="expense">
            <LabelRow>
              Settled expenses
              <InfoTip label="About settled expenses" text="Withdrawals outside the pending window." />
            </LabelRow>
            <Value $tone="expense">{formatBrl(summary.expenseCents)}</Value>
            <Hint>Withdrawals that have settled</Hint>
          </Card>
          <Card $tone="pending">
            <LabelRow>
              Pending
              <InfoTip label="How pending is defined" text={pendingCopy} />
            </LabelRow>
            <Value $tone="pending">{formatBrl(summary.pendingCents)}</Value>
            <Hint>
              {summary.pendingCount.toLocaleString('en-US')}{' '}
              {summary.pendingCount === 1 ? 'transaction' : 'transactions'}
            </Hint>
          </Card>
          <Card $tone="balance">
            <LabelRow>
              Balance
              <InfoTip label="About balance" text="Settled income minus settled expenses. Pending amounts are withheld." />
            </LabelRow>
            <Value $tone="balance" $negative={summary.balanceCents < 0}>
              {formatBrl(summary.balanceCents)}
            </Value>
            <Hint>{summary.settledCount.toLocaleString('en-US')} settled transactions</Hint>
          </Card>
        </Grid>
        <Note>{pendingCopy}</Note>
      </div>
    </Tooltip.Provider>
  );
}
