'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FILTER_STORAGE_KEY, isSafeFilterQuery } from '@/lib/filters';

export function rememberFilters(query: string) {
  try {
    if (query && isSafeFilterQuery(query)) localStorage.setItem(FILTER_STORAGE_KEY, query);
    else localStorage.removeItem(FILTER_STORAGE_KEY);
  } catch {
    // Storage can throw in private mode. The URL still holds the current filters.
  }
}

export function FilterPersistence() {
  const params = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const query = params.toString();
    if (params.get('reset') === '1') return;
    if (query) {
      rememberFilters(query);
      return;
    }
    try {
      const saved = localStorage.getItem(FILTER_STORAGE_KEY);
      if (saved && isSafeFilterQuery(saved)) {
        router.replace(`/dashboard?${saved}`, { scroll: false });
      }
    } catch {
      // Ignore storage failures. The URL remains the source of truth.
    }
  }, [params, router]);

  return null;
}
