import { describe, expect, it } from 'vitest';
import { formatBrl, formatSignedBrl, parseAmountCents } from './money';

describe('parseAmountCents', () => {
  it('treats the digit string as cents', () => {
    expect(parseAmountCents('5565')).toBe(5565);
    expect(parseAmountCents('761')).toBe(761);
    expect(parseAmountCents('0')).toBe(0);
  });

  it('rejects separators and empty values', () => {
    expect(() => parseAmountCents('55.65')).toThrow(/Invalid amount/);
    expect(() => parseAmountCents('')).toThrow(/Invalid amount/);
    expect(() => parseAmountCents('-10')).toThrow(/Invalid amount/);
  });
});

describe('formatBrl', () => {
  it('formats cents as BRL for an English UI', () => {
    expect(formatBrl(5565)).toBe('R$55.65');
    expect(formatBrl(761)).toBe('R$7.61');
    expect(formatBrl(0)).toBe('R$0.00');
    expect(formatBrl(-3000)).toBe('-R$30.00');
  });

  it('prefixes the direction of a transaction', () => {
    expect(formatSignedBrl(5565, 'deposit')).toBe('+R$55.65');
    expect(formatSignedBrl(5565, 'withdraw')).toBe('−R$55.65');
  });
});
