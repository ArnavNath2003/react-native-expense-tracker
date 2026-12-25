import { StyleSheet, View } from 'react-native';

import { addMonths, formatMonth } from '../domain/dates';
import { useThemedStyles } from '../theme/ThemeProvider';
import { radius, spacing } from '../theme/themes';
import { AppText } from './AppText';
import { IconButton } from './IconButton';

/** Steps through months. latestMonth is the last month that can be shown (the current one). */
export function MonthSelector({ month, onChange, latestMonth }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.selector}>
      <IconButton
        icon="chevronLeft"
        label="Previous month"
        onPress={() => onChange(addMonths(month, -1))}
        testID="month-previous"
      />
      <AppText variant="bodyStrong" aria-live="polite" testID="month-label">
        {formatMonth(month)}
      </AppText>
      <IconButton
        icon="chevronRight"
        label="Next month"
        disabled={month >= latestMonth}
        onPress={() => onChange(addMonths(month, 1))}
        testID="month-next"
      />
    </View>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    selector: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: spacing.xs,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
    },
  });
