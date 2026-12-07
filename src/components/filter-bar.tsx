'use client';

import { useEffect, useState } from 'react';
import styled from 'styled-components';
import type { Filters } from '@/lib/filters';
import { countActiveFilters, hasActiveFilters } from '@/lib/filters';
import { stateLabel } from '@/lib/states';
import { MultiSelect } from './multi-select';
import { Button, Field, FieldLabel, TextInput } from './ui';

const Wrap = styled.section`
  position: sticky;
  top: 0;
  z-index: 15;
  margin: 0 0 22px;
  padding-bottom: 4px;
  background: linear-gradient(#111 80%, rgba(17, 17, 17, 0));

  @media (max-width: 960px) { top: 60px; }
`;

const MobileRow = styled.div`
  display: none;
  gap: 8px;
  margin-bottom: 12px;

  @media (max-width: 860px) { display: flex; }
`;

const Panel = styled.div<{ $open: boolean }>`
  background: var(--card);
  color: var(--ink);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 16px;

  @media (max-width: 860px) {
    display: ${({ $open }) => ($open ? 'flex' : 'none')};
    position: fixed;
    inset: 0;
    z-index: 40;
    border-radius: 0;
    flex-direction: column;
    overflow: auto;
    padding: 16px 16px calc(16px + env(safe-area-inset-bottom));
  }
`;

const PanelHead = styled.div`
  display: none;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;

  h2 { font-size: 28px; }

  @media (max-width: 860px) { display: flex; }
`;

const Controls = styled.div`
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr)) auto;
  gap: 12px;
  align-items: end;

  @media (max-width: 1200px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 860px) {
    grid-template-columns: 1fr;
  }
`;

const PanelActions = styled.div`
  display: none;
  gap: 8px;
  margin-top: 16px;

  @media (max-width: 860px) { display: flex; }
`;

const Chips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
`;

const Chip = styled.button`
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: #fff;
  color: var(--ink);
  border-radius: 999px;
  padding: 6px 10px;
  font-size: 13px;
  font-weight: 500;
  display: inline-flex;
  gap: 6px;
  align-items: center;
  box-shadow: 0 8px 18px -12px rgba(0, 0, 0, 0.6);

  &:hover { background: #f4f4f6; }
`;

export function FilterBar({
  filters,
  options,
  minDate,
  maxDate,
  onChange,
  onClear,
}: {
  filters: Filters;
  options: { accounts: string[]; industries: string[]; states: string[] };
  minDate: string;
  maxDate: string;
  onChange: (partial: Partial<Filters>) => void;
  onClear: () => void;
}) {
  const [open, setOpen] = useState(false);
  const active = hasActiveFilters(filters);
  const activeCount = countActiveFilters(filters);

  useEffect(() => {
    if (!open) return undefined;
    const media = window.matchMedia('(max-width: 860px)');
    if (!media.matches) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <Wrap>
      <MobileRow>
        <Button type="button" onClick={() => setOpen(true)} aria-expanded={open}>
          Filters{activeCount ? ` (${activeCount})` : ''}
        </Button>
        <Button type="button" $variant="ghost" onClick={onClear} disabled={!active}>
          Clear
        </Button>
      </MobileRow>
      <Panel $open={open}>
        <PanelHead>
          <h2>Filters</h2>
          <Button type="button" $variant="ghost" onClick={() => setOpen(false)}>
            Close
          </Button>
        </PanelHead>
        <Controls>
          <Field>
            <FieldLabel>From</FieldLabel>
            <TextInput
              id="from"
              type="date"
              value={filters.from}
              min={minDate}
              max={filters.to || maxDate}
              onChange={(event) => onChange({ from: event.target.value })}
            />
          </Field>
          <Field>
            <FieldLabel>To</FieldLabel>
            <TextInput
              id="to"
              type="date"
              value={filters.to}
              min={filters.from || minDate}
              max={maxDate}
              onChange={(event) => onChange({ to: event.target.value })}
            />
          </Field>
          <MultiSelect
            label="Account"
            noun="accounts"
            options={options.accounts.map((account) => ({ value: account, label: account }))}
            selected={filters.accounts}
            onChange={(accounts) => onChange({ accounts })}
          />
          <MultiSelect
            label="Industry"
            noun="industries"
            options={options.industries.map((industry) => ({ value: industry, label: industry }))}
            selected={filters.industries}
            onChange={(industries) => onChange({ industries })}
          />
          <MultiSelect
            label="State"
            noun="states"
            options={options.states.map((state) => ({ value: state, label: stateLabel(state) }))}
            selected={filters.states}
            onChange={(states) => onChange({ states })}
          />
          <Button type="button" $variant="ghost" onClick={onClear} disabled={!active}>
            Clear filters
          </Button>
        </Controls>
        <PanelActions>
          <Button type="button" onClick={() => setOpen(false)}>
            Done
          </Button>
        </PanelActions>
      </Panel>
      {active ? (
        <Chips>
          {filters.from ? (
            <Chip type="button" onClick={() => onChange({ from: '' })} aria-label={`Remove from date ${filters.from}`}>
              From {filters.from} <span aria-hidden="true">×</span>
            </Chip>
          ) : null}
          {filters.to ? (
            <Chip type="button" onClick={() => onChange({ to: '' })} aria-label={`Remove to date ${filters.to}`}>
              To {filters.to} <span aria-hidden="true">×</span>
            </Chip>
          ) : null}
          {filters.accounts.map((account) => (
            <Chip
              key={account}
              type="button"
              onClick={() => onChange({ accounts: filters.accounts.filter((item) => item !== account) })}
              aria-label={`Remove account ${account}`}
            >
              {account} <span aria-hidden="true">×</span>
            </Chip>
          ))}
          {filters.industries.map((industry) => (
            <Chip
              key={industry}
              type="button"
              onClick={() => onChange({ industries: filters.industries.filter((item) => item !== industry) })}
              aria-label={`Remove industry ${industry}`}
            >
              {industry} <span aria-hidden="true">×</span>
            </Chip>
          ))}
          {filters.states.map((state) => (
            <Chip
              key={state}
              type="button"
              onClick={() => onChange({ states: filters.states.filter((item) => item !== state) })}
              aria-label={`Remove state ${stateLabel(state)}`}
            >
              {stateLabel(state)} <span aria-hidden="true">×</span>
            </Chip>
          ))}
        </Chips>
      ) : null}
    </Wrap>
  );
}
