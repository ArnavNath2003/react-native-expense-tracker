import { StyleSheet, View } from 'react-native';

import { useThemedStyles } from '../theme/ThemeProvider';
import { radius, spacing } from '../theme/themes';
import { AppText } from './AppText';

/** Marks an entry that belongs to the made-up sample data. */
export function SampleTag() {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.tag}>
      <AppText variant="small" color="warning">
        Sample
      </AppText>
    </View>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    tag: {
      paddingHorizontal: spacing.sm - 2,
      paddingVertical: 1,
      borderRadius: radius.sm - 2,
      backgroundColor: theme.colors.warningSoft,
    },
  });
