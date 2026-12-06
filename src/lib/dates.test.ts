import { describe, expect, it } from 'vitest';
import { addDays, calendarDay, formatDayLabel, formatMonthLabel, isPendingDay, pendingStart } from './dates';

describe('calendar dates', () => {
  it('groups timestamps on the Sao Paulo calendar', () => {
    expect(calendarDay(1701377293990)).toBe('2023-11-30');
    expect(calendarDay(1636579172061)).toBe('2021-11-10');
    expect(calendarDay(1682698259192)).toBe('2023-04-28');
  });

  it('adds calendar days without drifting across months', () => {
    expect(addDays('2023-11-30', -6)).toBe('2023-11-24');
    expect(addDays('2023-03-01', -1)).toBe('2023-02-28');
  });

  it('formats labels in English', () => {
    expect(formatDayLabel('2023-11-24')).toBe('Nov 24, 2023');
    expect(formatMonthLabel('2023-11')).toBe('Nov 2023');
  });
});

describe('pending window', () => {
  const horizon = '2023-11-30';

  it('covers the last seven days through the horizon, including anything later', () => {
    expect(pendingStart(horizon)).toBe('2023-11-24');
    expect(isPendingDay('2023-11-24', horizon)).toBe(true);
    expect(isPendingDay('2023-11-30', horizon)).toBe(true);
    expect(isPendingDay('2023-12-01', horizon)).toBe(true);
    expect(isPendingDay('2023-11-23', horizon)).toBe(false);
  });
});
