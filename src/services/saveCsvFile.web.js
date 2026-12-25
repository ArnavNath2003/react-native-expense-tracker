const BYTE_ORDER_MARK = '\uFEFF';

/**
 * Browser version: offers the CSV text as a file download.
 * The byte order mark makes spreadsheet programs read the file as UTF-8.
 * Resolves to "downloaded".
 */
export async function saveCsvFile(fileName, csvText) {
  const blob = new Blob([BYTE_ORDER_MARK, csvText], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'downloaded';
}
