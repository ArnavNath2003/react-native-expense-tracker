import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { NoticeBar } from './src/components/NoticeBar';
import { TodayProvider } from './src/hooks/useToday';
import { RootNavigator } from './src/navigation/RootNavigator';
import { LoadErrorScreen } from './src/screens/LoadErrorScreen';
import { StoreProvider, useStore, useStoreLoad } from './src/state/StoreProvider';
import { ThemeProvider, useTheme } from './src/theme/ThemeProvider';
import { MAX_CONTENT_WIDTH } from './src/theme/themes';

/**
 * The visible frame. On a phone the column fills the screen. On a tablet or in a desktop
 * browser the app stays a phone-width column in the middle of a plain backdrop.
 */
function Frame() {
  const theme = useTheme();
  const { isHydrated } = useStore();
  const { loadError } = useStoreLoad();

  let content = null;
  if (loadError) {
    content = <LoadErrorScreen />;
  } else if (isHydrated) {
    content = <RootNavigator />;
  }

  return (
    <View style={[styles.backdrop, { backgroundColor: theme.colors.backdrop }]}>
      <View
        style={[
          styles.column,
          {
            backgroundColor: theme.colors.background,
            boxShadow: `0 0 0 1px ${theme.colors.border}`,
          },
        ]}
      >
        {content}
        <NoticeBar />
      </View>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
    </View>
  );
}

function ThemedApp() {
  const { settings } = useStore();
  return (
    <ThemeProvider preference={settings.theme}>
      <Frame />
    </ThemeProvider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <TodayProvider>
          <ThemedApp />
        </TodayProvider>
      </StoreProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
  },
  column: {
    flex: 1,
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
  },
});
