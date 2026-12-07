'use client';

import { createGlobalStyle } from 'styled-components';

export const GlobalStyle = createGlobalStyle`
  :root {
    --ink: #111111;
    --ink-soft: rgba(17, 17, 17, 0.72);
    --muted: rgba(17, 17, 17, 0.55);
    --paper: #f6f6f8;
    --paper-deep: #ececf1;
    --card: #ffffff;
    --line: rgba(17, 17, 17, 0.1);
    --line-strong: rgba(17, 17, 17, 0.15);
    --canvas: #111111;
    --canvas-text: rgba(255, 255, 255, 0.92);
    --canvas-muted: rgba(255, 255, 255, 0.62);
    --teal: #7c6ef2;
    --teal-deep: #5b4fd6;
    --teal-soft: #eeebff;
    --gold: #a16207;
    --gold-soft: rgba(161, 98, 7, 0.12);
    --income: #228e52;
    --income-soft: rgba(34, 142, 82, 0.1);
    --expense: #e11d48;
    --expense-soft: rgba(225, 29, 72, 0.1);
    --pending: #a16207;
    --pending-soft: rgba(161, 98, 7, 0.12);
    --sidebar: #0c0c0c;
    --sidebar-text: rgba(255, 255, 255, 0.88);
    --sidebar-muted: rgba(255, 255, 255, 0.48);
    --shadow: inset 0 1px 0 #ffffff, 0 1px 2px rgba(17, 17, 26, 0.04), 0 10px 24px -10px rgba(17, 17, 26, 0.1), 0 40px 80px -32px rgba(76, 62, 190, 0.18);
    --radius: 22px;
    --mono: var(--font-mono), ui-monospace, monospace;
    --serif: inherit;
    --sans: inherit;
  }

  @media (min-width: 640px) {
    :root { --radius: 30px; }
  }

  * { box-sizing: border-box; }
  * { scrollbar-width: thin; scrollbar-color: #3a3a3a transparent; }

  html, body { margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }

  body {
    min-height: 100vh;
    background: var(--canvas);
    color: var(--canvas-text);
    font-family: var(--sans);
    font-size: 16px;
    line-height: 1.5;
  }

  h1, h2, h3, h4 {
    font-family: inherit;
    font-weight: 600;
    letter-spacing: -0.02em;
    line-height: 1.15;
    margin: 0;
  }

  p { margin: 0; }
  button, input, select { font: inherit; color: inherit; }
  button { cursor: pointer; }
  button:disabled { cursor: not-allowed; }
  a { color: inherit; text-decoration: none; }

  :focus-visible {
    outline: 2px solid #c2bcfa;
    outline-offset: 2px;
  }

  ::selection { background: #c2bcfa; color: #111; }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  @media (prefers-reduced-motion: reduce) {
    html { scroll-behavior: auto; }
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
`;
