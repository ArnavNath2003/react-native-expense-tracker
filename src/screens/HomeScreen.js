import { useMemo } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { AppText } from '../components/AppText';
import { BudgetMeter } from '../components/BudgetMeter';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { Screen } from '../components/Screen';
import { ScreenHeader } from '../components/ScreenHeader';
import { TransactionRow } from '../components/TransactionRow';
import { formatMonth, formatMonthName, monthKeyOf } from '../domain/dates';
import { useMoney } from '../hooks/useMoney';
import { useToday } from '../hooks/useToday';
import {
  selectBudgetProgress,
  selectBudgetSummary,
  selectHasSampleData,
  selectMonthTotals,
  selectRecentTransactions,
} from '../state/selectors';
import { useStore, useStoreActions } from '../state/StoreProvider';
import { useThemedStyles } from '../theme/ThemeProvider';
import { radius, spacing, variantForLength } from '../theme/themes';

const RECENT_COUNT = 5;
const BUDGETS_SHOWN = 3;
/** The month's spending stays on one line on a 360 px phone: long totals get a smaller size. */
const SPENT_STEPS = [
  { maxLength: 12, variant: 'hero' },
  { maxLength: 17, variant: 'title' },
  { variant: 'heading' },
];
const IS_WEB = Platform.OS === 'web';

/** The month at a glance: totals, budget progress and the latest transactions. */
export function HomeScreen({ navigation }) {
  const state = useStore();
  const { loadSampleData, removeSampleData } = useStoreActions();
  const { transactions, budgets } = state;
  const today = useToday();
  const money = useMoney();
  const styles = useThemedStyles(createStyles);
  const month = monthKeyOf(today);

  const totals = useMemo(() => selectMonthTotals(transactions, month), [transactions, month]);
  const recent = useMemo(
    () => selectRecentTransactions(transactions, RECENT_COUNT),
    [transactions],
  );
  const budgetProgress = useMemo(
    () => selectBudgetProgress(transactions, budgets, month),
    [transactions, budgets, month],
  );
  const budgetSummary = selectBudgetSummary(budgetProgress);
  const fullestBudgets = [...budgetProgress]
    .sort((a, b) => b.percent - a.percent)
    .slice(0, BUDGETS_SHOWN);
  const hasSampleData = selectHasSampleData(state);
  const hasTransactions = transactions.length > 0;
  const spentText = money.format(totals.expensePaise);

  return (
    <Screen testID="home-screen">
      <ScreenHeader
        title="Kharcha"
        subtitle={formatMonth(month)}
        right={
          IS_WEB ? (
            <View style={styles.demoTag} testID="demo-tag">
              <AppText variant="small" color="textMuted">
                Web demo
              </AppText>
            </View>
          ) : null
        }
      />

      {hasSampleData ? (
        <View style={styles.sampleBanner} testID="sample-banner">
          <View style={styles.sampleText}>
            <AppText variant="bodyStrong" color="warning">
              Sample data is loaded
            </AppText>
            <AppText variant="caption" color="warning">
              Entries marked “Sample” are made up.
            </AppText>
          </View>
          <Button
            label="Remove"
            variant="secondary"
            onPress={removeSampleData}
            testID="remove-sample"
          />
        </View>
      ) : null}

      <View style={styles.summary}>
        <AppText variant="label" color="onSummaryMuted">
          Spent in {formatMonthName(month)}
        </AppText>
        <AppText
          variant={variantForLength(spentText, SPENT_STEPS)}
          color="onSummary"
          testID="month-spent"
        >
          {spentText}
        </AppText>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <AppText variant="caption" color="onSummaryMuted">
              Income
            </AppText>
            <AppText variant="bodyStrong" color="onSummary" testID="month-income">
              {money.format(totals.incomePaise)}
            </AppText>
          </View>
          <View style={styles.summaryItem}>
            <AppText variant="caption" color="onSummaryMuted">
              Balance
            </AppText>
            <AppText variant="bodyStrong" color="onSummary" testID="month-balance">
              {money.format(totals.balancePaise)}
            </AppText>
          </View>
        </View>
      </View>

      {hasTransactions ? null : (
        <Card>
          <EmptyState
            showDrawing
            title="Nothing recorded yet"
            message="Add your first transaction, or load sample data to see how the app looks in use."
            testID="home-empty"
          >
            <Button
              label="Add a transaction"
              icon="plus"
              onPress={() => navigation.navigate('Add')}
              testID="home-add"
            />
            <Button
              label="Load sample data"
              variant="secondary"
              onPress={loadSampleData}
              testID="load-sample"
            />
            <AppText variant="caption" color="textMuted" style={styles.centred}>
              Sample data is made up and marked “Sample”. You can remove it at any time.
            </AppText>
          </EmptyState>
        </Card>
      )}

      <Card style={styles.section}>
        <View style={styles.sectionHeader}>
          <AppText variant="heading" role="heading" aria-level={2}>
            Budgets
          </AppText>
          <Button
            label={budgetSummary.count > 0 ? 'Manage' : 'Set a budget'}
            variant="quiet"
            onPress={() => navigation.navigate('Budgets')}
            testID="open-budgets"
          />
        </View>
        {budgetSummary.count === 0 ? (
          <AppText color="textMuted">
            Give a category a monthly limit and follow it here as the month goes on.
          </AppText>
        ) : (
          <>
            <AppText color="textMuted">
              {money.format(budgetSummary.spentPaise)} of {money.format(budgetSummary.limitPaise)}{' '}
              spent
              {budgetSummary.overCount > 0
                ? ` · ${budgetSummary.overCount} over ${budgetSummary.overCount === 1 ? 'its limit' : 'their limits'}`
                : ''}
            </AppText>
            {fullestBudgets.map((budget) => (
              <BudgetMeter key={budget.categoryId} budget={budget} />
            ))}
          </>
        )}
      </Card>

      {hasTransactions ? (
        <Card style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText variant="heading" role="heading" aria-level={2}>
              Recent transactions
            </AppText>
            <Button
              label="See all"
              variant="quiet"
              onPress={() => navigation.navigate('Transactions')}
              testID="see-all"
            />
          </View>
          <View>
            {recent.map((transaction) => (
              <TransactionRow
                key={transaction.id}
                transaction={transaction}
                showDate
                onPress={() => navigation.navigate('EditTransaction', { id: transaction.id })}
              />
            ))}
          </View>
        </Card>
      ) : null}
    </Screen>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    sampleBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      padding: spacing.lg,
      borderRadius: radius.lg,
      backgroundColor: theme.colors.warningSoft,
    },
    sampleText: {
      flex: 1,
      gap: 2,
    },
    summary: {
      gap: spacing.xs,
      padding: spacing.xl,
      borderRadius: radius.lg,
      backgroundColor: theme.colors.summary,
    },
    // Income and balance share the line and stack when an amount is too long for half of it.
    summaryRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: spacing.lg,
      rowGap: spacing.md,
      marginTop: spacing.md,
      paddingTop: spacing.md,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.colors.onSummaryMuted,
    },
    summaryItem: {
      flexGrow: 1,
      minWidth: '40%',
      gap: 2,
    },
    demoTag: {
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
    },
    section: {
      gap: spacing.md,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
      marginRight: -spacing.md,
      minHeight: 32,
    },
    centred: {
      textAlign: 'center',
    },
  });
