/*
 * The four offering drawings (CLAUDE.md "Offerings"). Each is a pure function
 * of `p` (0 to 1, plays once on entering view) and `s` (seconds, for the slow
 * motion that never stops). It always returns the same number of shapes in the
 * same order, so <OfferingScene> can update the paths in place. Drawn in a
 * 560 x 400 box; p = 1 is the finished picture.
 */

export type Shape = {
  d: string;
  /** Opacity, 1 by default. */
  o?: number;
  /** Hairline instead of the main stroke. */
  thin?: boolean;
  /** The one aqua accent. */
  aqua?: boolean;
  /** Filled with the page's offwhite, so it hides what is behind it, or solid. */
  fill?: "paper" | "ink";
};
export type Scene = (p: number, s: number) => Shape[];

type Point = [number, number];

const clamp = (t: number) => Math.min(1, Math.max(0, t));
/** Progress within a part of the scene. */
const part = (p: number, from: number, to: number) => clamp((p - from) / (to - from));
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const n = (v: number) => v.toFixed(1);
const line = (points: Point[]) => points.map(([x, y], i) => `${i ? "L" : "M"}${n(x)} ${n(y)}`).join("");
const circle = (x: number, y: number, r: number) => `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(r * 2)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-r * 2)} 0`;
const sample = (count: number, at: (u: number) => Point) => Array.from({ length: count + 1 }, (_, i) => at(i / count));

/** The first `t` of a polyline, for lines that draw themselves. */
function trim(points: Point[], t: number): Point[] {
  const end = clamp(t) * (points.length - 1);
  const whole = Math.floor(end);
  const out = points.slice(0, whole + 1);
  const next = points[whole + 1];
  if (next) {
    const [x, y] = points[whole];
    out.push([x + (next[0] - x) * (end - whole), y + (next[1] - y) * (end - whole)]);
  }
  return out;
}

/** Moves, turns, and scales a shape written as a path of absolute M, L, and C points. */
function place(path: (string | number)[], x: number, y: number, scale = 1, turn = 0) {
  const cos = Math.cos(turn) * scale;
  const sin = Math.sin(turn) * scale;
  let d = "";
  for (let i = 0; i < path.length; i++) {
    const a = path[i];
    if (typeof a === "string") d += a;
    else {
      const b = path[++i] as number;
      d += `${n(x + a * cos - b * sin)} ${n(y + a * sin + b * cos)} `;
    }
  }
  return d;
}

/* 1. Quick wins spike and crash. The long haul starts slowly and keeps climbing. */
const SPIKES: Point[] = [[44, 336], [84, 190], [108, 330], [152, 138], [184, 334], [226, 214], [252, 338]];
const HAUL = 9;
const longHaul: Scene = (p, s) => {
  const rise = smooth(part(p, 0.3, 0.9));
  const at = (i: number, u: number): Point => {
    const spread = (HAUL - 1 - i) * 8 * (1 - u) ** 1.2 * Math.sin(Math.PI * Math.min(1, u * 1.6 + 0.12));
    return [44 + 452 * u, 338 - 262 * u ** 1.75 - spread + 2.5 * Math.sin(u * 9 - s * 0.8 + i * 0.3) * (1 - u)];
  };
  const marks = [0.38, 0.62, 0.82];
  const [endX, endY] = at(HAUL - 1, 1);
  return [
    { d: "M30 346H530", thin: true, o: 0.5 },
    { d: line(trim(SPIKES, part(p, 0, 0.35))), o: 1 - 0.65 * part(p, 0.4, 0.65) },
    ...Array.from({ length: HAUL }, (_, i) => ({ d: line(trim(sample(46, (u) => at(i, u)), rise)), thin: i < HAUL - 1 })),
    ...marks.map((u) => {
      const [x, y] = at(HAUL - 1, u);
      return { d: circle(x, y, 5 * easeOut(part(rise, u, u + 0.08)) + 0.1), o: part(rise, u, u + 0.05), fill: "ink" as const };
    }),
    { d: circle(endX, endY, 7), o: part(p, 0.86, 0.93), aqua: true, fill: "ink" },
    { d: circle(endX, endY, 7 + 13 * easeOut(part(p, 0.88, 1)) + 1.5 * Math.sin(s * 1.6)), o: part(p, 0.88, 0.95), aqua: true },
  ];
};

/* 2. A varsity letter in bowling. Strike. */
const PIN = ["M", -10, 0, "C", -17, -18, -20, -34, -16, -50, -13, -62, -7.5, -68, -7.5, -77, -7.5, -81, -11, -85, -11, -91, -11, -98, -6, -102, 0, -102, 6, -102, 11, -98, 11, -91, 11, -85, 7.5, -81, 7.5, -77, 7.5, -68, 13, -62, 16, -50, 20, -34, 17, -18, 10, 0, "Z"];
const STRIPE = ["M", -8.6, -70, "L", 8.6, -70, "M", -7.8, -75, "L", 7.8, -75];
/** Back row first, so nearer pins cover farther ones. */
const PINS = [4, 3, 2, 1].flatMap((count, row) => Array.from({ length: count }, (_, i) => ({ x: 280 + (i - (count - 1) / 2) * 46, y: 176 + row * 13 })));
/** Where the middle of each pin ends up, spaced so none overlap, and how far it turns. */
const FLY: [number, number, number][] = [
  [84, 122, -1.1], [186, 62, -0.45], [374, 58, 0.6], [480, 120, 1.2],
  [96, 252, -1.9], [282, 92, 0.2], [468, 250, 1.8],
  [180, 184, -1.4], [384, 182, 1.1],
  [272, 264, -0.8],
];
const PIN_MIDDLE = 47;
const bowling: Scene = (p, s) => {
  const roll = part(p, 0.04, 0.5);
  const hit = part(p, 0.48, 0.95);
  const out = easeOut(hit);
  const depth = 1 - (1 - roll) ** 1.5;
  const r = 50 - 30 * depth;
  const ballX = 280 + 58 * Math.sin(Math.PI * roll) * (1 - roll * 0.3);
  const ballY = 372 - 178 * depth;
  const turn = roll * 9;
  const gone = 1 - part(p, 0.5, 0.58);
  return [
    { d: "M196 190L92 396M364 190L468 396", thin: true },
    { d: "M238 206L186 396M280 210V396M322 206L374 396", thin: true, o: 0.35 },
    ...PINS.flatMap(({ x, y }, i) => {
      const [fx, fy, angle] = FLY[i];
      const drift = hit >= 1 ? Math.sin(s * 0.9 + i * 1.7) : 0;
      const t = angle * out + drift * 0.03;
      const midX = x + (fx - x) * out;
      const midY = y - PIN_MIDDLE + (fy - y + PIN_MIDDLE) * out - 30 * Math.sin(Math.PI * out) + drift * 3;
      const px = midX - PIN_MIDDLE * Math.sin(t);
      const py = midY + PIN_MIDDLE * Math.cos(t);
      return [
        { d: place(PIN, px, py, 0.92, t), fill: "paper" as const },
        { d: place(STRIPE, px, py, 0.92, t), aqua: true },
      ];
    }),
    {
      d: Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * 2 * Math.PI + 0.3;
        const inner = 26 + 60 * out;
        const outer = inner + 26 * (1 - out) + 6;
        return line([[280 + inner * Math.cos(a), 150 + inner * 0.8 * Math.sin(a)], [280 + outer * Math.cos(a), 150 + outer * 0.8 * Math.sin(a)]]);
      }).join(""),
      o: hit > 0 ? 1 - smooth(part(hit, 0.1, 0.6)) : 0,
    },
    { d: circle(ballX, ballY, r), fill: "paper", o: gone },
    {
      // Three finger holes that roll with the ball.
      d: [-0.35, 0, 0.35].map((a, i) => circle(ballX + r * 0.5 * Math.sin(a + 0.2), ballY - r * 0.5 * Math.cos(turn + (i === 1 ? 0.35 : 0)), r * 0.09)).join(""),
      fill: "ink",
      o: gone * (Math.cos(turn) > -0.2 ? 1 : 0),
    },
  ];
};

/* 3. Holding the ship steady: the water calms down around it. */
const HULL = ["M", -78, -20, "C", -66, 8, -50, 24, -34, 26, "L", 44, 26, "C", 62, 22, 78, 2, 86, -24, "C", 40, -12, -30, -10, -78, -20, "Z"];
const MAST = ["M", 2, -14, "L", 2, -158];
const MAIN_SAIL = ["M", 10, -148, "C", 48, -118, 66, -76, 68, -34, "L", 10, -28, "Z"];
const FORE_SAIL = ["M", -6, -134, "C", -22, -94, -42, -60, -64, -34, "L", -6, -28, "Z"];
const FLAG = ["M", 2, -158, "L", 30, -150, "L", 2, -141];
const SEA = 10;
const ship: Scene = (p, s) => {
  const rough = 1 - smooth(part(p, 0.15, 0.95));
  const water = (x: number, i: number) =>
    (4 + 22 * rough) * Math.sin(x / (46 + 34 * (1 - rough)) - s * (1.1 + 0.9 * rough) + i * 0.16) * (1 - i * 0.045) +
    9 * rough * Math.sin(x / 21 + s * 1.9 + i * 0.16);
  const x = 150 + 138 * smooth(p);
  const y = 262 + (water(x - 40, 0) + water(x + 40, 0)) / 2;
  const tilt = Math.atan2(water(x + 46, 0) - water(x - 46, 0), 92) * 0.75;
  const put = (path: (string | number)[]) => place(path, x, y, 1, tilt);
  return [
    { d: put(MAST) },
    { d: put(FLAG), aqua: true },
    { d: put(FORE_SAIL), fill: "paper" },
    { d: put(MAIN_SAIL), fill: "paper" },
    { d: put(HULL), fill: "paper" },
    ...Array.from({ length: SEA }, (_, i) => ({
      d: line(sample(56, (u) => [10 + 540 * u, 280 + i * 11.5 + water(10 + 540 * u, i) * Math.sin(Math.PI * Math.min(1, u * 4, (1 - u) * 4) / 2)])),
      thin: i > 0,
      o: 1 - i * 0.07,
    })),
  ];
};

/* 4. A whisper goes in. The whole room hears it. */
const ARCS = 8;
const whisper: Scene = (p, s) => {
  const inward = smooth(part(p, 0, 0.42));
  const loud = part(p, 0.4, 1);
  // Clear air on both sides of the microphone: its frame is 52 either side of x, the whisper stops 24 short, the sound starts 30 past.
  const x = 206;
  return [
    ...Array.from({ length: 5 }, (_, i) => ({
      d: line(trim(sample(40, (u) => [4 + 126 * u, 150 + (i - 2) * 8 * (1 - u * 0.75) + 4 * Math.sin(u * 13 - s * 2.4 + i * 0.5) * Math.sin(Math.PI * u)]), inward)),
      thin: true,
    })),
    ...Array.from({ length: ARCS }, (_, i) => {
      const shown = smooth(part(loud, i / (ARCS + 3), (i + 3) / (ARCS + 3)));
      const r = (86 + i * 34) * (0.9 + 0.1 * easeOut(shown)) + 3 * Math.sin(s * 1.8 - i * 0.75);
      const spread = 0.46 + i * 0.028;
      return {
        d: line(sample(26, (u) => [x + r * Math.cos((u * 2 - 1) * spread), 150 + r * Math.sin((u * 2 - 1) * spread)])),
        o: shown * (0.72 + 0.28 * Math.sin(s * 1.8 - i * 0.75)) * (1 - i * 0.05),
      };
    }),
    { d: `M${x} 226V356M${x - 46} 358C${x - 46} 350 ${x + 46} 350 ${x + 46} 358Z` },
    { d: `M${x - 52} 150V168C${x - 52} 204 ${x - 28} 226 ${x} 226C${x + 28} 226 ${x + 52} 204 ${x + 52} 168V150` },
    { d: `M${x - 35} 116C${x - 35} 70 ${x + 35} 70 ${x + 35} 116V168C${x + 35} 214 ${x - 35} 214 ${x - 35} 168Z`, fill: "paper" },
    { d: `M${x - 34} 104H${x + 34}M${x - 35} 118H${x + 35}M${x - 35} 132H${x + 35}M${x - 13} 83V146M${x + 13} 83V146`, thin: true },
    { d: `M${x - 35} 146H${x + 35}M${x - 35} 156H${x + 35}`, aqua: true },
  ];
};

/** Keys match the Drawing choices in tina/config.ts. */
export const SCENES: Record<string, Scene> = { longHaul, bowling, ship, whisper };
const ORDER = [longHaul, bowling, ship, whisper];

/** The chosen drawing, or the next one in turn if Kate has not picked one. */
export const sceneFor = (name: string | null | undefined, index: number): Scene => (name && SCENES[name]) || ORDER[index % ORDER.length];
