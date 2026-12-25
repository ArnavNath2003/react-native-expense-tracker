import {
  categoriesOfType,
  EXPENSE,
  getCategory,
  getPaymentModeLabel,
  INCOME,
} from '../domain/categories';
import {
  addMonths,
  daysOfMonth,
  isDateInRange,
  makeDateKey,
  monthKeyOf,
  monthRange,
  parseDateKey,
  parseMonthKey,
} from '../domain/dates';
import { paiseToDecimalString, percentOf, sumPaise } from '../domain/money';

/**
 * Selectors: pure functions that turn the stored transactions and budgets into the figures the
 * screens show. They take plain data and return plain data, so they are tested without React.
 */

const OTHER_EXPENSE = 'other-expense';

/** Newest day first; within a day, the entry added last comes first. */
function byNewestFirst(a, b) {
  if (a.date !== b.date) {
    return a.date < b.date ? 1 : -1;
  }
  return b.createdAt - a.createdAt;
}

function totalOf(transactions, type) {
  return sumPaise(
    transactions
      .filter((transaction) => transaction.type === type)
      .map((transaction) => transaction.amountPaise),
  );
}

function inRange(transactions, start, end) {
  return transactions.filter((transaction) => isDateInRange(transaction.date, start, end));
}

function totalsOf(transactions) {
  const expensePaise = totalOf(transactions, EXPENSE);
  const incomePaise = totalOf(transactions, INCOME);
  return { expensePaise, incomePaise, balancePaise: incomePaise - expensePaise };
}

export function selectSortedTransactions(transactions) {
  return [...transactions].sort(byNewestFirst);
}

export function selectRecentTransactions(transactions, limit) {
  return selectSortedTransactions(transactions).slice(0, limit);
}

export function selectTransactionById(transactions, id) {
  return transactions.find((transaction) => transaction.id === id) ?? null;
}

export function selectHasSampleData(state) {
  return (
    state.transactions.some((transaction) => transaction.isSample) ||
    Object.values(state.budgets).some((budget) => budget.isSample)
  );
}

/** Spent, received and the difference for one month. */
export function selectMonthTotals(transactions, monthKey) {
  const { start, end } = monthRange(monthKey);
  return totalsOf(inRange(transactions, start, end));
}

/**
 * Expenses of one month per category, largest first.
 * Returns { totalPaise, rows: [{ categoryId, amountPaise, percent }] }.
 */
export function selectCategoryBreakdown(transactions, monthKey) {
  const { start, end } = monthRange(monthKey);
  const amounts = new Map();
  for (const transaction of inRange(transactions, start, end)) {
    if (transaction.type === EXPENSE) {
      const current = amounts.get(transaction.categoryId) ?? 0;
      amounts.set(transaction.categoryId, current + transaction.amountPaise);
    }
  }
  const totalPaise = sumPaise([...amounts.values()]);
  const rows = [...amounts.entries()]
    .map(([categoryId, amountPaise]) => ({
      categoryId,
      amountPaise,
      percent: percentOf(amountPaise, totalPaise),
    }))
    .sort((a, b) => b.amountPaise - a.amountPaise || a.categoryId.localeCompare(b.categoryId));
  return { totalPaise, rows };
}

/**
 * Limits a breakdown to what a chart can show clearly: the largest categories by name and one
 * grey "Other categories" row for the rest. A row with categoryId null is that combined row.
 * When everything fits, the rows are returned unchanged.
 */
export function selectTopCategories(breakdown, limit = 5) {
  if (breakdown.rows.length <= limit + 1) {
    return breakdown.rows;
  }
  const named = breakdown.rows.filter((row) => row.categoryId !== OTHER_EXPENSE).slice(0, limit);
  const rest = breakdown.rows.filter((row) => !named.includes(row));
  const restPaise = sumPaise(rest.map((row) => row.amountPaise));
  return [
    ...named,
    {
      categoryId: null,
      amountPaise: restPaise,
      percent: percentOf(restPaise, breakdown.totalPaise),
      categoryCount: rest.length,
    },
  ];
}

/** Expense total of every day of a month, in calendar order: [{ date, day, amountPaise }]. */
export function selectDailyExpenses(transactions, monthKey) {
  const totals = new Map();
  for (const transaction of transactions) {
    if (transaction.type === EXPENSE && monthKeyOf(transaction.date) === monthKey) {
      totals.set(transaction.date, (totals.get(transaction.date) ?? 0) + transaction.amountPaise);
    }
  }
  return daysOfMonth(monthKey).map((date) => ({
    date,
    day: parseDateKey(date).day,
    amountPaise: totals.get(date) ?? 0,
  }));
}

function compareAmounts(currentPaise, previousPaise) {
  const deltaPaise = currentPaise - previousPaise;
  return {
    currentPaise,
    previousPaise,
    deltaPaise,
    direction: deltaPaise > 0 ? 'up' : deltaPaise < 0 ? 'down' : 'same',
    percent: previousPaise > 0 ? percentOf(Math.abs(deltaPaise), previousPaise) : null,
  };
}

/**
 * Compares a month with the month before it.
 *
 * A month that is still running is compared like for like: when monthKey is the month of
 * "today", only the days up to today's day number are counted on both sides, and throughDay
 * says where both periods stop (25 means "the 1st to the 25th"). A finished month is compared
 * in full and throughDay is null.
 */
export function selectMonthComparison(transactions, monthKey, today) {
  const previousMonth = addMonths(monthKey, -1);
  const current = monthRange(monthKey);
  const previous = monthRange(previousMonth);
  const isRunningMonth = monthKeyOf(today) === monthKey;
  let throughDay = null;

  if (isRunningMonth) {
    throughDay = parseDateKey(today).day;
    current.end = today;
    const { year, month } = parseMonthKey(previousMonth);
    const lastComparedDay = Math.min(throughDay, parseDateKey(previous.end).day);
    previous.end = makeDateKey(year, month, lastComparedDay);
  }

  const currentTotals = totalsOf(inRange(transactions, current.start, current.end));
  const previousTotals = totalsOf(inRange(transactions, previous.start, previous.end));
  return {
    previousMonth,
    throughDay,
    expense: compareAmounts(currentTotals.expensePaise, previousTotals.expensePaise),
    income: compareAmounts(currentTotals.incomePaise, previousTotals.incomePaise),
  };
}

/**
 * Progress of every budget for one month, in the order of the category list.
 * status is "over" above the limit, "near" from 80 % of it, otherwise "ok".
 */
export function selectBudgetProgress(transactions, budgets, monthKey) {
  const spentByCategory = new Map(
    selectCategoryBreakdown(transactions, monthKey).rows.map((row) => [
      row.categoryId,
      row.amountPaise,
    ]),
  );
  return categoriesOfType(EXPENSE)
    .filter((category) => budgets[category.id])
    .map((category) => {
      const { limitPaise, isSample } = budgets[category.id];
      const spentPaise = spentByCategory.get(category.id) ?? 0;
      let status = 'ok';
      if (spentPaise > limitPaise) {
        status = 'over';
      } else if (spentPaise * 5 >= limitPaise * 4) {
        status = 'near';
      }
      return {
        categoryId: category.id,
        limitPaise,
        spentPaise,
        remainingPaise: limitPaise - spentPaise,
        percent: percentOf(spentPaise, limitPaise),
        status,
        isSample: Boolean(isSample),
      };
    });
}

/** Totals over all budgets of a month, for the summary on Home and on the Budgets screen. */
export function selectBudgetSummary(progress) {
  const limitPaise = sumPaise(progress.map((budget) => budget.limitPaise));
  const spentPaise = sumPaise(progress.map((budget) => budget.spentPaise));
  return {
    count: progress.length,
    limitPaise,
    spentPaise,
    remainingPaise: limitPaise - spentPaise,
    percent: percentOf(spentPaise, limitPaise),
    overCount: progress.filter((budget) => budget.status === 'over').length,
    nearCount: progress.filter((budget) => budget.status === 'near').length,
  };
}

export const NO_FILTERS = {
  query: '',
  type: 'all',
  categoryIds: [],
  from: null,
  to: null,
};

/** How many of the filters (search text aside) differ from "show everything". */
export function countActiveFilters(filters) {
  return (
    (filters.type !== 'all' ? 1 : 0) +
    (filters.categoryIds.length > 0 ? 1 : 0) +
    (filters.from || filters.to ? 1 : 0)
  );
}

function searchableText(transaction) {
  return [
    transaction.note,
    getCategory(transaction.categoryId).label,
    getPaymentModeLabel(transaction.paymentMode),
    paiseToDecimalString(transaction.amountPaise),
  ]
    .join(' ')
    .toLowerCase();
}

/**
 * Applies the search text and the filters of the Transactions screen.
 * The search looks at the note, the category, the payment mode and the amount.
 */
export function filterTransactions(transactions, filters) {
  const query = filters.query.trim().toLowerCase().replace(/,/g, '');
  return transactions.filter((transaction) => {
    if (filters.type !== 'all' && transaction.type !== filters.type) {
      return false;
    }
    if (filters.categoryIds.length > 0 && !filters.categoryIds.includes(transaction.categoryId)) {
      return false;
    }
    if (!isDateInRange(transaction.date, filters.from, filters.to)) {
      return false;
    }
    return query === '' || searchableText(transaction).includes(query);
  });
}

/**
 * Groups transactions into one section per day for a SectionList, newest day first.
 * Each section: { date, expensePaise, incomePaise, data: [transaction] }.
 */
export function groupTransactionsByDay(transactions) {
  const sections = [];
  for (const transaction of selectSortedTransactions(transactions)) {
    let section = sections[sections.length - 1];
    if (!section || section.date !== transaction.date) {
      section = { date: transaction.date, expensePaise: 0, incomePaise: 0, data: [] };
      sections.push(section);
    }
    section.data.push(transaction);
    if (transaction.type === EXPENSE) {
      section.expensePaise += transaction.amountPaise;
    } else {
      section.incomePaise += transaction.amountPaise;
    }
  }
  return sections;
}
