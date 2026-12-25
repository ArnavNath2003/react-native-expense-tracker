/**
 * Geometry for the two charts, kept apart from the components so it can be tested as plain
 * functions. Angles are in radians, measured clockwise from 12 o'clock.
 */

const FULL_TURN = Math.PI * 2;
const MIN_SWEEP = (2 * Math.PI) / 180;

/**
 * Splits a ring between the values. Returns one { start, end, isFullCircle } per value;
 * neighbouring segments are separated by a gap of gapPx measured along the ring, and a
 * segment too small for that still gets a sliver so it stays visible. Values of zero get null.
 */
export function donutSegments(values, { radius, gapPx }) {
  const total = values.reduce((sum, value) => sum + value, 0);
  const visibleCount = values.filter((value) => value > 0).length;
  if (total <= 0) {
    return values.map(() => null);
  }

  const gap = visibleCount > 1 ? gapPx / radius : 0;
  let cursor = 0;
  return values.map((value) => {
    if (value <= 0) {
      return null;
    }
    const slot = (value / total) * FULL_TURN;
    const middle = cursor + slot / 2;
    const sweep = Math.max(slot - gap, MIN_SWEEP);
    cursor += slot;
    return {
      start: middle - sweep / 2,
      end: middle + sweep / 2,
      isFullCircle: visibleCount === 1,
    };
  });
}

/**
 * Which value's share of the ring lies under the point (x, y), or -1 when the point is not on
 * the ring. centre is the middle of the chart, radius the middle line of the ring and reach
 * how far from that line a touch still counts (half the ring's thickness plus some tolerance).
 */
export function donutIndexAt(x, y, values, { centre, radius, reach }) {
  const dx = x - centre;
  const dy = y - centre;
  if (Math.abs(Math.hypot(dx, dy) - radius) > reach) {
    return -1;
  }
  const total = values.reduce((sum, value) => sum + value, 0);
  if (total <= 0) {
    return -1;
  }
  const angle = (Math.atan2(dx, -dy) + FULL_TURN) % FULL_TURN;
  let slotEnd = 0;
  for (let index = 0; index < values.length; index += 1) {
    slotEnd += (values[index] / total) * FULL_TURN;
    if (values[index] > 0 && angle < slotEnd) {
      return index;
    }
  }
  return values.findLastIndex((value) => value > 0);
}

function pointOnCircle(cx, cy, radius, angle) {
  return {
    x: cx + radius * Math.sin(angle),
    y: cy - radius * Math.cos(angle),
  };
}

const round = (value) => Math.round(value * 100) / 100;

/** SVG path of an arc on a circle, drawn clockwise from start to end. */
export function arcPath(cx, cy, radius, start, end) {
  const from = pointOnCircle(cx, cy, radius, start);
  const to = pointOnCircle(cx, cy, radius, end);
  const largeArc = end - start > Math.PI ? 1 : 0;
  return `M${round(from.x)} ${round(from.y)}A${radius} ${radius} 0 ${largeArc} 1 ${round(to.x)} ${round(to.y)}`;
}

/**
 * A value axis that ends on a round number. Returns { max, ticks } where ticks run from 0 to
 * max in equal steps of 1, 2 or 5 times a power of ten, with at most maxIntervals steps.
 * unit is the smallest step allowed (100 keeps paise amounts on whole rupees).
 */
export function niceScale(maxValue, { maxIntervals = 4, unit = 100 } = {}) {
  const target = Math.max(maxValue, unit);
  let step = unit;
  for (let magnitude = unit; ; magnitude *= 10) {
    const found = [1, 2, 5]
      .map((factor) => factor * magnitude)
      .find((candidate) => target / candidate <= maxIntervals);
    if (found) {
      step = found;
      break;
    }
  }
  const intervals = Math.ceil(target / step);
  return {
    max: step * intervals,
    ticks: Array.from({ length: intervals + 1 }, (_, index) => index * step),
  };
}

/** Which of count equal columns the horizontal position x falls into, clamped to the plot. */
export function columnIndexAt(x, plotWidth, count) {
  if (count <= 0 || plotWidth <= 0) {
    return -1;
  }
  const index = Math.floor((x / plotWidth) * count);
  return Math.max(0, Math.min(count - 1, index));
}

/**
 * Path of an upright bar that is square at the baseline and rounded at its top end.
 * x is the left edge, baseline the y of the bottom, height the length of the bar.
 */
export function barPath(x, baseline, width, height) {
  const radius = Math.min(4, width / 2, height);
  const top = baseline - height;
  const right = x + width;
  return [
    `M${round(x)} ${round(baseline)}`,
    `V${round(top + radius)}`,
    `Q${round(x)} ${round(top)} ${round(x + radius)} ${round(top)}`,
    `H${round(right - radius)}`,
    `Q${round(right)} ${round(top)} ${round(right)} ${round(top + radius)}`,
    `V${round(baseline)}Z`,
  ].join('');
}

/**
 * Width kept free left of the plot for the value labels, so that the longest label fits at the
 * small type size ("₹20K" needs less room than "Rs 1.5L"). charWidth is a generous average
 * width of one character; gap is the space between the labels and the plot.
 */
export function axisWidth(labels, { charWidth = 7.5, gap = 8, min = 48 } = {}) {
  const longest = Math.max(0, ...labels.map((label) => label.length));
  return Math.max(min, Math.ceil(longest * charWidth) + gap);
}
