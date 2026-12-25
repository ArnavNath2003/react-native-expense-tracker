import { createContext, useContext, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { todayKey } from '../domain/dates';

const TodayContext = createContext(null);

function msUntilNextMidnight(now) {
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return nextMidnight.getTime() - now.getTime();
}

/**
 * Keeps "today" correct while the app stays open: it is read again a moment after midnight and
 * whenever the app returns to the foreground (a phone can keep an app in memory for days).
 * Screens read it with useToday(), so "this month" and the default date of a new transaction
 * roll over without a restart.
 */
export function TodayProvider({ children }) {
  const [today, setToday] = useState(() => todayKey());

  useEffect(() => {
    const refresh = () => setToday(todayKey());
    const timer = setTimeout(refresh, msUntilNextMidnight(new Date()) + 1000);
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') {
        refresh();
      }
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [today]);

  return <TodayContext.Provider value={today}>{children}</TodayContext.Provider>;
}

/** Today's date key. Outside a TodayProvider (in component tests) it reads the clock directly. */
export function useToday() {
  return useContext(TodayContext) ?? todayKey();
}
