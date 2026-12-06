import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { DashboardView } from '@/components/dashboard-view';
import { getDashboard } from '@/lib/dataset';
import { FILTER_COOKIE, parseFilters, readFilterCookie, serializeFilters } from '@/lib/filters';
import { getSession } from '@/lib/session';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const metadata = { title: 'Overview' };

type Search = Record<string, string | string[] | undefined>;

export default async function DashboardPage({ searchParams }: { searchParams: Promise<Search> }) {
  const session = await getSession();
  if (!session) redirect('/login');

  const raw = await searchParams;
  if (Object.keys(raw).length === 0) {
    const saved = (await cookies()).get(FILTER_COOKIE)?.value;
    const query = saved ? readFilterCookie(saved) : null;
    if (query) redirect(`/dashboard?${query}`);
  }

  const requested = parseFilters(raw);
  const data = await getDashboard(requested);
  if (data.filters.page !== requested.page) {
    const query = serializeFilters(data.filters);
    redirect(query ? `/dashboard?${query}` : '/dashboard');
  }

  return <DashboardView data={data} />;
}
