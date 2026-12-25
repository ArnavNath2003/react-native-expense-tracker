import { StyleSheet, View } from 'react-native';

import { useThemedStyles } from '../theme/ThemeProvider';
import { radius, spacing } from '../theme/themes';

export function Card({ children, style, ...props }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View {...props} style={[styles.card, style]}>
      {children}
    </View>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: spacing.lg,
    },
  });
