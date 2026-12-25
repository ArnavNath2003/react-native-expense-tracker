import { useState } from 'react';
import { Linking, Platform, StyleSheet, View } from 'react-native';

import packageInfo from '../../package.json';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Chip } from '../components/Chip';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Icon } from '../components/Icon';
import { Screen } from '../components/Screen';
import { ScreenHeader } from '../components/ScreenHeader';
import { SegmentedControl } from '../components/SegmentedControl';
import { csvFileName, dataToCsv } from '../domain/csv';
import { CURRENCY_SYMBOLS, THEME_PREFERENCES } from '../domain/settings';
import { useMoney } from '../hooks/useMoney';
import { useToday } from '../hooks/useToday';
import { saveCsvFile } from '../services/saveCsvFile';
import { selectHasSampleData } from '../state/selectors';
import { useStore, useStoreActions } from '../state/StoreProvider';
import { useTheme } from '../theme/ThemeProvider';
import { spacing } from '../theme/themes';

const AUTHOR_URL = 'https://github.com/ArnavNath2003';
const PREVIEW_PAISE = 12345650;

/** Display preferences, export, sample data, erasing, and the "About" notes. */
export function SettingsScreen() {
  const state = useStore();
  const { changeSettings, loadSampleData, removeSampleData, eraseAllData, showNotice } =
    useStoreActions();
  const { transactions, budgets, settings } = state;
  const today = useToday();
  const money = useMoney();
  const theme = useTheme();
  const [isConfirmingErase, setIsConfirmingErase] = useState(false);
  const hasSampleData = selectHasSampleData(state);

  const exportCsv = async () => {
    const budgetCount = Object.keys(budgets).length;
    if (transactions.length === 0 && budgetCount === 0) {
      showNotice({ type: 'export-empty' });
      return;
    }
    try {
      const outcome = await saveCsvFile(csvFileName(today), dataToCsv({ transactions, budgets }));
      if (outcome === 'downloaded') {
        showNotice({
          type: 'export-done',
          transactionCount: transactions.length,
          budgetCount,
        });
      } else if (outcome === 'unavailable') {
        showNotice({ type: 'export-unavailable' });
      }
    } catch {
      showNotice({ type: 'export-failed' });
    }
  };

  return (
    <Screen testID="settings-screen">
      <ScreenHeader title="Settings" />

      <Card style={styles.card}>
        <AppText variant="heading" role="heading" aria-level={2}>
          Currency symbol
        </AppText>
        <View role="radiogroup" aria-label="Currency symbol" style={styles.chips}>
          {CURRENCY_SYMBOLS.map((symbol) => (
            <Chip
              key={symbol}
              label={symbol}
              selected={symbol === settings.currencySymbol}
              onPress={() => changeSettings({ currencySymbol: symbol })}
              testID={`currency-${symbol}`}
            />
          ))}
        </View>
        <AppText variant="caption" color="textMuted" testID="currency-preview">
          Amounts look like {money.format(PREVIEW_PAISE)}, with Indian digit grouping. Changing the
          symbol does not convert any amount.
        </AppText>
      </Card>

      <Card style={styles.card}>
        <AppText variant="heading" role="heading" aria-level={2}>
          Theme
        </AppText>
        <SegmentedControl
          label="Theme"
          options={THEME_PREFERENCES}
          value={settings.theme}
          onChange={(themePreference) => changeSettings({ theme: themePreference })}
          testID="theme"
        />
        <AppText variant="caption" color="textMuted">
          “System” follows the light or dark setting of this device.
        </AppText>
      </Card>

      <Card style={styles.card}>
        <AppText variant="heading" role="heading" aria-level={2}>
          Your data
        </AppText>
        <AppText color="textMuted">
          {transactions.length === 1
            ? '1 transaction is'
            : `${transactions.length} transactions are`}{' '}
          saved on this device.
        </AppText>
        <Button
          label="Export all data as CSV"
          variant="secondary"
          icon="download"
          onPress={exportCsv}
          testID="export-csv"
        />
        <Button
          label="Load sample data"
          variant="secondary"
          onPress={loadSampleData}
          testID="settings-load-sample"
        />
        {hasSampleData ? (
          <Button
            label="Remove sample data"
            variant="secondary"
            onPress={removeSampleData}
            testID="settings-remove-sample"
          />
        ) : null}
        <Button
          label="Erase all data"
          variant="quietDanger"
          icon="trash"
          onPress={() => setIsConfirmingErase(true)}
          testID="erase-all"
        />
      </Card>

      <Card style={styles.card}>
        <AppText variant="heading" role="heading" aria-level={2}>
          About
        </AppText>
        <AppText>Kharcha {packageInfo.version} is a demo project. Built by Arnav Nath.</AppText>
        <View style={styles.link}>
          <Icon name="external" size={18} color={theme.colors.primary} />
          <AppText
            variant="bodyStrong"
            color="primary"
            role="link"
            href={AUTHOR_URL}
            hrefAttrs={{ target: '_blank', rel: 'noopener noreferrer' }}
            onPress={Platform.OS === 'web' ? undefined : () => Linking.openURL(AUTHOR_URL)}
            testID="author-link"
          >
            github.com/ArnavNath2003
          </AppText>
        </View>
        <View style={styles.privacy}>
          <Icon name="lock" size={18} color={theme.colors.textMuted} />
          <AppText variant="caption" color="textMuted" style={styles.privacyText}>
            All data stays on this device. There is no account, no server, no analytics and no
            advertising. The payment mode is only a label; Kharcha never asks for card, UPI or bank
            details. Sample data is made up and marked “Sample”.
          </AppText>
        </View>
      </Card>

      <ConfirmDialog
        visible={isConfirmingErase}
        title="Erase all data?"
        message="Every transaction and budget on this device will be deleted. Your theme and currency symbol are kept. This cannot be undone."
        confirmLabel="Erase"
        onCancel={() => setIsConfirmingErase(false)}
        onConfirm={() => {
          setIsConfirmingErase(false);
          eraseAllData();
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 44,
  },
  privacy: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  privacyText: {
    flex: 1,
  },
});
