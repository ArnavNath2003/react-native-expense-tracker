import { useMemo } from 'react';

import { formatCompactMoney, formatMoney, formatSignedMoney } from '../domain/money';
import { useStore } from '../state/StoreProvider';

/** Money formatters bound to the currency symbol chosen in Settings. */
export function useMoney() {
  const symbol = useStore().settings.currencySymbol;
  return useMemo(
    () => ({
      symbol,
      format: (paise, options) => formatMoney(paise, { symbol, ...options }),
      formatSigned: (paise, type) => formatSignedMoney(paise, type, { symbol }),
      formatCompact: (paise) => formatCompactMoney(paise, { symbol }),
    }),
    [symbol],
  );
}
