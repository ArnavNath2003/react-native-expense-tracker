import { makeTransaction } from '../../testing/factories';
import {
  addTransaction,
  changeSettings,
  createTransactionId,
  deleteTransaction,
  dismissNotice,
  eraseAllData,
  hydrate,
  loadSampleData,
  removeBudget,
  removeSampleData,
  setBudget,
  showNotice,
  undoDelete,
  updateTransaction,
} from '../actions';
import { initialState, reducer } from '../reducer';

const formValues = {
  type: 'expense',
  amountPaise: 25050,
  categoryId: 'food',
  date: '2026-12-24',
  paymentMode: 'upi',
  note: 'Lunch',
};

function stateWith(transactions, extra = {}) {
  return { ...initialState, isHydrated: true, transactions, ...extra };
}

describe('hydration', () => {
  test('replaces the saved slices and marks the store as hydrated', () => {
    const saved = {
      transactions: [makeTransaction()],
      budgets: { food: { limitPaise: 500000 } },
      settings: { currencySymbol: '$', theme: 'dark' },
    };
    const state = reducer(initialState, hydrate(saved));
    expect(state.isHydrated).toBe(true);
    expect(state.transactions).toEqual(saved.transactions);
    expect(state.budgets).toEqual(saved.budgets);
    expect(state.settings).toEqual(saved.settings);
    expect(state.notice).toBeNull();
  });
});

describe('adding', () => {
  test('appends the transaction with its id and creation time and announces it', () => {
    const action = addTransaction(formValues, { id: 'txn-1', createdAt: 1700000000000 });
    const state = reducer(stateWith([]), action);
    expect(state.transactions).toEqual([
      { ...formValues, id: 'txn-1', createdAt: 1700000000000, isSample: false },
    ]);
    expect(state.notice).toEqual({ type: 'transaction-added', transactionType: 'expense' });
  });

  test('does not change the previous state object', () => {
    const before = stateWith([makeTransaction()]);
    const frozen = JSON.stringify(before);
    reducer(before, addTransaction(formValues));
    expect(JSON.stringify(before)).toBe(frozen);
  });

  test('createTransactionId gives distinct, well-formed ids', () => {
    const first = createTransactionId(1700000000000, 0.123);
    const second = createTransactionId(1700000000000, 0.456);
    expect(first).toMatch(/^txn-[0-9a-z]+-[0-9a-z]{6}$/);
    expect(first).not.toBe(second);
  });
});

describe('editing', () => {
  test('changes only the edited transaction and keeps its id, creation time and sample flag', () => {
    const target = makeTransaction({ id: 'target', isSample: true, createdAt: 5 });
    const other = makeTransaction({ id: 'other' });
    const state = reducer(stateWith([target, other]), updateTransaction('target', formValues));
    expect(state.transactions[0]).toEqual({
      ...formValues,
      id: 'target',
      createdAt: 5,
      isSample: true,
    });
    expect(state.transactions[1]).toBe(other);
    expect(state.notice).toEqual({ type: 'transaction-updated' });
  });

  test('ignores an id that does not exist', () => {
    const before = stateWith([makeTransaction()]);
    expect(reducer(before, updateTransaction('missing', formValues))).toBe(before);
  });
});

describe('deleting and undoing', () => {
  const first = makeTransaction({ id: 'first' });
  const second = makeTransaction({ id: 'second' });
  const third = makeTransaction({ id: 'third' });

  test('removes the transaction and remembers it with its position', () => {
    const state = reducer(stateWith([first, second, third]), deleteTransaction('second'));
    expect(state.transactions).toEqual([first, third]);
    expect(state.lastDeleted).toEqual({ transaction: second, index: 1 });
    expect(state.notice).toEqual({ type: 'transaction-deleted' });
  });

  test('undo puts it back in the same position', () => {
    const deleted = reducer(stateWith([first, second, third]), deleteTransaction('second'));
    const restored = reducer(deleted, undoDelete());
    expect(restored.transactions).toEqual([first, second, third]);
    expect(restored.lastDeleted).toBeNull();
    expect(restored.notice).toEqual({ type: 'transaction-restored' });
  });

  test('undo still works when the list got shorter in between', () => {
    const state = stateWith([first], { lastDeleted: { transaction: third, index: 2 } });
    expect(reducer(state, undoDelete()).transactions).toEqual([first, third]);
  });

  test('undo does nothing when there is nothing to restore', () => {
    const before = stateWith([first]);
    expect(reducer(before, undoDelete())).toBe(before);
  });

  test('only the most recent delete can be undone', () => {
    let state = reducer(stateWith([first, second, third]), deleteTransaction('first'));
    state = reducer(state, deleteTransaction('third'));
    state = reducer(state, undoDelete());
    expect(state.transactions).toEqual([second, third]);
  });

  test('dismissing the bar ends the chance to undo', () => {
    const deleted = reducer(stateWith([first, second]), deleteTransaction('first'));
    const dismissed = reducer(deleted, dismissNotice());
    expect(dismissed.notice).toBeNull();
    expect(dismissed.lastDeleted).toBeNull();
    expect(reducer(dismissed, undoDelete()).transactions).toEqual([second]);
  });

  test('another change in between also ends the chance to undo', () => {
    const deleted = reducer(stateWith([first, second]), deleteTransaction('first'));
    const added = reducer(deleted, addTransaction(formValues, { id: 'new', createdAt: 1 }));
    expect(added.lastDeleted).toBeNull();
    expect(reducer(added, undoDelete())).toBe(added);
  });

  test('ignores an id that does not exist', () => {
    const before = stateWith([first]);
    expect(reducer(before, deleteTransaction('missing'))).toBe(before);
  });
});

describe('budgets', () => {
  test('sets, replaces and removes a monthly limit', () => {
    let state = reducer(stateWith([]), setBudget('food', 600000));
    expect(state.budgets).toEqual({ food: { limitPaise: 600000 } });
    expect(state.notice).toEqual({ type: 'budget-saved' });

    state = reducer(state, setBudget('food', 450000));
    expect(state.budgets).toEqual({ food: { limitPaise: 450000 } });

    state = reducer(state, removeBudget('food'));
    expect(state.budgets).toEqual({});
    expect(state.notice).toEqual({ type: 'budget-removed' });
  });

  test('a sample budget becomes the user’s own once they set it', () => {
    const before = stateWith([], { budgets: { food: { limitPaise: 600000, isSample: true } } });
    const state = reducer(before, setBudget('food', 700000));
    expect(state.budgets.food).toEqual({ limitPaise: 700000 });
  });

  test('removing a budget that is not set changes nothing', () => {
    const before = stateWith([]);
    expect(reducer(before, removeBudget('food'))).toBe(before);
  });
});

describe('settings', () => {
  test('merges the change into the settings', () => {
    const state = reducer(stateWith([]), changeSettings({ theme: 'dark' }));
    expect(state.settings).toEqual({ currencySymbol: '₹', theme: 'dark' });
  });
});

describe('sample data', () => {
  const own = makeTransaction({ id: 'own' });
  const sample = {
    transactions: [makeTransaction({ id: 'sample-1', isSample: true })],
    budgets: {
      food: { limitPaise: 600000, isSample: true },
      shopping: { limitPaise: 400000, isSample: true },
    },
  };

  test('loading keeps the user’s entries and adds the sample next to them', () => {
    const before = stateWith([own], { budgets: { food: { limitPaise: 100000 } } });
    const state = reducer(before, loadSampleData(sample));
    expect(state.transactions.map((transaction) => transaction.id)).toEqual(['own', 'sample-1']);
    expect(state.budgets).toEqual({
      food: { limitPaise: 100000 },
      shopping: { limitPaise: 400000, isSample: true },
    });
    expect(state.notice).toEqual({ type: 'sample-loaded' });
  });

  test('loading twice does not duplicate the sample', () => {
    const once = reducer(stateWith([own]), loadSampleData(sample));
    const twice = reducer(once, loadSampleData(sample));
    expect(twice.transactions).toHaveLength(2);
  });

  test('removing takes out only what is marked as sample', () => {
    const loaded = reducer(
      stateWith([own], { budgets: { rent: { limitPaise: 1 } } }),
      loadSampleData(sample),
    );
    const state = reducer(loaded, removeSampleData());
    expect(state.transactions).toEqual([own]);
    expect(state.budgets).toEqual({ rent: { limitPaise: 1 } });
    expect(state.notice).toEqual({ type: 'sample-removed' });
  });
});

describe('erasing', () => {
  test('deletes transactions and budgets and keeps the display settings', () => {
    const before = stateWith([makeTransaction()], {
      budgets: { food: { limitPaise: 100000 } },
      settings: { currencySymbol: '$', theme: 'dark' },
    });
    const state = reducer(before, eraseAllData());
    expect(state.transactions).toEqual([]);
    expect(state.budgets).toEqual({});
    expect(state.settings).toEqual({ currencySymbol: '$', theme: 'dark' });
    expect(state.notice).toEqual({ type: 'data-erased' });
  });
});

describe('notices', () => {
  test('a notice can be shown and dismissed without touching the data', () => {
    const before = stateWith([makeTransaction()]);
    const shown = reducer(
      before,
      showNotice({ type: 'export-done', transactionCount: 1, budgetCount: 0 }),
    );
    expect(shown.notice).toEqual({ type: 'export-done', transactionCount: 1, budgetCount: 0 });
    expect(shown.transactions).toBe(before.transactions);
    expect(reducer(shown, dismissNotice()).notice).toBeNull();
  });

  test('unknown actions return the same state', () => {
    const before = stateWith([]);
    expect(reducer(before, { type: 'something/else' })).toBe(before);
  });
});
