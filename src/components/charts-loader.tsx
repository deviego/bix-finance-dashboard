'use client';

import dynamic from 'next/dynamic';
import type { MonthPoint } from '@/lib/aggregate';
import { ChartSkeleton } from './skeleton';

const Charts = dynamic(() => import('./charts').then((mod) => mod.Charts), {
  ssr: false,
  loading: () => <ChartSkeleton />,
});

export function ChartsLoader({ months, industries }: { months: MonthPoint[]; industries: string[] }) {
  return <Charts months={months} industries={industries} />;
}
