/** Display preferences. Changing the symbol never converts an amount; it only relabels it. */
export const CURRENCY_SYMBOLS = ['₹', 'Rs', '$', '€', '£'];

export const THEME_PREFERENCES = [
  { id: 'system', label: 'System' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
];

export const DEFAULT_SETTINGS = {
  currencySymbol: '₹',
  theme: 'system',
};

export function isValidSettings(settings) {
  return (
    settings !== null &&
    typeof settings === 'object' &&
    CURRENCY_SYMBOLS.includes(settings.currencySymbol) &&
    THEME_PREFERENCES.some((preference) => preference.id === settings.theme)
  );
}
