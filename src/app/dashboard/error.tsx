'use client';

import styled from 'styled-components';
import { Button } from '@/components/ui';

const Box = styled.section`
  background: var(--card);
  color: var(--ink);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 24px;
  max-width: 520px;

  h2 { font-size: 32px; margin-bottom: 8px; }
  p { color: var(--muted); margin-bottom: 16px; }
`;

export default function DashboardError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Box>
      <h2>The overview could not be loaded.</h2>
      <p>The transaction file is still on the server. Try the request again.</p>
      <Button type="button" onClick={() => reset()}>
        Try again
      </Button>
    </Box>
  );
}
