'use client';

import styled, { useTheme } from 'styled-components';
import { MoonIcon, SunIcon } from './icons';

const Button = styled.button`
  width: 42px;
  height: 42px;
  flex: none;
  border-radius: 12px;
  border: 1px solid var(--line-strong);
  background: #fff;
  color: var(--ink);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: inset 0 1px 0 #fff, 0 1px 2px rgba(17, 17, 26, 0.05);

  &:hover { background: #f4f4f6; }

  span { display: inline-flex; }
  span[data-icon='sun'] { display: none; }

  html[data-theme='dark'] & span[data-icon='moon'] { display: none; }
  html[data-theme='dark'] & span[data-icon='sun'] { display: inline-flex; }
`;

export function ThemeToggle() {
  const theme = useTheme();
  const dark = theme.mode === 'dark';

  return (
    <Button
      type="button"
      aria-pressed={dark}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      onClick={theme.toggle}
    >
      <span data-icon="moon">
        <MoonIcon />
      </span>
      <span data-icon="sun">
        <SunIcon />
      </span>
    </Button>
  );
}
