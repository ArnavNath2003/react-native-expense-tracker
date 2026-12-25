import { StyleSheet, View } from 'react-native';

import { spacing } from '../theme/themes';
import { AppText } from './AppText';
import { IconButton } from './IconButton';

/** The title row of a screen. onBack adds a back button; right is an optional control. */
export function ScreenHeader({ title, subtitle, onBack, right }) {
  return (
    <View style={styles.header}>
      {onBack ? (
        <IconButton
          icon="chevronLeft"
          label="Back"
          onPress={onBack}
          style={styles.back}
          testID="header-back"
        />
      ) : null}
      <View style={styles.titles}>
        <AppText variant="title" role="heading" aria-level={1}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" color="textMuted">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 44,
  },
  back: {
    marginLeft: -spacing.md,
  },
  titles: {
    flex: 1,
  },
});
