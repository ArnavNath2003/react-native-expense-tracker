import { EXPENSE, INCOME } from './categories';
import { addMonths, daysOfMonth, monthKeyOf, parseDateKey, weekdayOf } from './dates';

const RUPEE = 100;
const SATURDAY = 6;
const SUNDAY = 0;

/** Monthly limits of the sample budgets, in paise. */
const SAMPLE_BUDGET_LIMITS = {
  food: 6000 * RUPEE,
  groceries: 7000 * RUPEE,
  transport: 2500 * RUPEE,
  shopping: 4000 * RUPEE,
  bills: 3500 * RUPEE,
  entertainment: 2000 * RUPEE,
};

/** Entries that happen once a month, on a fixed day. */
const MONTHLY_ENTRIES = [
  {
    day: 1,
    type: INCOME,
    categoryId: 'salary',
    paise: 58000 * RUPEE,
    mode: 'bank',
    note: 'Monthly salary',
  },
  {
    day: 2,
    type: EXPENSE,
    categoryId: 'rent',
    paise: 16500 * RUPEE,
    mode: 'bank',
    note: 'Flat rent',
  },
  {
    day: 3,
    type: EXPENSE,
    categoryId: 'groceries',
    paise: 2340 * RUPEE,
    mode: 'upi',
    note: 'Monthly ration',
  },
  {
    day: 5,
    type: EXPENSE,
    categoryId: 'bills',
    paise: 1284 * RUPEE,
    mode: 'upi',
    note: 'Electricity bill',
  },
  {
    day: 6,
    type: EXPENSE,
    categoryId: 'bills',
    paise: 799 * RUPEE,
    mode: 'card',
    note: 'Broadband',
  },
  {
    day: 7,
    type: EXPENSE,
    categoryId: 'bills',
    paise: 349 * RUPEE,
    mode: 'upi',
    note: 'Mobile recharge',
  },
  {
    day: 9,
    type: EXPENSE,
    categoryId: 'shopping',
    paise: 2199 * RUPEE,
    mode: 'card',
    note: 'Running shoes',
  },
  {
    day: 11,
    type: EXPENSE,
    categoryId: 'entertainment',
    paise: 560 * RUPEE,
    mode: 'upi',
    note: 'Movie tickets',
  },
  { day: 12, type: EXPENSE, categoryId: 'health', paise: 43550, mode: 'cash', note: 'Pharmacy' },
  {
    day: 15,
    type: INCOME,
    categoryId: 'freelance',
    paise: 12000 * RUPEE,
    mode: 'bank',
    note: 'Website project',
  },
  {
    day: 16,
    type: EXPENSE,
    categoryId: 'shopping',
    paise: 2450 * RUPEE,
    mode: 'upi',
    note: 'Kurta and jeans',
  },
  {
    day: 18,
    type: EXPENSE,
    categoryId: 'entertainment',
    paise: 199 * RUPEE,
    mode: 'card',
    note: 'Music subscription',
  },
  {
    day: 20,
    type: EXPENSE,
    categoryId: 'health',
    paise: 800 * RUPEE,
    mode: 'upi',
    note: 'Doctor visit',
  },
  {
    day: 21,
    type: INCOME,
    categoryId: 'refund',
    paise: 649 * RUPEE,
    mode: 'upi',
    note: 'Order refund',
  },
  {
    day: 23,
    type: EXPENSE,
    categoryId: 'entertainment',
    paise: 950 * RUPEE,
    mode: 'upi',
    note: 'Concert ticket',
  },
  {
    day: 26,
    type: EXPENSE,
    categoryId: 'other-expense',
    paise: 500 * RUPEE,
    mode: 'cash',
    note: 'Gift for a friend',
  },
  {
    day: 28,
    type: INCOME,
    categoryId: 'interest',
    paise: 31245,
    mode: 'bank',
    note: 'Savings interest',
  },
];

const FOOD_ENTRIES = [
  { paise: 180 * RUPEE, mode: 'upi', note: 'Lunch thali' },
  { paise: 60 * RUPEE, mode: 'cash', note: 'Chai and samosa' },
  { paise: 140 * RUPEE, mode: 'upi', note: 'Dosa breakfast' },
  { paise: 320 * RUPEE, mode: 'card', note: 'Biryani dinner' },
  { paise: 120 * RUPEE, mode: 'upi', note: 'Office canteen' },
  { paise: 240 * RUPEE, mode: 'upi', note: 'Coffee with friends' },
  { paise: 90 * RUPEE, mode: 'cash', note: 'Paratha stall' },
];

const TRANSPORT_ENTRIES = [
  { paise: 40 * RUPEE, mode: 'upi', note: 'Metro ride' },
  { paise: 85 * RUPEE, mode: 'cash', note: 'Auto to office' },
  { paise: 265 * RUPEE, mode: 'upi', note: 'Cab home' },
  { paise: 200 * RUPEE, mode: 'upi', note: 'Bus pass top-up' },
];

const WEEKLY_GROCERIES = { paise: 640 * RUPEE, mode: 'upi', note: 'Vegetables and fruit' };

/** Shifts an amount by a few rupees so the months do not look identical. */
function vary(paise, monthOffset, step) {
  return paise + monthOffset * step * RUPEE;
}

function entriesForDay(dateKey, monthOffset) {
  const { day } = parseDateKey(dateKey);
  const weekday = weekdayOf(dateKey);
  const entries = MONTHLY_ENTRIES.filter((entry) => entry.day === day);

  if (day % 3 !== 0) {
    const food = FOOD_ENTRIES[(day + monthOffset) % FOOD_ENTRIES.length];
    entries.push({
      ...food,
      type: EXPENSE,
      categoryId: 'food',
      paise: vary(food.paise, monthOffset, 10),
    });
  }
  if (weekday !== SATURDAY && weekday !== SUNDAY && day % 2 === 1) {
    const ride = TRANSPORT_ENTRIES[(day + monthOffset) % TRANSPORT_ENTRIES.length];
    entries.push({ ...ride, type: EXPENSE, categoryId: 'transport' });
  }
  if (weekday === SATURDAY) {
    entries.push({
      ...WEEKLY_GROCERIES,
      type: EXPENSE,
      categoryId: 'groceries',
      paise: vary(WEEKLY_GROCERIES.paise, monthOffset, 45),
    });
  }
  return entries;
}

/**
 * Builds the made-up demo data: about three months of transactions ending on the given day,
 * and a few monthly budgets. The result depends only on "today", so it is the same on every
 * device and in every test. Each item carries isSample: true and is labelled in the app.
 */
export function buildSampleData(today) {
  const currentMonth = monthKeyOf(today);
  const transactions = [];

  for (let monthOffset = 2; monthOffset >= 0; monthOffset -= 1) {
    const days = daysOfMonth(addMonths(currentMonth, -monthOffset)).filter((day) => day <= today);
    for (const dateKey of days) {
      entriesForDay(dateKey, monthOffset).forEach((entry, index) => {
        // createdAt only orders the entries of one day, so a running number is enough here.
        transactions.push({
          id: `sample-${dateKey}-${index + 1}`,
          type: entry.type,
          amountPaise: entry.paise,
          categoryId: entry.categoryId,
          date: dateKey,
          paymentMode: entry.mode,
          note: entry.note,
          createdAt: transactions.length,
          isSample: true,
        });
      });
    }
  }

  const budgets = Object.fromEntries(
    Object.entries(SAMPLE_BUDGET_LIMITS).map(([categoryId, limitPaise]) => [
      categoryId,
      { limitPaise, isSample: true },
    ]),
  );

  return { transactions, budgets };
}
