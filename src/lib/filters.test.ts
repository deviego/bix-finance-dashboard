import { describe, expect, it } from 'vitest';
import { isSafeFilterQuery, parseFilters, readFilterCookie, serializeFilters } from './filters';

describe('filter query strings', () => {
  it('round-trips names that contain spaces and ampersands', () => {
    const filters = parseFilters({
      from: '2022-01-01',
      to: '2022-06-30',
      account: ['Helmerich & Payne', 'Baker Hughes'],
      industry: 'Oil and Gas Equipment',
      state: ['TX', 'CA'],
      page: '3',
    });

    const query = serializeFilters(filters);
    expect(isSafeFilterQuery(query)).toBe(true);
    expect(parseFilters(new URLSearchParams(query))).toEqual(filters);
    expect(readFilterCookie(query)).toBe(query);
  });

  it('drops invalid dates and pages, and ignores unknown keys', () => {
    expect(parseFilters({ from: 'yesterday', page: '0', reset: '1' })).toEqual({
      from: '',
      to: '',
      accounts: [],
      industries: [],
      states: [],
      page: 1,
    });
  });

  it('rejects queries that could leave the dashboard path', () => {
    expect(isSafeFilterQuery('')).toBe(false);
    expect(isSafeFilterQuery('//evil.example')).toBe(false);
    expect(isSafeFilterQuery('account=ok&next=https://evil.example')).toBe(false);
  });
});
