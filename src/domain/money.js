/**
 * Money helpers.
 *
 * Every amount in the app is a whole number of paise (1 rupee = 100 paise). Parsing reads the
 * digits of the typed text, totals are integer additions and formatting splits rupees from paise
 * with integer division, so a stored amount never passes through a floating-point rupee value
 * such as 0.1 + 0.2. Division with rounding appears only where a label is rounded for display
 * (formatCompactMoney and percentOf).
 */

export const PAISE_PER_RUPEE = 100;

/** Largest amount one transaction or budget may hold: ₹99,99,99,999.99. */
export const MAX_AMOUNT_PAISE = 99_999_999_999;

const MAX_RUPEE_DIGITS = 9;
const MINUS_SIGN = '\u2212';
const NO_BREAK_SPACE = '\u00a0';
const DEVANAGARI_ZERO = 0x0966;
const PLAIN_PATTERN = /^(\d*)(?:\.(\d*))?$/;
/** Digits grouped with commas, Indian ("1,23,456") or international ("123,456"). */
const GROUPED_PATTERN = /^\d{1,3}(?:,\d{2,3})*,\d{3}(?:\.\d*)?$/;

function toAsciiDigits(text) {
  return text.replace(/[०-९]/g, (digit) => String(digit.charCodeAt(0) - DEVANAGARI_ZERO));
}

/**
 * Reads an amount typed by the user, for example "250", "1,250.5" or ".75".
 * Returns { ok: true, paise } or { ok: false, reason } where reason is one of
 * "empty", "invalid", "too-many-decimals" or "too-large".
 *
 * Commas are accepted only as thousands separators. "12,50" is rejected instead of being read
 * as 1250, because some keyboards type a comma for the decimal point.
 */
export function parseAmount(input) {
  let text = typeof input === 'string' ? toAsciiDigits(input).replace(/\s/g, '') : '';
  if (text === '') {
    return { ok: false, reason: 'empty' };
  }
  if (text.includes(',')) {
    if (!GROUPED_PATTERN.test(text)) {
      return { ok: false, reason: 'invalid' };
    }
    text = text.replace(/,/g, '');
  }

  const match = PLAIN_PATTERN.exec(text);
  if (!match) {
    return { ok: false, reason: 'invalid' };
  }

  const rupeeDigits = match[1].replace(/^0+(?=\d)/, '');
  const paiseDigits = match[2] ?? '';
  if (rupeeDigits === '' && paiseDigits === '') {
    return { ok: false, reason: 'invalid' };
  }
  if (paiseDigits.length > 2) {
    return { ok: false, reason: 'too-many-decimals' };
  }
  if (rupeeDigits.length > MAX_RUPEE_DIGITS) {
    return { ok: false, reason: 'too-large' };
  }

  const paise = Number(rupeeDigits || '0') * PAISE_PER_RUPEE + Number(paiseDigits.padEnd(2, '0'));
  return { ok: true, paise };
}

/** Groups the digits of a whole number the Indian way: "1234567" becomes "12,34,567". */
export function groupIndianDigits(digits) {
  if (digits.length <= 3) {
    return digits;
  }
  const lastThree = digits.slice(-3);
  const leading = digits.slice(0, -3).replace(/\B(?=(\d{2})+$)/g, ',');
  return `${leading},${lastThree}`;
}

function splitPaise(paise) {
  const absolute = Math.abs(paise);
  return {
    negative: paise < 0,
    rupees: Math.floor(absolute / PAISE_PER_RUPEE),
    remainder: absolute % PAISE_PER_RUPEE,
  };
}

/** A symbol made of letters ("Rs") is set apart from the digits; a sign such as ₹ is not. */
function symbolPrefix(symbol) {
  return /[A-Za-z]$/.test(symbol) ? `${symbol}${NO_BREAK_SPACE}` : symbol;
}

/**
 * Formats paise for display: 12345650 becomes "₹1,23,456.50" and 25000 becomes "₹250".
 * Paise are shown only when the amount has any, unless showPaise is "always".
 */
export function formatMoney(paise, { symbol = '₹', showPaise = 'auto' } = {}) {
  const { negative, rupees, remainder } = splitPaise(paise);
  const withPaise = showPaise === 'always' || remainder !== 0;
  const fraction = withPaise ? `.${String(remainder).padStart(2, '0')}` : '';
  const sign = negative ? MINUS_SIGN : '';
  return `${sign}${symbolPrefix(symbol)}${groupIndianDigits(String(rupees))}${fraction}`;
}

/** Formats an amount with the sign that its direction implies: "+₹500" or "−₹250". */
export function formatSignedMoney(paise, type, options) {
  const sign = type === 'income' ? '+' : MINUS_SIGN;
  return `${sign}${formatMoney(Math.abs(paise), options)}`;
}

const COMPACT_UNITS = [
  { paise: 10_000_000 * PAISE_PER_RUPEE, suffix: 'Cr' },
  { paise: 100_000 * PAISE_PER_RUPEE, suffix: 'L' },
  { paise: 1_000 * PAISE_PER_RUPEE, suffix: 'K' },
];

/**
 * Short form for chart axes, rounded to one decimal of the unit:
 * "₹850", "₹12K", "₹1.5L" (lakh) or "₹2Cr" (crore).
 */
export function formatCompactMoney(paise, { symbol = '₹' } = {}) {
  const absolute = Math.abs(paise);
  const sign = paise < 0 ? MINUS_SIGN : '';
  const tenthsOf = (unit) => Math.round((absolute * 10) / unit.paise);
  const unit = COMPACT_UNITS.find((candidate) => tenthsOf(candidate) >= 10);
  if (!unit) {
    const rupees = Math.round(absolute / PAISE_PER_RUPEE);
    return `${sign}${symbolPrefix(symbol)}${rupees}`;
  }
  const tenths = tenthsOf(unit);
  const decimal = tenths % 10 === 0 ? '' : `.${tenths % 10}`;
  return `${sign}${symbolPrefix(symbol)}${Math.floor(tenths / 10)}${decimal}${unit.suffix}`;
}

/** Plain decimal text with two places and no symbol or grouping, for CSV: "1234.50". */
export function paiseToDecimalString(paise) {
  const { negative, rupees, remainder } = splitPaise(paise);
  return `${negative ? '-' : ''}${rupees}.${String(remainder).padStart(2, '0')}`;
}

/** Text for an amount field when editing: 123450 becomes "1234.50" and 8000 becomes "80". */
export function paiseToInputText(paise) {
  const { rupees, remainder } = splitPaise(paise);
  return remainder === 0 ? String(rupees) : `${rupees}.${String(remainder).padStart(2, '0')}`;
}

export function sumPaise(amounts) {
  return amounts.reduce((total, amount) => total + amount, 0);
}

/** Whole-number percentage of part in whole; 0 when there is nothing to divide by. */
export function percentOf(part, whole) {
  if (whole <= 0) {
    return 0;
  }
  return Math.round((part * 100) / whole);
}
