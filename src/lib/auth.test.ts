import { afterEach, describe, expect, it, vi } from 'vitest';
import { createSessionToken, credentialsMatch, verifySessionToken } from './auth';
import { safeNextPath } from './navigation';

describe('session token', () => {
  const now = Date.parse('2026-12-06T12:00:00Z');

  it('round-trips a signed token and rejects tampering or expiry', async () => {
    const token = await createSessionToken('diego.domingues', now, 'test-secret');
    await expect(verifySessionToken(token, now, 'test-secret')).resolves.toMatchObject({
      sub: 'diego.domingues',
    });

    const [body, signature] = token.split('.');
    const flipped = `${body}.${signature.slice(0, -1)}${signature.endsWith('a') ? 'b' : 'a'}`;
    await expect(verifySessionToken(flipped, now, 'test-secret')).resolves.toBeNull();
    await expect(verifySessionToken(token, now, 'other-secret')).resolves.toBeNull();
    await expect(verifySessionToken(token, now + 8 * 24 * 60 * 60 * 1000, 'test-secret')).resolves.toBeNull();
    await expect(verifySessionToken('not-a-token', now, 'test-secret')).resolves.toBeNull();
  });
});

describe('credentialsMatch', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('accepts the demo account and rejects a wrong password', () => {
    expect(credentialsMatch('diego.domingues', 'Bix@2026')).toBe(true);
    expect(credentialsMatch('diego.domingues', 'wrong-password')).toBe(false);
    expect(credentialsMatch('someone.else', 'Bix@2026')).toBe(false);
  });

  it('accepts the reviewer when both credentials are configured', async () => {
    vi.stubEnv('REVIEWER_USERNAME', 'recruiter');
    vi.stubEnv('REVIEWER_PASSWORD', 'review-secret');

    expect(credentialsMatch('recruiter', 'review-secret')).toBe(true);
    expect(credentialsMatch('recruiter', 'wrong-password')).toBe(false);
    expect(credentialsMatch('diego.domingues', 'review-secret')).toBe(false);
    expect(credentialsMatch('diego.domingues', 'Bix@2026')).toBe(true);

    const now = Date.parse('2026-12-06T12:00:00Z');
    const token = await createSessionToken('recruiter', now, 'test-secret');
    await expect(verifySessionToken(token, now, 'test-secret')).resolves.toMatchObject({
      sub: 'recruiter',
    });
  });

  it('rejects the reviewer when the account is not configured', () => {
    expect(credentialsMatch('recruiter', 'review-secret')).toBe(false);
    expect(credentialsMatch('diego.domingues', 'Bix@2026')).toBe(true);

    vi.stubEnv('REVIEWER_USERNAME', '');
    vi.stubEnv('REVIEWER_PASSWORD', '');
    expect(credentialsMatch('recruiter', 'review-secret')).toBe(false);
    expect(credentialsMatch('diego.domingues', 'Bix@2026')).toBe(true);

    vi.stubEnv('REVIEWER_USERNAME', 'recruiter');
    vi.stubEnv('REVIEWER_PASSWORD', '');
    expect(credentialsMatch('recruiter', 'review-secret')).toBe(false);

    vi.stubEnv('REVIEWER_USERNAME', '');
    vi.stubEnv('REVIEWER_PASSWORD', 'review-secret');
    expect(credentialsMatch('recruiter', 'review-secret')).toBe(false);
    expect(credentialsMatch('diego.domingues', 'Bix@2026')).toBe(true);
  });
});

describe('safeNextPath', () => {
  it('only allows same-origin paths', () => {
    expect(safeNextPath('/dashboard?account=Baker+Hughes')).toBe('/dashboard?account=Baker+Hughes');
    expect(safeNextPath('https://evil.example')).toBe('/dashboard');
    expect(safeNextPath('//evil.example')).toBe('/dashboard');
    expect(safeNextPath(undefined)).toBe('/dashboard');
  });
});
