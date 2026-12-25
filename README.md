# Kharcha

An offline-first personal expense tracker for phones, built with React Native and Expo ("kharcha" is the Hindi word for spending). This is a demo project: all data stays on the device.

Live demo: https://arnavnath2003.github.io/react-native-expense-tracker/

The live demo is the web export of the same code, shown as a phone-width column and marked "Web demo" on Home. On a first visit it is empty; press "Load sample data" on Home to fill it with made-up transactions, which are marked "Sample" everywhere.

## Screenshots

Captured from the web build in a headless browser at phone size (390 x 844).

| Home                                                                                         | Add                                                                            | Transactions                                                                        |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| ![Home: month totals, budget progress and the sample-data banner](docs/screenshots/home.png) | ![Add: amount, category grid, date and payment mode](docs/screenshots/add.png) | ![Transactions grouped by day with daily totals](docs/screenshots/transactions.png) |

| Stats                                                                            | Budgets                                                                                | Dark theme                                                |
| -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| ![Stats: donut chart by category and top categories](docs/screenshots/stats.png) | ![Budgets with progress bars and an over-budget warning](docs/screenshots/budgets.png) | ![Home in the dark theme](docs/screenshots/home-dark.png) |

## Features

- **Home**: spent, income and balance for the current month, the three fullest budgets, the five latest transactions, and an empty state with "Add a transaction" and "Load sample data".
- **Add and edit**: expense or income, an amount field with validation, a category grid with icons drawn in SVG, a date picked on a small calendar of its own (days after today cannot be picked), a payment mode (Cash, UPI, Card, Bank transfer) that is only a label, and an optional note. Editing happens on a separate stack screen, which can also delete the transaction.
- **Transactions**: a `SectionList` grouped by day with each day's totals, search over note, category, payment mode and amount, filters for type, category and date range (this month, last month or custom dates), and delete with an "Undo" bar.
- **Stats**: a month selector, a donut chart of spending by category, a bar chart of daily spending (press a bar to read that day), the top categories, and a comparison with the previous month. A month that is still running is compared like for like (1st to today's day number in both months).
- **Budgets**: a monthly limit per expense category, progress bars that turn amber from 80 % and red above the limit, and a warning when categories are over budget.
- **Settings**: currency symbol (₹ by default; Rs, $, €, £ only relabel amounts), Indian digit grouping (₹1,23,456.50), theme (System, Light, Dark), export of all transactions and budgets as one CSV file, load or remove sample data, erase all data after a confirmation, and an About section.
- **Offline-first**: no account, no server, no network requests for data, no analytics. Everything is saved on the device with AsyncStorage (in a browser that is `localStorage`).
- **Sample data**: about three months of made-up entries ending today, plus six sample budgets. Every sample item carries a "Sample" tag, a banner on Home says sample data is loaded, and it can be removed without touching your own entries.

## Tech stack

- React Native 0.88 with Expo SDK 58 (managed workflow, JavaScript template), React 19
- React Navigation 7: bottom tabs and native stack
- State: Context API with `useReducer`
- Storage: `@react-native-async-storage/async-storage`
- Charts, icons and the calendar: hand-written components on `react-native-svg`
- CSV export on phones: `expo-file-system` and `expo-sharing`
- Web: `react-native-web`, exported as a static site with `expo export`
- Tests: Jest (`jest-expo` preset) and React Native Testing Library
- Lint: Expo ESLint configuration (`eslint-config-expo`) with Prettier

## Getting started

Requirements: Node.js 22.13 or newer (Expo SDK 58 does not run on Node 20) and npm.

```bash
npm ci
```

Run the app with the Expo dev server:

```bash
npm start
```

Expo prints a QR code. On a phone, install **Expo Go** from the App Store or Play Store and scan the code (Camera app on iOS, Expo Go on Android); the phone and the computer must be on the same network. Press `w` in the terminal to open the web version instead.

Other commands:

```bash
npm test        # Jest, runs once
npm run lint    # Expo ESLint, fails on any warning
npm run build   # static web export into dist/
```

`npm run build` runs `expo export --platform web` and then `scripts/add-page-fallbacks.js`. The export is configured for the sub-path `/react-native-expense-tracker/` (see `experiments.baseUrl` in `app.json`), so `dist/` is meant to be served under that path, as GitHub Pages does.

Continuous integration lives in `.github/workflows/ci.yml` (install, lint, test, build on every push and pull request to `main`). `.github/workflows/deploy.yml` builds the site and publishes it to GitHub Pages on every push to `main`; it needs "GitHub Actions" selected as the Pages source in the repository settings.

## Project structure

```
App.js                      providers, and the centred phone-width column on wide screens
index.js                    registers the root component
app.json                    Expo configuration: name, icons, splash, web base path
assets/                     app icon, Android foreground, splash images, favicon, and the
                            HTML drawing they were captured from (icon-source.html)
scripts/
  add-page-fallbacks.js     after the web export: 404.html, per-route index.html copies, .nojekyll
src/
  domain/                   plain JavaScript with no React: the rules of the app
    money.js                parsing, paise arithmetic, Indian digit grouping, formatting
    dates.js                "YYYY-MM-DD" date keys, month ranges, calendar weeks, labels
    validation.js           checks for the add / edit form and the budget field
    categories.js           categories, colours, icons and payment modes
    csv.js                  CSV text for the export
    sampleData.js           the made-up demo data, built from "today"
    settings.js             currency symbols, theme choices, defaults
  state/
    StoreProvider.js        useReducer store, contexts, loading and saving
    reducer.js              every state change, as a pure function
    actions.js              action types and creators (ids and timestamps are made here)
    selectors.js            pure functions that compute totals, charts data, budgets, filters
    storage.js              AsyncStorage read and write under one key
    migrations.js           schema version, upgrade steps and shape checks for saved data
  navigation/
    RootNavigator.js        native stack (tabs, Edit transaction, Budgets, Not found)
    TabBar.js               bottom bar with the raised Add button
    linking.js              web addresses of the screens, below the base path
  screens/                  Home, Transactions, Add, Edit, Stats, Budgets, Settings, errors
  components/               UI pieces: TransactionForm, Calendar, DonutChart, BarChart,
                            CategoryGrid, NoticeBar, ConfirmDialog, buttons, fields, icons
    chartMath.js            chart geometry (arcs, hit testing, axis scale) as pure functions
  services/
    saveCsvFile.web.js      CSV as a browser download
    saveCsvFile.native.js   CSV through the phone's share sheet
  hooks/                    useToday, useMoney, useReducedMotion
  theme/                    light and dark palettes, spacing, type scale, ThemeProvider
  testing/                  test helpers (transaction factory, time-zone switch)
```

Tests sit next to the code in `__tests__` folders.

## How it works

**State management.** `src/state/StoreProvider.js` keeps the whole app state in one `useReducer` and exposes it through three contexts: the state itself, the action functions (built once with `useMemo`, so their identity never changes), and the load status. Screens read with `useStore()` and change data with `useStoreActions()`. `src/state/actions.js` creates the actions; anything that is not pure, such as a new id (`createTransactionId`) or `Date.now()` for `createdAt`, is decided there, so `src/state/reducer.js` is a pure function that is tested without React.

**Undo.** Deleting a transaction stores `{ transaction, index }` in `lastDeleted`. `DELETE_UNDONE` puts it back at the same index, so the list looks exactly as before. Any newer notice (another add, edit or delete) clears `lastDeleted`, so "Undo" can only restore the latest delete. `src/components/NoticeBar.js` shows the message above the tab bar; after a delete it offers "Undo" for 7 seconds, other messages close after 4 seconds.

**Data flow.** Screens never store derived numbers. They pass the stored transactions and budgets to pure functions in `src/state/selectors.js` inside `useMemo`: `selectMonthTotals`, `selectCategoryBreakdown`, `selectTopCategories`, `selectDailyExpenses`, `selectMonthComparison`, `selectBudgetProgress`, `filterTransactions` and `groupTransactionsByDay` (the sections of the Transactions `SectionList`). Budget status is "near" from 80 % of the limit and "over" above it.

**Persistence.** `src/state/storage.js` saves `{ schemaVersion, transactions, budgets, settings }` as JSON under the single AsyncStorage key `kharcha/data`. The provider reads it once on start and dispatches `HYDRATED`; only after that does an effect write the data back whenever transactions, budgets or settings change. Writing waits for hydration so that an empty starting state can never overwrite saved data. Session-only fields (the notice, `lastDeleted`) are not saved.

**Migration.** `src/state/migrations.js` holds `SCHEMA_VERSION` (currently 1) and `MIGRATION_STEPS`, keyed by the version a step upgrades from. `migrate()` runs the steps in order and then checks the shape of every transaction, budget and setting. Data from a newer app version or data that fails the checks raises `StoredDataError`; the app then shows `LoadErrorScreen` instead of overwriting anything, and the user can choose to erase and start fresh. Version 1 has no steps yet, so the tests drive the upgrade loop with example steps.

**Money.** Amounts are whole paise (integers) everywhere. `parseAmount` in `src/domain/money.js` never calls `parseFloat`: it splits the typed text into rupee digits and at most two paise digits and computes `rupees * 100 + paise`. It accepts grouped input such as `1,23,456.50`, rejects `12,50` (a comma typed as a decimal point), more than two decimals and amounts above ₹99,99,99,999.99. Totals are integer sums. `formatMoney` splits rupees from paise with integer division and groups digits the Indian way (`groupIndianDigits`); chart axes use `formatCompactMoney` (₹12K, ₹1.5L, ₹2Cr).

**Dates and time zones.** A transaction stores its day as a date key, the text `YYYY-MM-DD`, which names a calendar day rather than an instant and sorts as plain text. `src/domain/dates.js` reads the device clock in one place (`toDateKey`, through the local getters of `Date`); all other arithmetic works on `Date.UTC` timestamps, where every day is 24 hours long. The module never calls `new Date('YYYY-MM-DD')` or `toISOString()`, which work in UTC and can shift a date by a day. `src/hooks/useToday.js` refreshes "today" just after midnight and when the app returns to the foreground, and the form keeps "today" as its default date until the user picks another day, so a form left open overnight still saves under the right day.

**Validation.** `validateTransactionDraft` in `src/domain/validation.js` returns `{ isValid, errors, values }`, where `values` are the cleaned fields ready for the store. `src/components/TransactionForm.js` shows no errors until the first press on "Save"; after that the messages follow the fields as they are corrected, and a line above the button repeats which fields still block saving. The budget editor uses the same `validateAmount`.

**Routing.** `src/navigation/RootNavigator.js` is a native stack whose first screen is the bottom-tab navigator (Home, Transactions, Add, Stats, Settings); Edit transaction and Budgets are pushed on top of it. `src/navigation/TabBar.js` draws the tab bar with the raised round Add button. On the web, `src/navigation/linking.js` maps screens to addresses (`/stats`, `/transactions/:id`, unknown addresses to a "Page not found" screen) below the base path, which Expo injects at build time as `process.env.EXPO_BASE_URL`. Hidden tabs get `visibility: hidden` on the web so the keyboard cannot reach their buttons.

**Charts and calendar.** `DonutChart.js` and `BarChart.js` draw with `react-native-svg`. Their geometry lives in `src/components/chartMath.js` as pure, tested functions: ring segments with gaps, which segment or column lies under a touch point, and a "nice" axis scale. `Calendar.js` builds its grid from `calendarWeeks(month)` and disables days outside `minDate`/`maxDate`.

**Theme.** `src/theme/themes.js` defines a light and a dark palette plus spacing and type sizes. `ThemeProvider` resolves "System" with `useColorScheme()`, and `useThemedStyles` rebuilds a component's `StyleSheet` only when the theme changes.

**CSV export.** `dataToCsv` in `src/domain/csv.js` writes one row per transaction (oldest first) and then one "Monthly budget" row per budget, with plain decimal amounts; it quotes cells that need it and prefixes cells starting with `=`, `+`, `-` or `@` with an apostrophe so a spreadsheet does not run them as formulas. Metro picks the platform file: `saveCsvFile.web.js` downloads a file in the browser, `saveCsvFile.native.js` writes it to the cache folder with `expo-file-system` and opens the share sheet with `expo-sharing`.

**Web build.** `app.json` sets `experiments.baseUrl` to `/react-native-expense-tracker` and `web.output` to `single`. After the export, `scripts/add-page-fallbacks.js` copies `index.html` to `404.html` (GitHub Pages serves it for unknown paths, so a reload of `/transactions/<id>` still boots the app), copies it into a folder per fixed route (so a reload of `/stats` gets status 200), and adds `.nojekyll`. `App.js` limits the app to a 480 px column centred on a plain backdrop on wide screens.

**Accessibility.** Controls carry roles and labels (`role="radio"` for category tiles and segmented controls, `aria-label` on icon buttons, `role="alert"` on errors), buttons and icon buttons are at least 44 px tall, keyboard focus is visible in the browser, and the notice bar and the confirmation dialog do not animate when the system asks for reduced motion (`src/hooks/useReducedMotion.js`, which reads `prefers-reduced-motion` in a browser).

## Testing

```bash
npm test
```

278 tests in 13 suites (Jest with the `jest-expo` preset, run once):

- `src/domain/__tests__/money.test.js`: parsing typed amounts, Indian grouping, formatting, compact labels, paise arithmetic.
- `src/domain/__tests__/dates.test.js`: date keys, month ranges, day and month arithmetic across month and year ends, calendar weeks, labels, and the same instant read in Asia/Kolkata and America/Los_Angeles (the test switches the process time zone).
- `src/state/__tests__/reducer.test.js`: hydration, add, edit, delete and undo (including undo position and expiry), budgets, settings, sample data, erasing, notices.
- `src/state/__tests__/selectors.test.js`: month totals, category breakdown and top categories, daily spending, month comparison (running and finished months), budget progress and summary, search, filters and grouping by day.
- `src/state/__tests__/migrations.test.js`: the upgrade loop with example steps, newer or broken data, and loading through AsyncStorage (mocked).
- `src/screens/__tests__/screens.test.js`: component tests of two screens: "Go to transactions" on the screen for a missing transaction opens the Transactions tab, and the Enter / Done key saves a budget limit after the same check as the Save button.
- `src/components/__tests__/TransactionForm.test.js`: a component test of the Add form with React Native Testing Library: no errors before the first save, messages for empty and invalid amounts, messages that clear as fields are corrected, the values passed on save (whole paise, trimmed note, default date), switching to income, picking a day on the calendar with future days disabled, and editing an existing transaction.
- `src/domain/__tests__/validation.test.js`, `csv.test.js`, `sampleData.test.js`, `src/components/__tests__/chartMath.test.js`, `noticeMessage.test.js` and `src/theme/__tests__/themes.test.js`: form rules, the CSV export (escaping, budget rows), sample data, chart geometry and the axis width, the export message, and the type size chosen for long amounts.

Beyond Jest, the production web build was checked in a headless browser, served under `/react-native-expense-tracker/` by a local server that behaves like GitHub Pages, at phone size (390 x 844 and 360 x 740) and at 1280 x 800: loading sample data, adding, editing and deleting a transaction, undo, a reload that keeps the data, search and filters, setting a budget and the over-budget warning, Stats month switching, theme change, currency change, CSV export, erasing all data, direct loads of `/stats`, `/budgets` and `/transactions/<id>`, an unknown address, saved data that cannot be read, the largest allowed amounts at 360 px width, and the "Rs" symbol on the chart axis. No console errors or failed requests occurred apart from the expected 404 status on addresses that are answered by `404.html`.

What was not tested: the app has not been run or profiled on physical phones or emulators. The iOS and Android JavaScript bundles were compiled by the Expo dev server, but the phone share sheet for CSV export, Expo Go on a device and native performance were not checked.

## Limitations and possible next steps

- Not run on a physical device yet; native behaviour (share sheet, keyboard handling, performance with thousands of entries) is unverified.
- One currency per installation; changing the symbol only relabels amounts and never converts them.
- Categories are fixed; custom categories, recurring transactions and multiple accounts would be natural next steps.
- Budgets are monthly per category only; there is no overall monthly budget or rollover.
- Export only: there is no CSV import and no backup or sync between devices.
- The whole data set is one JSON value in AsyncStorage, which is simple and fine for personal use; a very large history would be better served by SQLite.
- The web demo keeps data in the browser's `localStorage`, so clearing site data removes it.
- `npm audit` reports advisories in transitive dependencies of Expo, Jest and `react-native-svg` (build and test tooling, and the SVG XML parser, which this app does not use on user input); the suggested fixes require breaking upgrades of Expo or Jest packages.

## License

MIT. See [LICENSE](LICENSE). Copyright (c) 2026 Arnav Nath.
