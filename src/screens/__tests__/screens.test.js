import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { StoreProvider, useStore } from '../../state/StoreProvider';
import { BudgetsScreen } from '../BudgetsScreen';
import { EditTransactionScreen } from '../EditTransactionScreen';

const METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

/** Waits for the store to read (the mocked) storage, as App.js does before showing screens. */
function WhenHydrated({ children }) {
  return useStore().isHydrated ? children : null;
}

function renderScreen(element) {
  return render(
    <SafeAreaProvider initialMetrics={METRICS}>
      <StoreProvider>
        <WhenHydrated>{element}</WhenHydrated>
      </StoreProvider>
    </SafeAreaProvider>,
  );
}

function fakeNavigation() {
  return {
    canGoBack: jest.fn(() => true),
    goBack: jest.fn(),
    navigate: jest.fn(),
    popTo: jest.fn(),
  };
}

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('EditTransactionScreen for a transaction that does not exist', () => {
  test('"Go to transactions" opens the Transactions tab, not the screen underneath', async () => {
    const navigation = fakeNavigation();
    await renderScreen(
      <EditTransactionScreen navigation={navigation} route={{ params: { id: 'gone' } }} />,
    );

    await fireEvent.press(await screen.findByTestId('edit-missing-open-list'));

    expect(navigation.popTo).toHaveBeenCalledWith('Tabs', { screen: 'Transactions' });
    expect(navigation.goBack).not.toHaveBeenCalled();
  });

  test('the back arrow still returns to the previous screen', async () => {
    const navigation = fakeNavigation();
    await renderScreen(
      <EditTransactionScreen navigation={navigation} route={{ params: { id: 'gone' } }} />,
    );

    await fireEvent.press(await screen.findByTestId('header-back'));

    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });
});

describe('BudgetsScreen limit editor', () => {
  test('the keyboard’s Done / Enter key checks and saves the limit like the Save button', async () => {
    await renderScreen(<BudgetsScreen navigation={fakeNavigation()} />);
    await fireEvent.press(await screen.findByTestId('budget-edit-food'));
    const input = screen.getByTestId('budget-input');

    await fireEvent.changeText(input, 'abc');
    await fireEvent(input, 'submitEditing');
    expect(screen.getByText('Enter a valid amount, for example 250 or 250.50.')).toBeOnTheScreen();

    await fireEvent.changeText(input, '2,500');
    await fireEvent(input, 'submitEditing');

    expect(screen.queryByTestId('budget-input')).toBeNull();
    expect(screen.getByTestId('budget-meter-food')).toHaveTextContent(/₹0 \/ ₹2,500/);
  });
});
