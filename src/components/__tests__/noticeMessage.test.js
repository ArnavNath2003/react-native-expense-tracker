import { noticeMessage } from '../NoticeBar';

describe('noticeMessage after an export', () => {
  test.each([
    [{ transactionCount: 150, budgetCount: 6 }, 'Exported 150 transactions and 6 budgets as CSV'],
    [{ transactionCount: 1, budgetCount: 1 }, 'Exported 1 transaction and 1 budget as CSV'],
    [{ transactionCount: 12, budgetCount: 0 }, 'Exported 12 transactions as CSV'],
    [{ transactionCount: 0, budgetCount: 2 }, 'Exported 2 budgets as CSV'],
  ])('%p reads "%s"', (counts, message) => {
    expect(noticeMessage({ type: 'export-done', ...counts })).toBe(message);
  });

  test('an empty export says that there is nothing to export', () => {
    expect(noticeMessage({ type: 'export-empty' })).toBe(
      'There are no transactions or budgets to export yet',
    );
  });
});
