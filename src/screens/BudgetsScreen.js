import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '../components/AppText';
import { BudgetMeter } from '../components/BudgetMeter';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { CategoryIcon } from '../components/CategoryIcon';
import { Icon } from '../components/Icon';
import { ProgressBar } from '../components/ProgressBar';
import { Screen } from '../components/Screen';
import { ScreenHeader } from '../components/ScreenHeader';
import { TextField } from '../components/TextField';
import { categoriesOfType, EXPENSE } from '../domain/categories';
import { formatMonth, monthKeyOf } from '../domain/dates';
import { paiseToInputText } from '../domain/money';
import { validateAmount } from '../domain/validation';
import { useMoney } from '../hooks/useMoney';
import { useToday } from '../hooks/useToday';
import { selectBudgetProgress, selectBudgetSummary } from '../state/selectors';
import { useStore, useStoreActions } from '../state/StoreProvider';
import { useThemedStyles, useTheme } from '../theme/ThemeProvider';
import { radius, spacing } from '../theme/themes';

function summaryStatus(summary) {
  if (summary.spentPaise > summary.limitPaise) {
    return 'over';
  }
  return summary.spentPaise * 5 >= summary.limitPaise * 4 ? 'near' : 'ok';
}

/** A monthly limit per expense category, with this month's progress and an editor for each. */
export function BudgetsScreen({ navigation }) {
  const { transactions, budgets } = useStore();
  const { setBudget, removeBudget } = useStoreActions();
  const today = useToday();
  const money = useMoney();
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const month = monthKeyOf(today);

  const [editingId, setEditingId] = useState(null);
  const [limitText, setLimitText] = useState('');
  const [limitError, setLimitError] = useState(null);

  const progress = useMemo(
    () => selectBudgetProgress(transactions, budgets, month),
    [transactions, budgets, month],
  );
  const summary = selectBudgetSummary(progress);
  const progressByCategory = new Map(progress.map((budget) => [budget.categoryId, budget]));

  const goBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('Tabs', { screen: 'Home' });
    }
  };
  const openEditor = (categoryId) => {
    const current = budgets[categoryId];
    setEditingId(categoryId);
    setLimitText(current ? paiseToInputText(current.limitPaise) : '');
    setLimitError(null);
  };
  const closeEditor = () => setEditingId(null);
  const saveLimit = () => {
    const { paise, error } = validateAmount(limitText);
    if (error) {
      setLimitError(error);
      return;
    }
    setBudget(editingId, paise);
    closeEditor();
  };

  return (
    <Screen testID="budgets-screen">
      <ScreenHeader
        title="Budgets"
        subtitle={`Monthly limits · ${formatMonth(month)}`}
        onBack={goBack}
      />

      {summary.count > 0 ? (
        <Card style={styles.card}>
          <AppText variant="label" color="textMuted">
            All budgets this month
          </AppText>
          <AppText variant="heading" testID="budget-total">
            {money.format(summary.spentPaise)} of {money.format(summary.limitPaise)}
          </AppText>
          <ProgressBar
            percent={summary.percent}
            status={summaryStatus(summary)}
            label={`All budgets, ${summary.percent} percent used`}
          />
          {summary.overCount > 0 ? (
            <View style={styles.warning} role="alert" testID="over-budget-warning">
              <Icon name="alert" size={20} color={theme.colors.danger} />
              <AppText variant="label" color="danger" style={styles.warningText}>
                {summary.overCount === 1
                  ? '1 category is over its budget.'
                  : `${summary.overCount} categories are over their budgets.`}
              </AppText>
            </View>
          ) : null}
        </Card>
      ) : (
        <AppText color="textMuted">
          Choose a category and give it a limit for the month. Kharcha then shows how much of it is
          used and warns you when you go over.
        </AppText>
      )}

      {categoriesOfType(EXPENSE).map((category) => {
        const budget = progressByCategory.get(category.id);
        const isEditing = editingId === category.id;
        return (
          <Card key={category.id} style={styles.card} testID={`budget-${category.id}`}>
            {budget ? (
              <BudgetMeter
                budget={budget}
                action={
                  isEditing ? null : (
                    <Button
                      label="Change"
                      variant="quiet"
                      onPress={() => openEditor(category.id)}
                      style={styles.rowAction}
                      testID={`budget-edit-${category.id}`}
                    />
                  )
                }
              />
            ) : (
              <View style={styles.unset}>
                <CategoryIcon categoryId={category.id} size={32} />
                <View style={styles.unsetName}>
                  <AppText variant="bodyStrong">{category.label}</AppText>
                  <AppText variant="caption" color="textMuted">
                    No budget
                  </AppText>
                </View>
                {isEditing ? null : (
                  <Button
                    label="Set a limit"
                    variant="quiet"
                    onPress={() => openEditor(category.id)}
                    style={styles.rowAction}
                    testID={`budget-edit-${category.id}`}
                  />
                )}
              </View>
            )}

            {isEditing ? (
              <View style={styles.editor}>
                <TextField
                  label={`Monthly limit for ${category.label}`}
                  prefix={money.symbol}
                  value={limitText}
                  onChangeText={(text) => {
                    setLimitText(text);
                    setLimitError(null);
                  }}
                  error={limitError}
                  placeholder="0"
                  keyboardType="decimal-pad"
                  inputMode="decimal"
                  maxLength={16}
                  returnKeyType="done"
                  onSubmitEditing={saveLimit}
                  autoFocus
                  nativeID="budget-input"
                  testID="budget-input"
                />
                <View style={styles.editorActions}>
                  <Button
                    label="Save"
                    onPress={saveLimit}
                    style={styles.editorAction}
                    testID="budget-save"
                  />
                  <Button
                    label="Cancel"
                    variant="secondary"
                    onPress={closeEditor}
                    style={styles.editorAction}
                  />
                </View>
                {budget ? (
                  <Button
                    label="Remove this budget"
                    variant="quietDanger"
                    icon="trash"
                    onPress={() => {
                      removeBudget(category.id);
                      closeEditor();
                    }}
                    testID="budget-remove"
                  />
                ) : null}
              </View>
            ) : null}
          </Card>
        );
      })}
    </Screen>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    card: {
      gap: spacing.md,
    },
    warning: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      padding: spacing.md,
      borderRadius: radius.md,
      backgroundColor: theme.colors.dangerSoft,
    },
    warningText: {
      flex: 1,
    },
    unset: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    unsetName: {
      flex: 1,
      gap: 2,
    },
    rowAction: {
      minHeight: 36,
      marginRight: -spacing.md,
    },
    editor: {
      gap: spacing.md,
    },
    editorActions: {
      flexDirection: 'row',
      gap: spacing.md,
    },
    editorAction: {
      flex: 1,
    },
  });
