import { describe, expect, it } from 'vitest';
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
  it('accepts the demo account and rejects a wrong password', () => {
    expect(credentialsMatch('diego.domingues', 'Bix@2026')).toBe(true);
    expect(credentialsMatch('diego.domingues', 'wrong-password')).toBe(false);
    expect(credentialsMatch('someone.else', 'Bix@2026')).toBe(false);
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
