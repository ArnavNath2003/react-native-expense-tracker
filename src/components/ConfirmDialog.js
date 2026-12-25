import { Modal, StyleSheet, View } from 'react-native';

import { useReducedMotion } from '../hooks/useReducedMotion';
import { useThemedStyles } from '../theme/ThemeProvider';
import { radius, spacing } from '../theme/themes';
import { AppText } from './AppText';
import { Button } from './Button';

/** Asks before an action that cannot be undone. Cancel, the back button and Escape all cancel. */
export function ConfirmDialog({ visible, title, message, confirmLabel, onConfirm, onCancel }) {
  const styles = useThemedStyles(createStyles);
  const reducedMotion = useReducedMotion();

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType={reducedMotion ? 'none' : 'fade'}
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View role="alertdialog" aria-modal aria-label={title} style={styles.dialog}>
          <AppText variant="heading" role="heading">
            {title}
          </AppText>
          <AppText color="textMuted">{message}</AppText>
          <View style={styles.actions}>
            <Button label="Cancel" variant="secondary" onPress={onCancel} style={styles.action} />
            <Button
              label={confirmLabel}
              variant="danger"
              onPress={onConfirm}
              style={styles.action}
              testID="confirm-dialog-confirm"
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.xxl,
      backgroundColor: theme.colors.overlay,
    },
    dialog: {
      width: '100%',
      maxWidth: 400,
      gap: spacing.md,
      padding: spacing.xxl,
      borderRadius: radius.lg,
      backgroundColor: theme.colors.surface,
    },
    actions: {
      flexDirection: 'row',
      gap: spacing.md,
      marginTop: spacing.sm,
    },
    action: {
      flex: 1,
      paddingHorizontal: spacing.md,
    },
  });
