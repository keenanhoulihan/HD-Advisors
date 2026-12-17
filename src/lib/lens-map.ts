/*
 * The invented city behind RouteMap (the lenses on Home, the roadmap phases on /approach): a calm
 * street grid, a river, a lakefront, and one route through four stops, with an
 * optional fifth where the route ends (the integrated plan). Everything is generated from a fixed seed, so it draws the same map
 * every time. Not a real place. Pure functions, used by <RouteMap>.
 */

export type Point = [number, number];

export const WORLD = { width: 2600, height: 1900 };
export const CENTER: Point = [1300, 950];

/** One stop per lens or phase, in order along the route. */
export const STOPS: Point[] = [
  [890, 1075],
  [1145, 800],
  [1420, 1065],
  [1690, 815],
];

/** Where the route ends on /approach: the integrated plan, by the water. */
const PLAN_STOP: Point = [1775, 1165];
const STOPS_WITH_PLAN = [...STOPS, PLAN_STOP];

export const stopsFor = (plan: boolean) => (plan ? STOPS_WITH_PLAN : STOPS);

const round = (n: number) => Math.round(n * 10) / 10;
const path = (points: Point[]) => points.map(([x, y], i) => `${i ? "L" : "M"}${round(x)} ${round(y)}`).join("");

/** Bends the straight grid very slightly, so the streets feel drawn rather than ruled. */
function warp(x: number, y: number): Point {
  const tilt = -0.1;
  const dx = x - CENTER[0];
  const dy = y - CENTER[1];
  return [
    CENTER[0] + dx * Math.cos(tilt) - dy * Math.sin(tilt) + 26 * Math.sin(y / 310) + 10 * Math.sin(x / 190 + 1),
    CENTER[1] + dx * Math.sin(tilt) + dy * Math.cos(tilt) + 24 * Math.sin(x / 350 + 0.6) + 9 * Math.sin(y / 170),
  ];
}

const BLOCK = 46;
/** Every third street is an avenue. */
const AVENUE = 3;

const reach = { left: -300, right: WORLD.width + 300, top: -300, bottom: WORLD.height + 300 };

function streets(avenues: boolean) {
  let d = "";
  const sample = 40;
  const isAvenue = (n: number) => n % AVENUE === 0;
  for (let n = 0, x = reach.left; x < reach.right; n++, x += BLOCK) {
    if (isAvenue(n) !== avenues) continue;
    const line: Point[] = [];
    for (let y = reach.top; y <= reach.bottom; y += sample) line.push(warp(x, y));
    d += path(line);
  }
  for (let n = 0, y = reach.top; y < reach.bottom; n++, y += BLOCK) {
    if (isAvenue(n) !== avenues) continue;
    const line: Point[] = [];
    for (let x = reach.left; x <= reach.right; x += sample) line.push(warp(x, y));
    d += path(line);
  }
  return d;
}

/** Smooth curve through points (Catmull-Rom), sampled. */
function curve(points: Point[], steps = 40): Point[] {
  const out: Point[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const at = (k: 0 | 1) =>
        0.5 *
        (2 * p1[k] +
          (p2[k] - p0[k]) * t +
          (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t +
          (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t);
      out.push([at(0), at(1)]);
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

const coast = (offset: number): Point[] => {
  const line: Point[] = [];
  for (let y = -100; y <= WORLD.height + 100; y += 25) {
    line.push([1905 + offset + 60 * Math.sin(y / 260 + 0.8) + 26 * Math.sin(y / 97) * Math.exp(-offset / 120), y]);
  }
  return line;
};

const RIVER: Point[] = [[1950, 985], [1800, 990], [1620, 955], [1450, 905], [1290, 925], [1120, 985], [1010, 1150], [930, 1330], [760, 1500], [640, 2000]];
const RIVER_NORTH: Point[] = [[1290, 925], [1210, 760], [1060, 610], [960, 400], [900, -100]];

const ROUTE_IN: Point[] = [[-100, 900], [420, 1010]];
const ROUTE_STEPS = 40;
/** In from the left, through every stop, then out along the shore, or to the plan, where it ends. */
const ROUTE = curve([...ROUTE_IN, ...STOPS, [1800, 560], [1790, 200], [1860, -100]], ROUTE_STEPS);
const ROUTE_TO_PLAN = curve([...ROUTE_IN, ...STOPS_WITH_PLAN], ROUTE_STEPS);
/** Position on the route; whole numbers are the stops. */
export function routeAt(stop: number, plan: boolean): Point {
  const route = plan ? ROUTE_TO_PLAN : ROUTE;
  const at = (stop + 2) * ROUTE_STEPS;
  const i = Math.floor(at);
  const t = at - i;
  const [a, b] = [route[Math.min(route.length - 1, i)], route[Math.min(route.length - 1, i + 1)]];
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

/** Small seeded random, so the buildings never change. */
function random(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** Building outlines in the blocks around a stop. Only shown up close. */
function buildings([cx, cy]: Point, seed: number) {
  const next = random(seed);
  let d = "";
  for (let x = reach.left; x < reach.right; x += BLOCK) {
    for (let y = reach.top; y < reach.bottom; y += BLOCK) {
      const [mx, my] = warp(x + BLOCK / 2, y + BLOCK / 2);
      const distance = Math.hypot(mx - cx, my - cy);
      if (distance > 235 || distance < 30) continue;
      const pad = 7;
      const inner = BLOCK - pad * 2;
      const split = 0.35 + next() * 0.3;
      const across = next() > 0.5;
      for (const [from, to] of [[0, split - 0.07], [split + 0.07, 1]]) {
        if (next() < 0.22) continue;
        const depth = 0.6 + next() * 0.4;
        const [x0, x1] = across ? [from, to] : [0, depth];
        const [y0, y1] = across ? [0, depth] : [from, to];
        const corner = (u: number, v: number) => warp(x + pad + u * inner, y + pad + v * inner);
        d += `${path([corner(x0, y0), corner(x1, y0), corner(x1, y1), corner(x0, y1)])}Z`;
      }
    }
  }
  return d;
}

function park(x: number, y: number, columns: number, rows: number) {
  const w = columns * BLOCK;
  const h = rows * BLOCK;
  const startX = reach.left + Math.round((x - reach.left) / BLOCK) * BLOCK;
  const startY = reach.top + Math.round((y - reach.top) / BLOCK) * BLOCK;
  const edge: Point[] = [];
  for (let t = 0; t <= 1; t += 0.1) edge.push(warp(startX + w * t, startY));
  for (let t = 0; t <= 1; t += 0.1) edge.push(warp(startX + w, startY + h * t));
  for (let t = 1; t >= 0; t -= 0.1) edge.push(warp(startX + w * t, startY + h));
  for (let t = 1; t >= 0; t -= 0.1) edge.push(warp(startX, startY + h * t));
  return `${path(edge)}Z`;
}

export function buildMap(plan: boolean) {
  return {
    streets: streets(false),
    avenues: streets(true),
    river: path(curve(RIVER)) + path(curve(RIVER_NORTH)),
    lake: `${path(coast(0))}L${WORLD.width + 100} ${WORLD.height + 100}L${WORLD.width + 100} -100Z`,
    /** Thin lines following the shore, calming as they leave it. */
    waves: [16, 36, 62, 96, 140, 196].map((offset) => path(coast(offset))),
    parks: [park(1235, 620, 3, 3), park(690, 820, 3, 4), park(1560, 1150, 4, 2), park(1130, 1180, 3, 3), park(1500, 520, 3, 2)].join(""),
    buildings: stopsFor(plan).map((stop, i) => buildings(stop, 4201 + i * 977)),
    route: path(plan ? ROUTE_TO_PLAN : ROUTE),
  };
}

/** What the map shows: world point `x, y` sits at `fx, fy` of the frame, which is `width` world units wide. */
export type Camera = { x: number; y: number; fx: number; fy: number; width: number };

/** The whole route, with room for the labels. */
export function overview(aspect: number, plan: boolean): Camera {
  // The plan sits lower than the other stops, so its overview is a little taller.
  const [y, height] = plan ? [CENTER[1] + 25, 610] : [CENTER[1] - 10, 540];
  return { x: CENTER[0] - 8, y, fx: 0.5, fy: 0.5, width: Math.min(2300, Math.max(1090, height * aspect)) };
}

/** Close in on a stop, off to the side so the card never covers it. */
export function closeUp(stop: number, aspect: number): Camera {
  const [x, y] = STOPS_WITH_PLAN[stop];
  return aspect > 1.1 ? { x, y, fx: 0.32, fy: 0.5, width: 400 * Math.min(2, aspect) ** 0.6 } : { x, y, fx: 0.5, fy: 0.24, width: 270 };
}
