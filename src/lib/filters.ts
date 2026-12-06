export const PAGE_SIZE = 10;
export const FILTER_STORAGE_KEY = 'bix-filters';
export const FILTER_COOKIE = 'bix_filters';
export const FILTER_QUERY_LIMIT = 8000;
export const FILTER_COOKIE_LIMIT = 3500;
export const FILTER_COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

/** Characters produced by URLSearchParams for this dataset. Rejects anything that could change the path. */
export const FILTER_QUERY_PATTERN = /^[A-Za-z0-9\-._~%&=+,]*$/;

export type Filters = {
  from: string;
  to: string;
  accounts: string[];
  industries: string[];
  states: string[];
  page: number;
};

export const EMPTY_FILTERS: Filters = {
  from: '',
  to: '',
  accounts: [],
  industries: [],
  states: [],
  page: 1,
};

export function filterCookieOptions(maxAge: number) {
  return {
    path: '/',
    maxAge,
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
  };
}

export function isSafeFilterQuery(value: string): boolean {
  return value.length > 0 && value.length < FILTER_QUERY_LIMIT && FILTER_QUERY_PATTERN.test(value);
}

/** Cookie values are the raw query, not percent-encoded a second time. */
export function readFilterCookie(value: string): string | null {
  return isSafeFilterQuery(value) ? value : null;
}

function unique(values: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const value of values) {
    const trimmed = value.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    result.push(trimmed);
  }
  return result;
}

function isoOrEmpty(value: string | null): string {
  if (!value) return '';
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : '';
}

function toSearchParams(input: URLSearchParams | Record<string, string | string[] | undefined>): URLSearchParams {
  if (input instanceof URLSearchParams) return input;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(input)) {
    if (typeof value === 'string') params.append(key, value);
    else if (Array.isArray(value)) {
      for (const item of value) params.append(key, item);
    }
  }
  return params;
}

export function parseFilters(input: URLSearchParams | Record<string, string | string[] | undefined>): Filters {
  const params = toSearchParams(input);
  const pageRaw = Number(params.get('page') ?? '1');
  const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;
  return {
    from: isoOrEmpty(params.get('from')),
    to: isoOrEmpty(params.get('to')),
    accounts: unique(params.getAll('account')),
    industries: unique(params.getAll('industry')),
    states: unique(params.getAll('state')),
    page,
  };
}

export function serializeFilters(filters: Filters): string {
  const params = new URLSearchParams();
  if (filters.from) params.set('from', filters.from);
  if (filters.to) params.set('to', filters.to);
  for (const account of filters.accounts) params.append('account', account);
  for (const industry of filters.industries) params.append('industry', industry);
  for (const state of filters.states) params.append('state', state);
  if (filters.page > 1) params.set('page', String(filters.page));
  return params.toString();
}

export function hasActiveFilters(filters: Filters): boolean {
  return Boolean(
    filters.from || filters.to || filters.accounts.length || filters.industries.length || filters.states.length,
  );
}

export function countActiveFilters(filters: Filters): number {
  let count = 0;
  if (filters.from) count += 1;
  if (filters.to) count += 1;
  if (filters.accounts.length) count += 1;
  if (filters.industries.length) count += 1;
  if (filters.states.length) count += 1;
  return count;
}
