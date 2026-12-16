"use client";

import { useCallback, useEffect, useRef } from "react";
import { useAmbient } from "@/lib/ambient";
import { cn } from "@/lib/cn";
import { MORPH } from "@/lib/motion";

type Point = [number, number];

const LINES = 18;
const SAMPLES = 44;
const ORIGIN: Point = [96, 180];

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const spreadAngle = (i: number) => ((i / (LINES - 1)) * 2 - 1) * 1.15;
const reachOf = (i: number) => Math.min(370 - 70 * Math.abs(Math.sin(i * 2.4)), 158 / Math.max(0.2, Math.abs(Math.sin(spreadAngle(i)))));

function scatter(i: number, u: number): Point {
  const angle = spreadAngle(i);
  const reach = reachOf(i) * u;
  const curl = 20 * Math.sin(i * 1.9) * Math.sin(u * 4.2) * u;
  return [ORIGIN[0] + reach * Math.cos(angle) - curl * Math.sin(angle), ORIGIN[1] + reach * Math.sin(angle) + curl * Math.cos(angle)];
}

/** One drawing per challenge, all made of the same lines: point `u` (0 to 1) along line `i`. */
const SHAPES: ((i: number, u: number) => Point)[] = [
  // Growth outpaced structure: lines leave the frame they started in.
  (i, u) => [40 + 440 * u, 304 - i * 4.4 - Math.max(0, (u - 0.28) / 0.72) ** 2.1 * (20 + i * 11)],
  // Revenue is concentrated: everything hangs on one point.
  (i, u) => [40 + 380 * u, 180 + (i - (LINES - 1) / 2) * 16.5 * (1 - u * u * (3 - 2 * u))],
  // Roles have blurred: rings that overlap until no edge is clear.
  (i, u) => {
    const [cx, cy] = [[205, 145], [325, 145], [265, 232]][i % 3];
    const radius = 34 + Math.floor(i / 3) * 14;
    const angle = 2 * Math.PI * u + (i % 3) * 2;
    return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
  },
  // The story is scattered: one start, eighteen directions.
  scatter,
];

const points = (shape: number) =>
  Array.from({ length: LINES }, (_, i) => Array.from({ length: SAMPLES + 1 }, (_, s) => SHAPES[shape](i, s / SAMPLES)));

const toPath = (line: Point[]) => line.map(([x, y], s) => `${s ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");

const FIRST = points(0);

/**
 * The drawing beside "What we hear". Eighteen hairlines that reshape
 * themselves as the dots move. Under reduced motion they switch at once.
 */
export function LineMorph({ shape, className }: { shape: number; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const motion = useRef({ from: FIRST, to: FIRST, now: FIRST, start: 0 });

  const draw = useCallback((seconds: number, element: Element) => {
    const m = motion.current;
    const elapsed = (performance.now() - m.start) / 1000;
    m.now = m.to.map((line, i) => {
      // Lines set off one after another, so the change runs through the family.
      const t = ease(Math.min(1, Math.max(0, (elapsed - i * MORPH.lag) / MORPH.duration)));
      return line.map(([x, y], s) => {
        const [fx, fy] = m.from[i][s];
        return [fx + (x - fx) * t, fy + (y - fy) * t] as Point;
      });
    });
    element.querySelectorAll("[data-line]").forEach((path, i) => {
      const drift = m.now[i].map(([x, y], s) => [x, y + 2.2 * Math.sin(seconds * 0.9 + x / 60 + i * 0.12) * Math.sin((Math.PI * s) / SAMPLES)] as Point);
      path.setAttribute("d", toPath(drift));
    });
  }, []);

  useEffect(() => {
    const m = motion.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    motion.current = { from: m.now, to: points(shape % SHAPES.length), now: m.now, start: still ? -1e6 : performance.now() };
    if (still && ref.current) draw(0, ref.current);
  }, [shape, draw]);

  useAmbient(ref, draw);

  const accent = (index: number) =>
    cn("transition-opacity duration-700", shape % SHAPES.length === index ? "opacity-100 delay-700" : "opacity-0");

  return (
    <svg
      ref={ref}
      viewBox="0 0 520 360"
      fill="none"
      stroke="currentColor"
      strokeWidth={0.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("overflow-visible text-purple", className)}
      aria-hidden="true"
      focusable="false"
    >
      {FIRST.map((line, i) => (
        <path key={i} data-line="" d={toPath(line)} vectorEffect="non-scaling-stroke" />
      ))}
      <path className={accent(0)} d="M26 206H196V322H26Z" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />
      <g className={accent(1)}>
        <circle cx="420" cy="180" r="5" fill="currentColor" stroke="none" />
        <circle cx="420" cy="180" r="16" vectorEffect="non-scaling-stroke" />
      </g>
      <g className={accent(3)} fill="currentColor" stroke="none">
        <circle cx={ORIGIN[0]} cy={ORIGIN[1]} r="5" />
        {FIRST.map((_, i) => {
          const [x, y] = scatter(i, 1);
          return <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r="2.2" />;
        })}
      </g>
    </svg>
  );
}
