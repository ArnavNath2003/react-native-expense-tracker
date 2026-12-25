import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  DEFAULT_PAYMENT_MODE,
  EXPENSE,
  isCategoryOfType,
  PAYMENT_MODES,
  TRANSACTION_TYPES,
} from '../domain/categories';
import { paiseToInputText } from '../domain/money';
import { NOTE_MAX_LENGTH, validateTransactionDraft } from '../domain/validation';
import { useMoney } from '../hooks/useMoney';
import { spacing } from '../theme/themes';
import { AppText } from './AppText';
import { Button } from './Button';
import { CategoryGrid } from './CategoryGrid';
import { Chip } from './Chip';
import { DateField } from './DateField';
import { SegmentedControl } from './SegmentedControl';
import { TextField } from './TextField';

/**
 * The form behind "Add" and "Edit".
 *
 * transaction: the transaction being edited, or undefined for a new one.
 * idPrefix:    starts the element ids of the inputs ("add", "edit"), because both forms can
 *              be mounted at the same time and an id must be unique on a web page.
 * today:       today's date key; it is the default date and the latest date allowed.
 * onSubmit:    called with the cleaned values once every field is valid.
 * onDelete:    optional; adds a "Delete transaction" button.
 *
 * Nothing is reported as wrong until the first press on the save button. After that the
 * messages follow the fields as they are corrected.
 */
export function TransactionForm({ transaction, idPrefix, today, submitLabel, onSubmit, onDelete }) {
  const money = useMoney();
  const [type, setType] = useState(transaction?.type ?? EXPENSE);
  const [amountText, setAmountText] = useState(
    transaction ? paiseToInputText(transaction.amountPaise) : '',
  );
  const [categoryId, setCategoryId] = useState(transaction?.categoryId ?? null);
  // null means "today": a form left open overnight still saves under the right day.
  const [pickedDate, setPickedDate] = useState(transaction?.date ?? null);
  const [paymentMode, setPaymentMode] = useState(transaction?.paymentMode ?? DEFAULT_PAYMENT_MODE);
  const [note, setNote] = useState(transaction?.note ?? '');
  const [hasTriedToSave, setHasTriedToSave] = useState(false);

  const date = pickedDate ?? today;
  // A saved transaction may already carry a later date, for example after travelling west.
  const latestDate = transaction && transaction.date > today ? transaction.date : today;
  const result = validateTransactionDraft(
    { type, amountText, categoryId, date, paymentMode, note },
    { latestDate },
  );
  const errors = hasTriedToSave ? result.errors : {};
  // The save button sits at the end of a long form, so it repeats which fields are holding it up.
  const invalidFields = ['amount', 'category', 'date'].filter((field) => errors[field]);

  const changeType = (nextType) => {
    setType(nextType);
    if (!isCategoryOfType(categoryId, nextType)) {
      setCategoryId(null);
    }
  };

  const submit = () => {
    setHasTriedToSave(true);
    if (result.isValid) {
      onSubmit(result.values);
    }
  };

  return (
    <View style={styles.form}>
      <SegmentedControl
        label="Type of transaction"
        options={TRANSACTION_TYPES}
        value={type}
        onChange={changeType}
        testID="type"
      />

      <TextField
        label="Amount"
        large
        prefix={money.symbol}
        value={amountText}
        onChangeText={setAmountText}
        error={errors.amount}
        placeholder="0"
        keyboardType="decimal-pad"
        inputMode="decimal"
        maxLength={16}
        nativeID={`${idPrefix}-amount`}
        testID="amount-input"
      />

      <View style={styles.group}>
        <AppText variant="label" color="textMuted">
          Category
        </AppText>
        <CategoryGrid type={type} value={categoryId} onChange={setCategoryId} />
        {errors.category ? (
          <AppText variant="caption" color="danger" role="alert" aria-live="polite">
            {errors.category}
          </AppText>
        ) : null}
      </View>

      <DateField
        label="Date"
        value={date}
        today={today}
        maxDate={latestDate}
        onChange={setPickedDate}
        error={errors.date}
        testID="date-field"
      />

      <View style={styles.group}>
        <AppText variant="label" color="textMuted">
          Payment mode
        </AppText>
        <View role="radiogroup" aria-label="Payment mode" style={styles.chips}>
          {PAYMENT_MODES.map((mode) => (
            <Chip
              key={mode.id}
              label={mode.label}
              selected={mode.id === paymentMode}
              onPress={() => setPaymentMode(mode.id)}
              testID={`payment-${mode.id}`}
            />
          ))}
        </View>
        <AppText variant="caption" color="textMuted">
          Only a label for your own records. Kharcha never asks for card, UPI or bank details.
        </AppText>
      </View>

      <TextField
        label="Note (optional)"
        value={note}
        onChangeText={setNote}
        placeholder="What was it for?"
        maxLength={NOTE_MAX_LENGTH}
        returnKeyType="done"
        nativeID={`${idPrefix}-note`}
        testID="note-input"
      />

      <View style={styles.actions}>
        {invalidFields.length > 0 ? (
          <AppText
            variant="label"
            color="danger"
            role="alert"
            aria-live="polite"
            testID="form-errors"
          >
            Not saved yet. Please check: {invalidFields.join(', ')}.
          </AppText>
        ) : null}
        <Button label={submitLabel} onPress={submit} testID="save-transaction" />
        {onDelete ? (
          <Button
            label="Delete transaction"
            variant="quietDanger"
            icon="trash"
            onPress={onDelete}
            testID="delete-transaction"
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.xl,
  },
  group: {
    gap: spacing.sm,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
});
