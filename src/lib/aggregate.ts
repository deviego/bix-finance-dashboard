import { PENDING_WINDOW_DAYS, formatMonthLabel, isPendingDay, pendingStart } from './dates';
import { PAGE_SIZE, type Filters } from './filters';
import type { Dataset } from './normalize';
import type { Transaction, TransactionType } from './types';

export type Summary = {
  incomeCents: number;
  expenseCents: number;
  pendingCount: number;
  pendingCents: number;
  balanceCents: number;
  settledCount: number;
};

export type IndustryFlow = {
  industry: string;
  incomeCents: number;
  expenseCents: number;
};

export type MonthPoint = {
  month: string;
  label: string;
  incomeCents: number;
  expenseCents: number;
  settledFlowCents: number;
  cumulativeSettledCents: number;
  byIndustry: IndustryFlow[];
};

export type TableRow = {
  id: string;
  date: string;
  account: string;
  industry: string;
  state: string;
  type: TransactionType;
  pending: boolean;
  amountCents: number;
};

export type DashboardData = {
  summary: Summary;
  filters: Filters;
  datasetCount: number;
  filteredCount: number;
  horizonDate: string;
  pendingStart: string;
  pendingWindowDays: number;
  minDate: string;
  maxDate: string;
  invalidRange: boolean;
  options: {
    accounts: string[];
    industries: string[];
    states: string[];
  };
  months: MonthPoint[];
  table: {
    rows: TableRow[];
    page: number;
    pageSize: number;
    total: number;
    pageCount: number;
  };
};

type MonthBucket = {
  month: string;
  incomeCents: number;
  expenseCents: number;
  settledFlowCents: number;
  industries: Map<string, { incomeCents: number; expenseCents: number }>;
};

function emptySummary(): Summary {
  return {
    incomeCents: 0,
    expenseCents: 0,
    pendingCount: 0,
    pendingCents: 0,
    balanceCents: 0,
    settledCount: 0,
  };
}

export function buildDashboard(dataset: Dataset, filters: Filters): DashboardData {
  const windowStart = pendingStart(dataset.horizonDate);
  const invalidRange = Boolean(filters.from && filters.to && filters.from > filters.to);
  const accounts = filters.accounts.length > 0 ? new Set(filters.accounts) : null;
  const industries = filters.industries.length > 0 ? new Set(filters.industries) : null;
  const states = filters.states.length > 0 ? new Set(filters.states) : null;

  const matched: Transaction[] = [];
  if (!invalidRange) {
    for (const transaction of dataset.transactions) {
      if (filters.from && transaction.day < filters.from) continue;
      if (filters.to && transaction.day > filters.to) continue;
      if (accounts && !accounts.has(transaction.account)) continue;
      if (industries && !industries.has(transaction.industry)) continue;
      if (states && !states.has(transaction.state)) continue;
      matched.push(transaction);
    }
  }

  const summary = emptySummary();
  const monthMap = new Map<string, MonthBucket>();

  for (const transaction of matched) {
    const pending = isPendingDay(transaction.day, dataset.horizonDate);
    if (pending) {
      summary.pendingCount += 1;
      summary.pendingCents += transaction.amountCents;
    } else if (transaction.type === 'deposit') {
      summary.incomeCents += transaction.amountCents;
    } else {
      summary.expenseCents += transaction.amountCents;
    }

    let bucket = monthMap.get(transaction.month);
    if (!bucket) {
      bucket = {
        month: transaction.month,
        incomeCents: 0,
        expenseCents: 0,
        settledFlowCents: 0,
        industries: new Map(),
      };
      monthMap.set(transaction.month, bucket);
    }

    let industry = bucket.industries.get(transaction.industry);
    if (!industry) {
      industry = { incomeCents: 0, expenseCents: 0 };
      bucket.industries.set(transaction.industry, industry);
    }

    if (transaction.type === 'deposit') {
      bucket.incomeCents += transaction.amountCents;
      industry.incomeCents += transaction.amountCents;
      if (!pending) bucket.settledFlowCents += transaction.amountCents;
    } else {
      bucket.expenseCents += transaction.amountCents;
      industry.expenseCents += transaction.amountCents;
      if (!pending) bucket.settledFlowCents -= transaction.amountCents;
    }
  }

  summary.balanceCents = summary.incomeCents - summary.expenseCents;
  summary.settledCount = matched.length - summary.pendingCount;

  let running = 0;
  const months = [...monthMap.values()]
    .sort((left, right) => left.month.localeCompare(right.month))
    .map((bucket) => {
      running += bucket.settledFlowCents;
      return {
        month: bucket.month,
        label: formatMonthLabel(bucket.month),
        incomeCents: bucket.incomeCents,
        expenseCents: bucket.expenseCents,
        settledFlowCents: bucket.settledFlowCents,
        cumulativeSettledCents: running,
        byIndustry: dataset.industries.map((industry) => {
          const flow = bucket.industries.get(industry) ?? { incomeCents: 0, expenseCents: 0 };
          return { industry, incomeCents: flow.incomeCents, expenseCents: flow.expenseCents };
        }),
      };
    });

  const total = matched.length;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(filters.page, 1), pageCount);
  const start = (page - 1) * PAGE_SIZE;
  const rows = matched
    .slice()
    .sort((left, right) => right.date - left.date || left.account.localeCompare(right.account))
    .slice(start, start + PAGE_SIZE)
    .map((transaction, index) => ({
      id: `${transaction.date}-${transaction.account}-${transaction.amountCents}-${start + index}`,
      date: transaction.day,
      account: transaction.account,
      industry: transaction.industry,
      state: transaction.state,
      type: transaction.type,
      pending: isPendingDay(transaction.day, dataset.horizonDate),
      amountCents: transaction.amountCents,
    }));

  return {
    summary,
    filters: { ...filters, page },
    datasetCount: dataset.transactions.length,
    filteredCount: total,
    horizonDate: dataset.horizonDate,
    pendingStart: windowStart,
    pendingWindowDays: PENDING_WINDOW_DAYS,
    minDate: dataset.minDate,
    maxDate: dataset.maxDate,
    invalidRange,
    options: {
      accounts: dataset.accounts,
      industries: dataset.industries,
      states: dataset.states,
    },
    months,
    table: { rows, page, pageSize: PAGE_SIZE, total, pageCount },
  };
}
