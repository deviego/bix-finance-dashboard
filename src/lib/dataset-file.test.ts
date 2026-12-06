import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { pendingStart } from './dates';
import { buildDataset } from './normalize';

describe('transactions.json', () => {
  it(
    'normalizes the attached extract without changing its shape',
    () => {
      const filePath = path.join(process.cwd(), 'data', 'transactions.json');
      const raw: unknown = JSON.parse(readFileSync(filePath, 'utf8'));
      expect(Array.isArray(raw)).toBe(true);
      if (!Array.isArray(raw)) return;

      expect(raw).toHaveLength(50000);
      expect(raw[0]).toEqual({
        date: 1682698259192,
        amount: '5565',
        transaction_type: 'deposit',
        currency: 'brl',
        account: 'Baker Hughes',
        industry: 'Oil and Gas Equipment',
        state: 'TX',
      });

      const dataset = buildDataset(raw);
      expect(dataset.transactions).toHaveLength(50000);
      expect(dataset.minDate).toBe('2021-11-10');
      expect(dataset.horizonDate).toBe('2023-11-30');
      expect(pendingStart(dataset.horizonDate)).toBe('2023-11-24');
      expect(dataset.accounts).toHaveLength(103);
      expect(dataset.industries).toHaveLength(10);
      expect(dataset.states).toHaveLength(26);
      expect(dataset.transactions[0].amountCents).toBe(5565);
    },
    20000,
  );
});
