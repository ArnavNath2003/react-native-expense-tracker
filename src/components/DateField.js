import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { formatDate, formatRelativeDate } from '../domain/dates';
import { useThemedStyles, useTheme } from '../theme/ThemeProvider';
import { radius, spacing } from '../theme/themes';
import { AppText } from './AppText';
import { Calendar } from './Calendar';
import { Icon } from './Icon';
import { IconButton } from './IconButton';

function describeDate(value, today) {
  const relative = formatRelativeDate(value, today);
  const full = formatDate(value);
  return relative === full ? full : `${relative}, ${full}`;
}

/**
 * A field that shows a date and opens the calendar below it when pressed.
 * With onClear the date is optional: placeholder is shown while value is null.
 */
export function DateField({
  label,
  value,
  onChange,
  today,
  minDate,
  maxDate,
  placeholder,
  onClear,
  error,
  testID,
}) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const [isOpen, setIsOpen] = useState(false);
  const text = value ? describeDate(value, today) : placeholder;

  return (
    <View>
      <AppText variant="label" color="textMuted" style={styles.label}>
        {label}
      </AppText>
      <View style={styles.row}>
        <Pressable
          role="button"
          aria-label={`${label}: ${text}`}
          aria-expanded={isOpen}
          onPress={() => setIsOpen((open) => !open)}
          testID={testID}
          style={({ pressed }) => [
            styles.field,
            Boolean(error) && styles.invalid,
            pressed && styles.pressed,
          ]}
        >
          <Icon name="calendar" size={20} color={theme.colors.textMuted} />
          <AppText color={value ? 'text' : 'textMuted'} numberOfLines={1} style={styles.value}>
            {text}
          </AppText>
          <Icon
            name={isOpen ? 'chevronUp' : 'chevronDown'}
            size={20}
            color={theme.colors.textMuted}
          />
        </Pressable>
        {onClear && value ? (
          <IconButton
            icon="close"
            label={`Clear ${label}`}
            onPress={onClear}
            testID={`${testID}-clear`}
          />
        ) : null}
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
      {isOpen ? (
        <View style={styles.calendar}>
          <Calendar
            value={value}
            today={today}
            minDate={minDate}
            maxDate={maxDate}
            onChange={(dateKey) => {
              onChange(dateKey);
              setIsOpen(false);
            }}
          />
        </View>
      ) : null}
    </View>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    label: {
      marginBottom: spacing.xs + 2,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
    field: {
      flex: 1,
      minWidth: 0,
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingHorizontal: spacing.lg,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: theme.colors.borderStrong,
      backgroundColor: theme.colors.surface,
    },
    invalid: {
      borderColor: theme.colors.danger,
      borderWidth: 2,
    },
    pressed: {
      opacity: 0.7,
    },
    value: {
      flex: 1,
    },
    message: {
      marginTop: spacing.xs + 2,
    },
    calendar: {
      marginTop: spacing.sm,
    },
  });
