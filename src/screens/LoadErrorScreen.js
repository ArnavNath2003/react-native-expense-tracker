import { useState } from 'react';

import { Button } from '../components/Button';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { Screen } from '../components/Screen';
import { ScreenHeader } from '../components/ScreenHeader';
import { useStoreLoad } from '../state/StoreProvider';

const MESSAGES = {
  'newer-version':
    'The data on this device was saved by a newer version of Kharcha. Update the app to open it. Nothing has been changed.',
  unreadable:
    'The data saved on this device could not be read. Nothing has been changed or deleted. You can close the app and try again, or erase the saved data and start fresh.',
};

/** Shown instead of the app when the saved data cannot be used. Nothing is overwritten here. */
export function LoadErrorScreen() {
  const { loadError, startFresh } = useStoreLoad();
  const [isConfirming, setIsConfirming] = useState(false);

  return (
    <Screen testID="load-error-screen">
      <ScreenHeader title="Kharcha" />
      <EmptyState
        title="Your saved data could not be opened"
        message={MESSAGES[loadError] ?? MESSAGES.unreadable}
      >
        <Button
          label="Erase saved data and start fresh"
          variant="danger"
          onPress={() => setIsConfirming(true)}
          testID="start-fresh"
        />
      </EmptyState>
      <ConfirmDialog
        visible={isConfirming}
        title="Erase the saved data?"
        message="Every transaction and budget saved on this device will be deleted. This cannot be undone."
        confirmLabel="Erase"
        onCancel={() => setIsConfirming(false)}
        onConfirm={() => {
          setIsConfirming(false);
          startFresh();
        }}
      />
    </Screen>
  );
}
