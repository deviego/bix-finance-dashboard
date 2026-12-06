'use client';

import { createGlobalStyle } from 'styled-components';

export const GlobalStyle = createGlobalStyle`
  :root {
    --ink: #142233;
    --ink-soft: #24364a;
    --muted: #5c6b7a;
    --paper: #f4f0e7;
    --paper-deep: #ebe4d6;
    --card: #fffdf8;
    --line: #e3dacb;
    --line-strong: #d2c6b2;
    --teal: #0e6e68;
    --teal-deep: #0b534f;
    --teal-soft: #e6f4f2;
    --gold: #9a6d28;
    --gold-soft: #f8efdc;
    --income: #0d7a52;
    --income-soft: #e5f6ee;
    --expense: #b42318;
    --expense-soft: #fdeceb;
    --pending: #8a5a10;
    --pending-soft: #fbf3e2;
    --sidebar: #122033;
    --sidebar-text: #e7e1d6;
    --sidebar-muted: #a9b4c2;
    --shadow: 0 12px 32px rgba(20, 34, 51, 0.06);
    --radius: 18px;
    --mono: var(--font-mono), ui-monospace, monospace;
    --serif: var(--font-fraunces), Georgia, serif;
    --sans: var(--font-outfit), "Segoe UI", sans-serif;
  }

  * { box-sizing: border-box; }
  * { scrollbar-width: thin; scrollbar-color: #cfc4b2 transparent; }

  html, body { margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }

  body {
    min-height: 100vh;
    background: var(--paper);
    color: var(--ink);
    font-family: var(--sans);
    font-size: 16px;
    line-height: 1.5;
  }

  h1, h2, h3, h4 {
    font-family: var(--serif);
    font-weight: 560;
    letter-spacing: -0.03em;
    line-height: 1.15;
    margin: 0;
  }

  p { margin: 0; }
  button, input, select { font: inherit; color: inherit; }
  button { cursor: pointer; }
  button:disabled { cursor: not-allowed; }
  a { color: inherit; text-decoration: none; }

  :focus-visible {
    outline: 2px solid var(--teal);
    outline-offset: 2px;
  }

  ::selection { background: #d5ebe8; }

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
