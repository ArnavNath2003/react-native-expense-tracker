import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useThemedStyles } from '../theme/ThemeProvider';
import { spacing } from '../theme/themes';

/**
 * The frame of every screen: theme background, room for the status bar and, unless the screen
 * brings its own list, a scroll view with the standard padding.
 */
export function Screen({ children, scrollable = true, testID }) {
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { paddingTop: insets.top }]} testID={testID}>
      {scrollable ? (
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        children
      )}
    </View>
  );
}

/**
 * Padding shared by scrolling screens and by the lists that scroll on their own. The space at
 * the bottom lets the last item scroll clear of the raised Add button and of the notice bar.
 */
export const screenPadding = {
  paddingHorizontal: spacing.lg,
  paddingTop: spacing.lg,
  paddingBottom: spacing.xxxl * 3,
};

const createStyles = (theme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    content: {
      ...screenPadding,
      gap: spacing.lg,
    },
  });
