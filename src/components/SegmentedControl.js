import { Pressable, StyleSheet, View } from 'react-native';

import { useThemedStyles } from '../theme/ThemeProvider';
import { radius, spacing } from '../theme/themes';
import { AppText } from './AppText';

/** A row of mutually exclusive options. options: [{ id, label }]. */
export function SegmentedControl({ label, options, value, onChange, testID }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View role="radiogroup" aria-label={label} style={styles.track} testID={testID}>
      {options.map((option) => {
        const selected = option.id === value;
        return (
          <Pressable
            key={option.id}
            role="radio"
            aria-checked={selected}
            aria-label={option.label}
            onPress={() => onChange(option.id)}
            testID={testID ? `${testID}-${option.id}` : undefined}
            style={({ pressed }) => [
              styles.option,
              selected && styles.selected,
              pressed && styles.pressed,
            ]}
          >
            <AppText
              variant={selected ? 'bodyStrong' : 'body'}
              color={selected ? 'onPrimary' : 'text'}
            >
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    track: {
      flexDirection: 'row',
      gap: spacing.xs,
      padding: spacing.xs,
      borderRadius: radius.md + spacing.xs,
      backgroundColor: theme.colors.surfaceAlt,
    },
    option: {
      flex: 1,
      minHeight: 40,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radius.md,
    },
    selected: { backgroundColor: theme.colors.primary },
    pressed: { opacity: 0.7 },
  });
