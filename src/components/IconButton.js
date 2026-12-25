import { Pressable, StyleSheet } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { radius, TOUCH_TARGET } from '../theme/themes';
import { Icon } from './Icon';

/** A button that shows only an icon. label is required: it is what screen readers announce. */
export function IconButton({
  icon,
  label,
  onPress,
  color = 'text',
  disabled = false,
  style,
  testID,
}) {
  const theme = useTheme();
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <Icon name={icon} size={22} color={theme.colors[color]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
  pressed: { opacity: 0.6 },
  disabled: { opacity: 0.35 },
});
