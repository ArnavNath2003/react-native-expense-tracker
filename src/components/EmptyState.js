import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { useTheme } from '../theme/ThemeProvider';
import { spacing } from '../theme/themes';
import { AppText } from './AppText';

/** A small drawing of a ledger page with a coin, in the colours of the theme. */
function LedgerDrawing() {
  const { colors } = useTheme();
  return (
    <View aria-hidden>
      <Svg width={132} height={104} viewBox="0 0 132 104">
        <Rect
          x="26"
          y="10"
          width="72"
          height="88"
          rx="10"
          fill={colors.surface}
          stroke={colors.borderStrong}
          strokeWidth="2"
        />
        <Rect x="38" y="26" width="34" height="6" rx="3" fill={colors.primary} />
        <Rect x="38" y="44" width="48" height="5" rx="2.5" fill={colors.border} />
        <Rect x="38" y="58" width="40" height="5" rx="2.5" fill={colors.border} />
        <Rect x="38" y="72" width="26" height="5" rx="2.5" fill={colors.border} />
        <Circle
          cx="100"
          cy="72"
          r="22"
          fill={colors.primarySoft}
          stroke={colors.primary}
          strokeWidth="2"
        />
        <Path
          d="M92 62h16M92 69h16M95 62c9 0 9 12 0 12l10 10"
          stroke={colors.primary}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Svg>
    </View>
  );
}

/** Shown where a list or a chart has nothing to display yet. children are the action buttons. */
export function EmptyState({ title, message, showDrawing = false, children, testID }) {
  return (
    <View style={styles.box} testID={testID}>
      {showDrawing ? <LedgerDrawing /> : null}
      <AppText variant="heading" style={styles.centred}>
        {title}
      </AppText>
      <AppText color="textMuted" style={styles.centred}>
        {message}
      </AppText>
      {children ? <View style={styles.actions}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
  },
  centred: {
    textAlign: 'center',
  },
  actions: {
    alignSelf: 'stretch',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
});
