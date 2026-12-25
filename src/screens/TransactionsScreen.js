import { useMemo, useState } from 'react';
import { SectionList, StyleSheet, View } from 'react-native';

import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Chip } from '../components/Chip';
import { DateField } from '../components/DateField';
import { EmptyState } from '../components/EmptyState';
import { Screen, screenPadding } from '../components/Screen';
import { ScreenHeader } from '../components/ScreenHeader';
import { SegmentedControl } from '../components/SegmentedControl';
import { TextField } from '../components/TextField';
import { TransactionRow } from '../components/TransactionRow';
import { categoriesOfType, EXPENSE, INCOME, isCategoryOfType } from '../domain/categories';
import { addMonths, formatRelativeDate, monthKeyOf, monthRange } from '../domain/dates';
import { useMoney } from '../hooks/useMoney';
import { useToday } from '../hooks/useToday';
import { countActiveFilters, filterTransactions, groupTransactionsByDay } from '../state/selectors';
import { useStore, useStoreActions } from '../state/StoreProvider';
import { useThemedStyles } from '../theme/ThemeProvider';
import { radius, spacing } from '../theme/themes';

const TYPE_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: EXPENSE, label: 'Expenses' },
  { id: INCOME, label: 'Income' },
];

const RANGE_OPTIONS = [
  { id: 'all', label: 'All time' },
  { id: 'this-month', label: 'This month' },
  { id: 'last-month', label: 'Last month' },
  { id: 'custom', label: 'Custom' },
];

const CATEGORY_GROUPS = [
  { type: EXPENSE, title: 'Expense categories' },
  { type: INCOME, title: 'Income categories' },
];

function datesOfRange(range, today, customFrom, customTo) {
  const thisMonth = monthKeyOf(today);
  if (range === 'this-month' || range === 'last-month') {
    const { start, end } = monthRange(
      range === 'this-month' ? thisMonth : addMonths(thisMonth, -1),
    );
    return { from: start, to: end };
  }
  if (range === 'custom') {
    return { from: customFrom, to: customTo };
  }
  return { from: null, to: null };
}

/** Every transaction, grouped by day, with search, filters, edit and delete. */
export function TransactionsScreen({ navigation }) {
  const { transactions } = useStore();
  const { deleteTransaction } = useStoreActions();
  const today = useToday();
  const money = useMoney();
  const styles = useThemedStyles(createStyles);

  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');
  const [categoryIds, setCategoryIds] = useState([]);
  const [range, setRange] = useState('all');
  const [customFrom, setCustomFrom] = useState(null);
  const [customTo, setCustomTo] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filters = useMemo(
    () => ({ query, type, categoryIds, ...datesOfRange(range, today, customFrom, customTo) }),
    [query, type, categoryIds, range, today, customFrom, customTo],
  );
  const sections = useMemo(
    () => groupTransactionsByDay(filterTransactions(transactions, filters)),
    [transactions, filters],
  );
  const shownCount = sections.reduce((count, section) => count + section.data.length, 0);
  const activeFilterCount = countActiveFilters(filters);
  const isNarrowed = activeFilterCount > 0 || query.trim() !== '';

  const changeType = (nextType) => {
    setType(nextType);
    if (nextType !== 'all') {
      setCategoryIds((ids) => ids.filter((id) => isCategoryOfType(id, nextType)));
    }
  };
  const toggleCategory = (categoryId) => {
    setCategoryIds((ids) =>
      ids.includes(categoryId) ? ids.filter((id) => id !== categoryId) : [...ids, categoryId],
    );
  };
  const clearAll = () => {
    setQuery('');
    setType('all');
    setCategoryIds([]);
    setRange('all');
    setCustomFrom(null);
    setCustomTo(null);
  };

  const header = (
    <View style={styles.header}>
      <ScreenHeader
        title="Transactions"
        subtitle={
          isNarrowed
            ? `Showing ${shownCount} of ${transactions.length}`
            : `${transactions.length} ${transactions.length === 1 ? 'entry' : 'entries'}`
        }
      />
      <TextField
        label="Search"
        value={query}
        onChangeText={setQuery}
        placeholder="Note, category, mode or amount"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        nativeID="search-input"
        testID="search-input"
      />
      <View style={styles.filterBar}>
        <Button
          label={activeFilterCount > 0 ? `Filters (${activeFilterCount})` : 'Filters'}
          variant="secondary"
          icon="filter"
          onPress={() => setFiltersOpen((open) => !open)}
          testID="toggle-filters"
        />
        {isNarrowed ? (
          <Button label="Clear all" variant="quiet" onPress={clearAll} testID="clear-filters" />
        ) : null}
      </View>

      {filtersOpen ? (
        <Card style={styles.filters} testID="filter-panel">
          <View style={styles.filterGroup}>
            <AppText variant="label" color="textMuted">
              Type
            </AppText>
            <SegmentedControl
              label="Type"
              options={TYPE_OPTIONS}
              value={type}
              onChange={changeType}
              testID="filter-type"
            />
          </View>

          <View style={styles.filterGroup}>
            <AppText variant="label" color="textMuted">
              Dates
            </AppText>
            <View role="radiogroup" aria-label="Dates" style={styles.chips}>
              {RANGE_OPTIONS.map((option) => (
                <Chip
                  key={option.id}
                  label={option.label}
                  selected={option.id === range}
                  onPress={() => setRange(option.id)}
                  testID={`filter-range-${option.id}`}
                />
              ))}
            </View>
            {range === 'custom' ? (
              <View style={styles.filterGroup}>
                <DateField
                  label="From"
                  value={customFrom}
                  today={today}
                  maxDate={customTo ?? today}
                  placeholder="Any day"
                  onChange={setCustomFrom}
                  onClear={() => setCustomFrom(null)}
                  testID="filter-from"
                />
                <DateField
                  label="To"
                  value={customTo}
                  today={today}
                  minDate={customFrom}
                  maxDate={today}
                  placeholder="Any day"
                  onChange={setCustomTo}
                  onClear={() => setCustomTo(null)}
                  testID="filter-to"
                />
              </View>
            ) : null}
          </View>

          {CATEGORY_GROUPS.filter((group) => type === 'all' || type === group.type).map((group) => (
            <View key={group.type} style={styles.filterGroup}>
              <AppText variant="label" color="textMuted">
                {group.title}
              </AppText>
              <View role="group" aria-label={group.title} style={styles.chips}>
                {categoriesOfType(group.type).map((category) => (
                  <Chip
                    key={category.id}
                    role="checkbox"
                    label={category.label}
                    selected={categoryIds.includes(category.id)}
                    onPress={() => toggleCategory(category.id)}
                    testID={`filter-category-${category.id}`}
                  />
                ))}
              </View>
            </View>
          ))}
        </Card>
      ) : null}
    </View>
  );

  const empty =
    transactions.length === 0 ? (
      <EmptyState
        title="No transactions yet"
        message="Everything you add shows up here, grouped by day."
        testID="transactions-empty"
      >
        <Button label="Add a transaction" icon="plus" onPress={() => navigation.navigate('Add')} />
      </EmptyState>
    ) : (
      <EmptyState
        title="Nothing matches"
        message="No transaction fits this search and these filters."
        testID="transactions-no-match"
      >
        <Button label="Clear search and filters" variant="secondary" onPress={clearAll} />
      </EmptyState>
    );

  return (
    <Screen scrollable={false} testID="transactions-screen">
      <SectionList
        sections={sections}
        keyExtractor={(transaction) => transaction.id}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        stickySectionHeadersEnabled
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        renderSectionHeader={({ section }) => (
          <View style={styles.dayHeader} testID={`day-${section.date}`}>
            <AppText
              variant="label"
              color="textMuted"
              role="heading"
              aria-level={2}
              style={styles.dayTitle}
            >
              {formatRelativeDate(section.date, today)}
            </AppText>
            <View style={styles.dayTotals}>
              {section.incomePaise > 0 ? (
                <AppText variant="label" color="success" tabular>
                  {money.formatSigned(section.incomePaise, INCOME)}
                </AppText>
              ) : null}
              {section.expensePaise > 0 ? (
                <AppText variant="label" color="textMuted" tabular>
                  {money.formatSigned(section.expensePaise, EXPENSE)}
                </AppText>
              ) : null}
            </View>
          </View>
        )}
        renderItem={({ item, index, section }) => (
          <View
            style={[
              styles.item,
              index === 0 && styles.firstItem,
              index === section.data.length - 1 && styles.lastItem,
            ]}
          >
            <TransactionRow
              transaction={item}
              onPress={() => navigation.navigate('EditTransaction', { id: item.id })}
              onDelete={() => deleteTransaction(item.id)}
            />
          </View>
        )}
      />
    </Screen>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    list: {
      ...screenPadding,
    },
    header: {
      gap: spacing.md,
      marginBottom: spacing.sm,
    },
    filterBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
    },
    filters: {
      gap: spacing.lg,
    },
    filterGroup: {
      gap: spacing.sm,
    },
    chips: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    dayHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingTop: spacing.md,
      paddingBottom: spacing.sm,
      paddingHorizontal: spacing.xs,
      backgroundColor: theme.colors.background,
    },
    // The day keeps its line; when the two totals do not fit beside it, they stack on the right.
    dayTitle: {
      flexGrow: 1,
      flexShrink: 0,
    },
    dayTotals: {
      flexShrink: 1,
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'flex-end',
      columnGap: spacing.md,
    },
    item: {
      paddingLeft: spacing.md,
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderLeftWidth: 1,
      borderRightWidth: 1,
    },
    firstItem: {
      borderTopWidth: 1,
      borderTopLeftRadius: radius.lg,
      borderTopRightRadius: radius.lg,
    },
    lastItem: {
      borderBottomWidth: 1,
      borderBottomLeftRadius: radius.lg,
      borderBottomRightRadius: radius.lg,
    },
  });
