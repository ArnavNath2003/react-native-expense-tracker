/**
 * Web addresses of the screens.
 *
 * The web build is hosted under a sub-path (experiments.baseUrl in app.json). Expo replaces
 * process.env.EXPO_BASE_URL with that value at build time, and React Navigation is told to
 * expect every address below it. In development and in tests the base path is empty.
 */
const basePath = (process.env.EXPO_BASE_URL ?? '').replace(/^\/+|\/+$/g, '');

export const linking = {
  prefixes: [],
  config: {
    ...(basePath ? { path: basePath } : null),
    initialRouteName: 'Tabs',
    screens: {
      Tabs: {
        screens: {
          Home: '',
          Transactions: 'transactions',
          Add: 'add',
          Stats: 'stats',
          Settings: 'settings',
        },
      },
      EditTransaction: 'transactions/:id',
      Budgets: 'budgets',
      NotFound: '*',
    },
  },
};
