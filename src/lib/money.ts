const brl = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const brlCompact = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'BRL',
  notation: 'compact',
  maximumFractionDigits: 1,
});

/**
 * The extract stores cent values as digit strings with no separator.
 * "5565" is R$ 55.65, so the parsed number is already the cent amount.
 */
export function parseAmountCents(amount: string): number {
  if (!/^\d+$/.test(amount)) {
    throw new Error(`Invalid amount: ${amount}`);
  }
  return Number(amount);
}

export function formatBrl(cents: number): string {
  return brl.format(cents / 100);
}

export function formatBrlCompact(cents: number): string {
  return brlCompact.format(cents / 100);
}

export function formatSignedBrl(cents: number, type: 'deposit' | 'withdraw'): string {
  const formatted = formatBrl(cents);
  return type === 'deposit' ? `+${formatted}` : `−${formatted}`;
}
