import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { arcPath, donutIndexAt, donutSegments } from './chartMath';

const GAP_PX = 3;
const EMPHASIS = 6;
const TOUCH_TOLERANCE = 8;

/**
 * A ring split into coloured segments, drawn with react-native-svg.
 *
 * segments: [{ key, value, color }] in drawing order, starting at 12 o'clock.
 * Pressing the ring calls onSelect with the key of the segment under the finger; pressing
 * anywhere else on the chart calls onSelect(null). The selected segment is drawn thicker and
 * the others fade. children are laid over the hole (the total, or the selected segment's
 * figures). label describes the chart for screen readers, which treat it as one image.
 */
export function DonutChart({
  segments,
  selectedKey = null,
  onSelect,
  label,
  size = 188,
  thickness = 22,
  children,
}) {
  const centre = size / 2;
  const ringRadius = (size - thickness - EMPHASIS) / 2;
  const values = segments.map((segment) => segment.value);
  const arcs = donutSegments(values, { radius: ringRadius, gapPx: GAP_PX });

  const selectSegmentAt = (event) => {
    // A touch reports locationX / locationY; a mouse click in a browser reports offsetX / offsetY.
    const { locationX, locationY, offsetX, offsetY } = event.nativeEvent;
    const index = donutIndexAt(locationX ?? offsetX, locationY ?? offsetY, values, {
      centre,
      radius: ringRadius,
      reach: thickness / 2 + TOUCH_TOLERANCE,
    });
    onSelect(index === -1 ? null : segments[index].key);
  };

  return (
    <View role="img" aria-label={label} style={{ width: size, height: size }} testID="donut-chart">
      <Svg width={size} height={size}>
        {segments.map((segment, index) => {
          const arc = arcs[index];
          if (!arc) {
            return null;
          }
          const isSelected = segment.key === selectedKey;
          const shared = {
            stroke: segment.color,
            strokeWidth: isSelected ? thickness + EMPHASIS : thickness,
            opacity: selectedKey === null || isSelected ? 1 : 0.35,
            fill: 'none',
          };
          return arc.isFullCircle ? (
            <Circle key={segment.key} cx={centre} cy={centre} r={ringRadius} {...shared} />
          ) : (
            <Path
              key={segment.key}
              d={arcPath(centre, centre, ringRadius, arc.start, arc.end)}
              {...shared}
            />
          );
        })}
      </Svg>
      <View style={[styles.layer, styles.hole, { padding: thickness + EMPHASIS + 6 }]}>
        {children}
      </View>
      <Pressable
        aria-hidden
        tabIndex={-1}
        onPress={selectSegmentAt}
        style={styles.layer}
        testID="donut-touch-area"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  hole: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
