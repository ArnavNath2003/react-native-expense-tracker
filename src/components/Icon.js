import { View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

/**
 * The app's own line icons, drawn on a 24 x 24 grid. Each entry returns the shapes of one icon;
 * "line" holds the stroke settings and "dot" fills small solid marks.
 */
const DRAWINGS = {
  home: ({ line }) => (
    <>
      <Path d="M4 11 12 4l8 7" {...line} />
      <Path d="M6 10v9.5h12V10" {...line} />
      <Path d="M10 19.5v-5h4v5" {...line} />
    </>
  ),
  list: ({ line, dot }) => (
    <>
      <Path d="M9 7h10.5M9 12h10.5M9 17h10.5" {...line} />
      <Circle cx="4.8" cy="7" r="1.2" {...dot} />
      <Circle cx="4.8" cy="12" r="1.2" {...dot} />
      <Circle cx="4.8" cy="17" r="1.2" {...dot} />
    </>
  ),
  plus: ({ line }) => <Path d="M12 5v14M5 12h14" {...line} />,
  chart: ({ line }) => (
    <>
      <Rect x="4.2" y="11.5" width="3.6" height="8" rx="1" {...line} />
      <Rect x="10.2" y="4.5" width="3.6" height="15" rx="1" {...line} />
      <Rect x="16.2" y="8.5" width="3.6" height="11" rx="1" {...line} />
    </>
  ),
  sliders: ({ line }) => (
    <>
      <Path d="M4 7h2.5M11.5 7H20M4 12h8.5M17.5 12H20M4 17h1.5M10.5 17H20" {...line} />
      <Circle cx="9" cy="7" r="2.3" {...line} />
      <Circle cx="15" cy="12" r="2.3" {...line} />
      <Circle cx="8" cy="17" r="2.3" {...line} />
    </>
  ),
  chevronLeft: ({ line }) => <Path d="M14.5 6l-6 6 6 6" {...line} />,
  chevronRight: ({ line }) => <Path d="M9.5 6l6 6-6 6" {...line} />,
  chevronDown: ({ line }) => <Path d="M6 9.5l6 6 6-6" {...line} />,
  chevronUp: ({ line }) => <Path d="M6 14.5l6-6 6 6" {...line} />,
  close: ({ line }) => <Path d="M6.5 6.5l11 11M17.5 6.5l-11 11" {...line} />,
  check: ({ line }) => <Path d="M5 12.5l5 5 9-10" {...line} />,
  search: ({ line }) => (
    <>
      <Circle cx="11" cy="11" r="6" {...line} />
      <Path d="M15.5 15.5 20 20" {...line} />
    </>
  ),
  filter: ({ line }) => <Path d="M4 7h16M7 12h10M10 17h4" {...line} />,
  calendar: ({ line }) => (
    <>
      <Rect x="4" y="5.5" width="16" height="14.5" rx="2.5" {...line} />
      <Path d="M4 10h16M8 3.5V7M16 3.5V7" {...line} />
    </>
  ),
  trash: ({ line }) => (
    <>
      <Path d="M5 7h14M9.5 7V4.5h5V7" {...line} />
      <Path d="M7 7l1 13h8l1-13M10.5 11v5M13.5 11v5" {...line} />
    </>
  ),
  download: ({ line }) => <Path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14" {...line} />,
  alert: ({ line, dot }) => (
    <>
      <Path d="M12 4.5l9 15H3z" {...line} />
      <Path d="M12 10v4" {...line} />
      <Circle cx="12" cy="16.8" r="1.1" {...dot} />
    </>
  ),
  info: ({ line, dot }) => (
    <>
      <Circle cx="12" cy="12" r="8.5" {...line} />
      <Path d="M12 11v5.5" {...line} />
      <Circle cx="12" cy="7.8" r="1.1" {...dot} />
    </>
  ),
  arrowUp: ({ line }) => <Path d="M12 19V5M6.5 10.5 12 5l5.5 5.5" {...line} />,
  arrowDown: ({ line }) => <Path d="M12 5v14M6.5 13.5 12 19l5.5-5.5" {...line} />,
  undo: ({ line }) => <Path d="M8 5 4 9l4 4M4 9h10a5 5 0 0 1 0 10H9" {...line} />,
  external: ({ line }) => <Path d="M13 5h6v6M19 5l-8 8M17 14v5H5V7h5" {...line} />,
  lock: ({ line }) => (
    <>
      <Rect x="5.5" y="11" width="13" height="9" rx="2" {...line} />
      <Path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" {...line} />
    </>
  ),
};

/** A decorative icon. It is hidden from screen readers; the control it sits in carries the label. */
export function Icon({ name, size = 24, color, strokeWidth = 1.8 }) {
  const line = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    fill: 'none',
  };
  const dot = { fill: color };
  return (
    <View aria-hidden style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        {DRAWINGS[name]({ line, dot })}
      </Svg>
    </View>
  );
}
