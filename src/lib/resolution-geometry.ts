/*
 * Geometry for the Resolution Line (CLAUDE.md "Design concept"). Every line in
 * a stack is a copy of one master gesture curve with a small per-line lag,
 * amplitude and bulge, like Aqua Tower floor plates, so the family never reads
 * as a waveform. Left to right, the ripple calms and the spread converges.
 * Pure functions, used by <ResolutionLine>.
 */

export type StackParams = {
  width: number;
  height: number;
  lines: number;
  /** Distance between the outer lines at the left edge. */
  spread: number;
  amplitude: number;
  wavelength: number;
  startX: number;
  endX: number;
  /** Lines stay mostly parallel until here. */
  holdX: number;
  /** Where the spread reaches endSpread and the ripple reaches endRipple. */
  convergeX: number;
  /** Fraction of the spread left at convergeX. 0 means fully resolved. */
  endSpread: number;
  /** Fraction of the ripple left at convergeX. */
  endRipple: number;
  seed: number;
  strokeWidth: number;
};

export type Point = [number, number];

export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};
const frac = (n: number) => n - Math.floor(n);
const round = (n: number) => Math.round(n * 10) / 10;

function spreadAt(p: StackParams, x: number) {
  let base = 1;
  if (p.holdX > p.startX) {
    if (x < p.holdX) return 1 - 0.25 * smooth((x - p.startX) / (p.holdX - p.startX));
    base = 0.75;
  }
  return base + (p.endSpread - base) * smooth((x - p.holdX) / (p.convergeX - p.holdX));
}

function rippleAt(p: StackParams, x: number) {
  const t = clamp01((x - p.startX) / (p.convergeX - p.startX));
  return p.endRipple + (1 - p.endRipple) * (1 - t) ** 1.5;
}

function masterCurve(p: StackParams, u: number) {
  const k = (2 * Math.PI) / p.wavelength;
  return 0.72 * Math.sin(k * u + p.seed) + 0.28 * Math.sin(k * 2.17 * u + 1.3 + p.seed);
}

/** Sample points for every line in the stack. `shift` moves the ripple to the right. */
export function buildStackPoints(p: StackParams, shift = 0): Point[][] {
  const mid = (p.lines - 1) / 2;
  const cy = p.height / 2;
  const spacing = p.lines > 1 ? p.spread / (p.lines - 1) : 0;
  const step = Math.max(6, p.wavelength / 60);

  return Array.from({ length: p.lines }, (_, i) => {
    const offset = (i - mid) * spacing;
    const amp = 1 + 0.14 * Math.sin(i * 2.1 + p.seed);
    const lag = (i - mid) * p.wavelength * 0.018;
    const bulgeAt = p.convergeX * (0.12 + 0.55 * frac(i * 0.618 + p.seed * 0.37));
    const bulgeAmp = spacing * 0.3 * Math.sin(i * 1.3 + p.seed * 2);
    const bulgeWidth = p.wavelength * 0.12;

    const yAt = (x: number) => {
      const bulge = bulgeAmp * Math.exp(-(((x - bulgeAt) / bulgeWidth) ** 2));
      const ripple = p.amplitude * amp * masterCurve(p, x - lag - shift) + bulge;
      return cy + offset * spreadAt(p, x) + rippleAt(p, x) * ripple;
    };

    const points: Point[] = [];
    // Past convergeX a resolved line is straight, so it needs no samples.
    const sampleEnd = p.endSpread === 0 && p.endRipple === 0 ? Math.min(p.convergeX, p.endX) : p.endX;
    for (let x = p.startX; x < sampleEnd; x += step) points.push([x, yAt(x)]);
    points.push([sampleEnd, yAt(sampleEnd)]);
    if (sampleEnd < p.endX) points.push([p.endX, yAt(sampleEnd)]);
    return points;
  });
}

/** Quadratic segments through sample midpoints give a smooth, compact path. */
export function toPath(points: Point[]) {
  let d = `M${round(points[0][0])} ${round(points[0][1])}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    d += `Q${round(x)} ${round(y)} ${round((x + nx) / 2)} ${round((y + ny) / 2)}`;
  }
  const [lx, ly] = points[points.length - 1];
  return `${d}L${round(lx)} ${round(ly)}`;
}

/* Section dividers and card stacks. */

export function partialParams(resolve: number, compact: boolean): StackParams {
  const calm = 1 - 0.65 * resolve;
  if (compact) {
    return {
      width: 400,
      height: 90,
      lines: 7,
      spread: 44,
      amplitude: 9 * calm,
      wavelength: 300,
      startX: 0,
      endX: 400,
      holdX: 0,
      convergeX: 400,
      endSpread: 1 - resolve,
      endRipple: 0.3 * (1 - resolve),
      seed: 1.7,
      strokeWidth: 0.75,
    };
  }
  return {
    width: 1600,
    height: 120,
    lines: 7,
    spread: 54,
    amplitude: 12 * calm,
    wavelength: 820,
    startX: 0,
    endX: 1600,
    holdX: 0,
    convergeX: 1600,
    endSpread: 1 - resolve,
    endRipple: 0.2 * (1 - resolve),
    seed: 1.7,
    strokeWidth: 0.6,
  };
}
