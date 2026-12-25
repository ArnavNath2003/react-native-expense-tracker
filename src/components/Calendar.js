import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  addMonths,
  calendarWeeks,
  formatLongDate,
  formatMonth,
  monthKeyOf,
  parseDateKey,
  WEEKDAY_NAMES,
} from '../domain/dates';
import { useThemedStyles } from '../theme/ThemeProvider';
import { radius, spacing } from '../theme/themes';
import { AppText } from './AppText';
import { IconButton } from './IconButton';

const CELL_SIZE = 40;

/**
 * A small month calendar for picking one day. value, minDate, maxDate and today are date keys;
 * days outside minDate..maxDate cannot be chosen and the month arrows stop at those limits.
 */
export function Calendar({ value, onChange, today, minDate = null, maxDate = null }) {
  const styles = useThemedStyles(createStyles);
  const [month, setMonth] = useState(() => monthKeyOf(value ?? maxDate ?? today));
  const weeks = useMemo(() => calendarWeeks(month), [month]);

  const previousMonth = addMonths(month, -1);
  const nextMonth = addMonths(month, 1);
  const canGoBack = !minDate || previousMonth >= monthKeyOf(minDate);
  const canGoForward = !maxDate || nextMonth <= monthKeyOf(maxDate);

  return (
    <View style={styles.calendar} testID="calendar">
      <View style={styles.header}>
        <IconButton
          icon="chevronLeft"
          label="Previous month"
          disabled={!canGoBack}
          onPress={() => setMonth(previousMonth)}
          testID="calendar-previous"
        />
        <AppText variant="bodyStrong" aria-live="polite">
          {formatMonth(month)}
        </AppText>
        <IconButton
          icon="chevronRight"
          label="Next month"
          disabled={!canGoForward}
          onPress={() => setMonth(nextMonth)}
          testID="calendar-next"
        />
      </View>

      <View style={styles.week} aria-hidden>
        {WEEKDAY_NAMES.map((name) => (
          <View key={name} style={styles.cell}>
            <AppText variant="small" color="textMuted">
              {name.slice(0, 2)}
            </AppText>
          </View>
        ))}
      </View>

      {weeks.map((week) => (
        <View key={week.find(Boolean)} style={styles.week}>
          {week.map((dateKey, index) => {
            if (!dateKey) {
              return <View key={`blank-${index}`} style={styles.cell} />;
            }
            const disabled = Boolean(
              (minDate && dateKey < minDate) || (maxDate && dateKey > maxDate),
            );
            const selected = dateKey === value;
            const isToday = dateKey === today;
            return (
              <View key={dateKey} style={styles.cell}>
                <Pressable
                  role="button"
                  aria-label={`${formatLongDate(dateKey)}${isToday ? ', today' : ''}`}
                  aria-selected={selected}
                  aria-disabled={disabled}
                  disabled={disabled}
                  onPress={() => onChange(dateKey)}
                  testID={`calendar-day-${dateKey}`}
                  style={({ pressed }) => [
                    styles.day,
                    isToday && styles.today,
                    selected && styles.selected,
                    disabled && styles.disabled,
                    pressed && styles.pressed,
                  ]}
                >
                  <AppText
                    variant={selected || isToday ? 'bodyStrong' : 'body'}
                    color={selected ? 'onPrimary' : 'text'}
                  >
                    {parseDateKey(dateKey).day}
                  </AppText>
                </Pressable>
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    calendar: {
      padding: spacing.sm,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing.xs,
    },
    week: {
      flexDirection: 'row',
    },
    cell: {
      flex: 1,
      height: CELL_SIZE + 4,
      alignItems: 'center',
      justifyContent: 'center',
    },
    day: {
      width: CELL_SIZE,
      height: CELL_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: CELL_SIZE / 2,
      borderWidth: 2,
      borderColor: 'transparent',
    },
    today: {
      borderColor: theme.colors.primary,
    },
    selected: {
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.primary,
    },
    disabled: {
      opacity: 0.3,
    },
    pressed: {
      opacity: 0.6,
    },
  });
