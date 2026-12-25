import { DEFAULT_SETTINGS } from '../domain/settings';
import { ActionType } from './actions';

/**
 * transactions, budgets and settings are saved on the device. The other fields only live for
 * the session and are never written to storage.
 *
 * isHydrated:   false until the saved data has been read; nothing is written before that
 * transactions: [{ id, type, amountPaise, categoryId, date, paymentMode, note, createdAt, isSample }]
 * budgets:      { [categoryId]: { limitPaise, isSample? } }
 * settings:     { currencySymbol, theme }
 * lastDeleted:  { transaction, index } | null, what "Undo" puts back
 * notice:       { type, ...details } | null, the message in the bar above the tabs
 */
export const initialState = {
  isHydrated: false,
  transactions: [],
  budgets: {},
  settings: DEFAULT_SETTINGS,
  lastDeleted: null,
  notice: null,
};

/** A new notice replaces the previous one and closes the chance to undo an earlier delete. */
function withNotice(state, notice) {
  return { ...state, notice, lastDeleted: null };
}

function withoutSampleBudgets(budgets) {
  return Object.fromEntries(Object.entries(budgets).filter(([, budget]) => !budget.isSample));
}

export function reducer(state, action) {
  switch (action.type) {
    case ActionType.HYDRATED: {
      const { transactions, budgets, settings } = action.data;
      return { ...initialState, isHydrated: true, transactions, budgets, settings };
    }

    case ActionType.TRANSACTION_ADDED:
      return withNotice(
        { ...state, transactions: [...state.transactions, action.transaction] },
        { type: 'transaction-added', transactionType: action.transaction.type },
      );

    case ActionType.TRANSACTION_UPDATED: {
      if (!state.transactions.some((transaction) => transaction.id === action.id)) {
        return state;
      }
      const transactions = state.transactions.map((transaction) =>
        transaction.id === action.id ? { ...transaction, ...action.values } : transaction,
      );
      return withNotice({ ...state, transactions }, { type: 'transaction-updated' });
    }

    case ActionType.TRANSACTION_DELETED: {
      const index = state.transactions.findIndex((transaction) => transaction.id === action.id);
      if (index === -1) {
        return state;
      }
      return {
        ...state,
        transactions: state.transactions.filter((transaction) => transaction.id !== action.id),
        lastDeleted: { transaction: state.transactions[index], index },
        notice: { type: 'transaction-deleted' },
      };
    }

    case ActionType.DELETE_UNDONE: {
      if (!state.lastDeleted) {
        return state;
      }
      const { transaction, index } = state.lastDeleted;
      const transactions = [...state.transactions];
      transactions.splice(Math.min(index, transactions.length), 0, transaction);
      return withNotice({ ...state, transactions }, { type: 'transaction-restored' });
    }

    case ActionType.BUDGET_SET:
      return withNotice(
        {
          ...state,
          budgets: { ...state.budgets, [action.categoryId]: { limitPaise: action.limitPaise } },
        },
        { type: 'budget-saved' },
      );

    case ActionType.BUDGET_REMOVED: {
      if (!(action.categoryId in state.budgets)) {
        return state;
      }
      const { [action.categoryId]: removed, ...budgets } = state.budgets;
      return withNotice({ ...state, budgets }, { type: 'budget-removed' });
    }

    case ActionType.SETTINGS_CHANGED:
      return { ...state, settings: { ...state.settings, ...action.changes } };

    case ActionType.SAMPLE_LOADED: {
      const ownTransactions = state.transactions.filter((transaction) => !transaction.isSample);
      return withNotice(
        {
          ...state,
          transactions: [...ownTransactions, ...action.sample.transactions],
          // A budget the user set themselves wins over the sample budget of the same category.
          budgets: { ...action.sample.budgets, ...withoutSampleBudgets(state.budgets) },
        },
        { type: 'sample-loaded' },
      );
    }

    case ActionType.SAMPLE_REMOVED:
      return withNotice(
        {
          ...state,
          transactions: state.transactions.filter((transaction) => !transaction.isSample),
          budgets: withoutSampleBudgets(state.budgets),
        },
        { type: 'sample-removed' },
      );

    case ActionType.DATA_ERASED:
      return withNotice({ ...state, transactions: [], budgets: {} }, { type: 'data-erased' });

    case ActionType.NOTICE_SHOWN:
      return withNotice(state, action.notice);

    case ActionType.NOTICE_DISMISSED:
      return state.notice || state.lastDeleted
        ? { ...state, notice: null, lastDeleted: null }
        : state;

    default:
      return state;
  }
}
