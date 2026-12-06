import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'BIX Ledger',
  description: 'Analyze income, expenses, pending transactions and balance.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
