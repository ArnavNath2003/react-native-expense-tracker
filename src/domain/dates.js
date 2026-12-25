/**
 * Calendar date helpers.
 *
 * A transaction stores its day as a "date key", the text "YYYY-MM-DD", and a month is the text
 * "YYYY-MM". A date key names a square on the calendar, not an instant, so it means the same
 * day in every time zone and it sorts correctly as plain text.
 *
 * The device clock is read in one place only, toDateKey(), through the local getters of Date.
 * Everything else is arithmetic on the parts of a key, done on UTC timestamps, where every day
 * is exactly 24 hours long and daylight-saving shifts do not exist. The module never calls
 * new Date("YYYY-MM-DD") or toISOString(), which both work in UTC and can move a date across
 * midnight.
 */

const DAY_MS = 86_400_000;
const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTH_KEY_PATTERN = /^(\d{4})-(\d{2})$/;

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const pad = (value, length = 2) => String(value).padStart(length, '0');
const shortName = (name) => name.slice(0, 3);

function utcDate(year, month, day) {
  return new Date(Date.UTC(year, month - 1, day));
}

export function makeDateKey(year, month, day) {
  return `${pad(year, 4)}-${pad(month)}-${pad(day)}`;
}

export function makeMonthKey(year, month) {
  return `${pad(year, 4)}-${pad(month)}`;
}

/** The calendar day a Date falls on for the person holding the device. */
export function toDateKey(date) {
  return makeDateKey(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

export function todayKey(now = new Date()) {
  return toDateKey(now);
}

export function daysInMonth(year, month) {
  return utcDate(year, month + 1, 0).getUTCDate();
}

export function isValidDateKey(value) {
  const match = typeof value === 'string' ? DATE_KEY_PATTERN.exec(value) : null;
  if (!match) {
    return false;
  }
  const [year, month, day] = match.slice(1).map(Number);
  return year >= 1900 && month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(year, month);
}

export function isValidMonthKey(value) {
  const match = typeof value === 'string' ? MONTH_KEY_PATTERN.exec(value) : null;
  return (
    Boolean(match) && Number(match[1]) >= 1900 && Number(match[2]) >= 1 && Number(match[2]) <= 12
  );
}

export function parseDateKey(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return { year, month, day };
}

export function parseMonthKey(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  return { year, month };
}

export function monthKeyOf(dateKey) {
  return dateKey.slice(0, 7);
}

/** Day of the week of a date key: 0 is Sunday, 6 is Saturday. */
export function weekdayOf(dateKey) {
  const { year, month, day } = parseDateKey(dateKey);
  return utcDate(year, month, day).getUTCDay();
}

export function addDays(dateKey, amount) {
  const { year, month, day } = parseDateKey(dateKey);
  const shifted = new Date(Date.UTC(year, month - 1, day) + amount * DAY_MS);
  return makeDateKey(shifted.getUTCFullYear(), shifted.getUTCMonth() + 1, shifted.getUTCDate());
}

export function addMonths(monthKey, amount) {
  const { year, month } = parseMonthKey(monthKey);
  const index = year * 12 + (month - 1) + amount;
  return makeMonthKey(Math.floor(index / 12), (index % 12) + 1);
}

/** First and last day of a month, both included. */
export function monthRange(monthKey) {
  const { year, month } = parseMonthKey(monthKey);
  return {
    start: makeDateKey(year, month, 1),
    end: makeDateKey(year, month, daysInMonth(year, month)),
  };
}

/** Every date key of a month, in order. */
export function daysOfMonth(monthKey) {
  const { year, month } = parseMonthKey(monthKey);
  return Array.from({ length: daysInMonth(year, month) }, (_, index) =>
    makeDateKey(year, month, index + 1),
  );
}

/** True when the day lies inside the range. A missing start or end leaves that side open. */
export function isDateInRange(dateKey, start, end) {
  return (!start || dateKey >= start) && (!end || dateKey <= end);
}

/**
 * The weeks of a month for a calendar grid. Each week is an array of seven entries, Sunday
 * first, holding a date key or null for the cells that belong to the neighbouring months.
 */
export function calendarWeeks(monthKey) {
  const days = daysOfMonth(monthKey);
  const cells = [...Array(weekdayOf(days[0])).fill(null), ...days];
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  const weeks = [];
  for (let start = 0; start < cells.length; start += 7) {
    weeks.push(cells.slice(start, start + 7));
  }
  return weeks;
}

/** "Thu, 24 Dec 2026" */
export function formatDate(dateKey) {
  const { year, month, day } = parseDateKey(dateKey);
  const weekday = shortName(WEEKDAY_NAMES[weekdayOf(dateKey)]);
  return `${weekday}, ${day} ${shortName(MONTH_NAMES[month - 1])} ${year}`;
}

/** "Thursday, 24 December 2026", the form read out by screen readers. */
export function formatLongDate(dateKey) {
  const { year, month, day } = parseDateKey(dateKey);
  return `${WEEKDAY_NAMES[weekdayOf(dateKey)]}, ${day} ${MONTH_NAMES[month - 1]} ${year}`;
}

/** "24 Dec" */
export function formatDayAndMonth(dateKey) {
  const { month, day } = parseDateKey(dateKey);
  return `${day} ${shortName(MONTH_NAMES[month - 1])}`;
}

/** "Today", "Yesterday" or the date, relative to the given current day. */
export function formatRelativeDate(dateKey, today) {
  if (dateKey === today) {
    return 'Today';
  }
  if (dateKey === addDays(today, -1)) {
    return 'Yesterday';
  }
  return formatDate(dateKey);
}

/** "December 2026" */
export function formatMonth(monthKey) {
  const { year, month } = parseMonthKey(monthKey);
  return `${MONTH_NAMES[month - 1]} ${year}`;
}

/** "December" */
export function formatMonthName(monthKey) {
  return MONTH_NAMES[parseMonthKey(monthKey).month - 1];
}
