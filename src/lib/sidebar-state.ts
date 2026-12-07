export const SIDEBAR_STORAGE_KEY = 'bix-sidebar';

export function readSidebarCollapsed(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'collapsed';
  } catch {
    return false;
  }
}

/** Expanded is the default. A saved collapse is applied with this attribute before paint. */
export function applySidebarCollapsed(collapsed: boolean): void {
  if (typeof document === 'undefined') return;
  if (collapsed) document.documentElement.dataset.sidebar = 'collapsed';
  else delete document.documentElement.dataset.sidebar;
}

export function persistSidebarCollapsed(collapsed: boolean): void {
  applySidebarCollapsed(collapsed);
  try {
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, collapsed ? 'collapsed' : 'expanded');
  } catch {
    /* storage can be blocked; the attribute still updates this visit */
  }
}
