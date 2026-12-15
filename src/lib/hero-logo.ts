/*
 * Home hero logo geometry (CLAUDE.md "Home hero"): the full logo, the HD
 * centered, with lines that run off both edges of the screen. The right
 * lines all follow one convergence profile (fitted to hd-full-logo.svg within
 * its 0.1 rounding): parallel until RIGHT.anchor, then easing with zero slope
 * into one point. They stop there; a single straight line carries on.
 * Shared by the static server render and the animated client copy, so the
 * last animation frame is exactly the static logo.
 */

/**
 * The logo box: the HD and wordmark at their size, centered on the HD. Its
 * display width is --hero-logo-width in globals.css.
 */
const BOX = { x: -95.4, width: 1040.2, height: 420 };

/**
 * The drawing is BLEED boxes wide, centered on the box, so the lines reach
 * past both edges of any screen (the box is up to 1152px);
 * the hero band clips the rest.
 */
const BLEED = 4.5;
const SIDE = ((BLEED - 1) / 2) * BOX.width;

export const HERO_LOGO = {
  box: BOX,
  bleed: BLEED,
  viewBox: `${BOX.x - SIDE} 0 ${BOX.width * BLEED} ${BOX.height}`,
  /** Left edge of the drawing: the left lines start here, off-screen. */
  left: BOX.x - SIDE,
  markTransform: "translate(231.37 40.00) scale(0.136426) translate(-20 -20)",
};

/** Stroke for every logo line: the same 1-unit line as hd-full-logo.svg, scaling with the logo. */
export const LINE_STROKE = { stroke: "currentColor", strokeWidth: 1, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const RIGHT = {
  start: 503.8,
  /** Lines run parallel to here, then converge (the logo's own proportions). */
  anchor: 612.0,
  /** Where every line lands. Close enough to the D that it stays on screen on phones. */
  point: { x: 808, y: 140 },
  /** End of the single straight line: the right edge of the drawing, off-screen. */
  end: BOX.x + BOX.width + SIDE,
  /** Each line's height on the parallel run. */
  offsets: [82.8, 88.2, 93.7, 99.1, 104.6, 110.0, 115.5, 120.9, 126.4, 131.8, 137.3, 142.7, 148.2, 153.6, 159.1, 164.5, 170.0, 175.4, 180.9, 186.3, 191.8, 197.2],
};

const SAMPLES = 64;
const smoothstep = (u: number) => u * u * (3 - 2 * u);

/** Share of each line's offset left at u (0 at the anchor, 1 at the point). 1 → 0 with zero slope at both ends. */
export function convergence(u: number) {
  const w = u * u * (1 - u) ** 2;
  return 1 - smoothstep(u) - w * (-2.0717 - 0.9951 * u + 5.1492 * u ** 2 - 4.4079 * u ** 3);
}

const round = (n: number) => Math.round(n * 100) / 100;

/**
 * One right-hand line. `resolve(u)` is how far that part of the line has
 * converged: 0 keeps it on its parallel run, 1 puts it on the finished curve.
 */
export function rightLinePath(offset: number, resolve: (u: number) => number = () => 1, start: number = RIGHT.start) {
  const { anchor, point } = RIGHT;
  const dy = offset - point.y;
  let d = `M${start} ${offset}L${anchor} ${offset}`;
  for (let k = 1; k <= SAMPLES; k++) {
    const u = k / SAMPLES;
    const x = anchor + u * (point.x - anchor);
    const y = point.y + dy * (1 - (1 - convergence(u)) * resolve(u));
    d += `L${round(x)} ${round(y)}`;
  }
  return d;
}

/**
 * Each left line fitted as a + b sin(kx) + c cos(kx) + d sin(jx) + e cos(jx)
 * (wavelengths 350 and 190, shared by all 22 lines; max error 0.42 against
 * LEFT_LINES). Used to continue the lines' own ripple off the left edge of any
 * screen; neighbours stay 1.5 to 8.5 apart, like the original.
 */
export const LEFT_FIT = {
  wavelengths: [350, 190],
  lines: [
    [85.6901, 2.5099, 2.3932, 0.5687, 0.3215],
    [92.2928, 3.4108, 3.2960, 0.8344, 0.4284],
    [99.0543, 4.3310, 4.2876, 1.1705, 0.5296],
    [105.8641, 5.1125, 5.2563, 1.5696, 0.5892],
    [112.5279, 5.6614, 6.1018, 2.0136, 0.6256],
    [118.8893, 5.7670, 6.7197, 2.4707, 0.5708],
    [124.7243, 5.4037, 7.0739, 2.8687, 0.4640],
    [129.8757, 4.5886, 7.1836, 3.1577, 0.3168],
    [134.3226, 3.4333, 7.1529, 3.2807, 0.1433],
    [138.1263, 2.0758, 7.1472, 3.2078, -0.0201],
    [141.4669, 0.7524, 7.2842, 2.9457, -0.0950],
    [144.6818, -0.4630, 7.7337, 2.5432, -0.0579],
    [148.1159, -1.4332, 8.5672, 2.0269, 0.1289],
    [152.0584, -2.1132, 9.7557, 1.4765, 0.5174],
    [156.6944, -2.5118, 11.1574, 0.9283, 1.0293],
    [161.9695, -2.6498, 12.4754, 0.4637, 1.6111],
    [167.6840, -2.5704, 13.3171, 0.0704, 2.1066],
    [173.5545, -2.3718, 13.3162, -0.1629, 2.3714],
    [179.3600, -2.1175, 12.3663, -0.2828, 2.3183],
    [184.9653, -1.8160, 10.5834, -0.2708, 2.0267],
    [190.4572, -1.5345, 8.3275, -0.1983, 1.5291],
    [195.9140, -1.2579, 6.0446, -0.1028, 1.0140],
  ],
};

/** Left line i at any x: its fitted ripple, period after period. Shift x to make the ripple travel. */
export function fitted(i: number, x: number) {
  const [a, b, c, d, e] = LEFT_FIT.lines[i];
  const k = (2 * Math.PI) / LEFT_FIT.wavelengths[0];
  const j = (2 * Math.PI) / LEFT_FIT.wavelengths[1];
  return a + b * Math.sin(k * x) + c * Math.cos(k * x) + d * Math.sin(j * x) + e * Math.cos(j * x);
}

const RIPPLE_STEP = 14;

/**
 * Left line i between two x positions with its ripple moved `shift` units to
 * the right. All lines share one shift, so the pattern keeps its shape and the
 * lines never cross.
 */
export function ripplePath(i: number, from: number, to: number, shift: number) {
  let d = "";
  for (let x = from; x < to; x += RIPPLE_STEP) d += `${d ? "L" : "M"}${x.toFixed(1)} ${fitted(i, x - shift).toFixed(2)}`;
  return `${d}L${to} ${fitted(i, to - shift).toFixed(2)}`;
}
