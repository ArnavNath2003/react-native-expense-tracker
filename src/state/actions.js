/**
 * Action creators. Anything that is not a pure function of its input (ids, the clock, today's
 * date) is decided here, so the reducer stays pure and easy to test.
 */

export const ActionType = {
  HYDRATED: 'store/hydrated',
  TRANSACTION_ADDED: 'transaction/added',
  TRANSACTION_UPDATED: 'transaction/updated',
  TRANSACTION_DELETED: 'transaction/deleted',
  DELETE_UNDONE: 'transaction/deleteUndone',
  BUDGET_SET: 'budget/set',
  BUDGET_REMOVED: 'budget/removed',
  SETTINGS_CHANGED: 'settings/changed',
  SAMPLE_LOADED: 'sample/loaded',
  SAMPLE_REMOVED: 'sample/removed',
  DATA_ERASED: 'data/erased',
  NOTICE_SHOWN: 'notice/shown',
  NOTICE_DISMISSED: 'notice/dismissed',
};

export function createTransactionId(now = Date.now(), random = Math.random()) {
  const suffix = Math.floor(random * 36 ** 6)
    .toString(36)
    .padStart(6, '0');
  return `txn-${now.toString(36)}-${suffix}`;
}

/** data: { transactions, budgets, settings } as read from storage. */
export const hydrate = (data) => ({ type: ActionType.HYDRATED, data });

/** values: the cleaned form fields returned by validateTransactionDraft(). */
export const addTransaction = (
  values,
  { id = createTransactionId(), createdAt = Date.now() } = {},
) => ({
  type: ActionType.TRANSACTION_ADDED,
  transaction: { ...values, id, createdAt, isSample: false },
});

export const updateTransaction = (id, values) => ({
  type: ActionType.TRANSACTION_UPDATED,
  id,
  values,
});

export const deleteTransaction = (id) => ({ type: ActionType.TRANSACTION_DELETED, id });

export const undoDelete = () => ({ type: ActionType.DELETE_UNDONE });

export const setBudget = (categoryId, limitPaise) => ({
  type: ActionType.BUDGET_SET,
  categoryId,
  limitPaise,
});

export const removeBudget = (categoryId) => ({ type: ActionType.BUDGET_REMOVED, categoryId });

export const changeSettings = (changes) => ({ type: ActionType.SETTINGS_CHANGED, changes });

/** sample: { transactions, budgets } from buildSampleData(today). */
export const loadSampleData = (sample) => ({ type: ActionType.SAMPLE_LOADED, sample });

export const removeSampleData = () => ({ type: ActionType.SAMPLE_REMOVED });

export const eraseAllData = () => ({ type: ActionType.DATA_ERASED });

/** notice: { type, ...details }, shown once in the bar above the tabs. */
export const showNotice = (notice) => ({ type: ActionType.NOTICE_SHOWN, notice });

export const dismissNotice = () => ({ type: ActionType.NOTICE_DISMISSED });
