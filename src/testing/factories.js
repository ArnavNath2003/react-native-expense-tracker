let sequence = 0;

/** A valid stored transaction for tests; pass only the fields the test cares about. */
export function makeTransaction(overrides = {}) {
  sequence += 1;
  return {
    id: `txn-test-${sequence}`,
    type: 'expense',
    amountPaise: 10000,
    categoryId: 'food',
    date: '2026-12-10',
    paymentMode: 'upi',
    note: '',
    createdAt: sequence,
    isSample: false,
    ...overrides,
  };
}
