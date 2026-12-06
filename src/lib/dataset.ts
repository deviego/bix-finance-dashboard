import 'server-only';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { buildDashboard, type DashboardData } from './aggregate';
import { parseFilters, serializeFilters, type Filters } from './filters';
import { buildDataset, type Dataset } from './normalize';

const globalStore = globalThis as typeof globalThis & { __bixDataset?: Dataset };

/**
 * The raw extract is about 11 MB and well over the Next.js data-cache item limit,
 * so the parsed rows live in process memory. `unstable_cache` stores the small
 * aggregated payload (cards, chart series, one table page) for an hour.
 */
export function readDataset(): Dataset {
  if (globalStore.__bixDataset) return globalStore.__bixDataset;
  const filePath = path.join(process.cwd(), 'data', 'transactions.json');
  const raw: unknown = JSON.parse(readFileSync(filePath, 'utf8'));
  const dataset = buildDataset(raw);
  globalStore.__bixDataset = dataset;
  return dataset;
}

export const getDataset = cache(readDataset);

const getCachedDashboard = unstable_cache(
  async (serialized: string): Promise<DashboardData> => {
    const filters = parseFilters(new URLSearchParams(serialized));
    return buildDashboard(readDataset(), filters);
  },
  ['bix-dashboard-v1'],
  { revalidate: 60 * 60 },
);

export function getDashboard(filters: Filters): Promise<DashboardData> {
  return getCachedDashboard(serializeFilters(filters));
}
