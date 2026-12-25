/**
 * The fixed list of categories and payment modes.
 *
 * "color" names a slot of the chart palette in src/theme/themes.js and "icon" names a drawing
 * in src/components/CategoryIcon.js. A category keeps its colour everywhere it appears: in
 * lists, in the category grid and in the charts.
 */

export const EXPENSE = 'expense';
export const INCOME = 'income';

export const TRANSACTION_TYPES = [
  { id: EXPENSE, label: 'Expense' },
  { id: INCOME, label: 'Income' },
];

export const CATEGORIES = [
  { id: 'food', type: EXPENSE, label: 'Food', color: 'orange', icon: 'food' },
  { id: 'groceries', type: EXPENSE, label: 'Groceries', color: 'green', icon: 'groceries' },
  { id: 'transport', type: EXPENSE, label: 'Transport', color: 'blue', icon: 'transport' },
  { id: 'shopping', type: EXPENSE, label: 'Shopping', color: 'magenta', icon: 'shopping' },
  { id: 'bills', type: EXPENSE, label: 'Bills', color: 'yellow', icon: 'bills' },
  { id: 'rent', type: EXPENSE, label: 'Rent', color: 'violet', icon: 'rent' },
  { id: 'health', type: EXPENSE, label: 'Health', color: 'red', icon: 'health' },
  {
    id: 'entertainment',
    type: EXPENSE,
    label: 'Entertainment',
    color: 'aqua',
    icon: 'entertainment',
  },
  { id: 'other-expense', type: EXPENSE, label: 'Other', color: 'gray', icon: 'other' },
  { id: 'salary', type: INCOME, label: 'Salary', color: 'green', icon: 'salary' },
  { id: 'freelance', type: INCOME, label: 'Freelance', color: 'blue', icon: 'freelance' },
  { id: 'interest', type: INCOME, label: 'Interest', color: 'yellow', icon: 'interest' },
  { id: 'gift', type: INCOME, label: 'Gift', color: 'magenta', icon: 'gift' },
  { id: 'refund', type: INCOME, label: 'Refund', color: 'aqua', icon: 'refund' },
  { id: 'other-income', type: INCOME, label: 'Other', color: 'gray', icon: 'other' },
];

const CATEGORY_BY_ID = new Map(CATEGORIES.map((category) => [category.id, category]));
const UNKNOWN_CATEGORY = {
  id: 'unknown',
  type: EXPENSE,
  label: 'Other',
  color: 'gray',
  icon: 'other',
};

/** Looks a category up by id. An id the app does not know is shown as "Other". */
export function getCategory(categoryId) {
  return CATEGORY_BY_ID.get(categoryId) ?? UNKNOWN_CATEGORY;
}

export function categoriesOfType(type) {
  return CATEGORIES.filter((category) => category.type === type);
}

export function isCategoryOfType(categoryId, type) {
  return CATEGORY_BY_ID.get(categoryId)?.type === type;
}

/**
 * A payment mode is only a label on the user's own record. The app never asks for card, UPI or
 * bank details and nothing is sent anywhere.
 */
export const PAYMENT_MODES = [
  { id: 'cash', label: 'Cash' },
  { id: 'upi', label: 'UPI' },
  { id: 'card', label: 'Card' },
  { id: 'bank', label: 'Bank transfer' },
];

export const DEFAULT_PAYMENT_MODE = 'upi';

const PAYMENT_MODE_BY_ID = new Map(PAYMENT_MODES.map((mode) => [mode.id, mode]));

export function isPaymentMode(modeId) {
  return PAYMENT_MODE_BY_ID.has(modeId);
}

export function getPaymentModeLabel(modeId) {
  return PAYMENT_MODE_BY_ID.get(modeId)?.label ?? 'Other';
}
