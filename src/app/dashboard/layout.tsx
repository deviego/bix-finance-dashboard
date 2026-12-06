import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { DashboardShell } from '@/components/dashboard-shell';
import { FilterPersistence } from '@/components/filter-persistence';
import { getSession } from '@/lib/session';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect('/login');

  return (
    <DashboardShell username={session.sub}>
      <Suspense fallback={null}>
        <FilterPersistence />
      </Suspense>
      {children}
    </DashboardShell>
  );
}
