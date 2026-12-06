'use client';

import Link from 'next/link';
import styled from 'styled-components';

const Box = styled.main`
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;

  div {
    max-width: 460px;
  }

  h1 { font-size: 48px; }
  p { margin: 10px 0 18px; color: var(--muted); }
  a { color: var(--teal-deep); font-weight: 700; }
`;

export default function NotFound() {
  return (
    <Box>
      <div>
        <h1>Page not found</h1>
        <p>That address is not part of the ledger.</p>
        <Link href="/">Back to the start</Link>
      </div>
    </Box>
  );
}
