import {
  arcPath,
  axisWidth,
  barPath,
  columnIndexAt,
  donutIndexAt,
  donutSegments,
  niceScale,
} from '../chartMath';

const QUARTER = Math.PI / 2;
const FULL = Math.PI * 2;

describe('donutSegments', () => {
  test('gives each value a share of the ring in proportion to its size', () => {
    const [half, quarterA, quarterB] = donutSegments([50, 25, 25], { radius: 100, gapPx: 0 });
    expect(half.start).toBeCloseTo(0);
    expect(half.end).toBeCloseTo(Math.PI);
    expect(quarterA.end - quarterA.start).toBeCloseTo(QUARTER);
    expect(quarterB.end).toBeCloseTo(FULL);
  });

  test('leaves the requested gap between neighbours, split evenly on both sides', () => {
    const [first, second] = donutSegments([1, 1], { radius: 50, gapPx: 2 });
    const gapAngle = 2 / 50;
    expect(second.start - first.end).toBeCloseTo(gapAngle);
    expect(first.start).toBeCloseTo(gapAngle / 2);
  });

  test('a single value fills the whole ring without a gap', () => {
    const [only] = donutSegments([42], { radius: 50, gapPx: 2 });
    expect(only.isFullCircle).toBe(true);
    expect(only.end - only.start).toBeCloseTo(FULL);
  });

  test('zero values get no segment and do not count as neighbours', () => {
    const segments = donutSegments([0, 10, 0], { radius: 50, gapPx: 2 });
    expect(segments[0]).toBeNull();
    expect(segments[2]).toBeNull();
    expect(segments[1].isFullCircle).toBe(true);
  });

  test('a very small share still gets a visible sliver', () => {
    const [, tiny] = donutSegments([9999, 1], { radius: 50, gapPx: 2 });
    expect(tiny.end - tiny.start).toBeGreaterThan(0.03);
  });

  test('no total means no segments', () => {
    expect(donutSegments([0, 0], { radius: 50, gapPx: 2 })).toEqual([null, null]);
    expect(donutSegments([], { radius: 50, gapPx: 2 })).toEqual([]);
  });
});

describe('donutIndexAt', () => {
  // A ring of radius 80 around (100, 100); touches up to 15 away from its middle line count.
  const ring = { centre: 100, radius: 80, reach: 15 };
  const values = [50, 25, 25];

  test('finds the share under a point on the ring', () => {
    expect(donutIndexAt(180, 100, values, ring)).toBe(0); // 3 o'clock
    expect(donutIndexAt(100, 180, values, ring)).toBe(1); // just past 6 o'clock
    expect(donutIndexAt(20, 100, values, ring)).toBe(2); // 9 o'clock
    expect(donutIndexAt(101, 20, values, ring)).toBe(0); // just past 12 o'clock
    expect(donutIndexAt(99, 20, values, ring)).toBe(2); // just before 12 o'clock
  });

  test('ignores the hole and the area outside the ring', () => {
    expect(donutIndexAt(100, 100, values, ring)).toBe(-1);
    expect(donutIndexAt(150, 100, values, ring)).toBe(-1);
    expect(donutIndexAt(199, 100, values, ring)).toBe(-1);
    expect(donutIndexAt(166, 100, values, ring)).toBe(0);
    expect(donutIndexAt(194, 100, values, ring)).toBe(0);
  });

  test('skips values of zero and handles an empty ring', () => {
    expect(donutIndexAt(180, 100, [0, 10, 0], ring)).toBe(1);
    expect(donutIndexAt(180, 100, [0, 0], ring)).toBe(-1);
    expect(donutIndexAt(180, 100, [], ring)).toBe(-1);
  });
});

describe('arcPath', () => {
  test('starts at 12 o’clock and runs clockwise', () => {
    expect(arcPath(100, 100, 80, 0, QUARTER)).toBe('M100 20A80 80 0 0 1 180 100');
  });

  test('uses the large-arc flag for more than half a turn', () => {
    expect(arcPath(100, 100, 80, 0, 3 * QUARTER)).toBe('M100 20A80 80 0 1 1 20 100');
  });
});

describe('niceScale', () => {
  test.each([
    [0, [0, 100]],
    [8500, [0, 5000, 10000]],
    [37050, [0, 10000, 20000, 30000, 40000]],
    [465000, [0, 200000, 400000, 600000]],
    [1650000, [0, 500000, 1000000, 1500000, 2000000]],
  ])('for a maximum of %i paise', (maxValue, ticks) => {
    const scale = niceScale(maxValue);
    expect(scale.ticks).toEqual(ticks);
    expect(scale.max).toBe(ticks[ticks.length - 1]);
    expect(scale.max).toBeGreaterThanOrEqual(maxValue);
  });

  test('never uses more intervals than allowed', () => {
    for (const maxValue of [1, 99, 101, 12345, 999999, 123456789]) {
      const scale = niceScale(maxValue);
      expect(scale.ticks.length - 1).toBeLessThanOrEqual(4);
      expect(scale.max).toBeGreaterThanOrEqual(maxValue);
    }
  });
});

describe('columnIndexAt', () => {
  test('maps a horizontal position to the column under it', () => {
    expect(columnIndexAt(0, 310, 31)).toBe(0);
    expect(columnIndexAt(9.9, 310, 31)).toBe(0);
    expect(columnIndexAt(10, 310, 31)).toBe(1);
    expect(columnIndexAt(309, 310, 31)).toBe(30);
  });

  test('clamps positions outside the plot and handles an empty plot', () => {
    expect(columnIndexAt(-5, 310, 31)).toBe(0);
    expect(columnIndexAt(400, 310, 31)).toBe(30);
    expect(columnIndexAt(10, 0, 31)).toBe(-1);
    expect(columnIndexAt(10, 310, 0)).toBe(-1);
  });
});

describe('barPath', () => {
  test('is square at the baseline and rounded at the top', () => {
    expect(barPath(10, 100, 8, 40)).toBe('M10 100V64Q10 60 14 60H14Q18 60 18 64V100Z');
  });

  test('keeps the corner radius within a very short bar', () => {
    expect(barPath(0, 100, 8, 2)).toBe('M0 100V100Q0 98 2 98H6Q8 98 8 100V100Z');
  });
});

describe('axisWidth', () => {
  test('keeps the standard width for short rupee labels', () => {
    expect(axisWidth(['₹0', '₹5K', '₹10K', '₹15K', '₹20K'])).toBe(48);
  });

  test('grows for longer labels, such as a symbol made of letters', () => {
    // "Rs 15K" was cut to "Rs 1…" in a 48 px axis.
    const width = axisWidth(['Rs\u00a00', 'Rs\u00a05K', 'Rs\u00a010K', 'Rs\u00a015K']);
    expect(width).toBeGreaterThan(48);
    expect(width).toBe(Math.ceil(6 * 7.5) + 8);
    expect(axisWidth(['₹0', '₹50Cr', '₹100Cr'])).toBe(Math.ceil(6 * 7.5) + 8);
  });

  test('handles an empty axis', () => {
    expect(axisWidth([])).toBe(48);
  });
});
