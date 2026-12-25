import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

const BYTE_ORDER_MARK = '\uFEFF';

/**
 * Phone version: writes the CSV text to a file in the app's cache folder and opens the system
 * share sheet for it, so the user decides where the file goes.
 * Resolves to "shared", or to "unavailable" when the device cannot share files.
 */
export async function saveCsvFile(fileName, csvText) {
  if (!(await Sharing.isAvailableAsync())) {
    return 'unavailable';
  }
  const file = new File(Paths.cache, fileName);
  file.create({ overwrite: true });
  await file.write(`${BYTE_ORDER_MARK}${csvText}`);
  await Sharing.shareAsync(file.uri, {
    mimeType: 'text/csv',
    UTI: 'public.comma-separated-values-text',
    dialogTitle: 'Export Kharcha data',
  });
  return 'shared';
}
