'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import styled, { keyframes } from 'styled-components';
import type { DashboardData } from '@/lib/aggregate';
import { formatDayLabel } from '@/lib/dates';
import { EMPTY_FILTERS, serializeFilters, type Filters } from '@/lib/filters';
import { ChartsLoader } from './charts-loader';
import { FilterBar } from './filter-bar';
import { rememberFilters } from './filter-persistence';
import { OverviewChart } from './overview-chart';
import { SummaryCards } from './summary-cards';
import { TransactionTable } from './transaction-table';

const slide = keyframes`
  from { transform: translateX(-120%); }
  to { transform: translateX(320%); }
`;

const Header = styled.header`
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: end;
  margin-bottom: 18px;
  color: var(--canvas-text);

  @media (min-width: 961px) { padding-right: 56px; }

  h1 {
    font-size: clamp(32px, 5vw, 44px);
    font-weight: 600;
    letter-spacing: -0.03em;
  }
  p { margin-top: 8px; color: var(--canvas-muted); max-width: 68ch; }
`;

const Eyebrow = styled.p`
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--eyebrow);
  margin-bottom: 8px;
`;

const Status = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: var(--eyebrow);
`;

const Warning = styled.p`
  margin: -6px 0 16px;
  padding: 12px 14px;
  border-radius: 16px;
  background: #fff;
  color: var(--pending);
  border: 1px solid var(--line);
`;

const Results = styled.div<{ $pending: boolean }>`
  opacity: ${({ $pending }) => ($pending ? 0.62 : 1)};
  transition: opacity 160ms ease;
`;

const Progress = styled.div`
  position: sticky;
  top: 0;
  z-index: 25;
  height: 3px;
  overflow: hidden;
  margin: -40px -24px 18px;

  &::before {
    content: '';
    display: block;
    height: 100%;
    width: 35%;
    background: #8b7cf6;
    animation: ${slide} 900ms ease-in-out infinite;
  }

  @media (max-width: 960px) { top: 60px; }
  @media (max-width: 639px) { margin: -24px -12px 16px; }
`;

export function DashboardView({ data }: { data: DashboardData }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [pendingNav, setPendingNav] = useState(false);

  useEffect(() => {
    setPendingNav(false);
  }, [data]);

  function apply(next: Filters) {
    const query = serializeFilters(next);
    rememberFilters(query);
    setPendingNav(true);
    const href = query ? `/dashboard?${query}` : '/dashboard?reset=1';
    startTransition(() => {
      router.replace(href, { scroll: false });
    });
  }

  function update(partial: Partial<Filters>, resetPage = true) {
    apply({
      ...data.filters,
      ...partial,
      page: resetPage ? 1 : (partial.page ?? data.filters.page),
    });
  }

  const rangeStart = data.filters.from || data.minDate;
  const rangeEnd = data.filters.to || data.maxDate;
  const countLabel = `${data.filteredCount.toLocaleString('en-US')} of ${data.datasetCount.toLocaleString('en-US')} transactions`;

  return (
    <div aria-busy={pendingNav}>
      {pendingNav ? <Progress /> : null}
      <p className="sr-only" aria-live="polite">
        {pendingNav ? 'Updating results' : `Showing ${countLabel}`}
      </p>
      <Header>
        <div>
          <Eyebrow>BIX Ledger</Eyebrow>
          <h1>Financial overview</h1>
          <p>
            {rangeStart && rangeEnd ? `${formatDayLabel(rangeStart)} – ${formatDayLabel(rangeEnd)}. ` : null}
            {countLabel}
            {data.filters.from || data.filters.to || data.filters.accounts.length || data.filters.industries.length || data.filters.states.length
              ? ' match the current filters.'
              : ' in the extract.'}
          </p>
        </div>
        {pendingNav ? <Status>Updating…</Status> : null}
      </Header>
      <FilterBar
        filters={data.filters}
        options={data.options}
        minDate={data.minDate}
        maxDate={data.maxDate}
        onChange={(partial) => update(partial, true)}
        onClear={() => apply(EMPTY_FILTERS)}
      />
      {data.invalidRange ? (
        <Warning>The start date is after the end date, so the totals below are empty.</Warning>
      ) : null}
      <Results $pending={pendingNav}>
        <SummaryCards
          summary={data.summary}
          pendingStart={data.pendingStart}
          horizonDate={data.horizonDate}
          windowDays={data.pendingWindowDays}
        />
        <OverviewChart months={data.months} />
        <ChartsLoader months={data.months} industries={data.options.industries} />
        <TransactionTable
          rows={data.table.rows}
          page={data.table.page}
          pageSize={data.table.pageSize}
          total={data.table.total}
          pageCount={data.table.pageCount}
          onPage={(page) => update({ page }, false)}
        />
      </Results>
    </div>
  );
}
