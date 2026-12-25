import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '../components/AppText';
import { BarChart } from '../components/BarChart';
import { Card } from '../components/Card';
import { CategoryIcon } from '../components/CategoryIcon';
import { DonutChart } from '../components/DonutChart';
import { EmptyState } from '../components/EmptyState';
import { Icon } from '../components/Icon';
import { MonthSelector } from '../components/MonthSelector';
import { Screen } from '../components/Screen';
import { ScreenHeader } from '../components/ScreenHeader';
import { getCategory } from '../domain/categories';
import {
  formatDate,
  formatDayAndMonth,
  formatMonth,
  formatMonthName,
  monthKeyOf,
} from '../domain/dates';
import { useMoney } from '../hooks/useMoney';
import { useToday } from '../hooks/useToday';
import {
  selectCategoryBreakdown,
  selectDailyExpenses,
  selectMonthComparison,
  selectTopCategories,
} from '../state/selectors';
import { useStore } from '../state/StoreProvider';
import { useThemedStyles, useTheme } from '../theme/ThemeProvider';
import { radius, spacing } from '../theme/themes';

const REST_KEY = 'rest';
const LABELLED_DAYS = [1, 5, 10, 15, 20, 25, 30];
/** Longest amount text that fits in the hole of the donut at the heading size. */
const DONUT_TEXT_LIMIT = 11;

/** Turns the rows of selectTopCategories() into what the donut and its list need. */
function describeRows(rows, theme) {
  return rows.map((row) => {
    const isRest = row.categoryId === null;
    const category = getCategory(isRest ? 'other-expense' : row.categoryId);
    return {
      key: isRest ? REST_KEY : row.categoryId,
      iconCategoryId: category.id,
      label: isRest ? `${row.categoryCount} other categories` : category.label,
      color: theme.category[category.color].fill,
      amountPaise: row.amountPaise,
      percent: row.percent,
    };
  });
}

/** One line of the comparison card: this period, the earlier one and the change between them. */
function ComparisonRow({ label, comparison, previousLabel, upIsGood }) {
  const theme = useTheme();
  const money = useMoney();
  const { direction, percent, currentPaise, previousPaise, deltaPaise } = comparison;
  const isGood = direction === 'same' ? null : (direction === 'up') === upIsGood;
  const tone = isGood === null ? 'textMuted' : isGood ? 'success' : 'danger';

  let change = 'No change';
  if (direction !== 'same') {
    const amount = money.format(Math.abs(deltaPaise));
    const word = direction === 'up' ? 'more' : 'less';
    change = percent === null ? `${amount} ${word}` : `${amount} ${word} (${percent}%)`;
  }

  return (
    <View style={styles.comparisonRow}>
      <View style={styles.comparisonFigures}>
        <AppText variant="caption" color="textMuted">
          {label}
        </AppText>
        <AppText variant="heading">{money.format(currentPaise)}</AppText>
        <AppText variant="caption" color="textMuted">
          {previousLabel}: {money.format(previousPaise)}
        </AppText>
      </View>
      <View style={styles.change}>
        {direction === 'same' ? null : (
          <Icon
            name={direction === 'up' ? 'arrowUp' : 'arrowDown'}
            size={16}
            color={theme.colors[tone]}
            strokeWidth={2.2}
          />
        )}
        <AppText variant="label" color={tone} style={styles.changeText}>
          {change}
        </AppText>
      </View>
    </View>
  );
}

/** A month in charts: spending by category, spending per day and the change from last month. */
export function StatsScreen() {
  const { transactions } = useStore();
  const today = useToday();
  const money = useMoney();
  const theme = useTheme();
  const themed = useThemedStyles(createStyles);
  const currentMonth = monthKeyOf(today);

  const [month, setMonth] = useState(currentMonth);
  const [selectedKey, setSelectedKey] = useState(null);
  const [selectedDayIndex, setSelectedDayIndex] = useState(null);

  const breakdown = useMemo(
    () => selectCategoryBreakdown(transactions, month),
    [transactions, month],
  );
  const daily = useMemo(() => selectDailyExpenses(transactions, month), [transactions, month]);
  const comparison = useMemo(
    () => selectMonthComparison(transactions, month, today),
    [transactions, month, today],
  );
  const rows = useMemo(
    () => describeRows(selectTopCategories(breakdown), theme),
    [breakdown, theme],
  );

  const selectedRow = rows.find((row) => row.key === selectedKey) ?? null;
  const selectedDay = selectedDayIndex === null ? null : (daily[selectedDayIndex] ?? null);
  const busiestDay = daily.reduce(
    (best, day) => (day.amountPaise > best.amountPaise ? day : best),
    daily[0],
  );
  const hasSpending = breakdown.totalPaise > 0;

  const changeMonth = (nextMonth) => {
    setMonth(nextMonth);
    setSelectedKey(null);
    setSelectedDayIndex(null);
  };
  // key is null when the press missed every segment, which also clears the selection.
  const toggleKey = (key) => setSelectedKey((current) => (current === key ? null : key));
  const toggleDay = (index) => setSelectedDayIndex((current) => (current === index ? null : index));

  const centreAmount = money.format(selectedRow ? selectedRow.amountPaise : breakdown.totalPaise);
  const previousName = formatMonthName(comparison.previousMonth);
  const previousLabel =
    comparison.throughDay === null ? previousName : `1–${comparison.throughDay} ${previousName}`;
  const donutLabel = `Spending by category in ${formatMonth(month)}: ${rows
    .map((row) => `${row.label} ${row.percent} percent`)
    .join(', ')}.`;
  const barLabel = `Spending per day in ${formatMonth(month)}. The highest day is ${formatDayAndMonth(
    busiestDay.date,
  )} with ${money.format(busiestDay.amountPaise)}.`;

  return (
    <Screen testID="stats-screen">
      <ScreenHeader title="Stats" />
      <MonthSelector month={month} latestMonth={currentMonth} onChange={changeMonth} />

      {hasSpending ? (
        <>
          <Card style={themed.card}>
            <AppText variant="heading" role="heading" aria-level={2}>
              Spending by category
            </AppText>
            <View style={styles.donutWrap}>
              <DonutChart
                segments={rows.map((row) => ({
                  key: row.key,
                  value: row.amountPaise,
                  color: row.color,
                }))}
                selectedKey={selectedRow?.key ?? null}
                onSelect={toggleKey}
                label={donutLabel}
              >
                <AppText variant="caption" color="textMuted" numberOfLines={1}>
                  {selectedRow ? selectedRow.label : 'Spent'}
                </AppText>
                <AppText variant="heading" numberOfLines={1} testID="donut-centre-amount">
                  {centreAmount.length > DONUT_TEXT_LIMIT
                    ? money.formatCompact(
                        selectedRow ? selectedRow.amountPaise : breakdown.totalPaise,
                      )
                    : centreAmount}
                </AppText>
                {selectedRow ? (
                  <AppText variant="caption" color="textMuted">
                    {selectedRow.percent}%
                  </AppText>
                ) : null}
              </DonutChart>
            </View>

            <AppText variant="label" color="textMuted">
              Top categories
            </AppText>
            <View style={styles.rows}>
              {rows.map((row) => {
                const isSelected = row.key === selectedRow?.key;
                return (
                  <Pressable
                    key={row.key}
                    role="button"
                    aria-selected={isSelected}
                    aria-label={`${row.label}: ${money.format(row.amountPaise)}, ${row.percent} percent of spending`}
                    onPress={() => toggleKey(row.key)}
                    testID={`stats-category-${row.key}`}
                    style={({ pressed }) => [
                      themed.row,
                      isSelected && themed.rowSelected,
                      pressed && styles.pressed,
                    ]}
                  >
                    <CategoryIcon categoryId={row.iconCategoryId} size={32} />
                    <View style={styles.rowBody}>
                      <View style={styles.rowLine}>
                        <AppText variant="bodyStrong" numberOfLines={1} style={styles.rowLabel}>
                          {row.label}
                        </AppText>
                        <AppText variant="bodyStrong" tabular>
                          {money.format(row.amountPaise)}
                        </AppText>
                      </View>
                      <View style={styles.rowLine}>
                        <View style={themed.shareTrack}>
                          <View
                            style={[
                              styles.shareFill,
                              { width: `${Math.max(row.percent, 1)}%`, backgroundColor: row.color },
                            ]}
                          />
                        </View>
                        <AppText
                          variant="small"
                          color="textMuted"
                          tabular
                          style={styles.rowPercent}
                        >
                          {row.percent}%
                        </AppText>
                      </View>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </Card>

          <Card style={themed.card}>
            <AppText variant="heading" role="heading" aria-level={2}>
              Daily spending
            </AppText>
            <AppText color="textMuted" aria-live="polite" testID="day-readout">
              {selectedDay
                ? `${formatDate(selectedDay.date)}: ${money.format(selectedDay.amountPaise)}`
                : `Highest: ${money.format(busiestDay.amountPaise)} on ${formatDayAndMonth(busiestDay.date)}. Tap a bar to see its day.`}
            </AppText>
            <BarChart
              data={daily.map((day) => ({
                key: day.date,
                value: day.amountPaise,
                axisLabel: LABELLED_DAYS.includes(day.day) ? String(day.day) : null,
              }))}
              selectedIndex={selectedDay ? selectedDayIndex : null}
              onSelect={toggleDay}
              formatTick={money.formatCompact}
              label={barLabel}
            />
          </Card>
        </>
      ) : (
        <Card>
          <EmptyState
            title={`No spending in ${formatMonth(month)}`}
            message="Expenses recorded in this month are charted here by category and by day."
            testID="stats-empty"
          />
        </Card>
      )}

      <Card style={themed.card}>
        <View>
          <AppText variant="heading" role="heading" aria-level={2}>
            Compared with {previousName}
          </AppText>
          {comparison.throughDay === null ? null : (
            <AppText variant="caption" color="textMuted">
              This month is still running, so both months are counted up to day{' '}
              {comparison.throughDay}.
            </AppText>
          )}
        </View>
        <ComparisonRow
          label="Spent"
          comparison={comparison.expense}
          previousLabel={previousLabel}
          upIsGood={false}
        />
        <View style={themed.divider} />
        <ComparisonRow
          label="Income"
          comparison={comparison.income}
          previousLabel={previousLabel}
          upIsGood
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  donutWrap: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  rows: {
    gap: spacing.xs,
  },
  rowBody: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs + 2,
  },
  rowLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  rowLabel: {
    flex: 1,
  },
  rowPercent: {
    // Room for "100%", which a month with a single spending category shows.
    width: 40,
    textAlign: 'right',
  },
  shareFill: {
    height: 6,
    borderRadius: 3,
  },
  pressed: {
    opacity: 0.7,
  },
  // The change sits next to the figures when both fit on the line and moves below them when
  // they do not, so a large amount is never squeezed into a narrow column.
  comparisonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing.md,
    rowGap: spacing.xs,
  },
  comparisonFigures: {
    flexGrow: 1,
    gap: 2,
  },
  change: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexShrink: 1,
  },
  changeText: {
    flexShrink: 1,
  },
});

const createStyles = (theme) =>
  StyleSheet.create({
    card: {
      gap: spacing.md,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      padding: spacing.sm,
      marginHorizontal: -spacing.sm,
      borderRadius: radius.md,
    },
    rowSelected: {
      backgroundColor: theme.colors.surfaceAlt,
    },
    shareTrack: {
      flex: 1,
      height: 6,
      borderRadius: 3,
      backgroundColor: theme.colors.border,
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: theme.colors.border,
    },
  });
