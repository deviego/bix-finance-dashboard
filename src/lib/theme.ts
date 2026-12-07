export const THEME_STORAGE_KEY = 'bix-theme';

export type ThemeMode = 'light' | 'dark';

export type ChromeTokens = {
  canvas: string;
  canvasText: string;
  canvasMuted: string;
  sidebar: string;
  sidebarText: string;
  sidebarMuted: string;
  sidebarLine: string;
  navActiveBg: string;
  navActiveText: string;
  navActiveBar: string;
  navActiveHover: string;
  hover: string;
  topbar: string;
  topbarLine: string;
  eyebrow: string;
  skeletonFrom: string;
  skeletonMid: string;
  skeletonLine: string;
  userBg: string;
  userLine: string;
};

export const lightChrome: ChromeTokens = {
  canvas: '#f6f6f8',
  canvasText: '#111111',
  canvasMuted: 'rgba(17, 17, 17, 0.62)',
  sidebar: '#ffffff',
  sidebarText: '#111111',
  sidebarMuted: 'rgba(17, 17, 17, 0.62)',
  sidebarLine: 'rgba(17, 17, 17, 0.1)',
  navActiveBg: '#eeebff',
  navActiveText: '#2e2770',
  navActiveBar: '#7c6ef2',
  navActiveHover: '#e4dffc',
  hover: 'rgba(17, 17, 17, 0.04)',
  topbar: 'rgba(246, 246, 248, 0.92)',
  topbarLine: 'rgba(17, 17, 17, 0.1)',
  eyebrow: '#5b4fd6',
  skeletonFrom: '#ececf1',
  skeletonMid: '#f8f8fa',
  skeletonLine: 'rgba(17, 17, 17, 0.06)',
  userBg: '#f6f6f8',
  userLine: 'rgba(17, 17, 17, 0.1)',
};

/** The dashboard palette from before the light page: dark canvas, dark sidebar, light type. */
export const darkChrome: ChromeTokens = {
  canvas: '#111111',
  canvasText: 'rgba(255, 255, 255, 0.92)',
  canvasMuted: 'rgba(255, 255, 255, 0.62)',
  sidebar: '#0c0c0c',
  sidebarText: 'rgba(255, 255, 255, 0.88)',
  sidebarMuted: 'rgba(255, 255, 255, 0.48)',
  sidebarLine: 'rgba(255, 255, 255, 0.08)',
  navActiveBg: 'rgba(139, 124, 246, 0.22)',
  navActiveText: '#ffffff',
  navActiveBar: '#c2bcfa',
  navActiveHover: 'rgba(139, 124, 246, 0.32)',
  hover: 'rgba(255, 255, 255, 0.08)',
  topbar: 'rgba(17, 17, 17, 0.92)',
  topbarLine: 'rgba(255, 255, 255, 0.08)',
  eyebrow: '#c9c2ff',
  skeletonFrom: '#1c1c1c',
  skeletonMid: '#2a2a2e',
  skeletonLine: 'rgba(255, 255, 255, 0.06)',
  userBg: 'rgba(255, 255, 255, 0.04)',
  userLine: 'transparent',
};

export function chromeVariables(tokens: ChromeTokens): string {
  return `
    --canvas: ${tokens.canvas};
    --canvas-text: ${tokens.canvasText};
    --canvas-muted: ${tokens.canvasMuted};
    --sidebar: ${tokens.sidebar};
    --sidebar-text: ${tokens.sidebarText};
    --sidebar-muted: ${tokens.sidebarMuted};
    --sidebar-line: ${tokens.sidebarLine};
    --nav-active-bg: ${tokens.navActiveBg};
    --nav-active-text: ${tokens.navActiveText};
    --nav-active-bar: ${tokens.navActiveBar};
    --nav-active-hover: ${tokens.navActiveHover};
    --hover: ${tokens.hover};
    --topbar: ${tokens.topbar};
    --topbar-line: ${tokens.topbarLine};
    --eyebrow: ${tokens.eyebrow};
    --skeleton-from: ${tokens.skeletonFrom};
    --skeleton-mid: ${tokens.skeletonMid};
    --skeleton-line: ${tokens.skeletonLine};
    --user-bg: ${tokens.userBg};
    --user-line: ${tokens.userLine};
  `;
}

export function readStoredTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

/** Light is the SSR default. A saved dark choice is applied with this attribute before paint. */
export function applyDocumentTheme(mode: ThemeMode): void {
  if (typeof document === 'undefined') return;
  if (mode === 'dark') document.documentElement.dataset.theme = 'dark';
  else delete document.documentElement.dataset.theme;
}

export function persistTheme(mode: ThemeMode): void {
  applyDocumentTheme(mode);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    /* storage can be blocked; the attribute still updates this visit */
  }
}
