import { calendarDay } from './dates';
import { parseAmountCents } from './money';
import type { RawTransaction, Transaction, TransactionType } from './types';

export type Dataset = {
  transactions: Transaction[];
  accounts: string[];
  industries: string[];
  states: string[];
  minDate: string;
  maxDate: string;
  horizonDate: string;
};

function isTransactionType(value: unknown): value is TransactionType {
  return value === 'deposit' || value === 'withdraw';
}

export function normalizeTransaction(raw: RawTransaction): Transaction {
  if (!raw || typeof raw.date !== 'number' || !Number.isFinite(raw.date)) {
    throw new Error('Invalid date');
  }
  if (!isTransactionType(raw.transaction_type)) {
    throw new Error(`Invalid transaction type: ${String(raw.transaction_type)}`);
  }
  if (typeof raw.account !== 'string' || raw.account.length === 0) throw new Error('Invalid account');
  if (typeof raw.industry !== 'string' || raw.industry.length === 0) throw new Error('Invalid industry');
  if (typeof raw.state !== 'string' || raw.state.length === 0) throw new Error('Invalid state');

  const day = calendarDay(raw.date);
  return {
    date: raw.date,
    day,
    month: day.slice(0, 7),
    amountCents: parseAmountCents(raw.amount),
    type: raw.transaction_type,
    account: raw.account,
    industry: raw.industry,
    state: raw.state,
  };
}

export function buildDataset(raw: unknown): Dataset {
  if (!Array.isArray(raw)) throw new Error('Expected an array of transactions');

  const transactions = raw.map((item, index) => {
    try {
      return normalizeTransaction(item as RawTransaction);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Invalid row';
      throw new Error(`Row ${index}: ${message}`);
    }
  });

  let minDate = transactions[0]?.day ?? '';
  let maxDate = minDate;
  const accounts = new Set<string>();
  const industries = new Set<string>();
  const states = new Set<string>();

  for (const transaction of transactions) {
    if (transaction.day < minDate) minDate = transaction.day;
    if (transaction.day > maxDate) maxDate = transaction.day;
    accounts.add(transaction.account);
    industries.add(transaction.industry);
    states.add(transaction.state);
  }

  const byName = (left: string, right: string) => left.localeCompare(right);
  return {
    transactions,
    accounts: [...accounts].sort(byName),
    industries: [...industries].sort(byName),
    states: [...states].sort(byName),
    minDate,
    maxDate,
    horizonDate: maxDate,
  };
}
