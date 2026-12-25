import AsyncStorage from '@react-native-async-storage/async-storage';

import { makeTransaction } from '../../testing/factories';
import {
  createEmptyData,
  isCurrentData,
  migrate,
  MIGRATION_STEPS,
  SCHEMA_VERSION,
  StoredDataError,
} from '../migrations';
import { clearData, loadData, saveData, STORAGE_KEY } from '../storage';

const currentData = {
  transactions: [makeTransaction({ id: 'a', amountPaise: 25050, date: '2026-12-24' })],
  budgets: { food: { limitPaise: 600000 }, shopping: { limitPaise: 400000, isSample: true } },
  settings: { currencySymbol: '₹', theme: 'system' },
};
const stored = { schemaVersion: SCHEMA_VERSION, ...currentData };

function reasonOf(run) {
  try {
    run();
  } catch (error) {
    expect(error).toBeInstanceOf(StoredDataError);
    return error.reason;
  }
  return 'did not throw';
}

describe('migrate', () => {
  test('returns data of the current version unchanged, without the version field', () => {
    expect(migrate(stored)).toEqual(currentData);
  });

  test('the step list has an entry for every version below the current one', () => {
    for (let version = 1; version < SCHEMA_VERSION; version += 1) {
      expect(typeof MIGRATION_STEPS[version]).toBe('function');
    }
  });

  test.each([
    ['null', null],
    ['a string', 'transactions'],
    ['an array', []],
    ['an object without a version', { transactions: [] }],
    ['a version that is not a whole number', { ...stored, schemaVersion: '1' }],
    ['version zero', { ...stored, schemaVersion: 0 }],
  ])('rejects %s as unreadable', (_label, value) => {
    expect(reasonOf(() => migrate(value))).toBe('unreadable');
  });

  test('refuses data written by a newer version of the app', () => {
    expect(reasonOf(() => migrate({ ...stored, schemaVersion: SCHEMA_VERSION + 1 }))).toBe(
      'newer-version',
    );
  });

  test.each([
    ['transactions are missing', { ...stored, transactions: undefined }],
    [
      'an amount is a decimal number',
      { ...stored, transactions: [makeTransaction({ amountPaise: 250.5 })] },
    ],
    ['an amount is zero', { ...stored, transactions: [makeTransaction({ amountPaise: 0 })] }],
    [
      'a date is not a real day',
      { ...stored, transactions: [makeTransaction({ date: '2026-02-30' })] },
    ],
    ['a type is unknown', { ...stored, transactions: [makeTransaction({ type: 'transfer' })] }],
    ['a budget has no limit', { ...stored, budgets: { food: {} } }],
    ['the theme is unknown', { ...stored, settings: { currencySymbol: '₹', theme: 'sepia' } }],
    ['the settings are missing', { ...stored, settings: undefined }],
  ])('rejects current-version data when %s', (_label, value) => {
    expect(reasonOf(() => migrate(value))).toBe('unreadable');
  });

  describe('with upgrade steps', () => {
    // An invented history: version 1 kept rupees as text and had no budgets or settings.
    const versionOne = {
      schemaVersion: 1,
      entries: [
        { id: 'a', kind: 'expense', rupees: '250.50', category: 'food', day: '2026-12-24' },
      ],
    };
    const steps = {
      1: (data) => ({
        transactions: data.entries.map((entry) => ({
          id: entry.id,
          type: entry.kind,
          amountPaise: Math.round(Number(entry.rupees) * 100),
          categoryId: entry.category,
          date: entry.day,
          paymentMode: 'cash',
          note: '',
          createdAt: 0,
        })),
      }),
      2: (data) => ({ ...data, budgets: {}, settings: { currencySymbol: '₹', theme: 'system' } }),
    };

    test('runs every step from the stored version up to the target, in order', () => {
      const calls = [];
      const recording = {
        1: (data) => {
          calls.push(1);
          return steps[1](data);
        },
        2: (data) => {
          calls.push(2);
          return steps[2](data);
        },
      };
      const result = migrate(versionOne, { steps: recording, targetVersion: 3 });
      expect(calls).toEqual([1, 2]);
      expect(result.transactions[0]).toMatchObject({
        id: 'a',
        amountPaise: 25050,
        date: '2026-12-24',
      });
      expect(result.budgets).toEqual({});
      expect(result.settings).toEqual({ currencySymbol: '₹', theme: 'system' });
    });

    test('skips the steps the data has already been through', () => {
      const versionTwo = { ...steps[1](versionOne), schemaVersion: 2 };
      const onlySecond = {
        1: () => {
          throw new Error('step 1 must not run for version 2 data');
        },
        2: steps[2],
      };
      expect(migrate(versionTwo, { steps: onlySecond, targetVersion: 3 }).budgets).toEqual({});
    });

    test('fails as unreadable when a step is missing or produces the wrong shape', () => {
      expect(
        reasonOf(() => migrate(versionOne, { steps: { 1: steps[1] }, targetVersion: 3 })),
      ).toBe('unreadable');
      expect(
        reasonOf(() =>
          migrate(versionOne, { steps: { 1: () => ({}), 2: steps[2] }, targetVersion: 3 }),
        ),
      ).toBe('unreadable');
    });
  });
});

describe('isCurrentData', () => {
  test('accepts empty data and the sample of a full record', () => {
    expect(isCurrentData(createEmptyData())).toBe(true);
    expect(isCurrentData(currentData)).toBe(true);
  });
});

describe('storage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  test('the first launch starts with empty data', async () => {
    expect(await loadData()).toEqual({ ok: true, data: createEmptyData() });
  });

  test('saved data is written under one key with the schema version and can be read back', async () => {
    await saveData(currentData);
    const raw = JSON.parse(await AsyncStorage.getItem(STORAGE_KEY));
    expect(raw.schemaVersion).toBe(SCHEMA_VERSION);
    expect(await loadData()).toEqual({ ok: true, data: currentData });
  });

  test('money is stored as whole paise', async () => {
    await saveData(currentData);
    const raw = JSON.parse(await AsyncStorage.getItem(STORAGE_KEY));
    expect(raw.transactions[0].amountPaise).toBe(25050);
    expect(Number.isInteger(raw.budgets.food.limitPaise)).toBe(true);
  });

  test('text that is not JSON is reported and left in place', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, '{"schemaVersion": 1, "transactions": [');
    expect(await loadData()).toEqual({ ok: false, reason: 'unreadable' });
    expect(await AsyncStorage.getItem(STORAGE_KEY)).toBe('{"schemaVersion": 1, "transactions": [');
  });

  test('data from a newer version is reported as such', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ ...stored, schemaVersion: 99 }));
    expect(await loadData()).toEqual({ ok: false, reason: 'newer-version' });
  });

  test('a failing read is reported as unreadable', async () => {
    AsyncStorage.getItem.mockRejectedValueOnce(new Error('storage is unavailable'));
    expect(await loadData()).toEqual({ ok: false, reason: 'unreadable' });
  });

  test('clearData removes the saved data', async () => {
    await saveData(currentData);
    await clearData();
    expect(await AsyncStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});
