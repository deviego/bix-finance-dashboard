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

const Card = styled.article`
  background: var(--card);
  color: var(--ink);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 16px;
  min-width: 0;
  container-type: inline-size;

  @media (min-width: 640px) { padding: 22px; }
  @media (hover: hover) and (pointer: fine) {
    transition: transform 180ms ease;
    &:hover { transform: translateY(-2px); }
  }
`;

const LabelRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  color: rgba(0, 0, 0, 0.62);
  font-size: 14px;
  font-weight: 500;
`;

const Value = styled.p<{ $negative?: boolean }>`
  margin-top: 10px;
  min-width: 0;
  font-size: clamp(18px, 11cqi, 30px);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.03em;
  line-height: 1.15;
  color: ${({ $negative }) => ($negative ? 'var(--expense)' : 'var(--ink)')};
`;

const Hint = styled.p`
  margin-top: 6px;
  color: var(--muted);
  font-size: 13px;
`;

const Note = styled.p`
  margin-top: 10px;
  color: var(--canvas-muted);
  font-size: 14px;
  max-width: 78ch;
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
  background: #1c1c22;
  color: #fff;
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
          <Tooltip.Arrow fill="#1c1c22" />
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
          <Card>
            <LabelRow>
              Settled income
              <InfoTip label="About settled income" text="Deposits outside the pending window." />
            </LabelRow>
            <Value>{formatBrl(summary.incomeCents)}</Value>
            <Hint>Deposits that have settled</Hint>
          </Card>
          <Card>
            <LabelRow>
              Settled expenses
              <InfoTip label="About settled expenses" text="Withdrawals outside the pending window." />
            </LabelRow>
            <Value>{formatBrl(summary.expenseCents)}</Value>
            <Hint>Withdrawals that have settled</Hint>
          </Card>
          <Card>
            <LabelRow>
              Pending
              <InfoTip label="How pending is defined" text={pendingCopy} />
            </LabelRow>
            <Value>{formatBrl(summary.pendingCents)}</Value>
            <Hint>
              {summary.pendingCount.toLocaleString('en-US')}{' '}
              {summary.pendingCount === 1 ? 'transaction' : 'transactions'}
            </Hint>
          </Card>
          <Card>
            <LabelRow>
              Balance
              <InfoTip label="About balance" text="Settled income minus settled expenses. Pending amounts are withheld." />
            </LabelRow>
            <Value $negative={summary.balanceCents < 0}>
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
