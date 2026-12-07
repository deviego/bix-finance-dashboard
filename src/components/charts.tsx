'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import styled from 'styled-components';
import type { MonthPoint } from '@/lib/aggregate';
import { formatBrl, formatBrlCompact } from '@/lib/money';
import { industryColor } from './palette';

const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 14px;
`;

const Card = styled.section`
  background: var(--card);
  color: var(--ink);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 16px;

  @media (min-width: 640px) { padding: 24px; }
`;

const Heading = styled.div`
  margin-bottom: 8px;

  h2 { font-size: 20px; font-weight: 600; }
  p { margin-top: 6px; color: var(--muted); font-size: 14px; max-width: 70ch; }
`;

const Scroll = styled.div`
  width: 100%;
  overflow-x: auto;
  padding-bottom: 4px;
`;

const Canvas = styled.div`
  height: 340px;
  min-width: 680px;
`;

const Legend = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  list-style: none;
  padding: 4px 0 8px;
  margin: 0;
`;

const LegendItem = styled.li`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--ink-soft);
`;

const Swatch = styled.span<{ $color: string }>`
  width: 10px;
  height: 10px;
  border-radius: 3px;
  background: ${({ $color }) => $color};
`;

const SwatchFaded = styled(Swatch)`
  opacity: 0.45;
`;

const Empty = styled.p`
  padding: 36px 8px 42px;
  text-align: center;
  color: var(--muted);
`;

const Tip = styled.div`
  background: #1c1c22;
  color: #fff;
  border-radius: 12px;
  padding: 10px 12px;
  font-size: 12px;
  min-width: 220px;
  max-width: 320px;

  strong { display: block; font-size: 13px; margin-bottom: 6px; }
  ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
  li { display: flex; justify-content: space-between; gap: 12px; }
`;

const ScrollHint = styled.p`
  display: none;
  margin: 0 0 6px;
  color: var(--muted);
  font-size: 12px;

  @media (max-width: 720px) { display: block; }
`;

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return reduced;
}

export function Charts({ months, industries }: { months: MonthPoint[]; industries: string[] }) {
  const reduced = useReducedMotion();
  const byLabel = useMemo(() => new Map(months.map((month) => [month.label, month])), [months]);
  const legend = industries.filter((industry) =>
    months.some((month) =>
      month.byIndustry.some(
        (item) => item.industry === industry && (item.incomeCents !== 0 || item.expenseCents !== 0),
      ),
    ),
  );

  const rows = months.map((month) => {
    const row: Record<string, string | number> = { label: month.label };
    for (const item of month.byIndustry) {
      row[`in:${item.industry}`] = item.incomeCents;
      row[`out:${item.industry}`] = -item.expenseCents;
    }
    return row;
  });

  const balanceRows = months.map((month) => ({
    label: month.label,
    balanceCents: month.cumulativeSettledCents,
  }));

  return (
    <Stack>
      <Card>
        <Heading>
          <h2>Monthly flow by industry</h2>
          <p>
            Bars above zero are income and bars below zero are expenses, stacked by industry. Solid color is
            income. The lighter shade is expenses. Pending activity is included here.
          </p>
        </Heading>
        {months.length === 0 ? (
          <Empty>No transactions in this filter.</Empty>
        ) : (
          <>
            <Legend>
              {legend.map((industry) => (
                <LegendItem key={industry}>
                  <Swatch $color={industryColor(industry, industries)} />
                  <SwatchFaded $color={industryColor(industry, industries)} />
                  {industry}
                </LegendItem>
              ))}
            </Legend>
            <ScrollHint>Swipe sideways to see earlier months.</ScrollHint>
            <Scroll>
              <Canvas>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={rows} stackOffset="sign" margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke="rgba(17,17,17,0.08)" strokeDasharray="4 6" vertical={false} />
                    <XAxis dataKey="label" interval={0} angle={-40} textAnchor="end" height={70} tick={{ fontSize: 11, fill: 'rgba(17,17,17,0.45)' }} />
                    <YAxis width={76} tickFormatter={(value: number) => formatBrlCompact(value)} tick={{ fontSize: 11, fill: 'rgba(17,17,17,0.45)' }} />
                    <ReferenceLine y={0} stroke="rgba(17,17,17,0.16)" />
                    <Tooltip
                      cursor={{ fill: 'rgba(20, 34, 51, 0.04)' }}
                      content={({ active, label }) => {
                        if (!active || typeof label !== 'string') return null;
                        const month = byLabel.get(label);
                        if (!month) return null;
                        const items = month.byIndustry.filter((item) => item.incomeCents !== 0 || item.expenseCents !== 0);
                        return (
                          <Tip>
                            <strong>{month.label}</strong>
                            <ul>
                              <li><span>Income</span><span>{formatBrl(month.incomeCents)}</span></li>
                              <li><span>Expenses</span><span>{formatBrl(month.expenseCents)}</span></li>
                              {items.map((item) => (
                                <li key={item.industry}>
                                  <span>{item.industry}</span>
                                  <span>
                                    {formatBrl(item.incomeCents)} / {formatBrl(item.expenseCents)}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </Tip>
                        );
                      }}
                    />
                    {legend.map((industry) => (
                      <Bar
                        key={`in-${industry}`}
                        dataKey={`in:${industry}`}
                        stackId="flow"
                        fill={industryColor(industry, industries)}
                        maxBarSize={28}
                        isAnimationActive={!reduced}
                      />
                    ))}
                    {legend.map((industry) => (
                      <Bar
                        key={`out-${industry}`}
                        dataKey={`out:${industry}`}
                        stackId="flow"
                        fill={industryColor(industry, industries)}
                        fillOpacity={0.45}
                        maxBarSize={28}
                        isAnimationActive={!reduced}
                      />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </Canvas>
            </Scroll>
          </>
        )}
      </Card>
      <Card>
        <Heading>
          <h2>Cumulative balance</h2>
          <p>Settled income minus settled expenses, running through each month. The last point matches the Balance card.</p>
        </Heading>
        {months.length === 0 ? (
          <Empty>No transactions in this filter.</Empty>
        ) : (
          <>
            <ScrollHint>Swipe sideways to see earlier months.</ScrollHint>
            <Scroll>
              <Canvas>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={balanceRows} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke="rgba(17,17,17,0.08)" strokeDasharray="4 6" vertical={false} />
                    <XAxis dataKey="label" interval={0} angle={-40} textAnchor="end" height={70} tick={{ fontSize: 11, fill: 'rgba(17,17,17,0.45)' }} />
                    <YAxis width={76} tickFormatter={(value: number) => formatBrlCompact(value)} tick={{ fontSize: 11, fill: 'rgba(17,17,17,0.45)' }} />
                    <ReferenceLine y={0} stroke="rgba(17,17,17,0.16)" />
                    <Tooltip
                      content={({ active, label }) => {
                        if (!active || typeof label !== 'string') return null;
                        const month = byLabel.get(label);
                        if (!month) return null;
                        return (
                          <Tip>
                            <strong>{month.label}</strong>
                            <ul>
                              <li><span>Settled flow</span><span>{formatBrl(month.settledFlowCents)}</span></li>
                              <li><span>Balance</span><span>{formatBrl(month.cumulativeSettledCents)}</span></li>
                            </ul>
                          </Tip>
                        );
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="balanceCents"
                      name="Balance"
                      stroke="#7c6ef2"
                      strokeWidth={2.5}
                      dot={{ r: 3, fill: '#7c6ef2', strokeWidth: 0 }}
                      activeDot={{ r: 5 }}
                      isAnimationActive={!reduced}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Canvas>
            </Scroll>
          </>
        )}
      </Card>
    </Stack>
  );
}
