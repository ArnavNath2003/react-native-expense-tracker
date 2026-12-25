import { darkTheme, lightTheme, typography, variantForLength } from '../themes';

const STEPS = [
  { maxLength: 12, variant: 'hero' },
  { maxLength: 16, variant: 'title' },
  { variant: 'heading' },
];

describe('variantForLength', () => {
  test.each([
    ['₹0', 'hero'],
    ['₹1,23,456.50', 'hero'],
    ['₹12,34,567.50', 'title'],
    ['₹99,99,99,999.99', 'title'],
    ['Rs\u00a01,99,99,99,999.98', 'heading'],
  ])('"%s" uses %s', (text, variant) => {
    expect(variantForLength(text, STEPS)).toBe(variant);
  });

  test('falls back to the last step when no step is open-ended', () => {
    expect(variantForLength('a very long text', [{ maxLength: 3, variant: 'hero' }])).toBe('hero');
  });

  test('every variant used by the steps exists', () => {
    STEPS.forEach((step) => expect(typography[step.variant]).toBeDefined());
  });
});

describe('themes', () => {
  test('the light and the dark theme define the same colour names', () => {
    expect(Object.keys(darkTheme.colors).sort()).toEqual(Object.keys(lightTheme.colors).sort());
    expect(Object.keys(darkTheme.category).sort()).toEqual(Object.keys(lightTheme.category).sort());
  });
});
