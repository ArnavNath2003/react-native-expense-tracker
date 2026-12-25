import { validateAmount, validateTransactionDraft } from '../validation';

const validDraft = {
  type: 'expense',
  amountText: '250.50',
  categoryId: 'food',
  date: '2026-12-24',
  paymentMode: 'upi',
  note: '  Lunch  ',
};
const check = (changes) =>
  validateTransactionDraft({ ...validDraft, ...changes }, { latestDate: '2026-12-24' });

describe('validateAmount', () => {
  test('returns whole paise for valid text', () => {
    expect(validateAmount('1,250.5')).toEqual({ paise: 125050, error: null });
  });

  test.each([
    ['', 'Enter an amount.'],
    ['abc', 'Enter a valid amount, for example 250 or 250.50.'],
    ['12,50', 'Enter a valid amount, for example 250 or 250.50.'],
    ['1.234', 'Use at most two digits after the decimal point.'],
    ['0', 'Enter an amount greater than zero.'],
    ['0.00', 'Enter an amount greater than zero.'],
    ['12345678901', 'Enter an amount up to ₹99,99,99,999.99.'],
  ])('explains what is wrong with %p', (text, error) => {
    expect(validateAmount(text)).toEqual({ paise: null, error });
  });
});

describe('validateTransactionDraft', () => {
  test('accepts a complete draft and returns cleaned values', () => {
    expect(check({})).toEqual({
      isValid: true,
      errors: {},
      values: {
        type: 'expense',
        amountPaise: 25050,
        categoryId: 'food',
        date: '2026-12-24',
        paymentMode: 'upi',
        note: 'Lunch',
      },
    });
  });

  test('reports every failing field at once', () => {
    const result = check({ amountText: '', categoryId: null, date: '2026-12-25' });
    expect(result.isValid).toBe(false);
    expect(result.values).toBeNull();
    expect(result.errors).toEqual({
      amount: 'Enter an amount.',
      category: 'Choose a category.',
      date: 'The date cannot be in the future.',
    });
  });

  test('the category has to belong to the chosen type', () => {
    expect(check({ type: 'income', categoryId: 'food' }).errors.category).toBe(
      'Choose a category.',
    );
    expect(check({ type: 'income', categoryId: 'salary' }).isValid).toBe(true);
  });

  test('today is allowed, tomorrow is not, and a broken date is caught', () => {
    expect(check({ date: '2026-12-24' }).isValid).toBe(true);
    expect(check({ date: '2026-12-25' }).errors.date).toBe('The date cannot be in the future.');
    expect(check({ date: '2026-02-30' }).errors.date).toBe('Choose a date.');
  });

  test('an unknown payment mode falls back to the default and a long note is cut', () => {
    const result = check({ paymentMode: 'cheque', note: 'x'.repeat(200) });
    expect(result.values.paymentMode).toBe('upi');
    expect(result.values.note).toHaveLength(80);
  });
});
