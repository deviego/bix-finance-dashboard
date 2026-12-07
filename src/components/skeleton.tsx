'use client';

import styled, { keyframes } from 'styled-components';

const shimmer = keyframes`
  from { background-position: 100% 0; }
  to { background-position: -100% 0; }
`;

const Block = styled.div<{ $height: number }>`
  height: ${({ $height }) => $height}px;
  border-radius: 22px;
  border: 1px solid rgba(17, 17, 17, 0.06);
  background: linear-gradient(90deg, #ececf1 0%, #f8f8fa 50%, #ececf1 100%);
  background-size: 200% 100%;
  animation: ${shimmer} 1.2s ease-in-out infinite;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;

  @media (max-width: 1100px) { grid-template-columns: 1fr 1fr; }
  @media (max-width: 640px) { grid-template-columns: 1fr; }
`;

const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 18px;
`;

export function ChartSkeleton() {
  return <Block $height={340} />;
}

export function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading overview">
      <Block $height={72} />
      <div style={{ height: 16 }} />
      <Block $height={92} />
      <div style={{ height: 16 }} />
      <Grid>
        <Block $height={128} />
        <Block $height={128} />
        <Block $height={128} />
        <Block $height={128} />
      </Grid>
      <Stack>
        <Block $height={380} />
        <Block $height={380} />
        <Block $height={280} />
      </Stack>
    </div>
  );
}
