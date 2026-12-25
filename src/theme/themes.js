/**
 * Colours of the light and the dark theme.
 *
 * Text colours reach a contrast of at least 4.5:1 on the backgrounds they are used on. The
 * category colours are the eight slots of one chart palette plus a neutral grey, stepped
 * separately for each theme; "on" is the colour of an icon drawn on top of the fill.
 */

export const lightTheme = {
  name: 'light',
  isDark: false,
  colors: {
    backdrop: '#E8E4DA',
    background: '#F5F2EC',
    surface: '#FFFFFF',
    surfaceAlt: '#EFEBE3',
    border: '#E2DDD2',
    borderStrong: '#8B8577',
    text: '#1F2328',
    textMuted: '#5A6270',
    primary: '#17695A',
    onPrimary: '#FFFFFF',
    primarySoft: '#DCEDE7',
    summary: '#17695A',
    onSummary: '#FFFFFF',
    onSummaryMuted: '#CFE6DF',
    danger: '#B42318',
    onDanger: '#FFFFFF',
    dangerSoft: '#FBE9E7',
    warning: '#8A5300',
    warningFill: '#B86E00',
    warningSoft: '#FFF1D2',
    success: '#1A7340',
    successSoft: '#E0F3E6',
    chartGrid: '#E7E3DA',
    overlay: 'rgba(20, 24, 28, 0.5)',
    shadow: 'rgba(31, 35, 40, 0.16)',
  },
  category: {
    blue: { fill: '#257DE0', on: '#FFFFFF' },
    orange: { fill: '#F47230', on: '#FFFFFF' },
    aqua: { fill: '#00B894', on: '#FFFFFF' },
    yellow: { fill: '#F2A600', on: '#0B0B0B' },
    magenta: { fill: '#EE7FAC', on: '#FFFFFF' },
    green: { fill: '#008A17', on: '#FFFFFF' },
    violet: { fill: '#6A4CE2', on: '#FFFFFF' },
    red: { fill: '#EC4647', on: '#FFFFFF' },
    gray: { fill: '#8A9099', on: '#FFFFFF' },
  },
};

export const darkTheme = {
  name: 'dark',
  isDark: true,
  colors: {
    backdrop: '#0A0C0F',
    background: '#111418',
    surface: '#1A1F25',
    surfaceAlt: '#242A32',
    border: '#2D3540',
    borderStrong: '#6B7685',
    text: '#ECEEF1',
    textMuted: '#A3ABB7',
    primary: '#5CC8AC',
    onPrimary: '#06241C',
    primarySoft: '#17352E',
    summary: '#17352E',
    onSummary: '#ECEEF1',
    onSummaryMuted: '#A9C9BF',
    danger: '#FF8F85',
    onDanger: '#3B0D09',
    dangerSoft: '#3B1D1A',
    warning: '#F2BE4E',
    warningFill: '#F2BE4E',
    warningSoft: '#3A2D0F',
    success: '#6FD08A',
    successSoft: '#17301F',
    chartGrid: '#2D3540',
    overlay: 'rgba(0, 0, 0, 0.6)',
    shadow: 'rgba(0, 0, 0, 0.5)',
  },
  category: {
    blue: { fill: '#338CED', on: '#FFFFFF' },
    orange: { fill: '#E76624', on: '#FFFFFF' },
    aqua: { fill: '#00A888', on: '#FFFFFF' },
    yellow: { fill: '#D28E05', on: '#FFFFFF' },
    magenta: { fill: '#E24D8B', on: '#FFFFFF' },
    green: { fill: '#0AAC23', on: '#FFFFFF' },
    violet: { fill: '#9887EF', on: '#FFFFFF' },
    red: { fill: '#EB6263', on: '#FFFFFF' },
    gray: { fill: '#7C8591', on: '#FFFFFF' },
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
};

/** Widest the app grows on tablets and desktop browsers: a phone-width column. */
export const MAX_CONTENT_WIDTH = 480;

/** Smallest comfortable touch target. */
export const TOUCH_TARGET = 44;

export const typography = {
  hero: { fontSize: 36, lineHeight: 42, fontWeight: '700', letterSpacing: -0.5 },
  title: { fontSize: 26, lineHeight: 32, fontWeight: '700', letterSpacing: -0.3 },
  heading: { fontSize: 18, lineHeight: 24, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 22, fontWeight: '400' },
  bodyStrong: { fontSize: 16, lineHeight: 22, fontWeight: '600' },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  small: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
};

/**
 * The type style for a figure that should stay on one line: the variant of the first step whose
 * maxLength the text does not exceed, otherwise the last step's. steps run from the largest
 * style to the smallest, for example [{ maxLength: 12, variant: 'hero' }, { variant: 'title' }].
 */
export function variantForLength(text, steps) {
  const step = steps.find((candidate) => text.length <= (candidate.maxLength ?? Infinity));
  return (step ?? steps[steps.length - 1]).variant;
}
