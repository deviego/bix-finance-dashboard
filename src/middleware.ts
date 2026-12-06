import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth';
import {
  FILTER_COOKIE,
  FILTER_COOKIE_LIMIT,
  FILTER_COOKIE_MAX_AGE,
  filterCookieOptions,
  isSafeFilterQuery,
} from '@/lib/filters';
import { safeNextPath } from '@/lib/navigation';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = await verifySessionToken(token);
  const isDashboard = pathname === '/dashboard' || pathname.startsWith('/dashboard/');

  if (isDashboard && !session) {
    const url = request.nextUrl.clone();
    const next = `${pathname}${request.nextUrl.search}`;
    url.pathname = '/login';
    url.search = '';
    url.searchParams.set('next', next);
    return NextResponse.redirect(url);
  }

  if (pathname === '/login' && session) {
    return NextResponse.redirect(new URL(safeNextPath(request.nextUrl.searchParams.get('next')), request.url));
  }

  if (!isDashboard || !session) return NextResponse.next();

  if (request.nextUrl.searchParams.get('reset') === '1') {
    const url = request.nextUrl.clone();
    url.search = '';
    const response = NextResponse.redirect(url);
    response.cookies.set(FILTER_COOKIE, '', filterCookieOptions(0));
    return response;
  }

  const query = request.nextUrl.search.startsWith('?') ? request.nextUrl.search.slice(1) : '';
  const response = NextResponse.next();
  if (query && isSafeFilterQuery(query) && query.length <= FILTER_COOKIE_LIMIT) {
    response.cookies.set(FILTER_COOKIE, query, filterCookieOptions(FILTER_COOKIE_MAX_AGE));
  } else if (query.length > FILTER_COOKIE_LIMIT) {
    response.cookies.set(FILTER_COOKIE, '', filterCookieOptions(0));
  }
  return response;
}

export const config = {
  matcher: ['/dashboard', '/dashboard/:path*', '/login'],
};
