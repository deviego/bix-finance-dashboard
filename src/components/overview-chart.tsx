'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import styled from 'styled-components';
import type { MonthPoint } from '@/lib/aggregate';
import { formatBrl } from '@/lib/money';
import { buildOverview, formatDelta, overviewMetrics, percentChange, type OverviewMetricId } from '@/lib/overview';

const EASE = [0.16, 1, 0.3, 1] as const;

const Section = styled.section`
  width: 100%;
  min-width: 0;
  display: flex;
  justify-content: center;
  margin: 18px 0 4px;
`;

const Card = styled(motion.article)`
  position: relative;
  isolation: isolate;
  display: flex;
  width: 100%;
  max-width: 760px;
  min-width: 0;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  overflow: visible;
  border-radius: 22px;
  border: 1px solid var(--line);
  background: var(--card);
  color: var(--ink);
  padding: 16px;
  box-shadow: var(--shadow);

  @media (min-width: 640px) {
    gap: 15px;
    border-radius: 30px;
    padding: 30px;
  }
`;

const Header = styled.header`
  display: flex;
  width: 100%;
  min-width: 0;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
`;

const TitleGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;

  h2 {
    font-size: 18px;
    font-weight: 600;
    letter-spacing: 0;
    line-height: 1;
  }

  @media (min-width: 640px) {
    h2 { font-size: 20px; }
  }
`;

const Mark = styled.span`
  position: relative;
  display: grid;
  width: 32px;
  height: 32px;
  flex: none;
  place-items: center;
  overflow: hidden;
  border-radius: 10px;
  color: #fff;
  background: linear-gradient(160deg, #b8b0ff 0%, #8b7cf6 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45), 0 6px 14px -6px rgba(124, 110, 242, 0.7);

  &::before {
    content: '';
    position: absolute;
    inset: 0 0 50%;
    background: linear-gradient(to bottom, rgba(255, 255, 255, 0.35), transparent);
  }

  svg { position: relative; }

  @media (min-width: 640px) {
    width: 36px;
    height: 36px;
    border-radius: 11px;
  }
`;

const MenuWrap = styled.div`
  position: relative;
  z-index: 40;
  flex: none;
`;

const Trigger = styled.button`
  display: inline-flex;
  max-width: 100%;
  cursor: pointer;
  align-items: center;
  justify-content: center;
  gap: 5px;
  border-radius: 12px;
  border: 1px solid rgba(0, 0, 0, 0.09);
  background: linear-gradient(to bottom, #fff, #f7f7fa);
  padding: 8px 10px;
  color: #111;
  font-size: 12px;
  font-weight: 500;
  line-height: 1;
  box-shadow: inset 0 1px 0 #fff, 0 1px 2px rgba(17, 17, 26, 0.05), 0 4px 10px -6px rgba(17, 17, 26, 0.18);

  &:hover {
    transform: translateY(-1px);
    box-shadow: inset 0 1px 0 #fff, 0 1px 2px rgba(17, 17, 26, 0.05), 0 8px 16px -8px rgba(17, 17, 26, 0.25);
  }

  @media (hover: none) {
    &:hover { transform: none; }
  }

  @media (min-width: 640px) {
    border-radius: 15px;
    padding: 10px;
    font-size: 13px;
  }
`;

const Menu = styled(motion.ul)`
  position: absolute;
  right: 0;
  z-index: 50;
  margin: 6px 0 0;
  min-width: 176px;
  list-style: none;
  transform-origin: top right;
  border-radius: 15px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: rgba(255, 255, 255, 0.95);
  padding: 6px;
  box-shadow: 0 1px 2px rgba(17, 17, 26, 0.05), 0 16px 36px -12px rgba(17, 17, 26, 0.25);
  backdrop-filter: blur(12px);
`;

const OptionButton = styled.button<{ $selected: boolean }>`
  display: flex;
  width: 100%;
  cursor: pointer;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border: 0;
  border-radius: 10px;
  background: ${({ $selected }) => ($selected ? 'rgba(193, 187, 249, 0.3)' : 'transparent')};
  padding: 8px 12px;
  color: ${({ $selected }) => ($selected ? '#111' : 'rgba(0, 0, 0, 0.7)')};
  font-size: 13px;
  font-weight: 500;
  text-align: left;

  &:hover {
    background: ${({ $selected }) => ($selected ? 'rgba(193, 187, 249, 0.3)' : '#fafafa')};
    color: #111;
  }
`;

const MetricLabel = styled.p`
  font-size: 16px;
  font-weight: 400;
  line-height: 1.4;
  color: rgba(0, 0, 0, 0.7);

  @media (min-width: 640px) { font-size: 18px; }
`;

const Figure = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
`;

const Headline = styled.p`
  font-size: 28px;
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;

  @media (min-width: 640px) { font-size: 32px; }
`;

const Delta = styled.span<{ $tone: 'up' | 'down' | 'flat' }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  border-radius: 999px;
  background: ${({ $tone }) =>
    $tone === 'down' ? 'rgba(225, 29, 72, 0.1)' : $tone === 'up' ? 'rgba(34, 142, 82, 0.1)' : 'rgba(17, 17, 17, 0.06)'};
  padding: 5px 8px 5px 6px;
  color: ${({ $tone }) => ($tone === 'down' ? '#e11d48' : $tone === 'up' ? '#228e52' : 'rgba(17, 17, 17, 0.55)')};
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  box-shadow: inset 0 0 0 1px
    ${({ $tone }) =>
      $tone === 'down' ? 'rgba(225, 29, 72, 0.18)' : $tone === 'up' ? 'rgba(34, 142, 82, 0.18)' : 'rgba(17, 17, 17, 0.08)'};

  svg {
    display: ${({ $tone }) => ($tone === 'flat' ? 'none' : 'block')};
    transform: ${({ $tone }) => ($tone === 'down' ? 'scaleY(-1)' : 'none')};
  }
`;

const Period = styled.span`
  display: none;
  color: rgba(0, 0, 0, 0.4);
  font-size: 12px;
  font-weight: 500;

  @media (min-width: 640px) { display: inline; }
`;

const Caption = styled.p`
  margin-top: -4px;
  max-width: 62ch;
  color: rgba(0, 0, 0, 0.45);
  font-size: 13px;
  line-height: 1.45;
`;

const Chart = styled.div`
  position: relative;
  display: flex;
  width: 100%;
  min-width: 0;
  align-items: flex-end;
  justify-content: center;
  gap: 4px;
  overflow: visible;
  padding-top: 48px;

  @media (min-width: 640px) {
    gap: 10px;
    padding-top: 56px;
  }
`;

const Guides = styled.div`
  pointer-events: none;
  position: absolute;
  right: 0;
  left: 0;
  bottom: 22px;
  height: 132px;

  span {
    position: absolute;
    right: 0;
    left: 0;
    border-top: 1px dashed rgba(0, 0, 0, 0.06);
  }

  @media (min-width: 640px) {
    bottom: 28px;
    height: 173px;
  }
`;

const Column = styled.div<{ $selected: boolean }>`
  position: relative;
  z-index: ${({ $selected }) => ($selected ? 30 : 1)};
  display: flex;
  min-width: 0;
  flex: 1;
  cursor: pointer;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  border: 0;
  background: transparent;
  padding: 0;
  color: inherit;

  &:focus-visible { outline-offset: 4px; }

  @media (min-width: 640px) {
    width: 66px;
    flex: none;
    gap: 10px;
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover .overview-bar-track { transform: translateY(-2px); }
  }
`;

const Plot = styled.span`
  position: relative;
  display: flex;
  height: 132px;
  width: 100%;
  max-width: 66px;
  align-items: flex-end;
  justify-content: center;

  @media (min-width: 640px) {
    height: 173px;
    width: 66px;
  }
`;

const Track = styled.span`
  position: relative;
  width: 100%;
  transform-origin: bottom;
  transition: transform 300ms cubic-bezier(0.16, 1, 0.3, 1);
`;

const Bar = styled(motion.span)<{ $active: boolean; $negative: boolean }>`
  position: absolute;
  inset: 0;
  overflow: hidden;
  transform-origin: bottom;
  border-radius: 10px;
  background: ${({ $active, $negative }) => {
    if ($negative) return 'linear-gradient(180deg, #fda4af 0%, #fb7185 100%)';
    if ($active) return 'linear-gradient(180deg, #b3a9ff 0%, #8b7cf6 100%)';
    return 'linear-gradient(180deg, rgba(193, 187, 249, 0.55) 0%, rgba(193, 187, 249, 0.22) 100%)';
  }};
  box-shadow: ${({ $active, $negative }) => {
    if ($negative) return 'inset 0 1px 0 rgba(255, 255, 255, 0.55), 0 10px 20px -12px rgba(225, 29, 72, 0.55)';
    if ($active) {
      return 'inset 0 1px 0 rgba(255, 255, 255, 0.55), inset 0 -8px 16px -6px rgba(76, 62, 190, 0.45), 0 14px 28px -10px rgba(124, 110, 242, 0.7)';
    }
    return 'inset 0 1px 0 rgba(255, 255, 255, 0.7)';
  }};

  @media (min-width: 640px) { border-radius: 15px; }
`;

const Sheen = styled.span`
  position: absolute;
  top: 6px;
  right: 6px;
  left: 6px;
  height: 38%;
  border-radius: 8px;
  background: linear-gradient(to bottom, rgba(255, 255, 255, 0.45), transparent);

  @media (min-width: 640px) { border-radius: 11px; }
`;

const TipAnchor = styled.div<{ $edge: 'start' | 'end' | 'center' }>`
  position: absolute;
  bottom: calc(100% + 8px);
  z-index: 50;
  pointer-events: none;
  ${({ $edge }) => {
    if ($edge === 'start') return 'left: 0;';
    if ($edge === 'end') return 'right: 0;';
    return 'left: 50%; transform: translateX(-50%);';
  }}
`;

const Tip = styled.div<{ $edge: 'start' | 'end' | 'center' }>`
  position: relative;
  display: inline-flex;
  min-height: 40px;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 5px;
  white-space: nowrap;
  border-radius: 12px;
  background: rgba(28, 28, 34, 0.95);
  padding: 8px 12px;
  text-align: left;
  color: #fff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 2px 4px rgba(17, 17, 26, 0.12), 0 14px 30px -10px rgba(17, 17, 26, 0.45);

  &::after {
    content: '';
    position: absolute;
    bottom: -6px;
    border-right: 6px solid transparent;
    border-left: 6px solid transparent;
    border-top: 6px solid rgba(28, 28, 34, 0.95);
    ${({ $edge }) => {
      if ($edge === 'start') return 'left: 12px;';
      if ($edge === 'end') return 'right: 12px;';
      return 'left: 50%; margin-left: -6px;';
    }}
  }

  @media (min-width: 640px) {
    min-height: 45px;
    padding: 10px 14px;
  }
`;

const TipMonth = styled.p`
  display: flex;
  align-items: center;
  gap: 6px;
  color: rgba(255, 255, 255, 0.6);
  font-size: 11px;
  font-weight: 500;
  line-height: 1;

  span {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #b3a9ff;
  }

  @media (min-width: 640px) { font-size: 12px; }
`;

const TipValue = styled.p`
  display: flex;
  align-items: baseline;
  gap: 6px;
  line-height: 1;

  strong {
    font-size: 14px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  @media (min-width: 640px) {
    strong { font-size: 16px; }
  }
`;

const TipChange = styled.em<{ $tone: 'up' | 'down' | 'flat' }>`
  font-style: normal;
  font-size: 11px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: ${({ $tone }) => ($tone === 'down' ? '#fb7185' : $tone === 'up' ? '#4ade80' : 'rgba(255, 255, 255, 0.55)')};
`;

const Axis = styled.span<{ $active: boolean }>`
  border-radius: 999px;
  padding: 2px 6px;
  font-size: 10px;
  font-weight: 500;
  line-height: 1;
  color: ${({ $active }) => ($active ? '#5b4fd6' : 'rgba(0, 0, 0, 0.4)')};
  background: ${({ $active }) => ($active ? '#eeebff' : 'transparent')};

  @media (min-width: 640px) { font-size: 12px; }
`;

const Empty = styled.p`
  width: 100%;
  padding: 28px 0 12px;
  text-align: center;
  color: rgba(0, 0, 0, 0.45);
`;

function BarsIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="2" y="8" width="3" height="6" rx="1" fill="currentColor" opacity="0.6" />
      <rect x="6.5" y="4" width="3" height="10" rx="1" fill="currentColor" />
      <rect x="11" y="6" width="3" height="8" rx="1" fill="currentColor" opacity="0.8" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M4.2 6.2 8 10l3.8-3.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="m3.5 8.4 2.9 2.8 6.1-6.3" stroke="#7C6EF2" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M3.5 8.5 8.5 3.5M4.5 3.5h4v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function OverviewChart({ months }: { months: MonthPoint[] }) {
  const menuId = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [metricId, setMetricId] = useState<OverviewMetricId>('income');
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const model = useMemo(() => buildOverview(months, metricId), [months, metricId]);
  const active = model.bars.find((bar) => bar.key === activeKey) ?? model.bars.at(-1) ?? null;
  const duration = reduceMotion ? 0 : 0.55;
  const metrics = overviewMetrics();
  const maxAbs = Math.max(...model.bars.map((bar) => Math.abs(bar.valueCents)), 1);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onPointer = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  function selectMetric(id: OverviewMetricId) {
    setMetricId(id);
    setMenuOpen(false);
  }

  return (
    <Section aria-label="Overview">
      <Card
        initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration, ease: EASE }}
      >
        <Header>
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration, ease: EASE, delay: reduceMotion ? 0 : 0.06 }}
          >
            <TitleGroup>
              <Mark>
                <BarsIcon />
              </Mark>
              <h2>Overview</h2>
            </TitleGroup>
          </motion.div>
          <MenuWrap ref={menuRef}>
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration, ease: EASE, delay: reduceMotion ? 0 : 0.12 }}
            >
              <Trigger
                type="button"
                aria-haspopup="listbox"
                aria-expanded={menuOpen}
                aria-controls={menuId}
                onClick={() => setMenuOpen((open) => !open)}
              >
                {model.label}
                <motion.span
                  animate={{ rotate: menuOpen ? 180 : 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE }}
                  style={{ display: 'inline-flex', color: 'rgba(0, 0, 0, 0.5)' }}
                >
                  <ChevronIcon />
                </motion.span>
              </Trigger>
              <AnimatePresence>
                {menuOpen ? (
                  <Menu
                    id={menuId}
                    role="listbox"
                    aria-label="Metric"
                    initial={reduceMotion ? false : { opacity: 0, y: -8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.97 }}
                    transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE }}
                  >
                    {metrics.map((option, index) => (
                      <motion.li
                        key={option.id}
                        role="presentation"
                        initial={reduceMotion ? false : { opacity: 0, x: 8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: reduceMotion ? 0 : 0.2, ease: EASE, delay: reduceMotion ? 0 : index * 0.04 }}
                      >
                        <OptionButton
                          type="button"
                          role="option"
                          aria-selected={option.id === model.id}
                          $selected={option.id === model.id}
                          onClick={() => selectMetric(option.id)}
                        >
                          {option.label}
                          {option.id === model.id ? <CheckIcon /> : null}
                        </OptionButton>
                      </motion.li>
                    ))}
                  </Menu>
                ) : null}
              </AnimatePresence>
            </motion.div>
          </MenuWrap>
        </Header>

        <AnimatePresence mode="wait">
          <MetricLabel
            key={`${metricId}-label`}
            as={motion.p}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: reduceMotion ? 0 : 0.28, ease: EASE }}
          >
            {model.label}
          </MetricLabel>
        </AnimatePresence>

        <Figure>
          <AnimatePresence mode="wait">
            <Headline
              key={`${metricId}-headline`}
              as={motion.p}
              aria-live="polite"
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: reduceMotion ? 0 : 0.32, ease: EASE }}
            >
              {formatBrl(model.headlineCents)}
            </Headline>
          </AnimatePresence>
          {model.deltaPercent !== null ? (
            <AnimatePresence mode="wait">
              <Delta
                key={`${metricId}-delta`}
                as={motion.span}
                $tone={formatDelta(model.deltaPercent).tone}
                initial={reduceMotion ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: reduceMotion ? 0 : 0.28, ease: EASE }}
              >
                <ArrowIcon />
                {formatDelta(model.deltaPercent).text}
              </Delta>
            </AnimatePresence>
          ) : null}
          {model.deltaPercent !== null ? <Period>vs last period</Period> : null}
        </Figure>
        <Caption>{model.caption}</Caption>

        {model.bars.length === 0 ? (
          <Empty>No transactions in this filter.</Empty>
        ) : (
          <Chart>
            <Guides aria-hidden="true">
              {[25, 50, 75, 100].map((pct) => (
                <span key={pct} style={{ bottom: `${pct}%` }} />
              ))}
            </Guides>
            {model.bars.map((bar, index) => {
              const selected = bar.key === active?.key;
              const heightPct = bar.valueCents === 0 ? 6 : Math.max(18, (Math.abs(bar.valueCents) / maxAbs) * 100);
              const edge = index === 0 ? 'start' : index === model.bars.length - 1 ? 'end' : 'center';
              const previous = index > 0 ? model.bars[index - 1].valueCents : null;
              const change = previous === null ? null : percentChange(bar.valueCents, previous);
              return (
                <Column
                  key={bar.key}
                  role="button"
                  tabIndex={0}
                  $selected={selected}
                  aria-pressed={selected}
                  aria-label={`${bar.full}, ${formatBrl(bar.valueCents)}`}
                  onMouseEnter={() => setActiveKey(bar.key)}
                  onFocus={() => setActiveKey(bar.key)}
                  onClick={() => setActiveKey(bar.key)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      setActiveKey(bar.key);
                    }
                  }}
                >
                  <Plot>
                    <Track className="overview-bar-track" style={{ height: `${heightPct}%` }}>
                      <Bar
                        key={`${metricId}-${bar.key}`}
                        $active={selected}
                        $negative={bar.valueCents < 0}
                        initial={reduceMotion ? false : { scaleY: 0 }}
                        animate={{ scaleY: 1 }}
                        transition={{
                          duration: reduceMotion ? 0 : 0.72,
                          ease: EASE,
                          delay: reduceMotion ? 0 : 0.18 + index * 0.045,
                        }}
                      >
                        {selected ? <Sheen /> : null}
                      </Bar>
                      <AnimatePresence>
                        {selected ? (
                          <TipAnchor $edge={edge}>
                            <motion.div
                              key={`${metricId}-tip-${bar.key}`}
                              initial={reduceMotion ? false : { opacity: 0, y: 6, scale: 0.96 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: 4, scale: 0.96 }}
                              transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE, delay: reduceMotion ? 0 : 0.12 }}
                            >
                              <Tip $edge={edge}>
                                <TipMonth>
                                  <span />
                                  {bar.full}
                                </TipMonth>
                                <TipValue>
                                  <strong>{formatBrl(bar.valueCents)}</strong>
                                  {change !== null ? <TipChange $tone={formatDelta(change).tone}>{formatDelta(change).text}</TipChange> : null}
                                </TipValue>
                              </Tip>
                            </motion.div>
                          </TipAnchor>
                        ) : null}
                      </AnimatePresence>
                    </Track>
                  </Plot>
                  <Axis
                    as={motion.span}
                    $active={selected}
                    key={`${metricId}-axis-${bar.key}`}
                    initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.35,
                      ease: EASE,
                      delay: reduceMotion ? 0 : 0.28 + index * 0.035,
                    }}
                  >
                    {bar.label}
                  </Axis>
                </Column>
              );
            })}
          </Chart>
        )}
      </Card>
    </Section>
  );
}
