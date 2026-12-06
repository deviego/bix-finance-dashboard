import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/login-form';
import { getDemoCredentials } from '@/lib/auth';
import { safeNextPath } from '@/lib/navigation';
import { getSession } from '@/lib/session';

export const metadata = { title: 'Sign in' };

type Search = { next?: string };

export default async function LoginPage({ searchParams }: { searchParams: Promise<Search> }) {
  const session = await getSession();
  if (session) redirect('/dashboard');

  const params = await searchParams;
  const demo = getDemoCredentials();
  return <LoginForm demoUsername={demo.username} demoPassword={demo.password} nextPath={safeNextPath(params.next)} />;
}
