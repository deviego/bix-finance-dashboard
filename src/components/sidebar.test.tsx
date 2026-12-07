/** @vitest-environment jsdom */
import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SidebarPanel } from './sidebar';

vi.mock('next/navigation', () => ({
  usePathname: () => '/dashboard',
}));

describe('SidebarPanel', () => {
  it('centers the initials in the avatar', () => {
    render(<SidebarPanel username="diego.domingues" />);

    const avatar = screen.getByText('DD', { selector: 'span' });
    const style = getComputedStyle(avatar);

    expect(style.display).toBe('flex');
    expect(style.alignItems).toBe('center');
    expect(style.justifyContent).toBe('center');
    expect(style.lineHeight).toBe('12px');
    expect(style.color).toBe('rgb(255, 255, 255)');
    expect(style.backgroundColor).toBe('rgb(76, 62, 196)');
  });
});
