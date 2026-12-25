import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Line, Path } from 'react-native-svg';

import { useTheme } from '../theme/ThemeProvider';
import { AppText } from './AppText';
import { axisWidth, barPath, columnIndexAt, niceScale } from './chartMath';

const LABEL_GAP = 8;
const TOP_SPACE = 10;
const X_AXIS_HEIGHT = 24;
const MAX_BAR_WIDTH = 24;
const BAR_GAP = 2;
const X_LABEL_WIDTH = 28;

/**
 * Upright bars, one per entry of data, drawn with react-native-svg.
 *
 * data: [{ key, value, axisLabel }]; axisLabel is shown under the bar when it is not null.
 * Pressing anywhere in the plot selects the column under the finger (onSelect gets its index),
 * so the thin bars do not have to be hit exactly. The selected bar stays solid and the others
 * fade. label describes the chart for screen readers, which treat it as one image.
 */
export function BarChart({
  data,
  selectedIndex = null,
  onSelect,
  formatTick,
  label,
  height = 190,
}) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);

  const scale = niceScale(Math.max(0, ...data.map((entry) => entry.value)));
  const tickLabels = scale.ticks.map(formatTick);
  const axis = axisWidth(tickLabels, { gap: LABEL_GAP });
  const plotWidth = Math.max(0, width - axis);
  const plotHeight = height - TOP_SPACE - X_AXIS_HEIGHT;
  const baseline = TOP_SPACE + plotHeight;
  const slotWidth = data.length > 0 ? plotWidth / data.length : 0;
  const barWidth = Math.min(MAX_BAR_WIDTH, Math.max(2, slotWidth - BAR_GAP));
  const yOf = (value) => baseline - (value / scale.max) * plotHeight;
  const slotCentre = (index) => axis + slotWidth * (index + 0.5);

  const selectColumnAt = (event) => {
    // A touch reports locationX; a mouse click in a browser reports offsetX. Both are measured
    // from the left edge of the pressed area.
    const { locationX, offsetX } = event.nativeEvent;
    onSelect(columnIndexAt(locationX ?? offsetX, plotWidth, data.length));
  };

  return (
    <View
      role="img"
      aria-label={label}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={{ height }}
      testID="bar-chart"
    >
      {width > 0 ? (
        <>
          <Svg width={width} height={height}>
            {scale.ticks.map((tick) => (
              <Line
                key={tick}
                x1={axis}
                x2={width}
                y1={yOf(tick)}
                y2={yOf(tick)}
                stroke={tick === 0 ? colors.borderStrong : colors.chartGrid}
                strokeWidth={1}
              />
            ))}
            {data.map((entry, index) =>
              entry.value > 0 ? (
                <Path
                  key={entry.key}
                  d={barPath(
                    slotCentre(index) - barWidth / 2,
                    baseline,
                    barWidth,
                    Math.max(2, baseline - yOf(entry.value)),
                  )}
                  fill={colors.primary}
                  opacity={selectedIndex === null || selectedIndex === index ? 1 : 0.35}
                />
              ) : null,
            )}
          </Svg>

          {scale.ticks.map((tick, index) => (
            <AppText
              key={tick}
              variant="small"
              color="textMuted"
              tabular
              numberOfLines={1}
              style={[styles.tickLabel, { top: yOf(tick) - 8, width: axis - LABEL_GAP }]}
            >
              {tickLabels[index]}
            </AppText>
          ))}
          {data.map((entry, index) =>
            entry.axisLabel === null ? null : (
              <AppText
                key={entry.key}
                variant="small"
                color="textMuted"
                tabular
                style={[
                  styles.axisLabel,
                  { top: baseline + 6, left: slotCentre(index) - X_LABEL_WIDTH / 2 },
                ]}
              >
                {entry.axisLabel}
              </AppText>
            ),
          )}

          <Pressable
            aria-hidden
            tabIndex={-1}
            onPress={selectColumnAt}
            style={[styles.touchArea, { left: axis, width: plotWidth, height: baseline }]}
            testID="bar-chart-touch-area"
          />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tickLabel: {
    position: 'absolute',
    left: 0,
    textAlign: 'right',
  },
  axisLabel: {
    position: 'absolute',
    width: X_LABEL_WIDTH,
    textAlign: 'center',
  },
  touchArea: {
    position: 'absolute',
    top: 0,
  },
});
