import { Pressable, StyleSheet, View } from 'react-native';

import { getCategory, getPaymentModeLabel, INCOME } from '../domain/categories';
import { formatRelativeDate } from '../domain/dates';
import { useMoney } from '../hooks/useMoney';
import { useToday } from '../hooks/useToday';
import { spacing } from '../theme/themes';
import { AppText } from './AppText';
import { CategoryIcon } from './CategoryIcon';
import { IconButton } from './IconButton';
import { SampleTag } from './SampleTag';

/**
 * One transaction in a list. Pressing the row opens it for editing; onDelete adds a delete
 * button. showDate puts the day in the second line, for lists that are not grouped by day.
 */
export function TransactionRow({ transaction, onPress, onDelete, showDate = false }) {
  const money = useMoney();
  const today = useToday();
  const category = getCategory(transaction.categoryId);
  const isIncome = transaction.type === INCOME;
  const title = transaction.note || category.label;
  const details = [
    showDate ? formatRelativeDate(transaction.date, today) : null,
    category.label,
    getPaymentModeLabel(transaction.paymentMode),
  ]
    .filter(Boolean)
    .join(' · ');
  const amount = money.formatSigned(transaction.amountPaise, transaction.type);
  const spoken = [
    title,
    `${isIncome ? 'income' : 'expense'} of ${money.format(transaction.amountPaise)}`,
    details,
    transaction.isSample ? 'sample data' : null,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <View style={styles.row}>
      <Pressable
        role="button"
        aria-label={`${spoken}. Edit`}
        onPress={onPress}
        testID={`transaction-${transaction.id}`}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
      >
        <CategoryIcon categoryId={transaction.categoryId} size={40} />
        <View style={styles.texts}>
          <AppText variant="bodyStrong" numberOfLines={1}>
            {title}
          </AppText>
          <View style={styles.detailLine}>
            <AppText variant="caption" color="textMuted" numberOfLines={1} style={styles.details}>
              {details}
            </AppText>
            {transaction.isSample ? <SampleTag /> : null}
          </View>
        </View>
        <AppText variant="bodyStrong" color={isIncome ? 'success' : 'text'} tabular>
          {amount}
        </AppText>
      </Pressable>
      {onDelete ? (
        <IconButton
          icon="trash"
          label={`Delete ${title}`}
          color="textMuted"
          onPress={onDelete}
          testID={`delete-${transaction.id}`}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  main: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  pressed: {
    opacity: 0.6,
  },
  texts: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  detailLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  details: {
    flexShrink: 1,
  },
});
