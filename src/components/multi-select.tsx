'use client';

import * as Popover from '@radix-ui/react-popover';
import { useMemo, useState } from 'react';
import styled from 'styled-components';
import { ArrowIcon } from './icons';
import { FieldLabel } from './ui';

const Trigger = styled.button`
  height: 44px;
  width: 100%;
  border-radius: 12px;
  border: 1px solid var(--line-strong);
  background: var(--card);
  padding: 0 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  text-align: left;

  &:hover { border-color: #9a92e2; }
  &[data-state='open'] {
    border-color: #9a92e2;
    box-shadow: 0 0 0 3px rgba(194, 188, 250, 0.45);
  }

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const Content = styled(Popover.Content)`
  width: var(--radix-popover-trigger-width);
  min-width: 240px;
  background: var(--card);
  color: var(--ink);
  border: 1px solid var(--line);
  border-radius: 14px;
  box-shadow: var(--shadow);
  z-index: 35;
  padding: 10px;
`;

const Search = styled.input`
  width: 100%;
  height: 38px;
  border-radius: 10px;
  border: 1px solid var(--line);
  padding: 0 10px;
  margin-bottom: 8px;
  background: var(--paper);

  &:focus {
    outline: none;
    border-color: var(--teal);
  }
`;

const List = styled.div`
  max-height: 260px;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const Option = styled.label`
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 7px 6px;
  border-radius: 8px;
  cursor: pointer;

  &:hover { background: var(--paper); }

  input { margin-top: 3px; accent-color: var(--teal); }
  span { font-size: 14px; line-height: 1.35; }
`;

const MenuFooter = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--line);
  font-size: 12px;
  color: var(--muted);
`;

const TextButton = styled.button`
  border: 0;
  background: transparent;
  color: var(--teal-deep);
  font-weight: 600;
  padding: 0;

  &:hover { text-decoration: underline; }
`;

const Empty = styled.p`
  color: var(--muted);
  font-size: 14px;
  padding: 8px 6px 12px;
`;

export function MultiSelect({
  label,
  noun,
  options,
  selected,
  onChange,
}: {
  label: string;
  noun: string;
  options: { value: string; label: string }[];
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  const [query, setQuery] = useState('');
  const selectedSet = useMemo(() => new Set(selected), [selected]);
  const visible = options.filter((option) => option.label.toLowerCase().includes(query.trim().toLowerCase()));

  const summary = (() => {
    if (selected.length === 0) return `All ${noun}`;
    if (selected.length === 1) return options.find((option) => option.value === selected[0])?.label ?? selected[0];
    return `${selected.length} ${noun}`;
  })();

  function toggle(value: string) {
    const next = new Set(selectedSet);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    onChange(options.map((option) => option.value).filter((item) => next.has(item)));
  }

  return (
    <Popover.Root>
      <div>
        <FieldLabel id={`${noun}-label`}>{label}</FieldLabel>
        <Popover.Trigger asChild>
          <Trigger type="button" aria-labelledby={`${noun}-label`} style={{ marginTop: 6 }}>
            <span>{summary}</span>
            <ArrowIcon />
          </Trigger>
        </Popover.Trigger>
      </div>
      <Popover.Portal>
        <Content sideOffset={8} align="start">
          <Search
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search ${noun}`}
            aria-label={`Search ${noun}`}
          />
          <List>
            {visible.length === 0 ? <Empty>No matches</Empty> : null}
            {visible.map((option) => (
              <Option key={option.value}>
                <input
                  type="checkbox"
                  checked={selectedSet.has(option.value)}
                  onChange={() => toggle(option.value)}
                />
                <span>{option.label}</span>
              </Option>
            ))}
          </List>
          <MenuFooter>
            <span>{selected.length === 0 ? `All ${noun}` : `${selected.length} selected`}</span>
            <TextButton type="button" onClick={() => onChange([])} disabled={selected.length === 0}>
              Clear
            </TextButton>
          </MenuFooter>
        </Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
