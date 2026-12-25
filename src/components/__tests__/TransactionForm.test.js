import { fireEvent, render, screen } from '@testing-library/react-native';

import { makeTransaction } from '../../testing/factories';
import { TransactionForm } from '../TransactionForm';

const TODAY = '2026-12-10';

async function renderForm(props = {}) {
  const onSubmit = jest.fn();
  await render(
    <TransactionForm
      idPrefix="add"
      today={TODAY}
      submitLabel="Save transaction"
      onSubmit={onSubmit}
      {...props}
    />,
  );
  return onSubmit;
}

const typeAmount = (text) => fireEvent.changeText(screen.getByTestId('amount-input'), text);
const pressSave = () => fireEvent.press(screen.getByTestId('save-transaction'));

describe('TransactionForm (the Add screen form)', () => {
  test('shows no error before the first press on save', async () => {
    await renderForm();

    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.queryByTestId('form-errors')).toBeNull();
  });

  test('an empty form is not saved and names the missing fields', async () => {
    const onSubmit = await renderForm();

    await pressSave();

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('Enter an amount.')).toBeOnTheScreen();
    expect(screen.getByText('Choose a category.')).toBeOnTheScreen();
    expect(screen.getByTestId('form-errors')).toHaveTextContent(
      'Not saved yet. Please check: amount, category.',
    );
  });

  test.each([
    ['abc', 'Enter a valid amount, for example 250 or 250.50.'],
    ['12,50', 'Enter a valid amount, for example 250 or 250.50.'],
    ['0', 'Enter an amount greater than zero.'],
    ['10.555', 'Use at most two digits after the decimal point.'],
    ['1234567890', 'Enter an amount up to ₹99,99,99,999.99.'],
  ])('rejects the amount "%s"', async (text, message) => {
    const onSubmit = await renderForm();
    await fireEvent.press(screen.getByTestId('category-food'));

    await typeAmount(text);
    await pressSave();

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText(message)).toBeOnTheScreen();
  });

  test('after a failed save the messages follow the fields as they are corrected', async () => {
    await renderForm();
    await pressSave();
    expect(screen.getByText('Enter an amount.')).toBeOnTheScreen();

    await typeAmount('250');

    expect(screen.queryByText('Enter an amount.')).toBeNull();
    expect(screen.getByTestId('form-errors')).toHaveTextContent(
      'Not saved yet. Please check: category.',
    );

    await fireEvent.press(screen.getByTestId('category-groceries'));

    expect(screen.queryByTestId('form-errors')).toBeNull();
  });

  test('a valid expense is saved as whole paise with today as the default date', async () => {
    const onSubmit = await renderForm();

    await typeAmount('1,250.50');
    await fireEvent.press(screen.getByTestId('category-food'));
    await fireEvent.press(screen.getByTestId('payment-cash'));
    await fireEvent.changeText(screen.getByTestId('note-input'), '  Lunch with the team  ');
    await pressSave();

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({
      type: 'expense',
      amountPaise: 125050,
      categoryId: 'food',
      date: TODAY,
      paymentMode: 'cash',
      note: 'Lunch with the team',
    });
  });

  test('switching to income clears an expense category and offers income categories', async () => {
    const onSubmit = await renderForm();
    await typeAmount('58000');
    await fireEvent.press(screen.getByTestId('category-food'));

    await fireEvent.press(screen.getByTestId('type-income'));

    expect(screen.queryByTestId('category-food')).toBeNull();
    await pressSave();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('Choose a category.')).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('category-salary'));
    await pressSave();

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'income', categoryId: 'salary', amountPaise: 5800000 }),
    );
  });

  test('the calendar picks an earlier day and does not allow days after today', async () => {
    const onSubmit = await renderForm();
    await typeAmount('99');
    await fireEvent.press(screen.getByTestId('category-transport'));

    await fireEvent.press(screen.getByTestId('date-field'));

    expect(screen.getByTestId('calendar-day-2026-12-11')).toBeDisabled();
    await fireEvent.press(screen.getByTestId('calendar-day-2026-12-03'));
    await pressSave();

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ date: '2026-12-03' }));
  });

  test('when editing, the fields start from the saved transaction', async () => {
    const transaction = makeTransaction({
      type: 'income',
      amountPaise: 123450,
      categoryId: 'refund',
      date: '2026-11-28',
      paymentMode: 'bank',
      note: 'Returned headphones',
    });
    const onSubmit = await renderForm({ transaction, idPrefix: 'edit' });

    expect(screen.getByTestId('amount-input')).toHaveDisplayValue('1234.50');
    expect(screen.getByTestId('note-input')).toHaveDisplayValue('Returned headphones');

    await typeAmount('1300');
    await pressSave();

    expect(onSubmit).toHaveBeenCalledWith({
      type: 'income',
      amountPaise: 130000,
      categoryId: 'refund',
      date: '2026-11-28',
      paymentMode: 'bank',
      note: 'Returned headphones',
    });
  });
});
