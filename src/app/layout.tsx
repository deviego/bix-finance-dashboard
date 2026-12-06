import type { Metadata } from 'next';
import { Fraunces, IBM_Plex_Mono, Outfit } from 'next/font/google';
import Script from 'next/script';
import StyledComponentsRegistry from '@/components/registry';
import { FILTER_QUERY_LIMIT, FILTER_QUERY_PATTERN, FILTER_STORAGE_KEY } from '@/lib/filters';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const fraunces = Fraunces({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-fraunces',
});

const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: {
    default: 'BIX Ledger',
    template: '%s · BIX Ledger',
  },
  description: 'Analyze income, expenses, pending transactions and balance.',
  robots: { index: false, follow: false },
};

const restoreFilters = `(function(){try{if(location.pathname==='/dashboard'&&!location.search){var s=localStorage.getItem(${JSON.stringify(FILTER_STORAGE_KEY)});var re=${FILTER_QUERY_PATTERN.toString()};if(s&&s.length<${FILTER_QUERY_LIMIT}&&re.test(s))location.replace('/dashboard?'+s);}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${outfit.className} ${fraunces.variable} ${mono.variable}`}>
        <Script id="bix-restore-filters" strategy="beforeInteractive">
          {restoreFilters}
        </Script>
        <StyledComponentsRegistry>{children}</StyledComponentsRegistry>
      </body>
    </html>
  );
}
