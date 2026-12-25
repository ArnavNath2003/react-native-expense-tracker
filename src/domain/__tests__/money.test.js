import {
  formatCompactMoney,
  formatMoney,
  formatSignedMoney,
  groupIndianDigits,
  MAX_AMOUNT_PAISE,
  paiseToDecimalString,
  paiseToInputText,
  parseAmount,
  percentOf,
  sumPaise,
} from '../money';

describe('parseAmount', () => {
  test.each([
    ['250', 25000],
    ['250.5', 25050],
    ['250.50', 25050],
    ['0.07', 7],
    ['.75', 75],
    ['12.', 1200],
    ['007', 700],
    [' 1 250 ', 125000],
    ['1,250', 125000],
    ['1,23,456.50', 12345650],
    ['123,456', 12345600],
    ['२५०.५०', 25050],
  ])('reads %p as %i paise', (text, paise) => {
    expect(parseAmount(text)).toEqual({ ok: true, paise });
  });

  test('keeps amounts exact where floating-point rupees would not be', () => {
    // 0.1 + 0.2 is 0.30000000000000004 as rupees, and 1.15 * 100 is 114.99999999999999.
    expect(parseAmount('0.1').paise + parseAmount('0.2').paise).toBe(30);
    expect(parseAmount('1.15').paise).toBe(115);
    expect(parseAmount('4.35').paise).toBe(435);
  });

  test.each(['', '   ', undefined, null])('reports %p as empty', (text) => {
    expect(parseAmount(text)).toEqual({ ok: false, reason: 'empty' });
  });

  test.each(['abc', '-5', '+5', '1.2.3', '.', '₹250', '1e3', '12,50', '1,2,3', ',250'])(
    'rejects %p as invalid',
    (text) => {
      expect(parseAmount(text)).toEqual({ ok: false, reason: 'invalid' });
    },
  );

  test('rejects more than two decimal places instead of rounding', () => {
    expect(parseAmount('10.999')).toEqual({ ok: false, reason: 'too-many-decimals' });
  });

  test('accepts the largest amount and rejects anything longer', () => {
    expect(parseAmount('999999999.99')).toEqual({ ok: true, paise: MAX_AMOUNT_PAISE });
    expect(parseAmount('1000000000')).toEqual({ ok: false, reason: 'too-large' });
    expect(parseAmount('99999999999999999999')).toEqual({ ok: false, reason: 'too-large' });
  });
});

describe('groupIndianDigits', () => {
  test.each([
    ['0', '0'],
    ['999', '999'],
    ['1000', '1,000'],
    ['12345', '12,345'],
    ['123456', '1,23,456'],
    ['1234567', '12,34,567'],
    ['123456789', '12,34,56,789'],
  ])('groups %s as %s', (digits, grouped) => {
    expect(groupIndianDigits(digits)).toBe(grouped);
  });
});

describe('formatMoney', () => {
  test('uses the rupee sign and Indian grouping by default', () => {
    expect(formatMoney(12345650)).toBe('₹1,23,456.50');
    expect(formatMoney(100000000)).toBe('₹10,00,000');
  });

  test('shows paise only when there are any, unless asked to', () => {
    expect(formatMoney(25000)).toBe('₹250');
    expect(formatMoney(25005)).toBe('₹250.05');
    expect(formatMoney(25000, { showPaise: 'always' })).toBe('₹250.00');
    expect(formatMoney(0)).toBe('₹0');
    expect(formatMoney(5)).toBe('₹0.05');
  });

  test('puts a minus sign before the symbol for negative amounts', () => {
    expect(formatMoney(-150050)).toBe('\u2212₹1,500.50');
  });

  test('accepts another symbol and separates one made of letters', () => {
    expect(formatMoney(12345600, { symbol: '$' })).toBe('$1,23,456');
    expect(formatMoney(12345600, { symbol: 'Rs' })).toBe('Rs\u00a01,23,456');
  });
});

describe('formatSignedMoney', () => {
  test('marks income with a plus and expenses with a minus', () => {
    expect(formatSignedMoney(50000, 'income')).toBe('+₹500');
    expect(formatSignedMoney(25050, 'expense')).toBe('\u2212₹250.50');
  });
});

describe('formatCompactMoney', () => {
  test.each([
    [0, '₹0'],
    [85000, '₹850'],
    [100000, '₹1K'],
    [150000, '₹1.5K'],
    [1200000, '₹12K'],
    [9996000, '₹1L'],
    [15000000, '₹1.5L'],
    [2000000000, '₹2Cr'],
  ])('shortens %i paise to %s', (paise, text) => {
    expect(formatCompactMoney(paise)).toBe(text);
  });
});

describe('plain text forms', () => {
  test('paiseToDecimalString always has two decimals and no grouping', () => {
    expect(paiseToDecimalString(12345650)).toBe('123456.50');
    expect(paiseToDecimalString(700)).toBe('7.00');
    expect(paiseToDecimalString(-5)).toBe('-0.05');
  });

  test('paiseToInputText can be parsed back to the same amount', () => {
    expect(paiseToInputText(8000)).toBe('80');
    expect(paiseToInputText(123450)).toBe('1234.50');
    for (const paise of [1, 99, 100, 12345, 99999999999]) {
      expect(parseAmount(paiseToInputText(paise))).toEqual({ ok: true, paise });
    }
  });
});

describe('arithmetic', () => {
  test('sumPaise adds whole paise', () => {
    expect(sumPaise([10, 20, 12345])).toBe(12375);
    expect(sumPaise([])).toBe(0);
  });

  test('percentOf rounds to a whole percentage and never divides by zero', () => {
    expect(percentOf(1, 3)).toBe(33);
    expect(percentOf(2, 3)).toBe(67);
    expect(percentOf(150, 100)).toBe(150);
    expect(percentOf(50, 0)).toBe(0);
  });
});
