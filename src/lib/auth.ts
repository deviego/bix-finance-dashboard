import { safeEqual } from './safe-equal';

export const SESSION_COOKIE = 'bix_session';
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

const DEMO_USERNAME = 'diego.domingues';
const DEMO_PASSWORD = 'Bix@2026';
const DEV_SECRET = 'bix-ledger-dev-secret-change-me';

export type Session = {
  sub: string;
  exp: number;
};

export function getDemoCredentials(): { username: string; password: string } {
  return {
    username: process.env.DEMO_USERNAME || DEMO_USERNAME,
    password: process.env.DEMO_PASSWORD || DEMO_PASSWORD,
  };
}

function getReviewerCredentials(): { username: string; password: string } | null {
  const username = process.env.REVIEWER_USERNAME;
  const password = process.env.REVIEWER_PASSWORD;
  if (!username || !password) return null;
  return { username, password };
}

function accountMatches(
  username: string,
  password: string,
  account: { username: string; password: string },
): boolean {
  return safeEqual(username, account.username) && safeEqual(password, account.password);
}

export function getAuthSecret(): string {
  return process.env.AUTH_SECRET || DEV_SECRET;
}

export function sessionCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge,
  };
}

export function credentialsMatch(username: string, password: string): boolean {
  const demoMatches = accountMatches(username, password, getDemoCredentials());
  const reviewer = getReviewerCredentials();
  if (!reviewer) return demoMatches;
  const reviewerMatches = accountMatches(username, password, reviewer);
  return demoMatches || reviewerMatches;
}

export async function createSessionToken(
  username: string,
  now = Date.now(),
  secret = getAuthSecret(),
): Promise<string> {
  const payload: Session = { sub: username, exp: now + SESSION_MAX_AGE_SECONDS * 1000 };
  const body = base64UrlEncode(JSON.stringify(payload));
  const signature = await sign(body, secret);
  return `${body}.${signature}`;
}

export async function verifySessionToken(
  token: string | undefined | null,
  now = Date.now(),
  secret = getAuthSecret(),
): Promise<Session | null> {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, signature] = parts;
  if (!body || !signature) return null;

  const expected = await sign(body, secret);
  if (!safeEqual(signature, expected)) return null;

  try {
    const parsed: unknown = JSON.parse(base64UrlDecode(body));
    if (!parsed || typeof parsed !== 'object') return null;
    const record = parsed as Partial<Session>;
    if (typeof record.sub !== 'string' || record.sub.length === 0) return null;
    if (typeof record.exp !== 'number' || record.exp <= now) return null;
    return { sub: record.sub, exp: record.exp };
  } catch {
    return null;
  }
}

async function sign(value: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(value));
  return bytesToBase64Url(new Uint8Array(signature));
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/g, '');
}

function base64UrlEncode(value: string): string {
  return bytesToBase64Url(new TextEncoder().encode(value));
}

function base64UrlDecode(value: string): string {
  const padLength = (4 - (value.length % 4)) % 4;
  const base64 = value.replaceAll('-', '+').replaceAll('_', '/') + '='.repeat(padLength);
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}
