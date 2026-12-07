/** @vitest-environment jsdom */
import { afterEach, describe, expect, it } from 'vitest';
import { SIDEBAR_STORAGE_KEY, applySidebarCollapsed, persistSidebarCollapsed, readSidebarCollapsed } from './sidebar-state';

afterEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.sidebar;
});

describe('sidebar storage', () => {
  it('defaults to expanded', () => {
    expect(readSidebarCollapsed()).toBe(false);
    applySidebarCollapsed(false);
    expect(document.documentElement.dataset.sidebar).toBeUndefined();
  });

  it('treats any value other than collapsed as expanded', () => {
    localStorage.setItem(SIDEBAR_STORAGE_KEY, 'closed');
    expect(readSidebarCollapsed()).toBe(false);
  });

  it('persists a collapsed rail and clears it when expanded', () => {
    persistSidebarCollapsed(true);
    expect(localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBe('collapsed');
    expect(document.documentElement.dataset.sidebar).toBe('collapsed');
    expect(readSidebarCollapsed()).toBe(true);

    persistSidebarCollapsed(false);
    expect(localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBe('expanded');
    expect(document.documentElement.dataset.sidebar).toBeUndefined();
  });
});
