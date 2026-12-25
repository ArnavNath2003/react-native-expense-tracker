import { CATEGORIES, getCategory, getPaymentModeLabel, INCOME } from './categories';
import { paiseToDecimalString } from './money';

const COLUMNS = ['Date', 'Type', 'Category', 'Amount', 'Payment mode', 'Note', 'Sample data'];
const LINE_BREAK = '\r\n';
const BUDGET_TYPE = 'Monthly budget';
const CATEGORY_ORDER = new Map(CATEGORIES.map((category, index) => [category.id, index]));

/**
 * Makes one value safe for a CSV cell.
 *
 * Spreadsheet programs run a cell that starts with = + - or @ as a formula, so such text gets a
 * leading apostrophe. Cells holding a comma, a quote or a line break are wrapped in quotes.
 */
export function escapeCsvCell(value) {
  let text = String(value);
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function byDateThenCreation(a, b) {
  if (a.date !== b.date) {
    return a.date < b.date ? -1 : 1;
  }
  return a.createdAt - b.createdAt;
}

const yesOrNo = (flag) => (flag ? 'Yes' : 'No');

function transactionRow(transaction) {
  return [
    transaction.date,
    transaction.type === INCOME ? 'Income' : 'Expense',
    getCategory(transaction.categoryId).label,
    paiseToDecimalString(transaction.amountPaise),
    getPaymentModeLabel(transaction.paymentMode),
    transaction.note,
    yesOrNo(transaction.isSample),
  ];
}

/** A budget has no date, payment mode or note: those cells stay empty. */
function budgetRow([categoryId, budget]) {
  return [
    '',
    BUDGET_TYPE,
    getCategory(categoryId).label,
    paiseToDecimalString(budget.limitPaise),
    '',
    '',
    yesOrNo(budget.isSample),
  ];
}

function byCategoryOrder([a], [b]) {
  const order = (categoryId) => CATEGORY_ORDER.get(categoryId) ?? CATEGORIES.length;
  return order(a) - order(b);
}

/**
 * Everything the user has saved, as CSV text with a header row: every transaction, oldest
 * first, then one "Monthly budget" row per budget in the order of the category list. Amounts are
 * plain decimals. The display settings (symbol, theme) are preferences, not data, and are left out.
 */
export function dataToCsv({ transactions, budgets = {} }) {
  const rows = [
    ...[...transactions].sort(byDateThenCreation).map(transactionRow),
    ...Object.entries(budgets).sort(byCategoryOrder).map(budgetRow),
  ];
  return [COLUMNS, ...rows].map((row) => row.map(escapeCsvCell).join(',') + LINE_BREAK).join('');
}

export function csvFileName(today) {
  return `kharcha-data-${today}.csv`;
}
