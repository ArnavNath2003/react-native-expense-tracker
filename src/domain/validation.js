import {
  DEFAULT_PAYMENT_MODE,
  EXPENSE,
  INCOME,
  isCategoryOfType,
  isPaymentMode,
} from './categories';
import { isValidDateKey } from './dates';
import { formatMoney, MAX_AMOUNT_PAISE, parseAmount } from './money';

export const NOTE_MAX_LENGTH = 80;

const AMOUNT_MESSAGES = {
  empty: 'Enter an amount.',
  invalid: 'Enter a valid amount, for example 250 or 250.50.',
  'too-many-decimals': 'Use at most two digits after the decimal point.',
  'too-large': `Enter an amount up to ${formatMoney(MAX_AMOUNT_PAISE)}.`,
  zero: 'Enter an amount greater than zero.',
};

/**
 * Checks the text of an amount field.
 * Returns { paise, error }: paise is a whole number when the text is valid, otherwise null.
 */
export function validateAmount(text) {
  const parsed = parseAmount(text);
  if (!parsed.ok) {
    return { paise: null, error: AMOUNT_MESSAGES[parsed.reason] };
  }
  if (parsed.paise === 0) {
    return { paise: null, error: AMOUNT_MESSAGES.zero };
  }
  return { paise: parsed.paise, error: null };
}

/**
 * Checks the fields of the add / edit form.
 *
 * draft:   { type, amountText, categoryId, date, paymentMode, note }
 * latestDate: the last day a transaction may be dated (today, in the form).
 *
 * Returns { isValid, errors, values }. errors has a message per failing field (amount, category,
 * date). values holds the cleaned transaction fields and is present only when the draft is valid.
 */
export function validateTransactionDraft(draft, { latestDate }) {
  const errors = {};

  const amount = validateAmount(draft.amountText);
  if (amount.error) {
    errors.amount = amount.error;
  }

  const type = draft.type === INCOME ? INCOME : EXPENSE;
  if (!isCategoryOfType(draft.categoryId, type)) {
    errors.category = 'Choose a category.';
  }

  if (!isValidDateKey(draft.date)) {
    errors.date = 'Choose a date.';
  } else if (draft.date > latestDate) {
    errors.date = 'The date cannot be in the future.';
  }

  if (Object.keys(errors).length > 0) {
    return { isValid: false, errors, values: null };
  }

  return {
    isValid: true,
    errors,
    values: {
      type,
      amountPaise: amount.paise,
      categoryId: draft.categoryId,
      date: draft.date,
      paymentMode: isPaymentMode(draft.paymentMode) ? draft.paymentMode : DEFAULT_PAYMENT_MODE,
      note: (draft.note ?? '').trim().slice(0, NOTE_MAX_LENGTH),
    },
  };
}
