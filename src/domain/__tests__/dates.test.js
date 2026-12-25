import { setTimeZoneForSuite } from '../../testing/timeZone';
import {
  addDays,
  addMonths,
  calendarWeeks,
  daysInMonth,
  daysOfMonth,
  formatDate,
  formatDayAndMonth,
  formatLongDate,
  formatMonth,
  formatMonthName,
  formatRelativeDate,
  isDateInRange,
  isValidDateKey,
  isValidMonthKey,
  makeDateKey,
  monthKeyOf,
  monthRange,
  parseDateKey,
  todayKey,
  toDateKey,
  weekdayOf,
} from '../dates';

describe('date keys', () => {
  test('makeDateKey pads the month and the day', () => {
    expect(makeDateKey(2026, 3, 7)).toBe('2026-03-07');
  });

  test('parseDateKey and monthKeyOf read the parts back', () => {
    expect(parseDateKey('2026-12-24')).toEqual({ year: 2026, month: 12, day: 24 });
    expect(monthKeyOf('2026-12-24')).toBe('2026-12');
  });

  test.each(['2026-02-28', '2024-02-29', '2026-12-31', '1999-01-01'])('%s is valid', (key) => {
    expect(isValidDateKey(key)).toBe(true);
  });

  test.each([
    '2026-02-29',
    '2026-13-01',
    '2026-00-10',
    '2026-04-31',
    '2026-1-5',
    '24-12-2026',
    '',
    null,
  ])('%p is not valid', (key) => {
    expect(isValidDateKey(key)).toBe(false);
  });

  test('isValidMonthKey accepts only real months', () => {
    expect(isValidMonthKey('2026-12')).toBe(true);
    expect(isValidMonthKey('2026-13')).toBe(false);
    expect(isValidMonthKey('2026-12-01')).toBe(false);
  });
});

describe('month ranges', () => {
  test('daysInMonth knows leap years', () => {
    expect(daysInMonth(2026, 2)).toBe(28);
    expect(daysInMonth(2024, 2)).toBe(29);
    expect(daysInMonth(1900, 2)).toBe(28);
    expect(daysInMonth(2000, 2)).toBe(29);
    expect(daysInMonth(2026, 12)).toBe(31);
  });

  test('monthRange returns the first and the last day', () => {
    expect(monthRange('2026-12')).toEqual({ start: '2026-12-01', end: '2026-12-31' });
    expect(monthRange('2024-02')).toEqual({ start: '2024-02-01', end: '2024-02-29' });
  });

  test('daysOfMonth lists every day in order', () => {
    const days = daysOfMonth('2026-04');
    expect(days).toHaveLength(30);
    expect(days[0]).toBe('2026-04-01');
    expect(days[29]).toBe('2026-04-30');
  });

  test('addMonths crosses year boundaries in both directions', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01');
    expect(addMonths('2026-01', -1)).toBe('2025-12');
    expect(addMonths('2026-05', -17)).toBe('2024-12');
    expect(addMonths('2026-05', 0)).toBe('2026-05');
  });

  test('isDateInRange includes both ends and treats a missing end as open', () => {
    expect(isDateInRange('2026-12-01', '2026-12-01', '2026-12-31')).toBe(true);
    expect(isDateInRange('2026-12-31', '2026-12-01', '2026-12-31')).toBe(true);
    expect(isDateInRange('2027-01-01', '2026-12-01', '2026-12-31')).toBe(false);
    expect(isDateInRange('2020-01-01', null, '2026-12-31')).toBe(true);
    expect(isDateInRange('2030-01-01', '2026-12-01', null)).toBe(true);
  });
});

describe('day arithmetic', () => {
  test('addDays crosses month, year and leap-day boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
    expect(addDays('2026-12-24', -30)).toBe('2026-11-24');
  });

  test('weekdayOf counts from Sunday', () => {
    expect(weekdayOf('2026-12-24')).toBe(4);
    expect(weekdayOf('2026-11-01')).toBe(0);
    expect(weekdayOf('2024-02-29')).toBe(4);
  });

  test('calendarWeeks lays a month out in Sunday-first weeks', () => {
    const weeks = calendarWeeks('2026-12');
    expect(weeks).toHaveLength(5);
    expect(weeks.every((week) => week.length === 7)).toBe(true);
    expect(weeks[0]).toEqual([
      null,
      null,
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
      '2026-12-05',
    ]);
    expect(weeks[4]).toEqual([
      '2026-12-27',
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      null,
      null,
    ]);
  });

  test('calendarWeeks handles a month that fills exactly four weeks', () => {
    const weeks = calendarWeeks('2026-02');
    expect(weeks).toHaveLength(4);
    expect(weeks[0][0]).toBe('2026-02-01');
    expect(weeks[3][6]).toBe('2026-02-28');
  });
});

describe('labels', () => {
  test('formats dates and months in words', () => {
    expect(formatDate('2026-12-24')).toBe('Thu, 24 Dec 2026');
    expect(formatLongDate('2026-12-24')).toBe('Thursday, 24 December 2026');
    expect(formatDayAndMonth('2026-12-05')).toBe('5 Dec');
    expect(formatMonth('2026-12')).toBe('December 2026');
    expect(formatMonthName('2026-01')).toBe('January');
  });

  test('formatRelativeDate names today and yesterday', () => {
    expect(formatRelativeDate('2026-12-24', '2026-12-24')).toBe('Today');
    expect(formatRelativeDate('2026-12-23', '2026-12-24')).toBe('Yesterday');
    expect(formatRelativeDate('2026-12-31', '2027-01-01')).toBe('Yesterday');
    expect(formatRelativeDate('2026-12-22', '2026-12-24')).toBe('Tue, 22 Dec 2026');
  });
});

/** Minutes behind UTC on 15 January 2026, as Date.getTimezoneOffset() reports them. */
const januaryOffset = () => new Date(2026, 0, 15, 12).getTimezoneOffset();
const offsetBeforeAnySuite = januaryOffset();

/**
 * The same checks run with the process clock set to zones far ahead of, far behind and at UTC,
 * and to one where daylight saving used to begin at midnight.
 */
describe.each([
  ['Pacific/Kiritimati', -840],
  ['Asia/Kolkata', -330],
  ['UTC', 0],
  ['America/Sao_Paulo', 180],
  ['America/Los_Angeles', 480],
  ['Pacific/Pago_Pago', 660],
])('time-zone safety in %s', (zone, expectedOffset) => {
  setTimeZoneForSuite(zone);

  test('the zone is really in effect', () => {
    expect(januaryOffset()).toBe(expectedOffset);
  });

  test('toDateKey returns the local calendar day right after and right before midnight', () => {
    expect(toDateKey(new Date(2026, 0, 1, 0, 5))).toBe('2026-01-01');
    expect(toDateKey(new Date(2026, 11, 31, 23, 55))).toBe('2026-12-31');
    expect(toDateKey(new Date(2026, 2, 8, 12, 0))).toBe('2026-03-08');
  });

  test('todayKey reads the clock it is given', () => {
    expect(todayKey(new Date(2026, 11, 24, 0, 0, 1))).toBe('2026-12-24');
  });

  test('a day that starts with a daylight-saving jump still gets its own key', () => {
    // In America/Sao_Paulo midnight of 4 November 2018 did not exist: clocks went 23:59 -> 01:00.
    expect(toDateKey(new Date(2018, 10, 4, 0, 30))).toBe('2018-11-04');
  });

  test('arithmetic on stored keys gives the same answer in every zone', () => {
    expect(addDays('2018-11-03', 1)).toBe('2018-11-04');
    expect(addDays('2018-11-04', 1)).toBe('2018-11-05');
    expect(addDays('2026-03-08', 1)).toBe('2026-03-09');
    expect(addDays('2026-11-01', -1)).toBe('2026-10-31');
    expect(weekdayOf('2026-12-24')).toBe(4);
    expect(monthRange('2026-02')).toEqual({ start: '2026-02-01', end: '2026-02-28' });
    expect(daysOfMonth('2026-03')).toHaveLength(31);
    expect(formatDate('2026-01-01')).toBe('Thu, 1 Jan 2026');
    expect(formatRelativeDate('2026-12-31', '2027-01-01')).toBe('Yesterday');
  });
});

describe('one instant, different local days', () => {
  const halfPastMidnightUtc = Date.UTC(2026, 0, 1, 0, 30);

  describe('east of UTC', () => {
    setTimeZoneForSuite('Asia/Kolkata');
    test('it is already 1 January', () => {
      expect(toDateKey(new Date(halfPastMidnightUtc))).toBe('2026-01-01');
    });
  });

  describe('west of UTC', () => {
    setTimeZoneForSuite('America/Los_Angeles');
    test('it is still 31 December', () => {
      expect(toDateKey(new Date(halfPastMidnightUtc))).toBe('2025-12-31');
    });
  });
});

describe('after the zone suites', () => {
  test('the process is back in the zone it started in', () => {
    expect(januaryOffset()).toBe(offsetBeforeAnySuite);
  });
});
