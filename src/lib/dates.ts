/**
 * The file has no status column. A transaction is pending when its
 * America/Sao_Paulo calendar date is on or after the start of the last
 * PENDING_WINDOW_DAYS of the extract. The horizon is the newest date in
 * the file, not the wall clock, so the rule still means something after 2023.
 */
export const TIME_ZONE = 'America/Sao_Paulo';
export const PENDING_WINDOW_DAYS = 7;

const dayFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const dayLabelFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

const monthLabelFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export function calendarDay(epochMs: number): string {
  return dayFormatter.format(epochMs);
}

export function addDays(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function pendingStart(horizonDate: string, windowDays = PENDING_WINDOW_DAYS): string {
  if (!horizonDate) return '';
  return addDays(horizonDate, -(windowDays - 1));
}

export function isPendingDay(day: string, horizonDate: string, windowDays = PENDING_WINDOW_DAYS): boolean {
  const start = pendingStart(horizonDate, windowDays);
  if (!start) return false;
  return day >= start;
}

export function formatDayLabel(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  return dayLabelFormatter.format(new Date(Date.UTC(year, month - 1, day)));
}

export function formatMonthLabel(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number);
  return monthLabelFormatter.format(new Date(Date.UTC(year, monthNumber - 1, 1)));
}
