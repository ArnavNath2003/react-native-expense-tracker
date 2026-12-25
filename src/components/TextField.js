import { useState } from 'react';
import { Platform, StyleSheet, TextInput, View } from 'react-native';

import { useThemedStyles, useTheme } from '../theme/ThemeProvider';
import { radius, spacing, typography } from '../theme/themes';
import { AppText } from './AppText';

/**
 * A labelled text input with an optional prefix (the currency symbol), a hint and an error.
 * The error is announced when it appears and the field shows a thicker, coloured border.
 */
export function TextField({ label, error, hint, prefix, large = false, style, ...inputProps }) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={style}>
      <AppText variant="label" color="textMuted" style={styles.label}>
        {label}
      </AppText>
      <View style={[styles.field, isFocused && styles.focused, Boolean(error) && styles.invalid]}>
        {prefix ? (
          <AppText variant={large ? 'title' : 'bodyStrong'} color="textMuted" aria-hidden>
            {prefix}
          </AppText>
        ) : null}
        <TextInput
          aria-label={label}
          placeholderTextColor={theme.colors.textMuted}
          selectionColor={theme.colors.primary}
          {...inputProps}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={[styles.input, large && styles.largeInput]}
        />
      </View>
      {error ? (
        <AppText
          variant="caption"
          color="danger"
          role="alert"
          aria-live="polite"
          style={styles.message}
        >
          {error}
        </AppText>
      ) : null}
      {hint && !error ? (
        <AppText variant="caption" color="textMuted" style={styles.message}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    label: {
      marginBottom: spacing.xs + 2,
    },
    field: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      minHeight: 52,
      paddingHorizontal: spacing.lg,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: theme.colors.borderStrong,
      backgroundColor: theme.colors.surface,
    },
    focused: {
      borderColor: theme.colors.primary,
      borderWidth: 2,
      paddingHorizontal: spacing.lg - 1,
    },
    invalid: {
      borderColor: theme.colors.danger,
      borderWidth: 2,
      paddingHorizontal: spacing.lg - 1,
    },
    input: {
      ...typography.body,
      flex: 1,
      minWidth: 0,
      paddingVertical: spacing.md,
      color: theme.colors.text,
      // In a browser the field's own border shows the focus, so the inner outline is dropped.
      ...Platform.select({ web: { outlineStyle: 'none' }, default: null }),
    },
    largeInput: {
      ...typography.title,
      paddingVertical: spacing.md + 2,
    },
    message: {
      marginTop: spacing.xs + 2,
    },
  });
