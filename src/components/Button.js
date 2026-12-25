import { Pressable, StyleSheet } from 'react-native';

import { useThemedStyles, useTheme } from '../theme/ThemeProvider';
import { radius, spacing, TOUCH_TARGET } from '../theme/themes';
import { AppText } from './AppText';
import { Icon } from './Icon';

const TEXT_COLORS = {
  primary: 'onPrimary',
  secondary: 'text',
  danger: 'onDanger',
  quiet: 'primary',
  quietDanger: 'danger',
};

/** variant: "primary", "secondary", "danger", "quiet" (text only) or "quietDanger". */
export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  style,
  testID,
}) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const textColor = TEXT_COLORS[variant];

  return (
    <Pressable
      role="button"
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {icon ? <Icon name={icon} size={20} color={theme.colors[textColor]} /> : null}
      <AppText variant="bodyStrong" color={textColor} numberOfLines={1}>
        {label}
      </AppText>
    </Pressable>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    base: {
      minHeight: TOUCH_TARGET + 4,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.xl,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: 'transparent',
    },
    primary: { backgroundColor: theme.colors.primary },
    secondary: { backgroundColor: theme.colors.surface, borderColor: theme.colors.borderStrong },
    danger: { backgroundColor: theme.colors.danger },
    quiet: { paddingHorizontal: spacing.md },
    quietDanger: { paddingHorizontal: spacing.md },
    pressed: { opacity: 0.75 },
    disabled: { opacity: 0.45 },
  });
