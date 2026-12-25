import { useState } from 'react';

import { Screen } from '../components/Screen';
import { ScreenHeader } from '../components/ScreenHeader';
import { TransactionForm } from '../components/TransactionForm';
import { useToday } from '../hooks/useToday';
import { useStoreActions } from '../state/StoreProvider';

/** The "Add" tab. After saving, the form is cleared and the user returns to where they were. */
export function AddTransactionScreen({ navigation }) {
  const { addTransaction } = useStoreActions();
  const today = useToday();
  const [formVersion, setFormVersion] = useState(0);

  const save = (values) => {
    addTransaction(values);
    // A new key remounts the form, which resets every field to its default.
    setFormVersion((version) => version + 1);
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('Home');
    }
  };

  return (
    <Screen testID="add-screen">
      <ScreenHeader title="Add transaction" />
      <TransactionForm
        key={formVersion}
        idPrefix="add"
        today={today}
        submitLabel="Save transaction"
        onSubmit={save}
      />
    </Screen>
  );
}
