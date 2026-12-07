/** @vitest-environment jsdom */
import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SIDEBAR_STORAGE_KEY } from '@/lib/sidebar-state';
import { DashboardShell } from './dashboard-shell';

vi.mock('next/navigation', () => ({
  usePathname: () => '/dashboard',
}));

afterEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.sidebar;
});

describe('desktop sidebar', () => {
  it('collapses to a rail and expands again', async () => {
    const user = userEvent.setup();
    render(
      <DashboardShell username="diego.domingues">
        <p>Overview</p>
      </DashboardShell>,
    );

    const collapse = screen.getByRole('button', { name: 'Collapse sidebar' });
    expect(collapse).toHaveAttribute('aria-expanded', 'true');
    expect(collapse).toHaveAttribute('aria-controls', 'desktop-sidebar');

    await user.click(collapse);

    const expand = screen.getByRole('button', { name: 'Expand sidebar' });
    expect(expand).toHaveAttribute('aria-expanded', 'false');
    expect(localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBe('collapsed');
    expect(document.documentElement.dataset.sidebar).toBe('collapsed');
    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Logout' })).toBeInTheDocument();

    await user.click(expand);
    expect(screen.getByRole('button', { name: 'Collapse sidebar' })).toHaveAttribute('aria-expanded', 'true');
    expect(localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBe('expanded');
    expect(document.documentElement.dataset.sidebar).toBeUndefined();
  });

  it('opens collapsed when that choice was saved', () => {
    localStorage.setItem(SIDEBAR_STORAGE_KEY, 'collapsed');
    render(
      <DashboardShell username="diego.domingues">
        <p>Overview</p>
      </DashboardShell>,
    );

    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toHaveAttribute('aria-expanded', 'false');
    expect(document.documentElement.dataset.sidebar).toBe('collapsed');
  });
});
