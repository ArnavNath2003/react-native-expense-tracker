import { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useReducedMotion } from '../hooks/useReducedMotion';
import { useStore, useStoreActions } from '../state/StoreProvider';
import { useThemedStyles } from '../theme/ThemeProvider';
import { radius, spacing } from '../theme/themes';
import { AppText } from './AppText';
import { Button } from './Button';

const NOTICE_MS = 4000;
const UNDO_MS = 7000;
/** Height kept free below the bar for the tab bar and its raised Add button. */
const CLEARANCE = 92;

/** "1 budget" or "6 budgets"; nothing for zero. */
function countOf(count, singular, plural) {
  if (!count) {
    return null;
  }
  return `${count} ${count === 1 ? singular : plural}`;
}

const MESSAGES = {
  'transaction-added': (notice) =>
    notice.transactionType === 'income' ? 'Income added' : 'Expense added',
  'transaction-updated': () => 'Changes saved',
  'transaction-deleted': () => 'Transaction deleted',
  'transaction-restored': () => 'Transaction restored',
  'budget-saved': () => 'Budget saved',
  'budget-removed': () => 'Budget removed',
  'sample-loaded': () => 'Sample data loaded',
  'sample-removed': () => 'Sample data removed',
  'data-erased': () => 'All transactions and budgets erased',
  'export-done': ({ transactionCount, budgetCount }) => {
    const parts = [
      countOf(transactionCount, 'transaction', 'transactions'),
      countOf(budgetCount, 'budget', 'budgets'),
    ].filter(Boolean);
    return `Exported ${parts.join(' and ')} as CSV`;
  },
  'export-empty': () => 'There are no transactions or budgets to export yet',
  'export-unavailable': () => 'Sharing files is not available on this device',
  'export-failed': () => 'The export did not work. Please try again.',
  'save-failed': () => 'Could not save on this device. Storage may be full or blocked.',
};

export function noticeMessage(notice) {
  return MESSAGES[notice.type](notice);
}

/**
 * The short message that slides in above the tab bar after an action. After a delete it offers
 * "Undo" for a few seconds. It closes by itself and never moves when motion is reduced.
 */
export function NoticeBar() {
  const { notice, lastDeleted } = useStore();
  const { dismissNotice, undoDelete } = useStoreActions();
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const [appear] = useState(() => new Animated.Value(0));
  const canUndo = Boolean(lastDeleted);

  useEffect(() => {
    if (!notice) {
      return undefined;
    }
    if (reducedMotion) {
      appear.setValue(1);
    } else {
      appear.setValue(0);
      Animated.timing(appear, {
        toValue: 1,
        duration: 180,
        useNativeDriver: Platform.OS !== 'web',
      }).start();
    }
    const timer = setTimeout(dismissNotice, canUndo ? UNDO_MS : NOTICE_MS);
    return () => clearTimeout(timer);
  }, [notice, canUndo, reducedMotion, appear, dismissNotice]);

  if (!notice) {
    return null;
  }

  const slide = appear.interpolate({ inputRange: [0, 1], outputRange: [12, 0] });
  return (
    <View style={[styles.layer, { bottom: insets.bottom + CLEARANCE }]}>
      <Animated.View
        role="status"
        aria-live="polite"
        testID="notice-bar"
        style={[styles.bar, { opacity: appear, transform: [{ translateY: slide }] }]}
      >
        <AppText variant="label" color="background" style={styles.message}>
          {noticeMessage(notice)}
        </AppText>
        {canUndo ? (
          <Button
            label="Undo"
            variant="quiet"
            icon="undo"
            onPress={undoDelete}
            style={styles.undo}
            testID="notice-undo"
          />
        ) : null}
      </Animated.View>
    </View>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    layer: {
      position: 'absolute',
      left: spacing.lg,
      right: spacing.lg,
      alignItems: 'center',
      pointerEvents: 'box-none',
    },
    bar: {
      width: '100%',
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingLeft: spacing.lg,
      paddingRight: spacing.xs,
      paddingVertical: spacing.xs,
      borderRadius: radius.md,
      backgroundColor: theme.colors.text,
      boxShadow: `0 6px 18px ${theme.colors.shadow}`,
    },
    message: {
      flex: 1,
      paddingVertical: spacing.sm,
    },
    undo: {
      backgroundColor: theme.colors.background,
    },
  });
