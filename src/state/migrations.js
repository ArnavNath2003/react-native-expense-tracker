import { EXPENSE, INCOME } from '../domain/categories';
import { isValidDateKey } from '../domain/dates';
import { DEFAULT_SETTINGS, isValidSettings } from '../domain/settings';

/**
 * The saved data carries a schemaVersion. When the shape of the data has to change, the new
 * version gets a step below and SCHEMA_VERSION goes up by one; migrate() then upgrades whatever
 * an older build of the app left on the device, one version at a time.
 *
 * Version 1: { schemaVersion, transactions, budgets, settings }
 *   transactions: [{ id, type, amountPaise, categoryId, date, paymentMode, note, createdAt, isSample }]
 *   budgets:      { [categoryId]: { limitPaise, isSample? } }
 *   settings:     { currencySymbol, theme }
 */
export const SCHEMA_VERSION = 1;

/**
 * Upgrade steps, keyed by the version they start from: MIGRATION_STEPS[1] would take version 1
 * data and return version 2 data. Version 1 is the first schema, so there are no steps yet.
 */
export const MIGRATION_STEPS = {};

/** Thrown when saved data cannot be used. reason is "unreadable" or "newer-version". */
export class StoredDataError extends Error {
  constructor(reason) {
    super(`Stored data cannot be used: ${reason}`);
    this.name = 'StoredDataError';
    this.reason = reason;
  }
}

export function createEmptyData() {
  return { transactions: [], budgets: {}, settings: DEFAULT_SETTINGS };
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isPositiveInteger(value) {
  return Number.isSafeInteger(value) && value > 0;
}

function isValidTransaction(transaction) {
  return (
    isPlainObject(transaction) &&
    typeof transaction.id === 'string' &&
    (transaction.type === EXPENSE || transaction.type === INCOME) &&
    isPositiveInteger(transaction.amountPaise) &&
    typeof transaction.categoryId === 'string' &&
    isValidDateKey(transaction.date) &&
    typeof transaction.paymentMode === 'string' &&
    typeof transaction.note === 'string' &&
    typeof transaction.createdAt === 'number'
  );
}

function isValidBudget(budget) {
  return isPlainObject(budget) && isPositiveInteger(budget.limitPaise);
}

/** True when the data has the shape of the current schema version. */
export function isCurrentData(data) {
  return (
    isPlainObject(data) &&
    Array.isArray(data.transactions) &&
    data.transactions.every(isValidTransaction) &&
    isPlainObject(data.budgets) &&
    Object.values(data.budgets).every(isValidBudget) &&
    isValidSettings(data.settings)
  );
}

/**
 * Brings parsed stored data up to the current schema version and checks its shape.
 * Returns { transactions, budgets, settings }.
 * Throws StoredDataError("newer-version") for data written by a newer build of the app and
 * StoredDataError("unreadable") for anything that is not valid data of a known version.
 *
 * steps and targetVersion exist so that tests can run the upgrade loop with example steps.
 */
export function migrate(stored, { steps = MIGRATION_STEPS, targetVersion = SCHEMA_VERSION } = {}) {
  if (
    !isPlainObject(stored) ||
    !Number.isInteger(stored.schemaVersion) ||
    stored.schemaVersion < 1
  ) {
    throw new StoredDataError('unreadable');
  }
  if (stored.schemaVersion > targetVersion) {
    throw new StoredDataError('newer-version');
  }

  let data = stored;
  for (let version = stored.schemaVersion; version < targetVersion; version += 1) {
    const step = steps[version];
    if (typeof step !== 'function') {
      throw new StoredDataError('unreadable');
    }
    data = { ...step(data), schemaVersion: version + 1 };
  }

  if (!isCurrentData(data)) {
    throw new StoredDataError('unreadable');
  }
  const { transactions, budgets, settings } = data;
  return { transactions, budgets, settings };
}
