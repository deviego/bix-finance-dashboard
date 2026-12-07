'use client';

import { useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
import { ThemeProvider } from 'styled-components';
import { applyDocumentTheme, persistTheme, readStoredTheme, type ThemeMode } from '@/lib/theme';

export function ThemeRoot({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>('light');

  useLayoutEffect(() => {
    const stored = readStoredTheme();
    applyDocumentTheme(stored);
    setMode(stored);
  }, []);

  const theme = useMemo(
    () => ({
      mode,
      toggle() {
        const next: ThemeMode = mode === 'dark' ? 'light' : 'dark';
        persistTheme(next);
        setMode(next);
      },
    }),
    [mode],
  );

  return <ThemeProvider theme={theme}>{children}</ThemeProvider>;
}
