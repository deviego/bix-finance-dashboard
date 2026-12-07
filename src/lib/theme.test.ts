/** @vitest-environment jsdom */
import { afterEach, describe, expect, it } from 'vitest';
import { THEME_STORAGE_KEY, applyDocumentTheme, persistTheme, readStoredTheme } from './theme';

afterEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});

describe('theme storage', () => {
  it('defaults to light when nothing is stored', () => {
    expect(readStoredTheme()).toBe('light');
    applyDocumentTheme('light');
    expect(document.documentElement.dataset.theme).toBeUndefined();
  });

  it('treats any value other than dark as light', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'blue');
    expect(readStoredTheme()).toBe('light');
  });

  it('persists dark and marks the document', () => {
    persistTheme('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(readStoredTheme()).toBe('dark');
  });

  it('clears the document mark when switching back to light', () => {
    persistTheme('dark');
    persistTheme('light');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    expect(document.documentElement.dataset.theme).toBeUndefined();
  });
});
