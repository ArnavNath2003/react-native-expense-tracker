import { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';

import { darkTheme, lightTheme } from './themes';

const ThemeContext = createContext(lightTheme);

/** preference: "light", "dark" or "system" (follow the device setting). */
export function ThemeProvider({ preference, children }) {
  const systemScheme = useColorScheme();
  const scheme = preference === 'system' ? systemScheme : preference;
  const theme = scheme === 'dark' ? darkTheme : lightTheme;
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}

/**
 * Builds a component's styles from the current theme and rebuilds them only when the theme
 * changes. createStyles must be defined outside the component so its identity is stable.
 */
export function useThemedStyles(createStyles) {
  const theme = useTheme();
  return useMemo(() => createStyles(theme), [createStyles, theme]);
}
