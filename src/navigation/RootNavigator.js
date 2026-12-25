import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  useIsFocused,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useMemo } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { AddTransactionScreen } from '../screens/AddTransactionScreen';
import { BudgetsScreen } from '../screens/BudgetsScreen';
import { EditTransactionScreen } from '../screens/EditTransactionScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { NotFoundScreen } from '../screens/NotFoundScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { StatsScreen } from '../screens/StatsScreen';
import { TransactionsScreen } from '../screens/TransactionsScreen';
import { useTheme } from '../theme/ThemeProvider';
import { linking } from './linking';
import { TabBar } from './TabBar';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const renderTabBar = (props) => <TabBar {...props} />;
const documentTitle = {
  formatter: (options, route) => `${options?.title ?? route?.name ?? 'Kharcha'} · Kharcha`,
};

/**
 * Wraps every tab screen. In a browser React Navigation keeps the tabs that are not open
 * rendered underneath the open one, where the Tab key could still reach their buttons.
 * Hiding them with "visibility" takes them out of the focus order and keeps their scroll position.
 */
function TabScene({ children }) {
  const isFocused = useIsFocused();
  return <View style={[styles.scene, !isFocused && styles.hiddenScene]}>{children}</View>;
}

const renderTabScene = ({ children }) => <TabScene>{children}</TabScene>;

function Tabs() {
  return (
    <Tab.Navigator
      screenLayout={renderTabScene}
      tabBar={renderTabBar}
      backBehavior="history"
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Home' }} />
      <Tab.Screen
        name="Transactions"
        component={TransactionsScreen}
        options={{ title: 'Transactions' }}
      />
      <Tab.Screen
        name="Add"
        component={AddTransactionScreen}
        options={{ title: 'Add transaction' }}
      />
      <Tab.Screen name="Stats" component={StatsScreen} options={{ title: 'Stats' }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
    </Tab.Navigator>
  );
}

/**
 * Navigation tree: a native stack whose first screen is the tab navigator. "Edit transaction"
 * and "Budgets" are pushed on top of the tabs. On the web the same tree is mapped to addresses
 * (see linking.js), so the browser's back button and a page reload work.
 */
export function RootNavigator() {
  const theme = useTheme();
  const navigationTheme = useMemo(() => {
    const base = theme.isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: theme.colors.primary,
        background: theme.colors.background,
        card: theme.colors.surface,
        text: theme.colors.text,
        border: theme.colors.border,
      },
    };
  }, [theme]);

  return (
    <NavigationContainer
      theme={navigationTheme}
      linking={Platform.OS === 'web' ? linking : undefined}
      documentTitle={documentTitle}
    >
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Tabs" component={Tabs} options={{ title: 'Kharcha' }} />
        <Stack.Screen
          name="EditTransaction"
          component={EditTransactionScreen}
          options={{ title: 'Edit transaction' }}
        />
        <Stack.Screen name="Budgets" component={BudgetsScreen} options={{ title: 'Budgets' }} />
        <Stack.Screen
          name="NotFound"
          component={NotFoundScreen}
          options={{ title: 'Page not found' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  scene: {
    flex: 1,
  },
  hiddenScene: Platform.select({ web: { visibility: 'hidden' }, default: null }),
});
