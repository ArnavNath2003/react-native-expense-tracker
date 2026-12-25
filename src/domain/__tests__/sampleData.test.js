import { isCurrentData } from '../../state/migrations';
import { selectBudgetProgress, selectMonthTotals } from '../../state/selectors';
import { isCategoryOfType, isPaymentMode } from '../categories';
import { DEFAULT_SETTINGS } from '../settings';
import { buildSampleData } from '../sampleData';

const today = '2026-12-24';
const sample = buildSampleData(today);

describe('buildSampleData', () => {
  test('marks every transaction and every budget as sample data', () => {
    expect(sample.transactions.length).toBeGreaterThan(100);
    expect(sample.transactions.every((transaction) => transaction.isSample === true)).toBe(true);
    expect(Object.values(sample.budgets).every((budget) => budget.isSample === true)).toBe(true);
  });

  test('produces data the app accepts as valid stored data', () => {
    expect(isCurrentData({ ...sample, settings: DEFAULT_SETTINGS })).toBe(true);
    for (const transaction of sample.transactions) {
      expect(isCategoryOfType(transaction.categoryId, transaction.type)).toBe(true);
      expect(isPaymentMode(transaction.paymentMode)).toBe(true);
    }
  });

  test('covers the current month up to today and the two months before, never the future', () => {
    const dates = sample.transactions.map((transaction) => transaction.date).sort();
    expect(dates[0]).toBe('2026-10-01');
    expect(dates[dates.length - 1]).toBe('2026-12-23');
    expect(dates.every((date) => date <= today)).toBe(true);
  });

  test('gives every transaction its own id', () => {
    const ids = new Set(sample.transactions.map((transaction) => transaction.id));
    expect(ids.size).toBe(sample.transactions.length);
  });

  test('is the same every time for the same day', () => {
    expect(buildSampleData(today)).toEqual(sample);
  });

  test('works on the first day of a year', () => {
    const newYear = buildSampleData('2027-01-01');
    const dates = newYear.transactions.map((transaction) => transaction.date).sort();
    expect(dates[0]).toBe('2026-11-01');
    expect(dates[dates.length - 1]).toBe('2027-01-01');
  });

  test('shows a budget that is over its limit and income above spending', () => {
    const progress = selectBudgetProgress(sample.transactions, sample.budgets, '2026-12');
    expect(progress.find((budget) => budget.categoryId === 'shopping').status).toBe('over');
    const totals = selectMonthTotals(sample.transactions, '2026-12');
    expect(totals.incomePaise).toBeGreaterThan(totals.expensePaise);
  });
});
