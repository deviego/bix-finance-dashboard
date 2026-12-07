import type { Metadata } from 'next';
import { IBM_Plex_Mono, Montserrat } from 'next/font/google';
import Script from 'next/script';
import StyledComponentsRegistry from '@/components/registry';
import { FILTER_QUERY_LIMIT, FILTER_QUERY_PATTERN, FILTER_STORAGE_KEY } from '@/lib/filters';
import { SIDEBAR_STORAGE_KEY } from '@/lib/sidebar-state';
import { THEME_STORAGE_KEY } from '@/lib/theme';

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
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

const restoreTheme = `(function(){try{var dash=location.pathname==='/dashboard'||location.pathname.indexOf('/dashboard/')===0;if(dash&&localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})==='dark')document.documentElement.dataset.theme='dark';else delete document.documentElement.dataset.theme;if(dash&&localStorage.getItem(${JSON.stringify(SIDEBAR_STORAGE_KEY)})==='collapsed')document.documentElement.dataset.sidebar='collapsed';else delete document.documentElement.dataset.sidebar;}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${montserrat.className} ${mono.variable}`}>
        <Script id="bix-restore-theme" strategy="beforeInteractive">
          {restoreTheme}
        </Script>
        <Script id="bix-restore-filters" strategy="beforeInteractive">
          {restoreFilters}
        </Script>
        <StyledComponentsRegistry>{children}</StyledComponentsRegistry>
      </body>
    </html>
  );
}
