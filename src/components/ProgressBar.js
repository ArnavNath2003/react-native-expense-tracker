import { StyleSheet, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

/**
 * A budget meter. The fill and its track come from the same colour family, and the family
 * follows the status: "ok", "near" (close to the limit) or "over".
 */
export function ProgressBar({ percent, status = 'ok', label }) {
  const { colors } = useTheme();
  const palette = {
    ok: { fill: colors.primary, track: colors.primarySoft },
    near: { fill: colors.warningFill, track: colors.warningSoft },
    over: { fill: colors.danger, track: colors.dangerSoft },
  }[status];
  const shown = Math.max(0, Math.min(100, percent));

  return (
    <View
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={shown}
      style={[styles.track, { backgroundColor: palette.track }]}
    >
      <View style={[styles.fill, { width: `${shown}%`, backgroundColor: palette.fill }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: {
    height: 8,
    borderRadius: 4,
  },
});
