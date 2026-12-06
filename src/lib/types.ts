export type TransactionType = 'deposit' | 'withdraw';

export type RawTransaction = {
  date: number;
  amount: string;
  transaction_type: TransactionType;
  currency: string;
  account: string;
  industry: string;
  state: string;
};

/** A normalized row. Amounts are integer cents. `day` is the America/Sao_Paulo calendar date. */
export type Transaction = {
  date: number;
  day: string;
  month: string;
  amountCents: number;
  type: TransactionType;
  account: string;
  industry: string;
  state: string;
};
