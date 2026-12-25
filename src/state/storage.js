import AsyncStorage from '@react-native-async-storage/async-storage';

import { createEmptyData, migrate, SCHEMA_VERSION, StoredDataError } from './migrations';

/** Everything the app saves lives under this one key, as JSON. */
export const STORAGE_KEY = 'kharcha/data';

/**
 * Reads the saved data.
 * Resolves to { ok: true, data } (empty data on first launch) or { ok: false, reason }, where
 * reason is "unreadable" or "newer-version". Data that cannot be read is left untouched.
 */
export async function loadData() {
  let raw;
  try {
    raw = await AsyncStorage.getItem(STORAGE_KEY);
  } catch {
    return { ok: false, reason: 'unreadable' };
  }
  if (raw === null) {
    return { ok: true, data: createEmptyData() };
  }

  try {
    return { ok: true, data: migrate(JSON.parse(raw)) };
  } catch (error) {
    const reason = error instanceof StoredDataError ? error.reason : 'unreadable';
    return { ok: false, reason };
  }
}

/** data: { transactions, budgets, settings } */
export async function saveData({ transactions, budgets, settings }) {
  const payload = { schemaVersion: SCHEMA_VERSION, transactions, budgets, settings };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export async function clearData() {
  await AsyncStorage.removeItem(STORAGE_KEY);
}
