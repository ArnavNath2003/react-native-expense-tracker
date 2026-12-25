import { StyleSheet, View } from 'react-native';

import { getCategory } from '../domain/categories';
import { useMoney } from '../hooks/useMoney';
import { useTheme } from '../theme/ThemeProvider';
import { spacing } from '../theme/themes';
import { AppText } from './AppText';
import { CategoryIcon } from './CategoryIcon';
import { Icon } from './Icon';
import { ProgressBar } from './ProgressBar';
import { SampleTag } from './SampleTag';

const STATUS_COLORS = {
  ok: 'textMuted',
  near: 'warning',
  over: 'danger',
};

/** "₹1,800 left", "₹300 left, near the limit" or "Over budget by ₹649". */
export function budgetStatusText(budget, formatMoney) {
  if (budget.status === 'over') {
    return `Over budget by ${formatMoney(-budget.remainingPaise)}`;
  }
  const left = `${formatMoney(budget.remainingPaise)} left`;
  return budget.status === 'near' ? `${left}, near the limit` : left;
}

/**
 * One budget: category, spent / limit, a meter and a line of status text.
 * budget is a row of selectBudgetProgress(). A warning is shown as an icon and words as well
 * as colour. action is an optional control placed at the end of the status line.
 */
export function BudgetMeter({ budget, action }) {
  const { colors } = useTheme();
  const money = useMoney();
  const category = getCategory(budget.categoryId);
  const statusColor = STATUS_COLORS[budget.status];

  return (
    <View style={styles.meter} testID={`budget-meter-${budget.categoryId}`}>
      <View style={styles.line}>
        <CategoryIcon categoryId={budget.categoryId} size={32} />
        <AppText variant="bodyStrong" numberOfLines={1} style={styles.name}>
          {category.label}
        </AppText>
        <AppText variant="label" color="textMuted" tabular>
          {money.format(budget.spentPaise)} / {money.format(budget.limitPaise)}
        </AppText>
      </View>
      <ProgressBar
        percent={budget.percent}
        status={budget.status}
        label={`${category.label} budget, ${budget.percent} percent used`}
      />
      <View style={styles.line}>
        <View style={styles.status}>
          {budget.status === 'ok' ? null : (
            <Icon name="alert" size={16} color={colors[statusColor]} />
          )}
          <AppText variant="caption" color={statusColor} style={styles.statusText}>
            {budgetStatusText(budget, money.format)}
          </AppText>
        </View>
        {budget.isSample ? <SampleTag /> : null}
        {action}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  meter: {
    gap: spacing.sm,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  name: {
    flex: 1,
  },
  status: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  statusText: {
    flexShrink: 1,
  },
});
