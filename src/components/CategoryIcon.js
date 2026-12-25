import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { getCategory } from '../domain/categories';
import { useTheme } from '../theme/ThemeProvider';

/** One drawing per category "icon" name, on a 24 x 24 grid. */
const DRAWINGS = {
  food: ({ line }) => (
    <>
      <Path d="M5.5 4v4.5a2.5 2.5 0 0 0 5 0V4M8 4v16" {...line} />
      <Path
        d="M16 12.5c-1.7 0-2.8-1.8-2.8-4.2S14.3 4 16 4s2.8 1.9 2.8 4.3-1.1 4.2-2.8 4.2ZM16 12.5V20"
        {...line}
      />
    </>
  ),
  groceries: ({ line }) => (
    <>
      <Path d="M4.5 10h15L18 19.5H6Z" {...line} />
      <Path d="M8.5 10 11 4.5M15.5 10 13 4.5M10 13.5v2.5M14 13.5v2.5" {...line} />
    </>
  ),
  transport: ({ line, dot }) => (
    <>
      <Rect x="5" y="4" width="14" height="13.5" rx="2.5" {...line} />
      <Path d="M5 11h14M8 17.5V20M16 17.5V20" {...line} />
      <Circle cx="8.5" cy="14.2" r="1" {...dot} />
      <Circle cx="15.5" cy="14.2" r="1" {...dot} />
    </>
  ),
  shopping: ({ line }) => (
    <>
      <Path d="M6 8.5h12l1 11.5H5Z" {...line} />
      <Path d="M9 11V7a3 3 0 0 1 6 0v4" {...line} />
    </>
  ),
  bills: ({ line }) => (
    <>
      <Path d="M7 3.5h10v17l-2.5-1.5-2.5 1.5-2.5-1.5L7 20.5Z" {...line} />
      <Path d="M10 8h4M10 11.5h4M10 15h2" {...line} />
    </>
  ),
  rent: ({ line }) => (
    <>
      <Circle cx="8" cy="15.5" r="3.7" {...line} />
      <Path d="M10.7 12.8 19.5 4M15.5 8l2.5 2.5M13 10.5l2 2" {...line} />
    </>
  ),
  health: ({ line }) => (
    <Path
      d="M12 20C6.5 15.8 3.5 12.3 3.5 8.9 3.5 6.3 5.5 4.5 7.8 4.5c1.7 0 3.2.9 4.2 2.5 1-1.6 2.5-2.5 4.2-2.5 2.3 0 4.3 1.8 4.3 4.4 0 3.4-3 6.9-8.5 11.1Z"
      {...line}
    />
  ),
  entertainment: ({ line }) => (
    <>
      <Rect x="3.5" y="5.5" width="17" height="13" rx="2.5" {...line} />
      <Path d="M10.5 9.2v5.6l4.5-2.8Z" {...line} />
    </>
  ),
  other: ({ dot }) => (
    <>
      <Circle cx="6" cy="12" r="1.6" {...dot} />
      <Circle cx="12" cy="12" r="1.6" {...dot} />
      <Circle cx="18" cy="12" r="1.6" {...dot} />
    </>
  ),
  salary: ({ line, dot }) => (
    <>
      <Rect x="3.5" y="7" width="17" height="10" rx="2" {...line} />
      <Circle cx="12" cy="12" r="2.4" {...line} />
      <Circle cx="6.7" cy="12" r="0.9" {...dot} />
      <Circle cx="17.3" cy="12" r="0.9" {...dot} />
    </>
  ),
  freelance: ({ line }) => (
    <>
      <Rect x="5.5" y="5.5" width="13" height="9.5" rx="1.5" {...line} />
      <Path d="M3 18.5h18" {...line} />
    </>
  ),
  interest: ({ line }) => (
    <>
      <Circle cx="7.5" cy="7.5" r="2.5" {...line} />
      <Circle cx="16.5" cy="16.5" r="2.5" {...line} />
      <Path d="M18.5 5.5l-13 13" {...line} />
    </>
  ),
  gift: ({ line }) => (
    <>
      <Rect x="3.5" y="8" width="17" height="3.5" rx="1" {...line} />
      <Path d="M5 11.5V20h14v-8.5M12 8v12" {...line} />
      <Path d="M12 8C10 4 6.5 4.5 7.5 8M12 8c2-4 5.5-3.5 4.5 0" {...line} />
    </>
  ),
  refund: ({ line }) => (
    <>
      <Path d="M5.5 9.5a7 7 0 1 1-.3 4.5" {...line} />
      <Path d="M5 5v4.5h4.5" {...line} />
    </>
  ),
};

/** The round, coloured badge of a category with its icon. Decorative: the name is shown next to it. */
export function CategoryIcon({ categoryId, size = 40 }) {
  const theme = useTheme();
  const category = getCategory(categoryId);
  const { fill, on } = theme.category[category.color];
  const glyphSize = Math.round(size * 0.55);
  const line = {
    stroke: on,
    strokeWidth: 1.9,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    fill: 'none',
  };
  const dot = { fill: on };

  return (
    <View
      aria-hidden
      style={[
        styles.badge,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: fill },
      ]}
    >
      <Svg width={glyphSize} height={glyphSize} viewBox="0 0 24 24">
        {DRAWINGS[category.icon]({ line, dot })}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
