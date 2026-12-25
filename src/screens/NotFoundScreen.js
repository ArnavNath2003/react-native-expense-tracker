import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { Screen } from '../components/Screen';
import { ScreenHeader } from '../components/ScreenHeader';

/** Shown on the web when the address does not belong to any screen. */
export function NotFoundScreen({ navigation }) {
  return (
    <Screen testID="not-found-screen">
      <ScreenHeader title="Page not found" />
      <EmptyState
        showDrawing
        title="There is nothing at this address"
        message="The link may be old or mistyped. Your data is safe on this device."
      >
        <Button
          label="Go to Home"
          icon="home"
          onPress={() => navigation.popTo('Tabs', { screen: 'Home' })}
          testID="not-found-home"
        />
      </EmptyState>
    </Screen>
  );
}
