import { makeTransaction } from '../../testing/factories';
import { csvFileName, dataToCsv, escapeCsvCell } from '../csv';

const HEADER = 'Date,Type,Category,Amount,Payment mode,Note,Sample data';

describe('escapeCsvCell', () => {
  test('leaves plain text alone', () => {
    expect(escapeCsvCell('Lunch thali')).toBe('Lunch thali');
    expect(escapeCsvCell('250.50')).toBe('250.50');
  });

  test('quotes cells with commas, quotes or line breaks', () => {
    expect(escapeCsvCell('Tea, coffee')).toBe('"Tea, coffee"');
    expect(escapeCsvCell('The "good" one')).toBe('"The ""good"" one"');
    expect(escapeCsvCell('line one\nline two')).toBe('"line one\nline two"');
  });

  test('defuses text that a spreadsheet would run as a formula', () => {
    expect(escapeCsvCell('=SUM(A1:A9)')).toBe("'=SUM(A1:A9)");
    expect(escapeCsvCell('+91 call')).toBe("'+91 call");
    expect(escapeCsvCell('-discount')).toBe("'-discount");
    expect(escapeCsvCell('@home')).toBe("'@home");
  });
});

describe('dataToCsv', () => {
  test('writes a header and one row per transaction, oldest first', () => {
    const csv = dataToCsv({
      transactions: [
        makeTransaction({
          type: 'income',
          amountPaise: 5800000,
          categoryId: 'salary',
          date: '2026-12-01',
          paymentMode: 'bank',
          note: 'Monthly salary',
          isSample: true,
        }),
        makeTransaction({
          amountPaise: 25050,
          categoryId: 'food',
          date: '2026-11-30',
          paymentMode: 'upi',
          note: 'Chai, samosa',
        }),
      ],
    });
    expect(csv).toBe(
      [
        HEADER,
        '2026-11-30,Expense,Food,250.50,UPI,"Chai, samosa",No',
        '2026-12-01,Income,Salary,58000.00,Bank transfer,Monthly salary,Yes',
        '',
      ].join('\r\n'),
    );
  });

  test('keeps the order of creation within a day', () => {
    const csv = dataToCsv({
      transactions: [
        makeTransaction({ note: 'second', date: '2026-12-05', createdAt: 20 }),
        makeTransaction({ note: 'first', date: '2026-12-05', createdAt: 10 }),
      ],
    });
    expect(csv.indexOf('first')).toBeLessThan(csv.indexOf('second'));
  });

  test('adds the budgets after the transactions, in the order of the category list', () => {
    const csv = dataToCsv({
      transactions: [makeTransaction({ amountPaise: 9900, date: '2026-12-05', note: 'Lunch' })],
      budgets: {
        shopping: { limitPaise: 400000, isSample: true },
        food: { limitPaise: 600050 },
      },
    });
    expect(csv).toBe(
      [
        HEADER,
        '2026-12-05,Expense,Food,99.00,UPI,Lunch,No',
        ',Monthly budget,Food,6000.50,,,No',
        ',Monthly budget,Shopping,4000.00,,,Yes',
        '',
      ].join('\r\n'),
    );
  });

  test('exports budgets even when there are no transactions', () => {
    expect(dataToCsv({ transactions: [], budgets: { rent: { limitPaise: 1650000 } } })).toBe(
      `${HEADER}\r\n,Monthly budget,Rent,16500.00,,,No\r\n`,
    );
  });

  test('with no data there is only the header', () => {
    expect(dataToCsv({ transactions: [], budgets: {} })).toBe(`${HEADER}\r\n`);
  });
});

describe('csvFileName', () => {
  test('carries the day of the export', () => {
    expect(csvFileName('2026-12-24')).toBe('kharcha-data-2026-12-24.csv');
  });
});
