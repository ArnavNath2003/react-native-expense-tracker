import { useState } from 'react';

import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { Screen } from '../components/Screen';
import { ScreenHeader } from '../components/ScreenHeader';
import { TransactionForm } from '../components/TransactionForm';
import { useToday } from '../hooks/useToday';
import { selectTransactionById } from '../state/selectors';
import { useStore, useStoreActions } from '../state/StoreProvider';

/** Stack screen for changing or deleting one transaction; route.params.id says which. */
export function EditTransactionScreen({ navigation, route }) {
  const { transactions } = useStore();
  const { updateTransaction, deleteTransaction } = useStoreActions();
  const today = useToday();
  const stored = selectTransactionById(transactions, route.params?.id);

  // After "Delete" the transaction is gone from the store while this screen is still sliding
  // away, so the form keeps showing the copy taken at that moment.
  const [deletedCopy, setDeletedCopy] = useState(null);
  const transaction = stored ?? deletedCopy;

  const leave = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('Tabs', { screen: 'Transactions' });
    }
  };
  // "Back" returns to wherever the user came from; this button always opens the list it names,
  // also after a reload of an old link, where the screen underneath is Home.
  const openTransactions = () => navigation.popTo('Tabs', { screen: 'Transactions' });

  if (!transaction) {
    return (
      <Screen testID="edit-screen">
        <ScreenHeader title="Edit transaction" onBack={leave} />
        <EmptyState
          title="This transaction is not here"
          message="It may have been deleted, or the link is not complete."
          testID="edit-missing"
        >
          <Button
            label="Go to transactions"
            onPress={openTransactions}
            testID="edit-missing-open-list"
          />
        </EmptyState>
      </Screen>
    );
  }

  return (
    <Screen testID="edit-screen">
      <ScreenHeader title="Edit transaction" onBack={leave} />
      <TransactionForm
        key={transaction.id}
        idPrefix="edit"
        transaction={transaction}
        today={today}
        submitLabel="Save changes"
        onSubmit={(values) => {
          updateTransaction(transaction.id, values);
          leave();
        }}
        onDelete={() => {
          setDeletedCopy(transaction);
          deleteTransaction(transaction.id);
          leave();
        }}
      />
    </Screen>
  );
}
