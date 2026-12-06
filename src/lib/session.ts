import 'server-only';
import { cookies } from 'next/headers';
import { SESSION_COOKIE, verifySessionToken, type Session } from './auth';

export async function getSession(): Promise<Session | null> {
  const jar = await cookies();
  return verifySessionToken(jar.get(SESSION_COOKIE)?.value);
}
