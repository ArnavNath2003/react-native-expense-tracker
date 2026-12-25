import { Pressable, StyleSheet } from 'react-native';

import { useThemedStyles, useTheme } from '../theme/ThemeProvider';
import { radius, spacing } from '../theme/themes';
import { AppText } from './AppText';
import { Icon } from './Icon';

/**
 * A pill that can be switched on. role is "radio" inside a single-choice group and "checkbox"
 * where several can be on at once. A selected chip is filled and shows a tick, so the state
 * does not depend on colour alone.
 */
export function Chip({ label, selected, onPress, role = 'radio', testID }) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  return (
    <Pressable
      role={role}
      aria-checked={selected}
      aria-label={label}
      onPress={onPress}
      testID={testID}
      hitSlop={4}
      style={({ pressed }) => [styles.chip, selected && styles.selected, pressed && styles.pressed]}
    >
      {selected ? (
        <Icon name="check" size={16} color={theme.colors.onPrimary} strokeWidth={2.4} />
      ) : null}
      <AppText variant="label" color={selected ? 'onPrimary' : 'text'}>
        {label}
      </AppText>
    </Pressable>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    chip: {
      minHeight: 38,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      paddingHorizontal: spacing.md + 2,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: theme.colors.borderStrong,
      backgroundColor: theme.colors.surface,
    },
    selected: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    pressed: { opacity: 0.7 },
  });
