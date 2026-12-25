import { Text } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { typography } from '../theme/themes';

const TABULAR = { fontVariant: ['tabular-nums'] };

/**
 * Text in one of the app's type styles. color is the name of a theme colour.
 * tabular gives every digit the same width, for amounts that line up in a column.
 */
export function AppText({ variant = 'body', color = 'text', tabular = false, style, ...props }) {
  const theme = useTheme();
  return (
    <Text
      {...props}
      style={[typography[variant], { color: theme.colors[color] }, tabular && TABULAR, style]}
    />
  );
}
