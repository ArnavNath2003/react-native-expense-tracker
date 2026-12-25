import { makeTransaction } from '../../testing/factories';
import {
  countActiveFilters,
  filterTransactions,
  groupTransactionsByDay,
  NO_FILTERS,
  selectBudgetProgress,
  selectBudgetSummary,
  selectCategoryBreakdown,
  selectDailyExpenses,
  selectHasSampleData,
  selectMonthComparison,
  selectMonthTotals,
  selectRecentTransactions,
  selectTopCategories,
  selectTransactionById,
} from '../selectors';

const expense = (date, categoryId, amountPaise, extra) =>
  makeTransaction({ type: 'expense', date, categoryId, amountPaise, ...extra });
const income = (date, categoryId, amountPaise, extra) =>
  makeTransaction({ type: 'income', date, categoryId, amountPaise, ...extra });

const transactions = [
  expense('2026-10-15', 'food', 30000),
  income('2026-11-01', 'salary', 5800000),
  expense('2026-11-03', 'rent', 1650000),
  expense('2026-11-20', 'food', 100000),
  expense('2026-11-28', 'food', 50000),
  income('2026-12-01', 'salary', 5800000, { note: 'Monthly salary', paymentMode: 'bank' }),
  expense('2026-12-02', 'rent', 1650000, { note: 'Flat rent', paymentMode: 'bank' }),
  expense('2026-12-05', 'food', 25050, { note: 'Lunch thali', createdAt: 100 }),
  expense('2026-12-05', 'food', 12000, { note: 'Chai', paymentMode: 'cash', createdAt: 200 }),
  expense('2026-12-10', 'transport', 8500, { note: 'Auto to office', paymentMode: 'cash' }),
  expense('2026-12-24', 'shopping', 465000, { note: 'Winter jacket', paymentMode: 'card' }),
  income('2026-12-24', 'refund', 64900, { note: 'Order refund' }),
];

describe('month totals', () => {
  test('adds up expenses and income of the month only', () => {
    expect(selectMonthTotals(transactions, '2026-12')).toEqual({
      expensePaise: 2160550,
      incomePaise: 5864900,
      balancePaise: 3704350,
    });
  });

  test('a month without entries is all zeros', () => {
    expect(selectMonthTotals(transactions, '2026-09')).toEqual({
      expensePaise: 0,
      incomePaise: 0,
      balancePaise: 0,
    });
  });

  test('the balance goes negative when more was spent than received', () => {
    expect(selectMonthTotals(transactions, '2026-10').balancePaise).toBe(-30000);
  });
});

describe('category breakdown', () => {
  test('sums expenses per category, largest first, with shares of the total', () => {
    expect(selectCategoryBreakdown(transactions, '2026-12')).toEqual({
      totalPaise: 2160550,
      rows: [
        { categoryId: 'rent', amountPaise: 1650000, percent: 76 },
        { categoryId: 'shopping', amountPaise: 465000, percent: 22 },
        { categoryId: 'food', amountPaise: 37050, percent: 2 },
        { categoryId: 'transport', amountPaise: 8500, percent: 0 },
      ],
    });
  });

  test('leaves income out and is empty for a month without spending', () => {
    expect(selectCategoryBreakdown([income('2026-12-01', 'salary', 100)], '2026-12')).toEqual({
      totalPaise: 0,
      rows: [],
    });
  });
});

describe('top categories', () => {
  const spendIn = (categoryIds) =>
    selectCategoryBreakdown(
      categoryIds.map((categoryId, index) =>
        expense('2026-12-01', categoryId, (10 - index) * 1000),
      ),
      '2026-12',
    );

  test('returns the rows unchanged when they fit', () => {
    const breakdown = spendIn(['rent', 'food', 'other-expense', 'bills', 'health', 'transport']);
    expect(selectTopCategories(breakdown)).toBe(breakdown.rows);
  });

  test('keeps the five largest named categories and folds the rest into one row', () => {
    const breakdown = spendIn([
      'rent',
      'other-expense',
      'food',
      'bills',
      'health',
      'transport',
      'shopping',
      'groceries',
    ]);
    const rows = selectTopCategories(breakdown);
    expect(rows.map((row) => row.categoryId)).toEqual([
      'rent',
      'food',
      'bills',
      'health',
      'transport',
      null,
    ]);
    // "Other" (9000), shopping (4000) and groceries (3000) are combined.
    expect(rows[5]).toEqual({
      categoryId: null,
      amountPaise: 16000,
      percent: 31,
      categoryCount: 3,
    });
    expect(rows.reduce((total, row) => total + row.amountPaise, 0)).toBe(breakdown.totalPaise);
  });
});

describe('daily expenses', () => {
  const daily = selectDailyExpenses(transactions, '2026-12');

  test('has one entry per day of the month, in order', () => {
    expect(daily).toHaveLength(31);
    expect(daily[0]).toEqual({ date: '2026-12-01', day: 1, amountPaise: 0 });
    expect(daily[30].date).toBe('2026-12-31');
  });

  test('adds up the expenses of each day and ignores income', () => {
    expect(daily[4].amountPaise).toBe(37050);
    expect(daily[23].amountPaise).toBe(465000);
    expect(daily.reduce((total, entry) => total + entry.amountPaise, 0)).toBe(2160550);
  });

  test('February has 28 or 29 entries', () => {
    expect(selectDailyExpenses([], '2026-02')).toHaveLength(28);
    expect(selectDailyExpenses([], '2024-02')).toHaveLength(29);
  });
});

describe('comparison with the previous month', () => {
  test('a running month is compared with the same days of the month before', () => {
    const comparison = selectMonthComparison(transactions, '2026-12', '2026-12-24');
    expect(comparison.previousMonth).toBe('2026-11');
    expect(comparison.throughDay).toBe(24);
    // The ₹500 spent on 28 November is outside "1 to 24 November".
    expect(comparison.expense).toEqual({
      currentPaise: 2160550,
      previousPaise: 1750000,
      deltaPaise: 410550,
      direction: 'up',
      percent: 23,
    });
    expect(comparison.income).toEqual({
      currentPaise: 5864900,
      previousPaise: 5800000,
      deltaPaise: 64900,
      direction: 'up',
      percent: 1,
    });
  });

  test('a finished month is compared in full', () => {
    const comparison = selectMonthComparison(transactions, '2026-11', '2026-12-24');
    expect(comparison.throughDay).toBeNull();
    expect(comparison.expense).toMatchObject({
      currentPaise: 1800000,
      previousPaise: 30000,
      direction: 'up',
      percent: 5900,
    });
    expect(comparison.income).toMatchObject({ previousPaise: 0, percent: null });
  });

  test('reports less spending as "down" and equal spending as "same"', () => {
    const lessNow = [expense('2026-04-10', 'food', 1000), expense('2026-05-10', 'food', 400)];
    expect(selectMonthComparison(lessNow, '2026-05', '2026-06-15').expense).toMatchObject({
      deltaPaise: -600,
      direction: 'down',
      percent: 60,
    });
    const equal = [expense('2026-04-10', 'food', 500), expense('2026-05-10', 'food', 500)];
    expect(selectMonthComparison(equal, '2026-05', '2026-06-15').expense).toMatchObject({
      deltaPaise: 0,
      direction: 'same',
      percent: 0,
    });
  });

  test('on the 31st, a shorter previous month is counted to its last day', () => {
    const list = [expense('2026-02-28', 'food', 700), expense('2026-03-31', 'food', 900)];
    const comparison = selectMonthComparison(list, '2026-03', '2026-03-31');
    expect(comparison.throughDay).toBe(31);
    expect(comparison.expense).toMatchObject({ currentPaise: 900, previousPaise: 700 });
  });

  test('the first month of a year looks back at December', () => {
    expect(selectMonthComparison([], '2027-01', '2027-01-05').previousMonth).toBe('2026-12');
  });
});

describe('budgets', () => {
  const budgets = {
    shopping: { limitPaise: 400000 },
    food: { limitPaise: 100000 },
    transport: { limitPaise: 10000 },
    rent: { limitPaise: 1650000, isSample: true },
  };
  const progress = selectBudgetProgress(transactions, budgets, '2026-12');

  test('lists budgets in category order with spending, remainder and status', () => {
    expect(progress).toEqual([
      {
        categoryId: 'food',
        limitPaise: 100000,
        spentPaise: 37050,
        remainingPaise: 62950,
        percent: 37,
        status: 'ok',
        isSample: false,
      },
      {
        categoryId: 'transport',
        limitPaise: 10000,
        spentPaise: 8500,
        remainingPaise: 1500,
        percent: 85,
        status: 'near',
        isSample: false,
      },
      {
        categoryId: 'shopping',
        limitPaise: 400000,
        spentPaise: 465000,
        remainingPaise: -65000,
        percent: 116,
        status: 'over',
        isSample: false,
      },
      {
        categoryId: 'rent',
        limitPaise: 1650000,
        spentPaise: 1650000,
        remainingPaise: 0,
        percent: 100,
        status: 'near',
        isSample: true,
      },
    ]);
  });

  test('"near" starts at exactly 80 % and "over" only above the limit', () => {
    const statusFor = (spentPaise) =>
      selectBudgetProgress(
        [expense('2026-12-01', 'food', spentPaise)],
        { food: { limitPaise: 1000 } },
        '2026-12',
      )[0].status;
    expect(statusFor(799)).toBe('ok');
    expect(statusFor(800)).toBe('near');
    expect(statusFor(1000)).toBe('near');
    expect(statusFor(1001)).toBe('over');
  });

  test('a budget counts only the spending of the chosen month', () => {
    const november = selectBudgetProgress(
      transactions,
      { food: { limitPaise: 100000 } },
      '2026-11',
    );
    expect(november[0].spentPaise).toBe(150000);
  });

  test('the summary totals all budgets and counts the warnings', () => {
    expect(selectBudgetSummary(progress)).toEqual({
      count: 4,
      limitPaise: 2160000,
      spentPaise: 2160550,
      remainingPaise: -550,
      percent: 100,
      overCount: 1,
      nearCount: 2,
    });
  });

  test('without budgets the summary is empty', () => {
    expect(selectBudgetSummary(selectBudgetProgress(transactions, {}, '2026-12'))).toMatchObject({
      count: 0,
      limitPaise: 0,
      percent: 0,
    });
  });
});

describe('lists', () => {
  test('recent transactions are the newest by date, then by creation time', () => {
    const recent = selectRecentTransactions(transactions, 4);
    expect(recent.map((transaction) => transaction.note)).toEqual([
      'Order refund',
      'Winter jacket',
      'Auto to office',
      'Chai',
    ]);
  });

  test('grouping by day gives one section per day with its totals', () => {
    const sections = groupTransactionsByDay(transactions.filter((t) => t.date >= '2026-12-05'));
    expect(sections.map((section) => section.date)).toEqual([
      '2026-12-24',
      '2026-12-10',
      '2026-12-05',
    ]);
    expect(sections[0]).toMatchObject({ expensePaise: 465000, incomePaise: 64900 });
    expect(sections[2]).toMatchObject({ expensePaise: 37050, incomePaise: 0 });
    expect(sections[2].data.map((transaction) => transaction.note)).toEqual([
      'Chai',
      'Lunch thali',
    ]);
  });

  test('grouping nothing gives no sections', () => {
    expect(groupTransactionsByDay([])).toEqual([]);
  });

  test('selectTransactionById finds one transaction or returns null', () => {
    expect(selectTransactionById(transactions, transactions[3].id)).toBe(transactions[3]);
    expect(selectTransactionById(transactions, 'missing')).toBeNull();
  });

  test('selectHasSampleData looks at transactions and budgets', () => {
    expect(selectHasSampleData({ transactions, budgets: {} })).toBe(false);
    expect(
      selectHasSampleData({ transactions: [makeTransaction({ isSample: true })], budgets: {} }),
    ).toBe(true);
    expect(
      selectHasSampleData({
        transactions: [],
        budgets: { food: { limitPaise: 1, isSample: true } },
      }),
    ).toBe(true);
  });
});

describe('filters', () => {
  const notes = (filters) =>
    filterTransactions(transactions, { ...NO_FILTERS, ...filters }).map(
      (transaction) => transaction.note,
    );

  test('no filters keep everything', () => {
    expect(filterTransactions(transactions, NO_FILTERS)).toHaveLength(transactions.length);
  });

  test('filters by type', () => {
    expect(notes({ type: 'income', from: '2026-12-01' })).toEqual([
      'Monthly salary',
      'Order refund',
    ]);
  });

  test('filters by one or more categories', () => {
    expect(notes({ categoryIds: ['transport', 'shopping'] })).toEqual([
      'Auto to office',
      'Winter jacket',
    ]);
  });

  test('filters by a date range that includes both ends', () => {
    expect(notes({ from: '2026-12-05', to: '2026-12-10' })).toEqual([
      'Lunch thali',
      'Chai',
      'Auto to office',
    ]);
    expect(notes({ to: '2026-10-31' })).toHaveLength(1);
  });

  test('searches the note without caring about case', () => {
    expect(notes({ query: '  LUNCH ' })).toEqual(['Lunch thali']);
  });

  test('searches the category, the payment mode and the amount', () => {
    expect(notes({ query: 'transport' })).toEqual(['Auto to office']);
    expect(notes({ query: 'card' })).toEqual(['Winter jacket']);
    expect(notes({ query: '250.50' })).toEqual(['Lunch thali']);
    expect(notes({ query: '4,650' })).toEqual(['Winter jacket']);
  });

  test('combines search and filters', () => {
    expect(notes({ query: 'food', from: '2026-12-01', categoryIds: ['food'] })).toEqual([
      'Lunch thali',
      'Chai',
    ]);
    expect(notes({ query: 'nothing matches this' })).toEqual([]);
  });

  test('countActiveFilters counts type, categories and the date range once each', () => {
    expect(countActiveFilters(NO_FILTERS)).toBe(0);
    expect(countActiveFilters({ ...NO_FILTERS, query: 'chai' })).toBe(0);
    expect(
      countActiveFilters({
        ...NO_FILTERS,
        type: 'expense',
        categoryIds: ['food'],
        from: '2026-12-01',
      }),
    ).toBe(3);
    expect(countActiveFilters({ ...NO_FILTERS, from: '2026-12-01', to: '2026-12-31' })).toBe(1);
  });
});
